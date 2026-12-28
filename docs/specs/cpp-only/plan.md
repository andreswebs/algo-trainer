# C++ only: implementation plan

Date: 2026-12-28. Status: accepted.

This plan removes TypeScript, JavaScript, Python, Java, Rust and Go as practice languages and leaves C++ as the only one. It also puts everything a language needs behind one registry, so that adding a language later is a contained change. It is written for the engineer or agent who carries it out.

"Language" here always means a practice language. The project itself stays in TypeScript.

## Outcome

When the plan is done:

- `cpp` is the only accepted value for `--language`, `AT_LANGUAGE` and the `language` config key.
- One list, `SUPPORTED_LANGUAGES`, names the languages. One definition per language, under `src/core/languages/`, says how to scaffold and run it.
- The compiler rejects a language name that has no definition, and a definition that has no runner.
- Config files and problem folders that use a removed language produce an error that says what to do.
- The `--language` flag, `AT_LANGUAGE`, the `language` config key, the `language` field in `.problem.json` and the `signatures` map in problem data all remain.

## Decisions

Made with the owner on 2026-12-28.

| Topic | Decision | Reason |
| --- | --- | --- |
| Language contract | Every language must have a runner that works with `input.txt` and `expected.txt`. Generated unit-test files are removed. | Six of the seven languages could be scaffolded but not run. C++ never used the test file. |
| Registry layout | Names beside the type in `src/types/global.ts`; full definitions in `src/core/languages/`. | Validation and env parsing need only names and must not import the runner. |
| Old config files | Loading fails, naming the file, the value and the fix. No fallback and no rewrite. | An explicit error is preferred to silently changing the language. |
| Old problem folders | Detect and explain. `challenge` asks before overwriting. | Otherwise C++ files are mixed into a folder whose metadata names another language. |
| Language prompt | Remove `promptLanguage`. | Config loading always supplies or requires a language, so the prompt is never reached. |
| Completions | Edit by hand, with a test that compares them to `SUPPORTED_LANGUAGES`. | Three small files do not justify a generator. |
| Missing C++ signatures | Separate follow-up, see [Follow-up](#follow-up). | It is content work, independent of the removal. |
| Order | Build the registry with all seven languages, then remove six. | The existing tests verify the refactoring before anything is deleted. |

## Ground rules

- **Every phase ends green.** The gate for each phase is `bun run verify`, plus the checks listed with it.
- **Phases are ordered.** Phase 2 needs phase 1. Phases 3 and 4 need phase 2 and are independent of each other.
- **The project owner manages git.** Each numbered step is sized to be reviewed on its own, but only the end of a phase is guaranteed to pass the gate.
- **History stays as it is.** Do not edit `docs/specs/done/`, `docs/specs/migrate-to-bun/`, `docs/specs/learnings.md`, `docs/story.md`, `docs/wip/` or closed tickets.

## Baseline

Measured on 2026-12-28 on a clean clone, after `bun install --frozen-lockfile`:

| Measure | Value |
| --- | --- |
| `bun run verify` | passes |
| Tests | 851 pass in 43 files |
| Templates for the six languages | 54 files, 1,951 lines |
| Copies of the language list in `src/` | 6, plus the type |

A trial removal gave these numbers, which are useful as a check on phase 2:

- Narrowing the type to `cpp` produces 183 type errors: 54 in 8 files under `src/`, and 129 in 15 files under `test/`.
- Removing the other languages from the lists and deleting their templates makes 125 tests in 16 files fail.
- Together, 19 test files need changes.

The type checker does not find everything. Casts (`as SupportedLanguage`) and plain strings hide some uses; phase 2 lists them.

## Phase 1: language registry

Goal: one source of truth, with all seven languages still present and no change in behavior.

### 1.1 Add the list of names

In `src/types/global.ts`, replace the union with a list and derive the type:

```typescript
export const SUPPORTED_LANGUAGES = [
  'typescript',
  'javascript',
  'python',
  'java',
  'cpp',
  'rust',
  'go',
] as const;

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export function isSupportedLanguage(value: unknown): value is SupportedLanguage {
  return (SUPPORTED_LANGUAGES as readonly unknown[]).includes(value);
}
```

Make sure any module that re-exports from this file exports the two values as values, not with `export type`.

### 1.2 Replace the six copies

Use `SUPPORTED_LANGUAGES` and `isSupportedLanguage` in:

| File | Replaces |
| --- | --- |
| `src/cli/commands/challenge.ts` | `VALID_LANGUAGES`, which `complete.ts` also imports |
| `src/cli/commands/config.ts` | `validLanguages` in the config value parser |
| `src/cli/env.ts` | the local `SUPPORTED_LANGUAGES` |
| `src/cli/prompts.ts` | `languages` in `promptLanguage` |
| `src/utils/validation.ts` | `validLanguages` in `validateSupportedLanguage` |
| `src/core/workspace/files.ts` | `validLanguages` in `validateLanguage` |

Where a value is checked and then cast, use the type guard and drop the cast.

### 1.3 Add the definitions

Create `src/core/languages/` with:

- `types.ts`: `LanguageDefinition`, and `RunOptions` and `RunResult` moved from `src/core/runner.ts`.
- `cpp.ts`: the C++ definition, with `runCpp` moved from `src/core/runner.ts`.
- `legacy.ts`: the other six definitions. Phase 2 deletes this file.
- `mod.ts`: `LANGUAGES`, typed as `Record<SupportedLanguage, LanguageDefinition>`.

A definition holds the file extension, the solution file name, the scaffolding spec and the runner. During this phase it also holds what only the six languages need: the test file name, the comment marker and the string literal style. The runner is optional until phase 2.

Move the process helper that `runCpp` uses into its own module, so that `cpp.ts` does not import `runner.ts` and create an import cycle.

### 1.4 Read from the definitions

Turn these into lookups in `LANGUAGES`, keeping their names, signatures and errors:

- `getFileExtension`, `getTestFileName` and `getSolutionFileName` in `src/core/workspace/files.ts`.
- `getLanguageScaffolding`, `stringLiteral` and `lineCommentMarker` in `src/core/problem/templates.ts`. Delete its private copy of `getFileExtension` and use the definition.
- `runSolution` in `src/core/runner.ts`. `diffStrings` stays there.

### Phase 1 gate

- `bun run verify` passes with the 851 existing tests. Only import paths may change in existing tests.
- No `switch` or comparison on a language name remains in `src/` outside `src/core/languages/`.

## Phase 2: remove the other languages

Goal: C++ only, with the test-file support gone.

### 2.1 Reduce the registry

- Set `SUPPORTED_LANGUAGES` to `['cpp']` and delete `src/core/languages/legacy.ts`.
- Make the runner required in `LanguageDefinition`. Remove the "not implemented for language" branch from `runSolution`.
- Delete the six folders `go`, `java`, `javascript`, `python`, `rust` and `typescript` under `src/data/templates/`.

### 2.2 Remove test-file support

- Remove `test` from `TemplateKind`, from the `renderAllTemplates` result and from `buildArtifacts` in `src/core/workspace/generation.ts`.
- Remove `getTestFileName`, `testFile` in `ProblemWorkspacePaths`, and `testBase` in `WORKSPACE_RULES`.
- Remove the test file name from `LanguageDefinition`.
- Every language now renders a solution and a readme, so drop the per-language `templates` list.

### 2.3 Remove what only the other languages used

- Remove the placeholders `CLASS_NAME`, `EXAMPLES_AS_COMMENTS`, `FILE_EXTENSION` and `PROBLEM_TITLE_LITERAL`. No C++ template uses them.
- Remove the code behind them: `slugToClassName`, `formatExamplesAsComments`, `stringLiteral` and `lineCommentMarker`, with their fields in `LanguageDefinition`.
- Replace the global `extras` and `sharedAssets` kinds and their file name maps with template and output file names in the C++ definition. A new language can then add its own files without editing shared types.

### 2.4 Remove the language prompt

- Delete `promptLanguage` from `src/cli/prompts.ts`.
- In `resolveLanguage` in `src/cli/commands/challenge.ts`, use the flag, then the config. The config language becomes a required parameter, and the function no longer needs to be async.

### 2.5 Fix the uses that the type checker misses

- `src/cli/commands/complete.ts`: remove the `'typescript'` fallback. The config always has a language.
- `src/cli/commands/run.ts`: remove the `'cpp'` fallback for the same reason.
- `src/cli/main.ts`: the help example `config set language ts` was never valid. Use `cpp`.
- `src/cli/commands/config.ts`: the help example uses `python`. Use `cpp`.
- `src/cli/env.ts` and the documentation comments across `src/`: replace examples that name a removed language.

### 2.6 Update the smoke test

`scripts/smoke.sh` runs in CI. Change it to create the problem with `--language cpp`, and check that `solution.cpp`, `CMakeLists.txt` and `leetcode.hpp` are not empty. This also proves that the C++ templates are embedded in the binary. Do not make CI depend on `cmake`.

### 2.7 Update the tests

Work through the 19 files with these rules:

- **The language is incidental:** switch the test to `cpp` and to `.cpp` paths. This covers most of the workspace, archive, config, env and command tests.
- **The test covers a removed language or removed code:** delete it.
- **The test needs an unsupported language:** use a name that was never supported, such as `cobol`. Phase 3 adds separate tests for removed languages.
- **Golden files:** regenerate the solution and readme files from the C++ minimal templates and review them by eye. Delete `test.golden.txt`.

Add a registry test that loops over `SUPPORTED_LANGUAGES` and checks that, for every template style, the solution and readme templates exist, and that every extra and shared file in the definition exists. It guards the next language that is added.

### Phase 2 gate

- `bun run verify` passes. Account for the drop in the test count: every deleted test covered a removed language, the test file, a removed placeholder or the prompt.
- `bun run build` and `./scripts/smoke.sh "${PWD}/bin/algo-trainer"` pass.
- A search of `src/` and `scripts/` for the six names finds only references to the project's own TypeScript code.
- With `cmake` installed, create `two-sum` in a temporary workspace, write a correct solution, and check that `run two-sum` reports a pass.

## Phase 3: old configs and old problem folders

Goal: someone who used a removed language gets an error that says what to do.

### 3.1 Config files

Without this step, an old config fails every command that loads it with `language must be one of: cpp`. That includes `config set` and `config reset`, so the user cannot repair it from the CLI.

Loading still fails, by decision. In `ConfigManager.load`, check the language before the general validation and throw a `ConfigError` whose message contains:

- the unsupported value
- the path of the config file
- the instruction to edit `language` in that file, with the supported values

The message must not suggest `config set` or `config reset`, because both fail in the same way. The file is not modified.

`AT_LANGUAGE` already fails with the supported values listed. It needs no change.

### 3.2 Problem folders

Add a helper in `src/core/workspace/` that reads the language from a folder's `.problem.json` and tells apart three cases: supported, unsupported (with the raw value), and missing or unreadable. The current readers cast the value without checking it.

| Command | Folder metadata names an unsupported language |
| --- | --- |
| `run` | Fails with a workspace error that names the language and suggests `challenge <slug> --force` to create the C++ version. |
| `run --language cpp` | The flag still wins, and C++ is used. |
| `challenge` | Treats the problem as existing and asks before overwriting. Declining changes nothing. |
| `challenge --force`, or confirmed | Writes all C++ files and fresh metadata. The old solution file stays in the folder. |
| `complete` | Fails with the same explanation as `run`, instead of "not found in workspace". |
| `hint` | Shows hints as today. Usage is not recorded, because the C++ solution file does not exist. |

Also validate the `--language` flag of `run`. It is cast without a check today. An unknown value should give the same usage error as in `challenge` and `complete`.

### 3.3 Tests

- A config with `python` fails to load, the message contains the path and the value, and the file is unchanged afterwards.
- Each row of the table above, using a folder that holds `solution.py` and metadata naming `python`.
- `run --language cobol` returns the usage exit code.

### Phase 3 gate

`bun run verify` passes with the new tests.

## Phase 4: completions, docs and manual shell tests

### 4.1 Completions

- Reduce the language lists in `completions/_algo-trainer` (three places), `completions/algo-trainer.bash` and `completions/algo-trainer.fish` to `cpp`.
- Add a test that extracts every language list from the three files and compares each with `SUPPORTED_LANGUAGES`. It must fail when it finds fewer lists than expected, so that a reworded file cannot pass unnoticed.

### 4.2 Documentation

| File | Change |
| --- | --- |
| `README.md` | Language example and list of available languages. |
| `docs/user-guide.md` | Language examples and lists. Remove "Use Case 4: Learning a New Language" and "Managing Multiple Languages", then renumber. Add the old config error to troubleshooting. |
| `docs/environment-variables.md` | Valid values and examples for `AT_LANGUAGE`. |
| `docs/interactive-prompts.md` | Remove the language prompt. Replace the examples that use languages as options. |
| `AGENTS.md` | Config example, project structure, and a new section on adding a language. |

The section in `AGENTS.md` lists the steps to add a language:

1. Add the name to `SUPPORTED_LANGUAGES`.
2. Add a definition with a runner in `src/core/languages/` and register it.
3. Add templates in `src/data/templates/<language>/` for every style, plus its shared files.
4. Add signatures to the problem data and run `bun run generate-problems`.
5. Add the name to the three completion files.
6. Update the list of languages in the docs.

### 4.3 Manual shell tests

Nothing runs the files in `test/shelltest/`, and some expectations were already out of date before this change.

- Delete `TC-024` (language override) and `TC-031` (all seven languages). Both test removed features.
- In the remaining files that name a removed language, change it to `cpp`.
- Do not repair other outdated expectations as part of this plan.

### Phase 4 gate

- `bun run verify` passes, including the completions test.
- `markdownlint-cli2` reports no errors in the changed documents.
- A search of the changed documents finds no removed language offered as an option.

## Follow-up

Tracked separately, and not required for this plan to be complete: only `two-sum` has a C++ signature. The other 15 problems generate `auto name(/* TODO: declare params */)`, and the learner has to write the declaration. The follow-up should:

- add a C++ signature to each of the 15 problems
- check that `leetcode.hpp` can parse and print each problem's types, in particular linked lists and trees
- add a test that requires every problem to have a signature for every supported language

## Risks

| Risk | Mitigation |
| --- | --- |
| Useful coverage is lost while tests are deleted | Switch tests to C++ by default. Delete only what the phase 2 gate allows, and account for the count. |
| C++ templates are missing from the binary | The smoke test checks three generated C++ files in CI. |
| The registry design does not fit a second language | Phase 1 runs it with seven. Only the runner is untested beyond C++. |
| A user is stuck with an old config | The error names the file and the exact edit. |
