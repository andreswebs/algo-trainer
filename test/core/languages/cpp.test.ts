/**
 * Builds and runs scaffolded C++ solutions with the real toolchain.
 *
 * @module test/core/languages/cpp
 */

import { describe, it } from 'bun:test';
import { deepStrictEqual, notDeepStrictEqual, ok } from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { cpp } from '../../../src/core/languages/cpp.ts';
import { ProblemManager } from '../../../src/core/mod.ts';
import { getProblemPaths } from '../../../src/core/workspace/files.ts';
import { generateProblemFiles } from '../../../src/core/workspace/generation.ts';
import type { Problem } from '../../../src/types/global.ts';
import { now } from '../../../src/utils/clock.ts';
import { createTestContext } from '../../helpers/context.ts';
import { TEMPLATES_DIR } from '../../helpers/paths.ts';

const ctx = createTestContext();

const BUILD_TIMEOUT_MS = 120_000;

const manager = new ProblemManager({ logger: ctx.logger, now: ctx.now, loadCustomProblems: false });
await manager.init();

const placeholder = 'throw std::runtime_error("Not implemented");';

function builtIn(slug: string): Problem {
  const problem = manager.getBySlug(slug);
  ok(problem);
  return problem;
}

function custom(fields: Pick<Problem, 'slug' | 'examples'> & Partial<Problem>): Problem {
  return {
    id: fields.slug,
    title: fields.slug,
    difficulty: 'easy',
    description: fields.slug,
    constraints: [],
    hints: [],
    tags: [],
    ...fields,
  };
}

/** Scaffolds the problem, replaces each "not implemented" body in order, then builds and runs it. */
async function runSolution(
  problem: Problem,
  ...bodies: string[]
): Promise<{ stdout: string; expected: string }> {
  const workspaceRoot = await mkdtemp(join(tmpdir(), 'algo-trainer-cpp-'));
  try {
    await generateProblemFiles({
      problem,
      workspaceRoot,
      language: 'cpp',
      templateStyle: 'minimal',
      templatesDir: TEMPLATES_DIR,
      now,
    });

    const { dir, solutionFile } = getProblemPaths(
      { rootDir: workspaceRoot, language: 'cpp' },
      problem.slug,
    );
    const parts = (await readFile(solutionFile, 'utf8')).split(placeholder);
    deepStrictEqual(parts.length, bodies.length + 1);
    await writeFile(
      solutionFile,
      parts.map((part, index) => part + (bodies[index] ?? '')).join(''),
    );

    const result = await cpp.run({
      problemDir: dir,
      inputFile: join(dir, 'input.txt'),
      rebuild: true,
    });
    deepStrictEqual(result.exitCode, 0, result.buildOutput + result.stderr);
    const expected = await readFile(join(dir, 'expected.txt'), 'utf8');
    return { stdout: result.stdout, expected };
  } finally {
    await rm(workspaceRoot, { recursive: true, force: true });
  }
}

const cyclicList = custom({
  slug: 'cyclic',
  signatures: { cpp: 'bool hasCycle(ListNode *head)' },
  harness: 'cyclic-list',
  examples: [
    { input: { head: [3, 2, 0, -4], pos: 1 }, output: true },
    { input: { head: [1], pos: -1 }, output: false },
  ],
});

const inPlace = custom({
  slug: 'in-place',
  signatures: { cpp: 'int removeDuplicates(vector<int>& nums)' },
  harness: 'in-place',
  examples: [{ input: { nums: [1, 1, 2] }, output: [1, 2] }],
});

const graph = custom({
  slug: 'graph',
  signatures: { cpp: 'Node* cloneGraph(Node* node)' },
  harness: 'graph',
  examples: [
    { input: { adjList: [[2], [1]] }, output: [[2], [1]] },
    { input: { adjList: [] }, output: [] },
  ],
});

const design = custom({
  slug: 'design',
  signatures: {
    cpp: ['Counter(vector<int>& start)', 'void add(int amount)', 'int total()'],
  },
  examples: [
    {
      input: {
        operations: ['Counter', 'add', 'total'],
        arguments: [[[1, 2]], [4], []],
      },
      output: [null, null, 7],
    },
  ],
});

const removeNode = custom({
  slug: 'remove-node',
  signatures: { cpp: 'ListNode* removeFirst(ListNode* head)' },
  examples: [{ input: { head: [1, 2, 3] }, output: [2, 3] }],
});

const correct: Array<[string, Problem, ...string[]]> = [
  ['returns void', builtIn('reverse-string'), 'ranges::reverse(s);'],
  [
    'uses the standard library without an include',
    builtIn('two-sum'),
    `unordered_map<int, int> seen;
        for (int i = 0; i < static_cast<int>(nums.size()); i++) {
            if (seen.contains(target - nums[i])) return {seen[target - nums[i]], i};
            seen[nums[i]] = i;
        }
        return {};`,
  ],
  [
    'takes a list with a cycle',
    cyclicList,
    `auto slow = head, fast = head;
        while (fast && fast->next) {
            slow = slow->next;
            fast = fast->next->next;
            if (slow == fast) return true;
        }
        return false;`,
  ],
  [
    'edits an array in place',
    inPlace,
    'return static_cast<int>(unique(nums.begin(), nums.end()) - nums.begin());',
  ],
  [
    'copies a graph',
    graph,
    `static unordered_map<Node*, Node*> copies;
        if (!node) return nullptr;
        if (copies.contains(node)) return copies[node];
        Node* copy = copies[node] = new Node(node->val);
        for (Node* neighbor : node->neighbors) copy->neighbors.push_back(cloneGraph(neighbor));
        return copy;`,
  ],
  [
    'implements a class',
    design,
    'sum = accumulate(start.begin(), start.end(), 0);',
    'sum += amount;',
    `return sum;
    }
private:
    int sum = 0;
public:
    void unused() {`,
  ],
  [
    'deletes a node behind a dummy head on the stack',
    removeNode,
    `ListNode dummy(0, head);
        dummy.next = head->next;
        delete head;
        return dummy.next;`,
  ],
];

const wrong: Array<[string, Problem, string]> = [
  ['leaves the argument of a void method unchanged', builtIn('reverse-string'), '(void)s;'],
  ['returns the original graph', graph, 'return node;'],
];

describe.skipIf(Bun.which('cmake') === null)('C++ solution', () => {
  for (const [name, problem, ...bodies] of correct) {
    it.concurrent(
      `that ${name} prints the expected output`,
      async () => {
        const { stdout, expected } = await runSolution(problem, ...bodies);
        deepStrictEqual(stdout, expected);
      },
      BUILD_TIMEOUT_MS,
    );
  }

  for (const [name, problem, body] of wrong) {
    it.concurrent(
      `that ${name} prints something else`,
      async () => {
        const { stdout, expected } = await runSolution(problem, body);
        notDeepStrictEqual(stdout, expected);
      },
      BUILD_TIMEOUT_MS,
    );
  }
});
