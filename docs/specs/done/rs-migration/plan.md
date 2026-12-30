# Rust migration plan

Status: final, agreed with the owner on 2026-12-30. Done: the cutover was made on 2026-12-30.

## Goal

Replace the TypeScript program with a Rust program that is one executable, with no runtime to install.

The Rust program is built in this repository beside the TypeScript program. Users keep the TypeScript build until the Rust one is complete. Then the TypeScript source is deleted in one switch, the cutover.

## Rules

The port comes first, and improvements come after the cutover.

- **The internals are free to change.** The TypeScript source is a reference for behaviour, not for structure.
- **The behaviour is not free to change.** What a user can see from outside the program stays as it is: output on both streams word for word, exit codes, written files, and the files the program reads. A difference from the TypeScript program is a defect, with the three exceptions below.
- **Exception 1: the command-line surface that clap produces.** Help text, usage errors and the conventions listed under [Command line](#command-line) follow clap. That includes five kinds of input that the TypeScript parser accepted by accident and clap rejects. A usage error still exits with code 2.
- **Exception 2: the timestamp in the detail line of an unexpected error.** The TypeScript program prints it as JavaScript's `Date.toString()` does, in the local time zone with the zone's long name. The Rust program prints RFC 3339 in UTC, for example `timestamp: 2026-01-01T00:00:00Z`.
- **Exception 3: text that comes from the runtime.** Where a message embeds an operating-system error or a JSON syntax error, that part is worded by the Rust standard library and `serde_json`, not by Node and the JavaScript engine. The program's own part of the message does not change.
- **The harness contract is fixed byte for byte.** This is what a generated C++ project exchanges with the harness header: `input.txt`, `expected.txt`, the `run` call in the solution, and `CMakeLists.txt`.
- **No new features during the port**, apart from the `completions` command that replaces the completion files. Everything else waits (see [After the cutover](#after-the-cutover)).
- **Each step leaves both programs working.** `bun run verify` keeps passing until the cutover.

## Starting point

The preparation work is finished (see `docs/specs/done/rs-migration-prep/plan.md`). Checked on 2026-12-29 at commit `533ff6b`:

- `bun run verify` passes: type check, format and lint, dead-code check, and 658 tests in 31 files.
- The build and the smoke test of the binary pass.
- All 345 process-level cases pass against the built binary through `AT_TEST_BINARY`.
- CI passes on the same commit.

What the preparation left for this plan to build on:

- **Process-level cases.** 345 directories under `test/cases/`. Each names arguments, environment, standard input, setup steps, and the expected exit code, output and written files. A case names nothing from the source code. The format is in `test/cases/README.md`. 13 cases need `cmake`.
- **Golden files.** `test/golden/<style>/<slug>/` holds the generated directory of all 64 bundled problems in the 3 template styles, without the harness header.
- **Reproducible runs.** `AT_SEED` and `challenge --seed` fix the random pick. `SOURCE_DATE_EPOCH` fixes the clock.
- **The module layout planned for Rust.** `src/` is split into `cli`, `config`, `problem`, `template`, `language`, `workspace`, `runner`, with `context.ts` and `error.ts` at the top. A test rejects an import of a higher layer, and another rejects state at module level.
- **One `Context` value** built in `main` and passed to every command.
- **Bundled data at the top level**, in `data/problems/`, `data/templates/` and `data/workspace/`.
- **Strict flags.** Each command declares its flags. An unknown flag, a blank text value and a wrong type are usage errors.

Size of what is ported: 48 hand-written TypeScript files under `src/`, and one third-party runtime package, `@std/cli`.

## Design principles

1. **One binary, no runtime.** A single executable with the problems, the templates and the workspace guide embedded.
2. **Synchronous code.** The program reads small files and starts `cmake` and the solution binary. No async runtime is needed.
3. **A core with no terminal and no ambient state.** Outside `main.rs` and `cli/`, no code prints, exits, or reads the environment, the clock or the current directory. Those values are passed in.
4. **Typed errors mapped to exit codes in one place.**
5. **Data checked at build time.** A malformed bundled problem fails the build, not a user's session.
6. **The cases and the golden files are the acceptance suite.** They run the binary and survive any internal change.

## Repository layout

The Rust package lives at `crates/algo-trainer/` in a Cargo workspace, during the migration and after it. The TypeScript `src/` keeps the root until the cutover, and nothing of the Rust source moves then.

```text
Cargo.toml                    workspace manifest, shared lints and profile
rust-toolchain.toml           the pinned stable toolchain
clippy.toml                   the banned calls of principle 3
crates/
  problem-model/
    Cargo.toml                the types of a bundled problem, and nothing else
    src/lib.rs                Problem, Example, Difficulty, Harness, OutputOrder, LanguageId, parse and check
  algo-trainer/
    Cargo.toml                the program: library target and binary target
    build.rs                  validates and embeds data/
    src/
      main.rs                 parse arguments, build Context, run, map error to exit code
      lib.rs                  module tree
      error.rs                Error enum, exit code mapping
      context.rs              Context: config, paths, cwd, clock, seed, input, output
      cli/
        mod.rs
        args.rs               clap definitions: global flags, subcommands
        output.rs             stdout data, stderr messages, colour, emoji, verbosity
        prompt.rs             confirm, select, text; non-interactive fallbacks
        commands/
          challenge.rs  complete.rs  completions.rs  config.rs  hint.rs
          init.rs       list.rs      progress.rs     run.rs
      config/
        mod.rs                Config, defaults, load, merge, save
        env.rs                AT_* variables
        paths.rs              XDG directories
      problem/
        mod.rs
        model.rs              re-exports the types of problem-model
        catalog.rs            embedded problems plus the user's custom problems, indexed
        query.rs              filter, search, sort, seeded pick
      template/
        mod.rs
        render.rs             placeholder substitution, one pass
        lcformat.rs           values as the C++ harness reads them (input.txt, expected.txt)
      language/
        mod.rs                Language trait, and the definition of each LanguageId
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
      cases.rs                runs the cases against the binary
      golden.rs               compares generated directories with the golden files
      layering.rs             checks the layer order of src/
data/                         as it is now
test/cases/  test/golden/     as they are now, until the cutover
```

At the cutover, `test/cases/` and `test/golden/` move to `crates/algo-trainer/tests/cases/` and `crates/algo-trainer/tests/golden/`. Their format does not change.

The program is one package with a library target and a binary target. A separate core crate would enforce principle 3 at compile time, but for a program of this size with one consumer that is more ceremony than benefit. A core crate is split out when a second front end appears.

The second package, `problem-model`, exists for one reason: a build script cannot use the code of its own package. `build.rs` and the program both depend on it, so the bundled problems are parsed and checked at build time with the same types the program uses.

## Layers and how they are enforced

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

A module may use modules below it, never above. This is the order that `test/layering.test.ts` enforces on the TypeScript source today, with two differences: `types/` and `utils/` have no Rust counterpart (each type moves next to its owner, and the helpers are standard library calls), and `problem/` no longer imports a generated module, because the build embeds the data.

Two checks hold the structure:

- **Effects.** `clippy.toml` bans reading the environment, the current directory and the system clock, exiting the process, and the print macros. `main.rs` and `cli/` allow them with an attribute at the top of the module. The check runs in the lint step of every change.
- **Layer order.** `tests/layering.rs` reads the `use crate::` paths of every source file and fails on one that points to a higher layer. Rust does not stop modules of one package from importing each other in any direction, so this needs a test.

## From TypeScript modules to Rust modules

| TypeScript | Rust | Note |
| --- | --- | --- |
| `src/main.ts`, `src/cli/main.ts` | `main.rs`, `cli/args.rs` | clap replaces the hand-written parsing |
| `src/cli/flags.ts`, `src/cli/commands/mod.ts` | `cli/args.rs` | the per-command flag tables become the subcommand enum |
| `src/cli/commands/help.ts` | clap | generated help |
| `src/cli/commands/*.ts` | `cli/commands/*.rs` | one file per command |
| `src/cli/commands/shared.ts` | `context.rs`, `cli/commands/mod.rs` | workspace and problem resolution |
| `src/cli/exit-codes.ts`, `src/error.ts` | `error.rs` | one enum, one mapping |
| `src/cli/prompts.ts`, `src/utils/input.ts` | `cli/prompt.rs` | |
| `src/utils/output.ts` | `cli/output.rs` | an `Output` value passed to commands |
| `src/context.ts` | `context.rs` | |
| `src/config/*` | `config/` | |
| `src/utils/clock.ts`, `src/utils/seed.ts` | `main.rs`, `problem/query.rs` | `main.rs` reads the variables; the pick keeps its algorithm |
| `src/utils/fs.ts`, `src/utils/process.ts` | standard library | thin wrappers are not needed |
| `src/utils/validation.ts` | serde and type constructors | runtime shape checks become types |
| `src/types/global.ts` | `problem/model.rs`, `config/mod.rs`, `workspace/metadata.rs` | each type moves next to its owner |
| `src/problem/parser.ts`, `database.ts`, `manager.ts`, `types.ts` | `problem/` | parsing is serde; database and manager become catalog and query |
| `src/template/templates.ts` | `template/` | |
| `src/language/*` | `language/` | |
| `src/workspace/*` | `workspace/` | `folder-language.ts` goes to `layout.rs` |
| `src/runner/runner.ts` | `runner/` | |
| `src/data/problems.generated.ts`, `scripts/generate-problems.ts` | `build.rs` | the generation step and its CI check disappear |
| `scripts/generate-golden.ts` | `tests/golden.rs` in update mode | |
| `completions/*`, `test/completions.test.ts` | the `completions` command | |

## Design

### Context

```rust
pub struct Context {
    pub config: Config,
    pub paths: Paths,
    pub cwd: PathBuf,
    pub now: Timestamp,
    pub seed: Option<u64>,
    pub input: Box<dyn BufRead>,
    pub output: Output,
}
```

`main.rs` builds it once from the arguments, the environment and the config file. Only `cli/` sees the whole value. Other modules take the single value they need, as the TypeScript code does now.

### Errors and exit codes

One `Error` enum with a variant per failure class: usage (2), config (3), workspace (4), problem (5), and anything else (1). Each variant carries its message and context. `main.rs` prints it once and maps it to an exit code. The numbers stay as they are.

The detail line of an unexpected error keeps its fields (`operation`, `timestamp`, `platform`, `version` and the ones a call adds). The timestamp is RFC 3339 in UTC (exception 2), and the platform keeps Node's names, such as `darwin` and `linux`.

### Command line

clap with derive macros defines the global flags and one subcommand enum. clap's conventions are taken as they come:

| Point | TypeScript program | Rust program |
| --- | --- | --- |
| Help text and usage errors | written by hand | generated by clap, in clap's wording and layout |
| Where `--help` is printed | stderr | stdout |
| Short flag for the version | `-v` | `-V`. `-v` is not a flag, and is left free |
| A `help` command | none | `algo-trainer help [command]` |
| Usage error exit code | 2 | 2 |
| Unknown flags | rejected | rejected |
| Extra positional arguments (`list extra more`) | ignored | rejected |
| A value on a boolean flag (`--json=false`) | accepted | rejected |
| The positive form of `--no-color`, `--no-emoji`, `--no-build`, `--no-diff` | accepted (`--color`, and so on) | rejected: only the `--no-` form exists |
| A flag of a command before the command (`--json list`) | accepted | rejected: only global flags may stand first |
| An invalid `--difficulty` when a positional argument wins (`challenge easy -d bogus`) | ignored | rejected |
| A flag given twice | the last value counts | the last value counts |

Around that:

- The global flags are `--help` (`-h`), `--version` (`-V`), `--verbose`, `--quiet`, `--no-color`, `--no-emoji` and `--config`.
- The examples and the list of environment variables that the help shows today are kept, through clap's additional help text.
- A check of a flag's value that the TypeScript program makes inside a command (for example that `--limit` is a whole number from 1) moves into the clap definition. The input is still rejected with exit code 2; the message is clap's.
- The `AT_*` variables and `SOURCE_DATE_EPOCH` are read by the program's own code in `config/env.rs` and `main.rs`, not through clap's environment binding. Their warnings and errors keep today's wording.
- Precedence stays: flag, then environment, then config file, then default.
- Every message that the program writes itself, as opposed to clap, matches the TypeScript text word for word, with the same emoji and colour rules.
- The words of today's help carry over: every flag keeps its description and every command keeps its examples. Only the layout is clap's.

### Completions

A new command, `algo-trainer completions <shell>`, prints the completion script for bash, zsh or fish, generated from the clap definitions with `clap_complete`. The three files under `completions/` and the test that keeps them in step are deleted at the cutover, and `docs/shell-completions.md` is rewritten around the command. Nothing is lost: today's files complete flags and fixed value lists, not problem slugs.

### Configuration and state

- The config file keeps its location under the XDG config directory, its JSON format and its fields, including `preferences.useEmoji` and `preferences.useColors`. XDG paths are used on every platform, which rules out crates that switch to platform-native directories on macOS.
- The `version` field is read and never checked, and a save keeps the value that the file holds, as now. Only a new file and `config reset` get the running version.
- A file that still holds a removed field (`theme`, `autoSave`) loads, and the field is left out on the next save, as now.
- `AT_CONFIG_PATH` and `--config` override the file's location, as now.
- Progress is derived from each problem's `.problem.json`. There is no separate state file.
- The workspace layout (`problems/`, `completed/`, `.problem.json`, `NOTES.md`) does not change. A workspace and a config file written by the TypeScript program work with the Rust program, and no migration step exists.

### Problems

`Problem` is a serde struct with enums for difficulty, harness kind and output order. `build.rs` parses every file under `data/problems/` and fails the build on an error, a duplicate slug or a missing signature for a supported language. That replaces `generate-problems`, the generated module, the CI freshness check and `test/problem/signatures.test.ts`.

The user's custom problems directory is read at run time and reported with the same errors as now. There is no command to add, update or remove a custom problem.

The seeded pick keeps its definition: the first SplitMix64 output for the seed, modulo the number of candidates, over the candidate list in the same order. The cases run with `AT_SEED=7` and expect the same problems.

### Templates and the harness contract

The template syntax is plain `{{NAME}}` substitution. A small hand-written renderer replaces every placeholder in one pass, so that inserted text is never searched again. The template files do not change. `*/` in a problem's text is escaped in solution files, and nothing else is escaped, as now.

The header `leetcode.hpp` is a copy owned by the separate `leetcode-cpp-harness` project. The migration does not edit it.

### Languages

The language has two parts: an enum for its identity and a trait for its behaviour.

```rust
// problem-model
pub enum LanguageId { Cpp }

// language/
pub trait Language {
    fn scaffold(&self, problem: &Problem, style: TemplateStyle) -> Result<Vec<ScaffoldFile>>;
    fn run(&self, request: &RunRequest) -> Result<RunOutcome>;
}

pub fn definition(id: LanguageId) -> &'static dyn Language {
    match id {
        LanguageId::Cpp => &cpp::Cpp,
    }
}
```

The enum lives in `problem-model`, not in `language/`, for two reasons: the build script checks that each bundled problem has a signature for every language, and `config/` holds a `LanguageId` while sitting below `language/` in the layer order.

The config field and the `--language` flag hold a `LanguageId`, so the compiler checks them. A new practice language is a new variant, which fails the build until `definition` maps it, and one new file that implements the trait.

### Runner

`std::process::Command` starts `cmake` and the solution binary. A child killed by a signal reports `128 + signal`, as now. Comparison and diff are pure functions over strings. The diff stays as it is, line by line by index.

### Behaviour that differs between JavaScript and Rust

`rust-anything analyze --whole-app` (version 6.4.1) was run on a copy of commit `533ff6b` on 2026-12-29. It read 51 source files (49 under `src/`, 2 under `scripts/`; 6,128 lines without comments and blank lines) and reported these classes. Each is a place where a straight port gives different output. The counts are the tool's.

| Class | Sites | What to do |
| --- | ---: | --- |
| String offsets and slicing | 43 | JavaScript counts UTF-16 units, Rust counts bytes. 17 sites are in `src/cli/`, 11 in `src/template/`. Matters where text is truncated or padded: the problem summary, the tables. Test with non-ASCII text. |
| Ordered maps and object keys | 27 | Use an ordered map, or sort on output. |
| JSON round trips | 20 | Key order, number formatting and indentation of `.problem.json`, the config file and `list --json`. |
| Number semantics | 11 | Includes the 64-bit arithmetic of the seeded pick, which Rust does natively with `u64`. Check number parsing and printing elsewhere. |
| Date parsing | 10 | `SOURCE_DATE_EPOCH`, the archive suffix, and the dates in problem files and their validation. |
| Regular expressions | 6 | Every one uses `\d` or `\w`, which match only ASCII in JavaScript and any Unicode digit or word character in the Rust `regex` crate by default. Write `[0-9]`, or parse without a regular expression. They guard seeds, the epoch, numeric flags and problem ids. |
| Locale-aware text | 2 | `progress` sorts categories with `localeCompare`. The Rust program sorts by UTF-16 code units, which gives the same order for the 37 bundled tags. A custom tag with a capital or an accented letter may sort differently; this is a known difference. |

The classes the redesign removes by construction are not listed: promises (273 sites), exceptions (156), state outside the arguments (33), runtime shape checks (21), class inheritance (8).

## Acceptance suite and method

### The cases run against the Rust binary from the first day

`test/cases.test.ts` already runs every case against the program named by `AT_TEST_BINARY`. Pointed at the Rust binary, it gives a pass and fail list with no new code. Step 6 adds `tests/cases.rs`, a Rust runner for the same `case.toml` format, because the Bun runner is deleted at the cutover. `AT_CASES_UPDATE=1` records the actual output as the expected output in both runners.

### Every case is in one of two groups

| Group | Which cases | Action |
| --- | --- | --- |
| Keep | Everything else | The Rust program passes the case unchanged. A failure is a defect in the Rust program. |
| Recorded again | Cases that show what clap produces (help text, usage errors, the version flag, the `help` command), the timestamp of an unexpected error, or text from the runtime | Recorded from the Rust program. The exit code in `case.toml` does not change unless the table under [Command line](#command-line) says the behaviour does. |

At the starting commit, 58 cases end with a usage error and 11 ask for help. Those are the bulk of the second group. 4 cases show the timestamp of an unexpected error, and 1 shows an operating-system error. No case is dropped, because no feature is removed.

Each step lists the cases it recorded again in `docs/specs/rs-migration/case-changes.md`, with one line of reason for each. The owner's review before the cutover reads that list. A case is recorded again while both programs exist, so the two recordings can be compared.

Until the cutover, a recorded-again case fails against the TypeScript program. The Bun runner therefore reads a list of case names that only the Rust program must pass, kept beside the cases, and skips them when it runs the TypeScript program.

A second list beside it, the pending list, names the cases that the Rust program does not pass yet. It starts with every case, and each step removes the cases of the commands it builds. The Bun runner skips the pending cases when it runs the Rust binary, so CI holds every case that a finished step made pass. The list is empty at the end of step 5 and is deleted in step 6.

### Golden files

`tests/golden.rs` generates all 64 problems in the 3 styles with the fixed clock and compares each file with the golden copy. It also fails when a golden file has no generated counterpart, and when the header written to a problem directory differs from the bundled one. `AT_GOLDEN_UPDATE=1` writes the generated files as the new golden copies, which replaces `generate-golden`.

No golden file changes during the migration.

### In-process tests

29 TypeScript test files remain besides the case runner and the golden test. They are kept for what no run of the program shows, or check the repository's own data and files. In step 6 each one is handled in one of three ways:

- It becomes a Rust unit test next to the code.
- It is dropped because the Rust types make the checked state impossible. Most of `test/utils/validation.test.ts` is of this kind.
- It is replaced by its Rust counterpart: `test/layering.test.ts` by `tests/layering.rs`, `test/module-state.test.ts` by the clippy list, and the data checks by `build.rs`.

### Trap inputs from Rust Anything

Rust Anything records a program's behaviour on inputs it generates itself. Its main workflow, porting one function at a time behind a bridge, does not fit a redesign with a single switch, and is not used. Its recording gives a second, independent set of inputs beside the project's own cases.

A trial on 2026-12-29, on a copy of commit `533ff6b`, with the network blocked:

- The recording is refused unless every run of the program is reproducible and isolated. It needs `AT_SEED` and `SOURCE_DATE_EPOCH`, and the program started through a wrapper that gives each run its own `HOME` and `XDG_*_HOME`.
- It then recorded 389 cases in about 11 seconds: 89 from command examples in the documentation and 300 trap inputs (arguments with accented characters and spaces, empty values, wrong types).
- Exit codes: 114 cases with code 0, 115 with 2, 6 with 3, 97 with 4, 57 with 5, and none with 1. No trap input crashes the TypeScript program.
- 26 of the 89 examples fail: 22 because a run in isolation has no workspace, and 4 because they come from an idea document under `docs/wip/`. No example in the user documentation is stale. The examples add little beside the project's own cases, which prepare a workspace first.

How it is used: at the end of steps 3 and 6, record the TypeScript program and replay the recording against the Rust binary with `rust-anything app replay`, comparing stderr by status only. A crash is a defect. A different exit code is sorted into one of two piles: explained by one of the three exceptions, or a defect to fix. The count of each pile and every defect go into the note of the step's ticket. The tool writes its recording into the tree it records, under `rust/app-cases/`, so it runs on a copy of the repository, as in the trial. Nothing from the tool is committed, and it is not part of CI. The last recording is made before the cutover, because none can be made after it.

`app replay` has not been run in this repository. If it does not work as its help text says, this check is left out and the cases are the only gate.

## Crates

To be confirmed at step 0. Versions are not pinned here.

| Need | Crate |
| --- | --- |
| Arguments and help | `clap` (derive) |
| Completions | `clap_complete` |
| JSON, config | `serde`, `serde_json` with preserved key order |
| Case files | `toml` (tests only) |
| Errors | `thiserror` |
| Embedded data | `include_dir`, or `build.rs` writing a table |
| Time | `jiff`, because the archive suffix is in local time and needs the time zone database |
| Property tests | `proptest` (tests only) |
| Seeded pick | none: SplitMix64 is a few lines |
| Unseeded pick | `fastrand` |
| Colour | `anstream` and `anstyle`, which clap uses |
| Prompts | none: standard input directly |
| Temporary directories in tests | `tempfile` |

## Checks and toolchain

- `rust-toolchain.toml` pins the stable release that is current at step 0. Local builds and CI use the same compiler. There is no older supported version.
- Checks for every change to the Rust code: `cargo fmt --check`, `cargo clippy` with warnings as errors, `cargo test`.
- CI runs them in a second job beside the TypeScript job, on Linux only, and then runs the smoke test against the release binary. `scripts/smoke.sh` already takes a binary path and an expected version.
- Until the cutover, `bun run verify` stays the gate for the TypeScript source, and both jobs must pass. After it, the cargo checks are the new `verify`.

| Layer | What | Where |
| --- | --- | --- |
| Unit and property | pure modules: query, render, lcformat, compare, config merge | next to the code |
| Golden | generated files for every problem and style | the golden files |
| Cases | arguments, exit code, stdout, stderr and files written | the cases |
| End to end | scaffold, build with cmake, run, compare | the 13 cases that need `cmake`, skipped without it |
| Smoke | `scripts/smoke.sh` against the release binary | CI |

## Version

The Rust binary reports `0.0.1` during the migration, the same as the TypeScript program, so that the cases that show the version pass. The cutover sets it to `0.1.0` and records those cases again.

## Build order

Each step ends with a working command, with the cases of that command passing or recorded again and listed.

The config comes before the problems because every command loads the config first: on a fresh machine it creates the default file and prints two lines, which 98 recorded cases show. `list` cannot pass a case without it.

| Step | Build | Result |
| --- | --- | --- |
| 0 | Workspace, toolchain file, clippy list, CI job, binary with `--version` and `--help`, the Bun case runner pointed at it with its two lists (Rust-only cases, pending cases) | skeleton; the global flag cases |
| 1 | `error`, `config/`, `context`, `cli/output` | `config`, and the environment cases |
| 2 | `problem/` with embedded data and `build.rs` | `list` |
| 3 | `template/`, `language/`, `workspace/layout` and `scaffold`, the writing of `.problem.json`, the confirm prompt; `tests/golden.rs` | `init`, `challenge`; first trap replay |
| 4 | the rest of `workspace/metadata`, `notes`, `stats`, `archive`, the other prompts | `hint`, `progress`, `complete` |
| 5 | `runner/` | `run` |
| 6 | `tests/cases.rs`, `tests/layering.rs`, unit tests from the in-process tests, the `completions` command, documentation drafts; second trap replay | feature complete |
| 7 | Cutover | Rust only |

## Cutover

One change, made after the owner has reviewed the result of step 6.

- Delete `src/`, the TypeScript tests and helpers under `test/`, `scripts/generate-problems.ts`, `scripts/generate-golden.ts`, `completions/`, and the Bun, Biome, fallow and TypeScript config files.
- Move `test/cases/` and `test/golden/` to `crates/algo-trainer/tests/`, and delete the list of Rust-only cases, which has no purpose any more.
- Set the version to `0.1.0` and record the cases that show it.
- Keep `data/` and `scripts/smoke.sh`, which then reads the version from `Cargo.toml`.
- Rewrite `AGENTS.md`, `README.md`, `docs/shell-completions.md`, the other files under `docs/` that describe the build and the checks, and the CI workflows, including the Copilot setup workflow, which installs Bun today.
- Rewrite the three helper scripts `scripts/fix.sh`, `scripts/init.sh` and `scripts/validate.sh` for cargo. They keep their names and purposes.
- `README.md` gives the install steps as building from source with `cargo build --release` and copying the binary, with a note that these steps are temporary until release binaries exist.

## Tracking

The work is one epic with a ticket for each build step. Tickets for steps 0 to 6 are tagged `implementation` and can run unattended in dependency order. Two gates belong to the owner and are not tagged:

1. A review after step 6: every case passes or is listed in `case-changes.md`, and the list has been read.
2. The cutover, step 7.

The tickets were cut on 2026-12-30. Steps 0, 1 and 3 are each two tickets, step 6 is five, and the first trap replay is a ticket of its own.

## After the cutover

None of these is part of this plan. Each is its own decision.

- A release workflow with prebuilt binaries, so that users need neither Rust nor a build step. A ticket for it exists and depends on the cutover. It replaces the temporary install steps in `README.md`.
- Environment variables and path expansion in the config file, the one item left in `TODO.md`.
- A `--json` flag with a stable shape for every command that prints data.
- A real line diff in the output of `run`.
- CI on macOS, where the C++ toolchain differs from the Linux one.

## Costs and risks

- **Word-for-word output is slow to port.** Every message, emoji and colour rule is checked. This is the price of a failing case always meaning a defect.
- **clap may not allow everything listed.** The exact help layout, the colour of its own output under `--no-color`, and the wording of each error come from the library. A difference in which inputs are accepted, beyond the rows of the table under [Command line](#command-line), is raised with the owner, not worked around silently.
- **A case compares only what it lists.** A file the program writes is checked only if it exists under `out/`. The Rust program can write a wrong file that no case lists. The golden test covers the generated problem directories in full.
- **`run` needs a C++ toolchain.** 13 cases depend on `cmake` and a compiler. They compare only the exit code and the listed lines, because compiler output differs between machines.
- **Two runners for one format, for a while.** Between step 6 and the cutover the Bun runner and the Rust runner both exist and must agree on every case.

## Not verified

- `rust-anything app replay` was not run. It needs a Rust binary.
- Whether Rust Anything sends anything when the network is open was not checked. Its analysis and its recording work with the network blocked.
- The fish completion output has no syntax check on the machine the preparation ran on, because `fish` is not installed there.
- The clippy configuration for principle 3 is described, not tried.

## Done when

- `cargo fmt --check`, `cargo clippy` and `cargo test` pass, locally and in CI.
- Every case passes against the Rust binary, and every case recorded again is listed in `case-changes.md` with its reason.
- The golden test passes for all 64 problems in 3 styles, with no golden file changed.
- The layering test passes, and clippy reports no banned call outside `main.rs` and `cli/`.
- The smoke test passes against the release binary.
- A workspace and a config file written by the TypeScript program work with the Rust program.
- No TypeScript, Bun, Biome or fallow file remains, and `AGENTS.md`, `README.md` and `docs/` describe the Rust build.
- `README.md` says that its install steps are temporary.
