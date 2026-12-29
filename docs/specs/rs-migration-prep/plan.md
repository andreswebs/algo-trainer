# Rust migration preparation plan

## Goal

Prepare the TypeScript codebase for a rewrite in Rust. The rewrite is a free redesign: the Rust program lives in this repository, is built beside the TypeScript program, and replaces it in one switch.

The preparation has three aims:

- Every run of the CLI is reproducible, so that its behaviour can be recorded and compared.
- The behaviour worth keeping is held in tests and files that do not depend on TypeScript.
- The TypeScript source has the shape the Rust program will have, with nothing in it that will not be ported.

## Rules for every change

- `bun run verify` passes before and after each change.
- Each ticket leaves the CLI working.
- No new features. The two items in `TODO.md` go to the Rust program only.
- A change that alters what a user sees (a flag, an exit code, a config field) updates `README.md`, the files under `docs/` that describe it, and the three files under `completions/` in the same ticket.
- `docs/specs/done/` is a record of past work and is never edited.

## Facts checked against the code

These were checked at commit `1d47ef1`. Where an earlier assessment said something different, the earlier statement is given with the reason it was wrong.

- `bun run verify` passes: 868 tests in 42 test files.
- `Math.random()` is called once in `src/`, in `getRandom` in `src/core/problem/manager.ts`. Its only caller is the `challenge` command.
- The clock is read in 10 places in 5 files: `src/core/problem/templates.ts` (the `DATE` placeholder, in UTC), `src/core/workspace/generation.ts` (2 places, `generatedAt` and `lastModified`), `src/core/workspace/archive.ts` (the suffix given to a second archive of the same problem, in local time), `src/core/problem/manager.ts` (5 places, in methods that add or update a custom problem) and `src/utils/errors.ts` (the timestamp in an error context).
- Two test files start the CLI as a process: `test/cli-process.test.ts` and `test/unsupported-problem-folder.test.ts`. An earlier count said three. `test/prompts.test.ts` also starts a process, but it runs a fixture script and not the CLI.
- The existing golden test renders a problem written inside the test, not a bundled one, and compares 2 files (a solution and a readme) held in `test/fixtures/templates/golden/`. An earlier statement said one bundled problem had golden files.
- A generated problem directory holds the rendered solution and readme, `CMakeLists.txt`, `input.txt`, `expected.txt`, `.problem.json` and a copy of `leetcode.hpp` (about 25 KB, the same for every problem).
- Tests that build C++ are skipped when `cmake` is not installed (`test/core/languages/cpp.test.ts`).
- Imports between the directories of `src/` that point from a lower layer to a higher one: `src/config/manager.ts` to `src/cli/env.ts`, and `src/core/problem/database.ts`, `src/core/problem/templates.ts` and `src/core/workspace/manager.ts` to `src/config/paths.ts`. There are no others. `src/version.ts` is imported from `cli`, `config` and `utils`.
- Module-level state in `src/` is six items: the `configManager` instance, the `logger` instance and the `options` variable in `src/utils/output.ts`, three variables in `src/cli/prompts.ts` (`rl`, `lines`, `ended`), and the `workspacePathCache` map in `src/core/workspace/files.ts`. An earlier count said three, because it looked only at the items the commands touch directly.
- Files that only re-export: `src/core/mod.ts`, `src/core/problem/mod.ts`, `src/core/workspace/mod.ts` and `src/types/index.ts`. `src/cli/commands/mod.ts` holds the command registry and `src/core/languages/mod.ts` holds the language registry, so neither is a barrel.
- The build passes `src/data/templates` and `src/data/workspace` to the compiler as assets. The problems are compiled into `src/data/problems.generated.ts`, and CI fails when that file is out of date. `getDataRoot` in `src/config/paths.ts` finds the data directory relative to its own file.
- Every name in the removal table of change 5 has no caller in `src/` outside its own definition, its documentation comments and re-exports. Several are called from tests. Text outside `src/` and `test/` that names them: `AGENTS.md` (`NetworkError`), `docs/interactive-prompts.md` (`promptConfirm`), `docs/user-guide.md` (`theme`) and the three completion files (`theme`, `autoSave`).
- `validateConfig` does not reject unknown fields, so a config file that still holds a removed field loads.
- `.fallowrc.json` exists, but `fallow` is not a dependency of the project. It was last used in May 2026, through `dx fallow`, on the Deno version of the code. Its entry points include the test files, so a function that only a test calls counts as used.
- `dx fallow dead-code` (version 2.69.0), run on 2026-12-29 with the present config, reports 44 issues. Run with `src/main.ts` and the scripts as the only entry points and with `--production`, it reports 123: 1 unused file (`src/types/external.ts`), 87 unused exports, 15 unused types, 19 unused class members and 1 duplicate export (`resolveLanguage`). Most of the 87 exports are helpers used only by their own file and by an in-process test.
- The class-member check is not reliable on this code: it reports `ProblemManager.getRandom`, which the `challenge` command calls. An earlier version of this plan said `fallow` had never been run here; it had not been run on the Bun version.
- `ProblemManager` has methods that add, update and remove a custom problem. No command calls them. Custom problems are loaded from the `problems` directory under the user's data directory.
- The global flags are `--help`, `--version`, `--verbose`, `--quiet`, `--config`, `--no-color` and `--no-emoji`.

## Changes

### 1. Seed for random problem selection

- Add a `--seed <integer>` flag to the `challenge` command, and an `AT_SEED` environment variable. The flag wins over the variable. `--seed` is not a global flag.
- With a seed, the pick in `getRandom` is a pure function of the seed and the list of candidate problems. Without one, the pick stays random.
- Reject a seed that is not a non-negative integer with the usage exit code.
- Add the flag to the help text of `challenge`, the three completion files and `docs/user-guide.md`, and the variable to `docs/environment-variables.md`.
- Tests: the same seed gives the same problem twice; an invalid seed fails with the usage exit code.

### 2. Controllable dates

- Add one clock function in `src/utils/` that returns the current time, or the time in `SOURCE_DATE_EPOCH` (seconds since the epoch) when that variable is set.
- Replace all 10 direct reads of the clock listed above with a call to that function.
- Reject a `SOURCE_DATE_EPOCH` that is not a non-negative integer with the usage exit code.
- The archive suffix keeps using local time. Tests and cases that reach it set `TZ=UTC`.
- Document the variable in `docs/environment-variables.md`.
- Tests: with the variable set, two runs of `challenge` for the same problem write identical files, and a second `complete` of the same problem gives the same archive name.

### 3. Golden files for every bundled problem

The contract the Rust program must keep is what a generated C++ project exchanges with the harness header: `input.txt`, `expected.txt`, the `run` call in the solution, and `CMakeLists.txt`.

- Add a script, `scripts/generate-golden.ts`, that generates the problem directory of every bundled problem in every template style with `SOURCE_DATE_EPOCH` fixed, and writes it to `test/golden/<style>/<slug>/`. It leaves out `leetcode.hpp`.
- Add a `generate-golden` script to `package.json`.
- Add a test that generates all 64 problems in the 3 styles and fails when any file differs from its golden copy, when a golden file has no generated counterpart, or when the `leetcode.hpp` written to a problem directory differs from the bundled header.
- Delete `test/core/problem/templates.golden.test.ts` and `test/fixtures/templates/golden/`.
- Exclude `test/golden/` in `biome.json`.
- Add a CI step that runs `generate-golden` and fails when the working tree differs, as the step for the generated problem data does.
- Depends on change 2.

### 4. Process-level test cases

- Define a case as a directory under `test/cases/<name>/` holding a `case.toml` (arguments, environment, standard input, expected exit code), `stdout` and `stderr` files with the expected output, and an `out/` directory with the files the run must write.
- Add one runner, `test/cases.test.ts`, that runs each case against the program named by `AT_TEST_BINARY` (default: the Bun executable with `src/main.ts`) and compares exit code, output and written files.
- The runner gives every case its own `HOME`, `XDG_CONFIG_HOME`, `XDG_CACHE_HOME`, `XDG_DATA_HOME`, `XDG_STATE_HOME` and working directory, sets `TZ=UTC`, and fixes `AT_SEED` and `SOURCE_DATE_EPOCH`.
- Before comparing, the runner replaces the case's temporary directory in the output with a fixed token, because the CLI prints absolute paths.
- A case can be marked as needing `cmake`. The runner skips such a case when `cmake` is not installed, and compares only the exit code and the verdict lines of `run`, because compiler output differs between machines.
- Cover every command in `src/cli/commands/` with at least one success case and one failure case for each exit code it can return, and every global flag.
- Move the checks in `test/cli-process.test.ts` and `test/unsupported-problem-folder.test.ts` into this format and delete those two files.
- Depends on changes 1 and 2.

### 5. Remove what will not be ported

Delete the following from `src/`, together with their tests and the text that names them.

| Item | Where |
| --- | --- |
| The `workspace`, `progress` and `cache` entries of `getConfigFilePaths` (`workspace.json`, `progress.json`, `api-cache.json`) | `src/config/paths.ts` |
| `NetworkError` and exit code 6 | `src/utils/errors.ts`, `src/cli/exit-codes.ts`, `AGENTS.md` |
| `ProblemProgress`, `SolutionMetrics` and their fields (`timeSpent`, `bestSolution`) | `src/types/global.ts` |
| Config fields `theme` and `autoSave` | `src/types/global.ts`, `src/config/types.ts`, `src/utils/validation.ts`, `src/cli/commands/config.ts`, `completions/`, `docs/user-guide.md` |
| `unarchiveProblem`, `listArchivedProblems`, `isArchived` | `src/core/workspace/archive.ts` |
| `logInfo`, `logError`, `logWarning`, `logDebug`, `logProgress`, `logErrorObject`, `exitWithErrorObject` | `src/utils/output.ts` |
| `exitWithCode`, `getExitCodeDescription` | `src/cli/exit-codes.ts` |
| `promptConfirm` | `src/cli/prompts.ts`, `docs/interactive-prompts.md` |
| `getCurrentConfig`, `updateConfiguration` | `src/config/manager.ts` |
| `escapeForAllContexts`, `escapeForContext`, `isSafeForAllContexts` | `src/core/problem/escaping.ts` |
| `getFileExtension`, `isPathInWorkspace` | `src/core/workspace/files.ts` |
| `clearWorkspacePathCache` and the `workspacePathCache` map it clears | `src/core/workspace/files.ts` |
| `validateWorkspace` | `src/core/workspace/manager.ts` |
| `combineValidationResults` | `src/utils/validation.ts` |
| The whole file `src/types/external.ts`, which nothing imports except the barrel `src/types/index.ts` | `src/types/`, `AGENTS.md` |

- Exit code 7 keeps its number.
- A config file that still holds `theme` or `autoSave` loads without error, `config set` refuses both keys with the usage exit code, and the fields are left out the next time the file is written. A test covers each of the three.
- This change alters what a user sees in the `config` command. Update the cases of change 4 that show the config in the same ticket.
- The methods of `ProblemManager` that add, update and remove a custom problem stay, although no command calls them. Loading custom problems from the data directory stays too.

### 6. Correct the layering

- Move `src/cli/env.ts` to `src/config/env.ts`. `src/cli/main.ts` imports it from there.
- Remove the imports of `src/config/paths.ts` from `src/core/`. The template directory, the workspace data directory and the custom problems directory become arguments, resolved by the callers in `src/cli/`.
- After this change the allowed directions are: `cli` may import `config`, `core`, `types` and `utils`; `config` may import `types` and `utils`; `core` may import `types`, `utils` and `src/data/problems.generated.ts`; `utils` may import `types`; `types` imports nothing from `src/`. Any file may import `src/version.ts`. `src/main.ts` may import anything.
- Add a test that reads the imports of every file in `src/` and fails on an import outside those directions.

### 7. Replace global state with a context value

- Add a `Context` type holding the loaded config, the resolved paths, the output options, the clock from change 2, the seed from change 1 and the prompt input.
- Build one `Context` in `src/cli/main.ts` and pass it to every command function.
- Remove the `configManager` instance, the `logger` instance, the `options` variable in `src/utils/output.ts` and the three variables in `src/cli/prompts.ts`. The code that used them takes what it needs from the `Context`.
- Update `AGENTS.md`: the command template, the config usage example and the output rules.
- Add a test that fails when a file in `src/` declares a module-level `let`, or a module-level `const` that holds a class instance, a `Map`, a `Set` or an empty array or object.
- Depends on changes 5 and 6.

### 8. Move bundled data to a top-level `data/` directory

- Move `src/data/problems/`, `src/data/templates/` and `src/data/workspace/` to `data/problems/`, `data/templates/` and `data/workspace/`.
- Keep the generated module at `src/data/problems.generated.ts`.
- Update `getDataRoot`, `scripts/generate-problems.ts`, the `build` script in `package.json`, the ignore entry in `biome.json`, `test/config-paths.test.ts`, `test/database.test.ts`, `test/core/problem/templates.integration.test.ts`, `AGENTS.md`, `README.md` and `docs/specs/learnings.md`.
- The test suite does not run the compiled binary, so this change is checked by hand before it is closed: `bun run build`, then `./scripts/smoke.sh "${PWD}/bin/algo-trainer"`. CI runs the same two steps.

### 9. Reorganise directories and remove barrel files

Give `src/` the module layout planned for the Rust program.

| From | To |
| --- | --- |
| `src/core/problem/database.ts`, `manager.ts`, `parser.ts`, `types.ts` | `src/problem/` |
| `src/core/problem/templates.ts`, `escaping.ts` | `src/template/` |
| `src/core/languages/` | `src/language/` |
| `src/core/workspace/` | `src/workspace/` |
| `src/core/runner.ts` | `src/runner/` |
| `src/utils/errors.ts` | `src/error.ts` |
| the `Context` type from change 7 | `src/context.ts` |

- `src/cli/`, `src/config/`, `src/types/` and the rest of `src/utils/` keep their names.
- Delete `src/core/mod.ts`, `src/core/problem/mod.ts`, `src/core/workspace/mod.ts` and `src/types/index.ts`, and import each name from the file that defines it. The two registry files stay.
- Mirror the moves under `test/`.
- Update the layering test from change 6: `problem`, `template`, `language`, `workspace` and `runner` take the place of `core`, and any file may import `src/error.ts`.
- Update the project structure, the critical files and the error handling sections of `AGENTS.md`.
- Depends on changes 6 and 7.

### 10. Convert the in-process tests

- For each test file under `test/` that calls TypeScript functions, list the behaviours it checks that a user can see from outside the program: output, exit code, written files.
- Add a case in the format of change 4 for each such behaviour that no case covers yet.
- Delete each in-process test whose every check is now held by a case or by the golden test of change 3.
- Keep an in-process test only for behaviour that cannot be seen from outside the program, and name that behaviour in the test description.
- Depends on changes 4 and 9.

### 11. Small changes

- Rename the two exported `resolveLanguage` functions in `src/cli/commands/challenge.ts` and `src/cli/commands/run.ts` so that each name says what it resolves.
- Add a `bin` entry to `package.json` that points at `src/main.ts`.
- Let `scripts/smoke.sh` take the expected version as an optional second argument, and read `src/version.ts` only when the argument is absent.
- Correct or remove every command example in `README.md` and `docs/` that names a command or flag that no longer exists. One is known: `algo-trainer some-command`.

### 12. Dead-code check in `verify`

- Add `fallow` as a development dependency.
- Change the entry points in `.fallowrc.json` to `src/main.ts` and `scripts/**/*.ts`, and run `fallow dead-code --production`.
- Clear what it reports as unused files, exports, types and dependencies, and as duplicate exports: delete what nothing uses, and remove the `export` keyword from what only its own file uses.
- Set the class-member check to `warn` in `.fallowrc.json`. It then prints its findings and does not fail. The owner decides at the end of the work whether it is turned off, kept as a warning, or made an error with suppressions. The custom problem methods of `ProblemManager` are not removed.
- Add the check to the `verify` script in `package.json` and as a step in `.github/workflows/ci.yaml`, which runs the checks one by one and does not call `verify`.
- Update the description of `verify` in `AGENTS.md`.
- Depends on changes 10 and 11. Before change 10, the in-process tests import the helpers this change stops exporting. Change 11 removes the duplicate export.

## Order

1. Change 1, seed.
2. Change 2, dates.
3. Change 3, golden files.
4. Change 4, process-level cases.
5. Change 5, removals.
6. Change 6, layering.
7. Change 7, context value.
8. Change 8, data directory.
9. Change 9, directories and barrel files.
10. Change 10, test conversion.
11. Change 11, small changes. These have no dependencies and can be done at any point before change 12.
12. Change 12, dead-code check.

Changes 3 and 4 come before the others on purpose. The golden files and the cases are the check that changes 6 to 10 do not alter behaviour, and that change 5 alters only the `config` command and exit code 6.

The in-process tests are converted last, so that they guard every structural change. The cost is accepted: changes 7 and 9 rewrite and move tests that change 10 then deletes.

## Follow-up outside this plan

- Custom problems: give the user a command to add, update and remove a custom problem, using the `ProblemManager` methods that exist for it. This is a feature, so it is tracked as its own ticket and is not part of this work.

## Done when

- `bun run verify` passes.
- The golden test covers all 64 problems in 3 styles.
- Every command and every exit code has a case under `test/cases/`, and the cases pass against the built binary through `AT_TEST_BINARY`.
- The layering test and the module state test pass with no exceptions listed.
- `fallow` runs in `verify` and in CI with `src/main.ts` and the scripts as its only entry points, and fails on nothing. The owner has decided what happens to its class-member check.
- No name in the removal table of change 5 appears in `src/`, `test/`, `completions/`, `AGENTS.md`, `README.md` or `docs/` outside `docs/specs/`.
