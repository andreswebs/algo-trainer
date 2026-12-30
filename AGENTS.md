# AI Agent Instructions for algo-trainer

## Pre-Task Requirements

**MANDATORY:** Before any task, run ALL quality checks:

```sh
bun run verify
```

`verify` runs the type check, the Biome format and lint check, the dead-code check, and the tests.

If any fail, fix errors BEFORE starting the task.

## Post-Task Requirements

After completing ANY modification:

```sh
bun run verify
```

`verify` runs the type check, the Biome format and lint check, the dead-code check, and the tests.

If any fail, fix errors BEFORE considering task complete.

## Project Context

- **Project**: algo-trainer - CLI for algorithmic problem-solving practice
- **Language**: TypeScript (strict mode)
- **Runtime**: Bun 1.4.3 or later
- **Architecture**: CLI application with XDG-compliant configuration
- **Entry Point**: src/main.ts → src/cli/main.ts

## File Operations

### Reading

- Use absolute paths only
- Check file existence before operations
- Main config: package.json (scripts and dependencies), tsconfig.json, biome.json

### Writing/Editing

- ALWAYS read file first before editing
- Preserve exact indentation (2 spaces)
- Use single quotes in TypeScript
- Include .ts extension in relative imports

## Type System

**MANDATORY TypeScript Requirements:**

- NO `any` types
- Explicit return types on all functions
- Use custom error classes from `src/error.ts`
- Import types with `import type` when possible

## Error Handling Pattern

```typescript
import { createErrorContext, CustomError } from '../error.ts';

try {
  // operation
} catch (error) {
  throw new CustomError(
    'Descriptive message',
    createErrorContext('operationName', {
      relevantData: value,
      originalError: String(error),
    }),
  );
}
```

Available error classes:

- ConfigError
- FileSystemError
- ProblemError
- WorkspaceError
- ValidationError
- CommandError
- TemplateError

## Output Rules

**12-Factor CLI Principles:**

- Human messages → stderr (via logger.info, logger.error)
- Data output → stdout (via outputData)
- Use the `logger` of the `Context`. Never create a `Logger` outside `src/cli/main.ts` and `scripts/`

## Development Commands

```sh
# Install dependencies
bun install

# Type check, format and lint check, dead-code check, tests (MANDATORY before/after tasks)
bun run verify

# Development mode with watch
bun run dev

# Type checking
bun run typecheck

# Formatting and linting (Biome)
bun run format
bun run format:check
bun run lint
bun run lint:fix

# Dead-code check (fallow): unused files, exports, types and class members
bun run dead-code

# Testing
bun test
bun run test:watch

# Generate problem data
bun run generate-problems

# Generate the golden files, after an intended change to a problem, a template or the generation
bun run generate-golden

# Build binary
bun run build

# Smoke test the built binary
./scripts/smoke.sh "${PWD}/bin/algo-trainer"
```

## Project Structure

```text
src/
├── main.ts                 # Entry point
├── context.ts              # Context: what main passes to every command
├── error.ts                # Custom error classes
├── cli/
│   ├── main.ts            # CLI entry with arg parsing
│   ├── commands/          # Command implementations
│   │   └── mod.ts         # Command registry
│   └── types.ts           # CLI types
├── config/
│   ├── manager.ts         # ConfigManager class
│   └── paths.ts           # XDG path utilities
├── problem/                # Problem database, manager and parser
├── template/               # Template rendering
├── language/               # Practice language definitions
├── runner/                 # Runs a solution and compares its output
├── workspace/              # Workspace paths, generated files and archive
├── types/
│   └── global.ts          # Core types
└── utils/
    ├── input.ts           # Reader of standard input
    ├── output.ts          # Logger implementation
    └── validation.ts      # Input validation

test/                      # Test files (*.test.ts), at the path that mirrors their subject
```

## Adding New Features

### New Command

1. Create: `src/cli/commands/newcommand.ts`
2. Register in: `src/cli/commands/mod.ts`, with its flags. A flag that is not listed there is rejected; list it in the help text of the command and in the three files under `completions/` too
3. Add tests: a case for each behaviour under `test/cases/`

### Command Template

```typescript
import type { Args } from '@std/cli/parse-args';
import type { Context } from '../../context.ts';
import type { CommandResult } from '../../types/global.ts';

export async function newCommand(args: Args, ctx: Context): Promise<CommandResult> {
  // Implementation
  return { success: true, exitCode: 0 };
}
```

`src/cli/main.ts` builds the one `Context` (config, paths, logger, clock, seed, input). Only `src/cli/` may use the `Context`; other code takes the single value it needs. `test/module-state.test.ts` rejects state at module level, and `test/layering.test.ts` rejects an import of a higher layer.

### New Problem

Add `data/problems/<slug>.json` and run `bun run generate-problems` and `bun run generate-golden`. The cases that count or pick problems change too: run `AT_CASES_UPDATE=1 bun test test/cases.test.ts` and review the difference. Beyond the basic fields:

- `signatures`: the method as LeetCode declares it. For a problem that asks for a whole class, a list with the constructor first; its examples have `operations` (names, constructor first) and `arguments` (one list per operation), and an output with `null` for each call that returns nothing.
- `harness`: needed when a problem takes a list with a cycle, takes a graph, or edits an array in place and returns its length. See `HARNESS_KINDS` in `src/types/global.ts`.
- `outputOrder`: set it to `any` or `any-nested` when LeetCode accepts any order. See `OUTPUT_ORDERS` in `src/types/global.ts`.

`data/templates/cpp/_shared/leetcode.hpp` is a copy of the header in the separate `leetcode-cpp-harness` project. Change it there first.

### Tutor Guide

`data/workspace/agent-guide.md` is written to each workspace as `AGENTS.md`. It tells an AI agent how to tutor the user. It is not an instruction file for this repository.

### New Practice Language

"Language" here means a language that users solve problems in. The project itself stays in TypeScript.

1. Add the name to `SUPPORTED_LANGUAGES` in `src/types/global.ts`. The type checker then requires a definition.
2. Add a `LanguageDefinition` in `src/language/` and register it in `src/language/mod.ts`. It needs `solutionPlaceholders` for its solution templates, and a runner that builds the solution, feeds it `input.txt` and returns its output, which `run` compares with `expected.txt`.
3. Add `solution.tpl` and `readme.tpl` in `data/templates/<language>/` for each style (`minimal`, `documented`, `comprehensive`), and the files listed in `extraFiles` and `sharedFiles` in `data/templates/<language>/_shared/`. `extraFiles` must produce `input.txt` and `expected.txt`.
4. Add a signature for the language, with the method name that LeetCode uses, to each file in `data/problems/` and run `bun run generate-problems`.
5. Add the name to the language lists in the three files under `completions/`.
6. Update the available languages in `README.md`, `docs/user-guide.md` and `docs/environment-variables.md`.

`test/language/registry.test.ts`, `test/problem/signatures.test.ts` and `test/completions.test.ts` check steps 3, 4 and 5.

## Configuration System

**XDG Paths:**

- Config: `$XDG_CONFIG_HOME/algo-trainer/` (default: `~/.config/algo-trainer/`)
- Cache: `$XDG_CACHE_HOME/algo-trainer/` (default: `~/.cache/algo-trainer/`)
- Data: `$XDG_DATA_HOME/algo-trainer/` (default: `~/.local/share/algo-trainer/`)

**Config Usage:**

```typescript
const { language } = ctx.config.getConfig();
await ctx.config.updateConfig({ language: 'cpp' });
```

## Testing Requirements

- Behaviour that a run of the program shows (output, exit code, written files): a case under `test/cases/`. The format is in `test/cases/README.md`.
- Golden files: `test/golden/<style>/<slug>/` holds the generated directory of every bundled problem. `test/golden.test.ts` compares them. Change them only with `bun run generate-golden`, and review the difference.
- In-process tests: only for what no run of the program shows, such as a branch that no command reaches, or the many invalid inputs of the parser and the validation. State that reason in the test file. A test that calls a command and checks its result belongs in a case.
- An export that only an in-process test uses needs the comment `// fallow-ignore-next-line unused-export -- <test file>` on the line above. Without it the dead-code check fails.
- `test/language/registry.test.ts`, `test/problem/signatures.test.ts` and `test/completions.test.ts` check the data and files of the repository.
- Location: `test/` directory
- Naming: `*.test.ts`
- Framework: `bun:test` (`test`, `describe`, `it`, hooks) with assertions from `node:assert/strict`
- Error message checks: `assertThrowsWith` and `assertRejectsWith` from `test/helpers/assert.ts`; never pass a message substring as the third argument of `throws` or `rejects`
- Isolation: `test/setup.ts` (preloaded by `bunfig.toml`) unsets `AT_*` variables and points `XDG_*_HOME` at a temporary directory
- ALL new functionality MUST have tests

## Dependencies

- Node built-ins first (`node:fs/promises`, `node:path`, `node:os`, `node:child_process`, ...)
- Bun APIs only at the edges: `Bun.isStandaloneExecutable` in `src/config/paths.ts`
- Runtime packages: `@std/cli`
- Dev packages: `@biomejs/biome`, `@types/bun`, `fallow`

## Available CLI Commands

- `challenge` - Start a new coding challenge
- `complete` - Mark problem as completed
- `hint` - Get hint for current problem
- `config` - Manage configuration
- `init` - Initialize workspace
- `list` - List available problems
- `progress` - View progress stats
- `run` - Build and run a solution, and compare its output

## Formatting Rules

- Indentation: 2 spaces
- Quotes: Single
- Semicolons: Yes
- Line width: 100 chars max
- Formatter and linter: Biome (`biome.json`)
- Run `bun run format` before commits

## Common Issues

### Import Errors

- Always use `.ts` extension for relative imports
- Use `import type` for type-only imports

### Type Errors

- No implicit `any`
- Explicit return types required
- Use strict null checks

### Test Failures

- Check test environment variables
- A case that fails after an intended change: record it again with `AT_CASES_UPDATE=1` and review the difference

## Critical Files

- Entry: `src/main.ts`
- CLI: `src/cli/main.ts`
- Commands: `src/cli/commands/mod.ts`
- Config: `src/config/manager.ts`
- Types: `src/types/global.ts`
- Errors: `src/error.ts`
- Package manifest: `package.json`

## Workflow Summary

1. Run checks: `bun run verify`
2. Make changes
3. Run checks again
4. Fix any issues
5. Format: `bun run format`
6. Final test run
7. Task complete only when all checks pass
