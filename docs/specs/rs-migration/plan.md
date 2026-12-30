# Rust migration plan

Status: draft, waiting for the owner's review. Nothing here is implemented. Open points are collected in [Open questions](#open-questions) and referred to in the text as Q1, Q2 and so on.

## Goal

Replace the TypeScript program with a Rust program that is one static executable, with no runtime to install.

The Rust program is built in this repository beside the TypeScript program. Users keep the TypeScript build until the Rust one is complete, and then the TypeScript source is deleted in one switch.

## Decisions taken

| Topic | Decision |
| --- | --- |
| Compatibility | Free redesign. The TypeScript version is a reference, not a contract. |
| Location | Same repository. The Rust code grows next to the TypeScript source, which is deleted at the end. |
| Cutover | Parallel build, one switch. |
| Harness contract | Not free to redesign. What a generated C++ project exchanges with the harness header stays byte for byte. |
| Custom problems | Loading them from the user's data directory stays. A command to add, update or remove them was dropped. |
| Exit codes | 0 to 5. Codes 6 (network) and 7 (permission) were removed in the preparation. |
| Config fields | `theme` and `autoSave` were removed in the preparation. An old file that holds them still loads. |
| Escaping | `*/` in a problem's text is escaped in solution files. Nothing else is escaped. |
| Release binaries for the Bun build | Not wanted. Whether the Rust build gets a release workflow is Q11. |

## Starting point

The preparation work is finished (see `docs/specs/done/rs-migration-prep/plan.md`). Checked on 2026-12-29 at commit `533ff6b`:

- `bun run verify` passes: type check, format and lint, dead-code check, and 658 tests in 31 files.
- The build and the smoke test of the binary pass.
- All 345 process-level cases pass against the built binary through `AT_TEST_BINARY`.
- CI passes on the same commit, including the steps that check the generated problem data and the golden files are current.

What the preparation left for this plan to build on:

- **Process-level cases.** 345 directories under `test/cases/`. Each names arguments, environment, standard input, setup steps, and the expected exit code, output and written files. A case names nothing from the source code. The format is in `test/cases/README.md`. 13 cases need `cmake`.
- **Golden files.** `test/golden/<style>/<slug>/` holds the generated directory of all 64 bundled problems in the 3 template styles, without the harness header.
- **Reproducible runs.** `AT_SEED` and `challenge --seed` fix the random pick. `SOURCE_DATE_EPOCH` fixes the clock. The seeded pick is defined as the first SplitMix64 output for the seed, modulo the number of candidates, so another implementation can give the same pick.
- **The module layout planned for Rust.** `src/` is split into `cli`, `config`, `problem`, `template`, `language`, `workspace`, `runner`, with `context.ts` and `error.ts` at the top. A test rejects an import of a higher layer, and another rejects state at module level.
- **One `Context` value** built in `main` and passed to every command: config, paths, logger, clock, seed, input.
- **Bundled data at the top level.** `data/problems/`, `data/templates/` and `data/workspace/` are outside `src/`.
- **Strict flags.** Each command declares its flags. An unknown flag, a blank text value and a wrong type are usage errors.
- **In-process tests only where no run of the program shows the behaviour.** 29 test files besides the case runner and the golden test.

Size of what is ported: 48 hand-written TypeScript files under `src/`, about 9,400 lines with comments. One third-party runtime package, `@std/cli`.

## Design principles

1. **One binary, no runtime.** A single executable with the problems, the templates and the workspace guide embedded.
2. **Synchronous code.** The program reads small files and starts `cmake` and the solution binary. No async runtime is needed.
3. **A core with no terminal and no ambient state.** The library half never prints, never exits, and never reads the environment, the clock or the current directory. The binary half does those and passes values in.
4. **Typed errors mapped to exit codes in one place.**
5. **Data checked at build time.** A malformed bundled problem fails the build, not a user's session.
6. **The cases and the golden files are the main safety net.** They run the binary and survive any internal change.
7. **Every difference from the TypeScript program is a recorded decision.** A case that changes is changed on purpose, with the reason noted.

## Repository layout

During the migration the TypeScript `src/` stays where it is, so the Rust code cannot use a root `src/`. A Cargo workspace with one package under `crates/` avoids the clash and needs no move at cutover (Q1).

```text
Cargo.toml                    workspace manifest, shared lints and profile
crates/
  algo-trainer/
    Cargo.toml                one package: library target and binary target
    build.rs                  validates and embeds data/
    src/
      main.rs                 parse arguments, build Context, run, map error to exit code
      lib.rs                  module tree
      error.rs                Error enum, exit code mapping
      context.rs              Context: config, paths, cwd, clock, seed, input
      cli/
        mod.rs
        args.rs               clap definitions: global flags, subcommands
        output.rs             stdout data, stderr messages, colour, emoji, verbosity
        prompt.rs             confirm, select, text; non-interactive fallbacks
        commands/
          challenge.rs  complete.rs  config.rs  hint.rs
          init.rs       list.rs      progress.rs  run.rs
      config/
        mod.rs                Config, defaults, load, merge, save
        env.rs                AT_* variables
        paths.rs              XDG directories
      problem/
        mod.rs
        model.rs              Problem, Example, Difficulty, Harness, OutputOrder
        catalog.rs            embedded problems plus the user's custom problems, indexed
        query.rs              filter, search, sort, seeded pick
      template/
        mod.rs
        render.rs             placeholder substitution, one pass
        lcformat.rs           values as the C++ harness reads them (input.txt, expected.txt)
      language/
        mod.rs                LanguageId enum, Language trait, registry
        cpp.rs                scaffold files, placeholders, build and run
      workspace/
        mod.rs
        layout.rs             directory and file names, path safety
        scaffold.rs           write a problem's files, overwrite policy
        metadata.rs           .problem.json
        notes.rs              NOTES.md
        archive.rs            move completed problems
        stats.rs              progress figures from metadata
      runner/
        mod.rs                build, run, time
        compare.rs            output comparison by order mode, diff
    tests/
      cases.rs                runs test/cases/ against the binary
      golden.rs               compares generated directories with test/golden/
data/                         as it is now
test/cases/  test/golden/     as they are now, shared by both programs until cutover (Q2)
completions/                  generated from the clap definitions (Q9)
```

### Why one package and not several crates

A separate core crate would enforce principle 3 at compile time. For a program of this size with one consumer that is more ceremony than benefit. The proposal is one package with a library target and a binary target, and a lint or a test that only `cli/` and `main.rs` touch the terminal, the environment and the process (Q3). Split out a core crate when a second front end appears.

## Layers and allowed dependencies

```text
main.rs
  cli/            (args, output, prompt, commands)
    context.rs
      workspace/  runner/
        template/
          language/
            problem/  config/
              error.rs
```

A module may use modules below it, never above. This is the list that `test/layering.test.ts` enforces on the TypeScript source today, with two differences: `types/` and `utils/` have no Rust counterpart (each type moves next to its owner, and the helpers are standard library calls), and `problem/` no longer imports a generated module, because the build embeds the data.

## From TypeScript modules to Rust modules

| TypeScript | Rust | Note |
| --- | --- | --- |
| `src/main.ts`, `src/cli/main.ts` | `main.rs`, `cli/args.rs` | clap replaces the hand-written parsing |
| `src/cli/flags.ts`, `src/cli/commands/mod.ts` | `cli/args.rs` | the per-command flag tables become the subcommand enum |
| `src/cli/commands/help.ts` | clap | generated help (Q8) |
| `src/cli/commands/*.ts` | `cli/commands/*.rs` | one file per command |
| `src/cli/commands/shared.ts` | `context.rs`, `cli/commands/mod.rs` | workspace and problem resolution |
| `src/cli/exit-codes.ts`, `src/error.ts` | `error.rs` | one enum, one mapping |
| `src/cli/prompts.ts`, `src/utils/input.ts` | `cli/prompt.rs` | |
| `src/utils/output.ts` | `cli/output.rs` | an `Output` value passed to commands |
| `src/context.ts` | `context.rs` | |
| `src/config/*` | `config/` | |
| `src/utils/clock.ts`, `src/utils/seed.ts` | `context.rs`, `problem/query.rs` | `main.rs` reads the variables; the pick keeps its algorithm (Q6) |
| `src/utils/fs.ts`, `src/utils/process.ts` | standard library | thin wrappers are not needed |
| `src/utils/validation.ts` | serde and type constructors | runtime shape checks become types |
| `src/types/global.ts` | `problem/model.rs`, `config/mod.rs`, `workspace/metadata.rs` | each type moves next to its owner |
| `src/problem/parser.ts`, `database.ts`, `manager.ts`, `types.ts` | `problem/` | parsing is serde; database and manager become catalog and query |
| `src/template/templates.ts` | `template/` | |
| `src/language/*` | `language/` | |
| `src/workspace/*` | `workspace/` | `folder-language.ts` goes to `layout.rs` |
| `src/runner/runner.ts` | `runner/` | |
| `src/data/problems.generated.ts`, `scripts/generate-problems.ts` | `build.rs` | the generation step and its CI check disappear |
| `scripts/generate-golden.ts` | a test mode or an `xtask` | Q2 |

## Key design points

### Context

```rust
pub struct Context {
    pub config: Config,
    pub paths: Paths,
    pub cwd: PathBuf,
    pub now: OffsetDateTime,
    pub seed: Option<u64>,
    pub input: Box<dyn BufRead>,
    pub output: Output,
}
```

`main.rs` builds it once from the arguments, the environment and the config file. Only `cli/` sees the whole value. Other modules take the single value they need, as the TypeScript code does now.

### Errors and exit codes

One `Error` enum with a variant per failure class: usage (2), config (3), workspace (4), problem (5), and anything else (1). Each variant carries its message and context. `main.rs` prints it once and maps it to an exit code. The numbers stay as they are (Q5).

### Command line

clap with derive macros: the global flags (`--help`, `--version`, `--verbose`, `--quiet`, `--no-color`, `--no-emoji`, `--config`), one subcommand enum, and environment bindings for the `AT_*` variables. Unknown flags are errors, as now. Precedence stays: flag, then environment, then config file, then default.

clap reports a usage error with its own wording and its own layout of the help text. Cases that record the present help text and usage messages change (Q8).

A redesign opportunity: give every command that prints data a `--json` flag with a stable shape (Q12). The rule that data goes to stdout and messages to stderr stays.

### Configuration and state

- The config file stays under the XDG config directory. XDG paths are used on every platform, as now, which rules out crates that switch to platform-native directories on macOS.
- The stored `version` field has no behaviour behind it. Drop it, or keep it for a future format change (Q4).
- Progress is derived from each problem's `.problem.json`, as now. There is no separate state file.
- The two items in `TODO.md` are built in Rust only: environment variables and path expansion in the config file, and a variable that overrides the config file path. The second may exist already as `AT_CONFIG_PATH` (Q13).

### Problems

`Problem` is a serde struct with enums for difficulty, harness kind and output order. `build.rs` parses every file under `data/problems/` and fails the build on an error, a duplicate slug or a missing signature for a supported language. That replaces `generate-problems`, the generated module, the CI freshness check and `test/problem/signatures.test.ts`. The user's custom problems directory is still read at run time and reported with normal errors.

### Templates and the harness contract

The template syntax is plain `{{NAME}}` substitution. Keep it, with a small hand-written renderer that replaces every placeholder in one pass, so that inserted text is never searched again. The template files move unchanged.

The contract that is not free to redesign is what the generated C++ project exchanges with the harness header (`leetcode.hpp`, owned by the separate `leetcode-cpp-harness` project): the format of `input.txt` and `expected.txt`, the `run` call in the solution, `CMakeLists.txt`, and the result format the runner compares. The golden files guard this for every bundled problem.

### Languages

```rust
pub trait Language {
    fn id(&self) -> LanguageId;
    fn scaffold(&self, problem: &Problem, style: TemplateStyle) -> Result<Vec<ScaffoldFile>>;
    fn run(&self, request: &RunRequest) -> Result<RunOutcome>;
}
```

`LanguageId` is an enum, so a new practice language is a new variant and the compiler lists every place that must handle it. With one language today, a trait may be more than is needed; a plain `match` on the enum is the smaller option (Q14).

### Runner

`std::process::Command` for `cmake` and the solution binary. A child killed by a signal reports `128 + signal`, as now. Comparison and diff are pure functions over strings.

### Behaviour that differs between JavaScript and Rust

`rust-anything analyze --whole-app` (version 6.4.1) was run again on a copy of commit `533ff6b` on 2026-12-29. It read 51 source files (49 under `src/`, 2 under `scripts/`; 6,128 lines without comments and blank lines) and reported these classes. Each is a place where a straight port gives different output. The counts are the tool's, and the lines named below were read to check them.

| Class | Sites | What to do |
| --- | ---: | --- |
| String offsets and slicing | 43 | JavaScript counts UTF-16 units, Rust counts bytes. 17 sites are in `src/cli/`, 11 in `src/template/`. Matters where text is truncated or padded: the problem summary, the tables. Test with non-ASCII text. |
| Ordered maps and object keys | 27 | Use an ordered map, or sort on output. |
| JSON round trips | 20 | Key order, number formatting and indentation of `.problem.json`, the config file and `list --json`. |
| Number semantics | 11 | Includes the 64-bit arithmetic of the seeded pick, which Rust does natively with `u64`. Check number parsing and printing elsewhere. |
| Date parsing | 10 | `SOURCE_DATE_EPOCH`, the archive suffix, and the dates in problem files and their validation. |
| Regular expressions | 6 | Every one uses `\d` or `\w`, which match only ASCII in JavaScript and any Unicode digit or word character in the Rust `regex` crate by default. Write `[0-9]`, or parse without a regular expression. They guard seeds, the epoch, numeric flags and problem ids. |
| Locale-aware text | 2 | `progress` sorts categories with `localeCompare`. Choose the comparison on purpose (Q7 covers the output it produces). |

The classes the redesign removes by construction are not listed: promises (273 sites), exceptions (156), state outside the arguments (33), runtime shape checks (21), class inheritance (8).

The same run reported that 28 of 111 exports could cross a function-level bridge as declared, which is the measure of how badly the tool's main workflow fits (see below).

## Behaviour contract and method

The cases under `test/cases/` and the golden files under `test/golden/` are the acceptance suite of the Rust program. The redesign changes cases on purpose, one decision at a time.

### Run the cases against the Rust binary from the first day

`test/cases.test.ts` already runs every case against the program named by `AT_TEST_BINARY`. Pointed at the Rust binary, it gives a pass and fail list with no new code. A Rust runner for the same format (`tests/cases.rs`) is written before cutover, because the Bun runner is deleted then (Q2).

### Triage of the cases

Go through the cases once, command by command, as each command is built. Sort each case into one of three groups:

| Group | Meaning | Action |
| --- | --- | --- |
| Keep | The redesign keeps this behaviour | the Rust program must pass it unchanged |
| Change | The redesign changes it on purpose | record it again from the Rust program, note why |
| Drop | The feature or the input is gone | delete the case, note why |

Expected groups:

- The generated project files and `.problem.json` content: keep.
- Exit codes: keep.
- What is written to stdout as data: keep, unless Q12 changes it.
- Help text and usage errors: change, because clap words them (Q8).
- Other stderr messages: keep the wording, or compare less strictly (Q7).

A changed case is recorded while both programs exist, so the difference between the two recordings can be read. The note for each change or drop goes in one list in this spec directory.

### Golden files

A Rust test generates all 64 problems in the 3 styles with the fixed clock and compares each file with `test/golden/`. It also fails when a golden file has no generated counterpart, and when the header written to a problem directory differs from the bundled one. No golden file is expected to change during the migration. One that does is a defect, or a decision recorded like a changed case.

### In-process tests

The 29 TypeScript test files that remain are kept for what no run of the program shows, or check the repository's own data and files. Before cutover, go through them: each becomes a Rust unit test next to the code, or is dropped because the Rust type system makes the checked state impossible (most of `test/utils/validation.test.ts`), or because it checks the TypeScript source itself (`test/layering.test.ts`, `test/module-state.test.ts`).

### Role of Rust Anything

Rust Anything ports one function at a time behind a bridge and proves the Rust function returns what the original returned. That does not fit: function boundaries are meant to change, and there is never a hybrid program to ship. Its whole-app recording does fit, as a second and independent set of inputs beside the project's own cases.

The recording was run again on 2026-12-29, on a copy of commit `533ff6b`, with version 6.4.1 and the network blocked for the tool and for the CLI:

| Attempt | Result |
| --- | --- |
| No seed, no fixed clock | Refused: two runs of `challenge` differed. |
| `AT_SEED=7` and `SOURCE_DATE_EPOCH` set, one config directory for all runs | Refused: one `challenge` case still differed between the two passes, because earlier cases had changed the shared config. |
| The same, with the CLI started through a wrapper that gives every run its own `HOME` and `XDG_*_HOME` | Recorded, in about 11 seconds. |

What the third attempt recorded:

- 389 cases: 89 taken from command examples in the documentation and 300 trap inputs the tool generates (arguments with accented characters and spaces, empty values, wrong types). It generated 546 traps and dropped 246.
- Exit codes: 114 cases with code 0, 115 with 2, 6 with 3, 97 with 4, 57 with 5. No case ended with code 1, so none of the 300 trap inputs crashes the TypeScript program. Before the preparation, 7 cases did.
- Traps by command: `challenge` 89, `config` 59, `list` 44, `hint` 36, `run` 29, `complete` 27, `init` 10, and 6 for a `test` command that does not exist. None for `progress`.
- 26 of the 89 examples fail. 22 fail with code 4 or 5 because each run starts with no workspace, so `hint`, `complete`, `progress` and `run` have nothing to work on. 4 fail with code 2 because they come from an idea document under `docs/wip/` that describes commands and flags never built. No example in the user documentation is stale.
- No wildcard was needed: no line differed between the two passes. One file has timestamps replaced by the normalizer (`list --json`).
- Two `challenge` cases print a line that holds only `...`, which the case format reads as "any lines". The tool accepted them because both passes agreed.
- The inventory (`rust-anything obligations`) still lists no commands and no flags: 157 exports, 109 error paths and 9 environment variables. It cannot read the flag tables in `src/cli/flags.ts`.

What this means for the plan (Q10):

- **The trap inputs are a cheap extra check.** Replaying the recording against the Rust binary shows crashes and exit code differences on 300 inputs that nobody wrote by hand. It needs the same wrapper, and stderr compared by status only, because the redesign rewords messages.
- **The examples add little.** They run in isolation, so they cover less than the project's own cases, which prepare a workspace first.
- **Nothing from the tool is committed.** The recording takes seconds and can be made again from the TypeScript program at any commit before cutover. After cutover it cannot, so the last recording is made just before.

The tool's spec gate (`spec approve`, `spec check`) is not proposed: `cargo test` with the cases is the gate, with no dependency on the tool.

Still not verified: `app replay` needs a Rust binary and was not run. `app handoff` and the spec commands were read from their help text only. The analysis, the inventory and the recording all work with the network blocked; whether the tool would send anything when the network is open was not checked.

## Candidate crates

To be confirmed when the work starts. Versions are not pinned here.

| Need | Candidate |
| --- | --- |
| Arguments, help, environment binding | `clap` (derive, env) |
| Completions | `clap_complete` |
| JSON, config | `serde`, `serde_json` with preserved key order |
| Case files | `toml` (test only) |
| Errors | `thiserror` |
| Embedded data | `include_dir`, or `build.rs` writing a table |
| Time | `time` or `jiff` |
| Seeded pick | none: SplitMix64 is a few lines |
| Unseeded pick | `fastrand`, or the system's random source |
| Colour | `anstream` and `anstyle` (what clap uses) |
| Prompts | standard input directly |
| Diff | `similar`, if the diff output changes (Q15) |
| Tests | `tempfile` |

## Testing and checks

| Layer | What | Where |
| --- | --- | --- |
| Unit | pure modules: query, render, lcformat, compare, config merge | next to the code |
| Golden | generated files for every problem and style | `test/golden/` |
| Cases | arguments, exit code, stdout, stderr and files written | `test/cases/` |
| End to end | scaffold, build with cmake, run, compare | the cases that need `cmake`, skipped without it |
| Smoke | `scripts/smoke.sh` against the release binary | CI; it already takes a binary path and an expected version |

Checks for every change to the Rust code: `cargo fmt --check`, `cargo clippy` with warnings as errors, `cargo test`. They run beside `bun run verify` until cutover and become the new `verify` after it.

## Build order

Each step ends with a working command and with the cases of that command triaged.

| Step | Build | Result |
| --- | --- | --- |
| 0 | Workspace, lints, CI job beside the TypeScript one, binary with `--version` and `--help`, the case runner pointed at it | skeleton; the global flag cases triaged |
| 1 | `error`, `problem/` with embedded data and `build.rs` | `list` |
| 2 | `config/`, `context`, `cli/output` | `config`, and the environment cases |
| 3 | `template/`, `language/`, `workspace/layout` and `scaffold`; the golden test | `init`, `challenge` |
| 4 | `workspace/metadata`, `notes`, `stats`, `archive`, `cli/prompt` | `hint`, `progress`, `complete` |
| 5 | `runner/` | `run` |
| 6 | Rust case runner, unit tests from the in-process tests, completions, documentation | feature complete |
| 7 | Cutover | Rust only |

## Cutover

One change, made when every case is in the keep group and passes, or has a noted decision:

- Delete `src/`, the TypeScript tests and helpers under `test/`, `scripts/generate-problems.ts`, `scripts/generate-golden.ts`, and the Bun, Biome, fallow and TypeScript config files.
- Keep `data/`, `test/cases/`, `test/golden/` (or move them, Q2) and `scripts/smoke.sh`, which then reads the version from `Cargo.toml`.
- Rewrite `AGENTS.md`, `README.md`, the files under `docs/` that describe the build and the checks, and the CI workflows.
- Decide what happens to a user's existing workspace and config file. If the formats stay readable, nothing. If not, a migration path with its own cases (Q4).

## Costs and risks

- **Cases that fix wording slow the redesign.** Every reworded message is a changed case. Q7 decides how much of stderr is a contract.
- **A case compares only what it lists.** A file the program writes is checked only if it exists under `out/`. The Rust program can write a wrong file that no case lists.
- **`run` needs a C++ toolchain.** 13 cases depend on `cmake` and a compiler. They compare only the exit code and the listed lines, because compiler output differs between machines.
- **The completions change.** Generated completions offer different values from the hand-written ones, and `test/completions.test.ts` has no generated counterpart. The fish file has never had a syntax check on the machine the preparation ran on.
- **The header is a copy.** `data/templates/cpp/_shared/leetcode.hpp` is owned by another project. The migration does not change that, and must not edit it.

## Open questions

Each has a recommendation. None is settled.

1. **Package location.** `crates/algo-trainer/` in a Cargo workspace, or a single package at the repository root with the source in a directory that does not clash (for example `rust/src/` set as the library and binary path) that moves to `src/` at cutover? Recommendation: `crates/algo-trainer/`, no move at cutover.
2. **Where the cases and golden files live, and what runs them.** Stay at `test/cases/` and `test/golden/` with a Rust runner that reads the same `case.toml` format, or convert to a Rust test tool's own format (such as `trycmd`) under the package's `tests/`? And what replaces `AT_CASES_UPDATE=1` and `generate-golden`: an environment variable read by the Rust tests, or an `xtask` command? Recommendation: keep the directories and the format, write a Rust runner, keep the same update variable.
3. **Enforcing the core rule.** A clippy `disallowed_methods` list for `std::env`, `std::process::exit` and printing outside `cli/` and `main.rs`, a test that reads the source as the layering test does now, or review only? Recommendation: the clippy list.
4. **Formats a user already has on disk.** Do the config file (JSON, with a `version` field), the workspace layout (`problems/`, `completed/`) and `.problem.json` stay readable as they are? Recommendation: yes, all three stay; keep JSON; keep reading `version` and stop requiring it.
5. **Exit code numbers.** Keep 0 to 5 as they are? Recommendation: yes.
6. **The seeded pick.** Keep SplitMix64 so that the cases with `AT_SEED=7` pick the same problems, or pick differently and record those cases again? Recommendation: keep it. It also depends on the order of the candidate list, which must then match too.
7. **How much of stderr is a contract.** Keep every message word for word, including emoji and colour rules, or compare stderr less strictly in the cases (for example only listed lines)? Recommendation: keep the wording where the Rust program writes the message itself, and change only what clap writes.
8. **Help text.** Accept clap's generated help and usage errors and record those cases again, or write the help by hand to match the present text? Recommendation: accept clap's, with the examples and the environment variable list added through its `after_help` text.
9. **Completions.** Generate them with `clap_complete` at build time and commit the three files, generate them at run time with a `completions <shell>` command, or keep the hand-written files? Recommendation: a `completions <shell>` command, and no committed files.
10. **Rust Anything.** Replay the trap inputs against the Rust binary, or not use the tool at all? Recommendation: replay them at steps 3 and 6, from a recording made just before each; nothing from the tool is committed.
11. **Releases.** A release workflow with prebuilt binaries was declined for the Bun build. Does the Rust build get one, and for which targets (Linux, macOS, Windows; x64, arm64)? What is the minimum supported Rust version? Recommendation: decide after step 6; until then build from source, on the stable toolchain.
12. **`--json` output.** Add it to the commands that print data (`list`, `progress`, `config list`, `hint`)? Recommendation: not in the migration. Add it after cutover as its own feature, so that no case changes for it.
13. **The `TODO.md` items.** Is "a variable that overrides the config file path" already done by `AT_CONFIG_PATH`? And are environment variables and path expansion in the config file built during the migration or after cutover? Recommendation: treat the first as done, and build the second after cutover.
14. **Language abstraction.** A `Language` trait, or an enum with `match`? Recommendation: the enum, until a second practice language exists.
15. **Improvements during the port.** The diff of `run` compares line by line by index. Is a real line diff made during the migration (changed cases), or after? More generally: are behaviour improvements allowed during the port, or is the port finished first? Recommendation: port first, improve after cutover.
16. **Emoji and colour preferences.** Keep `useEmoji` and `useColors` as config fields, or only as flags and environment variables? Recommendation: keep them, since Q4 keeps the file readable.
17. **Version number.** Does the Rust program continue from `0.0.1` or start at a new number? Recommendation: `0.1.0` at cutover.
18. **How the work is tracked.** One epic with a ticket per build step and a gate for the owner before cutover, as the preparation did? Recommendation: yes.

## Done when

- `cargo fmt --check`, `cargo clippy` and `cargo test` pass, in CI too.
- Every case under `test/cases/` passes against the Rust binary, and every changed or dropped case has a note.
- The golden test passes for all 64 problems in 3 styles with no golden file changed.
- The smoke test passes against the release binary.
- A workspace and a config file written by the TypeScript program work with the Rust program, or the migration path has cases (Q4).
- No TypeScript, Bun, Biome or fallow file remains, and `AGENTS.md`, `README.md` and `docs/` describe the Rust build.
