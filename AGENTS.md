# AI Agent Instructions for algo-trainer

## Pre-Task Requirements

**MANDATORY:** Before any task, run ALL quality checks:

```sh
cargo fmt --check
cargo clippy --all-targets -- -D warnings
cargo test
```

If any fail, fix errors BEFORE starting the task.

## Post-Task Requirements

After completing ANY modification, run the same three checks. If any fail, fix errors BEFORE considering task complete.

## Project Context

- **Project**: algo-trainer - CLI for algorithmic problem-solving practice
- **Language**: Rust, 2024 edition. `rust-toolchain.toml` names the toolchain
- **Architecture**: CLI application with XDG-compliant configuration. Synchronous, one binary with the problems and templates embedded
- **Entry Point**: `crates/algo-trainer/src/main.rs`

## Development Commands

```sh
# The three checks and a release build
./scripts/validate.sh

# Apply lint fixes, format, and build
./scripts/fix.sh

# Run the program from the source
cargo run -- list

# One kind of test
cargo test --lib
cargo test --test cases hint
cargo test --test golden
cargo test --test layering

# Smoke test the built binary
cargo build --release
./scripts/smoke.sh "${PWD}/target/release/algo-trainer"

# Package a release archive into dist/, as the release workflow does
./scripts/dist.sh darwin-arm64 aarch64-apple-darwin
```

When you run the program by hand, unset the `AT_*` variables first or set `AT_WORKSPACE` to a temporary directory. A shell can have `AT_WORKSPACE` set to the real workspace of the user.

## Project Structure

```text
data/
├── problems/              # One JSON file per bundled problem
├── templates/<language>/  # One directory per style, and _shared/
└── workspace/             # The guide that a workspace gets as AGENTS.md
crates/
├── problem-model/         # Types, parsing and checks of a problem file
└── algo-trainer/
    ├── build.rs           # Checks and embeds data/
    ├── src/
    │   ├── main.rs        # Builds the Context, prints an error once, exits
    │   ├── cli/           # args.rs (all flags), prompt.rs, commands/
    │   ├── context.rs     # What main passes to every command
    │   ├── output.rs      # Data to stdout, messages to stderr
    │   ├── workspace/     # Paths, generated files, metadata, notes, archive
    │   ├── runner/        # Compares the output of a solution
    │   ├── template/      # Template rendering
    │   ├── language/      # Practice language definitions, build and run
    │   ├── problem/       # Problem catalog, filters and the random pick
    │   ├── config/        # Configuration, environment variables, XDG paths
    │   ├── error.rs       # The error type and the exit codes
    │   └── text.rs        # Text and JSON formatting
    └── tests/
        ├── cases.rs       # Runs cases/
        ├── golden.rs      # Compares with golden/
        └── layering.rs    # Checks the order of the modules
```

`build.rs` runs before the program is compiled and cannot use its code. That is why the types of a problem are in a crate of their own.

## Architecture Rules

### Layers

A module uses only modules of the layers below it. The order, from the top: `main`, `cli`, `context`, `output`, `workspace` and `runner`, `template`, `language`, `problem` and `config`, then `error`, `text`, `notice` and `embedded`. The modules of one layer do not use each other. `tests/layering.rs` holds the order. A new top-level module needs a place there.

### No hidden input or state

Only `main.rs` and `cli/` read the environment, the clock and the current directory, print, or exit. Other code takes the single value it needs as a parameter. `clippy.toml` rejects the calls, and the types that a changing static needs. Only `cli/` may use the `Context`.

### Errors

Every failure is an `Error` from `crates/algo-trainer/src/error.rs`. Its `Code` decides the exit code. Return it; `main` prints it once.

```rust
use crate::error::{Code, Error, Result};

fn find<'a>(catalog: &'a Catalog, slug: &str) -> Result<&'a Problem> {
    catalog.by_slug(slug).ok_or_else(|| {
        Error::new(Code::Problem, format!("Problem '{slug}' not found."))
            .hint("Use \"algo-trainer list\" to see available problems.")
    })
}
```

`unwrap` is only for tests.

### Output

- Data, which another program can read, goes to stdout: `ctx.output.data` and `ctx.output.json`
- Messages for a person go to stderr: `ctx.output.info`, `success`, `warn`, `log`, `table`
- Lower layers print nothing. They return a value, or push a `Notice` that the command prints

### Text

JSON and numbers are printed as JavaScript prints them, and widths and lengths count UTF-16 units. Files in existing workspaces and configurations depend on it. Use the functions in `text.rs`, not `to_string` of `serde_json`.

## Adding New Features

### New Command

1. Add a variant to `Command` and a struct with the flags in `crates/algo-trainer/src/cli/args.rs`, with their descriptions and the examples. The help and the shell completions come from there
2. Create `crates/algo-trainer/src/cli/commands/newcommand.rs` and call it from `run` in `commands/mod.rs`
3. Add a case for each behaviour under `crates/algo-trainer/tests/cases/`
4. Describe it in `docs/user-guide.md`

```rust
use crate::cli::args::NewCommandArgs;
use crate::context::Context;
use crate::error::Result;

pub fn run(args: &NewCommandArgs, ctx: &mut Context) -> Result<()> {
    ctx.output.success("Done");
    Ok(())
}
```

### New Problem

Add `data/problems/<slug>.json`. The build fails when the file is not valid, when the slug or the ID is used twice, or when a signature is missing. Then record what changes, and review the difference:

```sh
AT_GOLDEN_UPDATE=1 cargo test --test golden
AT_CASES_UPDATE=1 cargo test --test cases
```

Beyond the basic fields:

- `signatures`: the method as LeetCode declares it. For a problem that asks for a whole class, a list with the constructor first; its examples have `operations` (names, constructor first) and `arguments` (one list per operation), and an output with `null` for each call that returns nothing.
- `harness`: needed when a problem takes a list with a cycle, takes a graph, or edits an array in place and returns its length. See `Harness` in `crates/problem-model/src/lib.rs`.
- `outputOrder`: set it to `any` or `any-nested` when LeetCode accepts any order. See `OutputOrder` in the same file.

`data/templates/cpp/_shared/leetcode.hpp` is a copy of the header in the separate `leetcode-cpp-harness` project. Change it there first.

### Tutor Guide

`data/workspace/agent-guide.md` is written to each workspace as `AGENTS.md`. It tells an AI agent how to tutor the user. It is not an instruction file for this repository.

### New Practice Language

"Language" here means a language that users solve problems in. The project itself stays in Rust.

1. Add a variant to `LanguageId` in `crates/problem-model/src/lib.rs`, to its `ALL` and to its `name`. The build fails until steps 2 and 4 are done.
2. Implement `Language` in a new file in `crates/algo-trainer/src/language/`, and return it from `definition` in `language/mod.rs`. It names the solution file and the other files of a problem, gives the values of its own placeholders, and builds the solution. `run` gives the solution `input.txt` and compares its output with `expected.txt`, so `files` must include both.
3. Add `solution.tpl` and `readme.tpl` in `data/templates/<language>/` for each style (`minimal`, `documented`, `comprehensive`), and the templates that `files` names in `data/templates/<language>/_shared/`.
4. Add a signature for the language, with the method name that LeetCode uses, to each file in `data/problems/`.
5. Generate the golden files of the language too: `tests/golden.rs` covers only C++.
6. Add cases that show which language wins: that of the flag, of the problem folder or of the configuration. With one language no test can show it.
7. Update the available languages in the help texts in `cli/args.rs`, in `README.md`, `docs/user-guide.md` and `docs/environment-variables.md`.

A test in `language/mod.rs` checks step 3.

## Configuration System

**XDG Paths:**

- Config: `$XDG_CONFIG_HOME/algo-trainer/` (default: `~/.config/algo-trainer/`)
- Cache: `$XDG_CACHE_HOME/algo-trainer/` (default: `~/.cache/algo-trainer/`)
- Data: `$XDG_DATA_HOME/algo-trainer/` (default: `~/.local/share/algo-trainer/`)

**Config Usage:**

```rust
// The values that count: the environment wins over the file
let language = ctx.config.effective().language;

// Changes the file. The values of the environment are not written
let mut notices = Vec::new();
ctx.config.update(&mut notices, |file| file.language = LanguageId::Cpp)?;
ctx.output.notices(notices);
```

## Testing Requirements

- Behaviour that a run of the program shows (output, exit code, written files): a case under `crates/algo-trainer/tests/cases/`. The format is in the `README.md` there.
- Golden files: `crates/algo-trainer/tests/golden/<style>/<slug>/` holds the generated directory of every bundled problem. Change them only with `AT_GOLDEN_UPDATE=1 cargo test --test golden`, and review the difference.
- Unit tests, next to the code: for what no run of the program shows, such as a branch that no command reaches, the many invalid inputs of the parser, and properties that hold for all inputs (`proptest`).
- Test names are sentences that say what holds: `a_limit_does_not_change_the_total`.
- A case or test that writes files does so in a temporary directory.
- ALL new functionality MUST have tests

## Dependencies

- The standard library first
- Runtime crates: `clap`, `clap_complete`, `fastrand`, `indexmap`, `jiff`, `serde`, `serde_json`
- Test crates: `proptest`, `tempfile`, `toml`
- Ask the owner before you add another

## Available CLI Commands

- `challenge` - Start a new coding challenge
- `complete` - Mark problem as completed
- `hint` - Get hint for current problem
- `config` - Manage configuration
- `init` - Initialize workspace
- `list` - List available problems
- `progress` - View progress stats
- `run` - Build and run a solution, and compare its output
- `completions` - Print the completion script for a shell

## Formatting Rules

- `cargo fmt` decides the format of Rust code
- A comment says why, not what
- Suppress a lint only with a reason

## Common Issues

- **The build fails with an error about `data/problems`**: a problem file is not valid. The message names the file and the fault.
- **A case fails after an intended change**: record it again with `AT_CASES_UPDATE=1` and review the difference.
- **`tests/layering.rs` fails**: a module uses one of a higher layer. Pass the value in as a parameter, or move the code.
- **clippy reports a disallowed method**: take the value as a parameter.

## Critical Files

- Entry: `crates/algo-trainer/src/main.rs`
- Flags and help: `crates/algo-trainer/src/cli/args.rs`
- Commands: `crates/algo-trainer/src/cli/commands/mod.rs`
- Config: `crates/algo-trainer/src/config/mod.rs`
- Errors: `crates/algo-trainer/src/error.rs`
- Problem types: `crates/problem-model/src/lib.rs`
- Dependencies: `Cargo.toml`, `crates/algo-trainer/Cargo.toml`
