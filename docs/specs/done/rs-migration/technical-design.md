# Technical Design: Rust migration

Status: accepted by the owner on 2026-12-30. Done: the cutover was made on 2026-12-30.

## Overview

This document details how the Rust program of `plan.md` is built. The plan fixes what must hold: the rules, the layout, the build order and the acceptance suite. This design adds what an implementer needs beyond that: the interface of each module, the records it reads and writes, the rules that are tested as properties, and the places where the TypeScript source behaves in a way the plan did not spell out.

There is no separate requirements document. Every design element traces to a section of `plan.md`, named in brackets, for example [Rules] or [Build order]. The notation for interfaces is Rust.

The facts about the TypeScript source come from two places. The first is the repository's knowledge graph, rebuilt at commit `1affe76`: 89 source files, 460 symbols, 471 import edges, 601 resolved calls, 64 problems, and the 345 cases each linked to the command it runs. The second is a reading of the source, and runs of the TypeScript program on edge-case arguments. A figure from the graph is marked (graph).

### Design goals

- A failing case always means a defect in the Rust program, or an entry in `case-changes.md` under one of the three named exceptions. [Rules]
- Each build step can be checked alone: a step names the modules it adds and the cases that must pass when it ends. [Build order]
- The core is testable without a terminal, an environment or a clock. Everything ambient is a value passed in. [Design principles 3]
- The places where JavaScript and Rust give different text are in one module, not spread over the commands. [Behaviour that differs between JavaScript and Rust]

### Key design decisions

- **Two failure paths, one `Error` type.** The TypeScript program fails in two ways that print differently. A command that returns a failure prints one line: the error prefix and the message. An error that is thrown prints `Unexpected error occurred` after the error prefix, and a detail line with the error code and its context. 5 cases show the second form, 4 of them with the detail line compared. `Error` therefore carries a `Report` that says which form to print. A single form was rejected because it changes the output of one of the two groups.
- **The config store keeps two configs.** The file config is what is saved. The effective config is the file config with the `AT_*` values on top. `config set` changes the file config only, so a value from the environment never reaches the file. The plan's `Context.config: Config` becomes a `ConfigStore` for this reason.
- **The environment is checked before clap runs.** Today an invalid `AT_*` value ends the run with code 2 before the arguments are read, even with `--version`. `main` keeps that order: validate the environment, then `Cli::try_parse`.
- **clap's rules for what is accepted.** Extra positional arguments, a value on a boolean flag and the positive form of a `--no-` flag are rejected (owner decision, in the plan's table). One thing is configured against clap's default: a flag given twice is accepted and the last value counts, because a case requires it.
- **The seed is always a number below `cli/`.** `cli/` turns "no seed" into a random `u64`. `problem::query::pick` takes a `u64` and has one code path. A random choice inside the core was rejected because it is ambient state.
- **One module for JavaScript-compatible text.** `text.rs` holds the length, padding, truncation and ordering that count UTF-16 units, and the printing of numbers and JSON as JavaScript does. It sits at the bottom layer beside `error.rs`. The plan's layer list gains this one module.
- **`jiff` for time.** The archive suffix is in local time, which needs the time zone database. The `time` crate refuses to read the local offset in a program with more than one thread.
- **A second package for the problem types.** `problem-model` is used by the program and by its build script (owner decision). `build.rs` writes a table of `include_str!` entries, so no crate is needed to embed the data.
- **Runtime text and the error timestamp follow Rust.** Operating-system errors and JSON syntax errors are worded by Rust. The timestamp of an unexpected error is RFC 3339 in UTC (owner decisions, exceptions 2 and 3 in the plan).
- **Property tests with `proptest`** for the pure modules (owner decision).

## Architecture

```mermaid
flowchart TD
  main["main.rs"] --> args["cli/args"]
  main --> env["config/env"]
  main --> store["config (ConfigStore)"]
  main --> ctx["context"]
  main --> cmds["cli/commands"]
  cmds --> output["output"]
  ctx --> output
  cmds --> prompt["cli/prompt"]
  cmds --> ctx
  cmds --> workspace
  cmds --> runner
  cmds --> query["problem/query"]
  workspace --> template
  runner --> language
  template --> language
  language --> catalog["problem/catalog"]
  query --> catalog
  catalog --> model["problem-model (crate)"]
  buildrs["build.rs"] --> model
  buildrs -. "writes the embedded table" .-> catalog
  store --> env
  catalog --> error["error.rs, text.rs"]
  store --> error
```

Every arrow is a `use`. An arrow never points up the layer list of the plan. [Layers and how they are enforced]

The main path of one run, for `challenge`:

```mermaid
sequenceDiagram
  participant M as main.rs
  participant E as config/env
  participant A as cli/args
  participant S as ConfigStore
  participant C as commands/challenge
  participant Q as problem/query
  participant W as workspace/scaffold
  participant L as language/cpp
  participant T as template
  M->>E: validate the AT_* variables and SOURCE_DATE_EPOCH
  M->>A: try_parse the arguments
  M->>S: load the file, apply the environment
  M->>C: run(args, ctx)
  C->>Q: filter, then pick(candidates, seed)
  C->>W: scaffold(problem, language, style, policy)
  W->>L: files and placeholders for the problem
  W->>T: render each file
  W-->>C: files written and skipped
  C-->>M: Ok, or Err(Error)
  M->>M: print the error once, exit with its code
```

### Where the TypeScript source stands

The import order of the TypeScript files, from the graph, has 12 levels and no cycle. It matches the build order of the plan from the bottom up, which is why the steps can be built and tested in that order. [Build order]

| Level (graph) | TypeScript files | Rust home | Step |
| --- | --- | --- | --- |
| 0 | `cli/exit-codes`, `types/global`, `utils/clock`, `utils/output`, `utils/seed`, `version`, `data/problems.generated` | `error`, `problem-model`, `output`, `problem/query`, `build.rs` | 0 to 2 |
| 1 | `error`, `config/env`, `config/types`, `cli/flags`, `cli/commands/help`, `language/types`, `problem/types`, `workspace/types`, `utils/input`, `utils/process` | `error`, `config`, `cli/args`, `language`, `workspace/layout` | 0 to 3 |
| 2 | `cli/prompts`, `utils/fs`, `utils/validation` | `cli/prompt`, standard library, types | 4 |
| 3 | `config/manager`, `config/paths`, `language/cpp`, `problem/parser`, `workspace/notes` | `config`, `language/cpp`, `problem-model`, `workspace/notes` | 1 to 4 |
| 4 | `context`, `language/mod`, `problem/database` | `context`, `language`, `problem/catalog` | 1 to 3 |
| 5 | `problem/manager`, `runner/runner`, `template/templates`, `workspace/files`, `cli/commands/config`, `cli/types` | `problem/query`, `runner`, `template`, `workspace/layout`, `cli/commands/config` | 1 to 5 |
| 6 | `workspace/archive`, `folder-language`, `generation`, `manager` | `workspace/archive`, `layout`, `scaffold`, `metadata` | 3, 4 |
| 7 | `cli/commands/init`, `shared` | `cli/commands/init`, `cli/commands/mod` | 3 |
| 8 | `challenge`, `complete`, `hint`, `list`, `progress`, `run` | `cli/commands/*` | 1 to 5 |
| 9 to 11 | `cli/commands/mod`, `cli/main`, `main` | `cli/args`, `main.rs` | 0 |

Three files carry most of the coupling (graph: importers among the 49 files under `src/`): `types/global` with 33, `error` with 20, `utils/output` with 14. The first has no Rust counterpart, because each type moves next to its owner. The other two are the reason `error.rs` and `output.rs` are designed first and frozen early.

### What gates each step

The cases linked to each command (graph), by expected exit code:

| Step | Command | Cases | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | none (global flags, unknown command) | 10 | 5 | | 5 | | | |
| 1 | `config` | 56 | 42 | | 8 | 6 | | |
| 2 | `list` | 61 | 34 | | 21 | 5 | | 1 |
| 3 | `init` | 14 | 13 | | | | 1 | |
| 3 | `challenge` | 73 | 54 | | 10 | | 2 | 7 |
| 4 | `hint` | 36 | 23 | | 7 | | 2 | 4 |
| 4 | `progress` | 22 | 19 | | | | 2 | 1 |
| 4 | `complete` | 26 | 14 | | 4 | | 4 | 4 |
| 5 | `run` | 47 | 23 | 9 | 3 | | 11 | 1 |
| | Total | 345 | 227 | 9 | 58 | 11 | 22 | 18 |

Two consequences for the order of work:

- Every command loads the config first. On a fresh machine that creates the default file and prints two lines, which 98 recorded cases show, and 5 `list` cases end with a config error. The config and the output are therefore built in step 1, before the problems and `list` in step 2 (owner decision).
- A case prepares its workspace by running the program: 319 setup steps are runs of `init`, `challenge`, `config`, `complete` or `hint`. A case can pass only when the commands of its setup exist too. One `config` case and two `list` cases run `init` in their setup and stay pending until step 3.
- 87 cases compare written files, 13 need `cmake`, and 4 feed standard input. The Rust case runner of step 6 must support all of these from its first version.

## Components and Interfaces

Each component names the TypeScript files it replaces and the step that builds it. Signatures show the shape, not final names of private items.

### problem-model (package)

**Purpose**: The types of a problem file, and the one function that parses and checks it. Used by `build.rs` and by the program. [Problems] [Repository layout]

**Interface**:

```rust
pub enum LanguageId { Cpp }
impl LanguageId {
    pub const ALL: &'static [LanguageId];
    pub fn name(self) -> &'static str;
    pub fn parse(text: &str) -> Option<LanguageId>;
}

pub enum Difficulty { Easy, Medium, Hard }
pub enum Harness { CyclicList, Graph, InPlace }
pub enum OutputOrder { Exact, Any, AnyNested }
pub enum Signature { Method(String), Class(Vec<String>) }

pub struct Problem { /* see Data Models */ }
pub struct Example { pub input: IndexMap<String, Value>, pub output: Value, pub explanation: Option<String> }

pub enum ProblemFault { Syntax, Rules(Vec<String>) }

pub fn parse_problem(json: &str) -> Result<Problem, ProblemFault>;
pub fn to_json(problem: &Problem) -> Value;
```

**Responsibilities**:

- Parse with serde, then apply the checks that types cannot express (slug format, id format, non-empty lists, dates).
- Report every fault of a file, not only the first, with the wording the TypeScript validation uses, because the same text is shown when a user's custom problem is skipped.
- Hold `LanguageId`, the list of practice languages. The build script needs it to require a signature for every language, and `config` needs it below `language/` in the layer order.
- Depend on `serde`, `serde_json` and `indexmap` only. No file access, and nothing of a language beyond its name.

Replaces `problem/parser.ts`, `problem/types.ts`, the problem part of `utils/validation.ts` and of `types/global.ts`. Step 1 for `LanguageId`, which `config` needs; step 2 for the rest.

### build.rs

**Purpose**: Fail the build on a bad bundled problem, and embed the data. [Design principles 5]

**Responsibilities**:

- Read every file under `data/problems/` in name order, call `parse_problem`, and stop the build with the file name and every fault.
- Fail on a duplicate slug, a duplicate id, and a problem without a signature for a supported language.
- Write `embedded.rs` into `OUT_DIR`: a sorted table of `(slug, include_str!(path))` for the problems, the template files and the workspace guide.
- Emit `cargo:rerun-if-changed=data` so that an edited data file rebuilds.

The program parses a problem's JSON again at run time, on first use. Parsing 64 small files is cheap, and it keeps `build.rs` free of code generation for nested values.

Replaces `scripts/generate-problems.ts`, `data/problems.generated.ts`, `test/problem/signatures.test.ts` and the CI freshness check. Step 2.

### error

**Purpose**: One error type, and the one place that maps it to an exit code and to text. [Errors and exit codes]

**Interface**:

```rust
pub enum Class { General = 1, Usage = 2, Config = 3, Workspace = 4, Problem = 5 }

pub enum Code { Config, FileSystem, Problem, Workspace, Validation, Command, Template, Unknown }

pub enum Report {
    /// One line: the message.
    Plain,
    /// "Unexpected error occurred", then "<CODE>: <message> (<context>)".
    Unexpected,
}

pub struct Error {
    pub class: Class,
    pub code: Code,
    pub message: String,
    pub context: Vec<(String, String)>,
    pub report: Report,
}

pub type Result<T> = std::result::Result<T, Error>;

impl Error {
    pub fn exit_code(&self) -> u8;
    pub fn detail_line(&self, env: &ErrorEnv) -> String;
}

pub struct ErrorEnv { pub now: Timestamp, pub platform: &'static str, pub version: &'static str }
```

**Responsibilities**:

- Keep today's mapping: `Config` to 3, `Workspace` to 4, `Problem` to 5, `Validation` and `Command` to 2, everything else to 1. `FileSystem` and `Template` map to 1, as now.
- Build the detail line in today's order: `operation`, `timestamp`, `platform`, `version`, then the fields the call added.
- Print the timestamp as RFC 3339 in UTC (exception 2). Print the platform with Node's names: `darwin` for macOS, `linux`, `win32`.
- Hold no timestamp itself. The time is supplied when the line is printed, so creating an error does not read the clock.

Replaces `error.ts` and `cli/exit-codes.ts`. Step 1.

### text

**Purpose**: Text operations that must give the same bytes as JavaScript. [Behaviour that differs between JavaScript and Rust]

**Interface**:

```rust
pub fn utf16_len(s: &str) -> usize;
pub fn pad_end(s: &str, width: usize) -> String;
pub fn pad_start(s: &str, width: usize) -> String;
pub fn truncate_utf16(s: &str, units: usize) -> &str;
pub fn cmp_utf16(a: &str, b: &str) -> Ordering;
pub fn js_number(n: &serde_json::Number) -> String;
pub fn js_json(value: &Value) -> String;
pub fn js_json_pretty(value: &Value, indent: usize) -> String;
```

**Responsibilities**:

- `pad_end`, `pad_start` and `utf16_len` count UTF-16 units, as `String.prototype.padEnd` and `.length` do. The tables of `list` and `progress` and the key and value lines depend on it.
- `truncate_utf16` cuts at a unit count and never inside a character. Where JavaScript would cut a surrogate pair in half, the Rust function stops one character earlier. This cannot be seen with the bundled problems, and is listed under Assumptions.
- `cmp_utf16` gives the order of JavaScript's default `sort()`, which differs from Rust's byte order for characters outside the Basic Multilingual Plane.
- `js_number` prints as `String(number)` does: no fraction for a whole value, exponent form from `1e21`.
- `js_json` and `js_json_pretty` print as `JSON.stringify` does, with keys in insertion order.

No TypeScript file is replaced. This module gathers what 43 string sites and 20 JSON sites of the source do through the language itself. Step 1, extended as later steps need it.

### config

**Purpose**: The config file, the environment values, the XDG paths, and their merge. [Configuration and state]

**Interface**:

```rust
pub struct Paths { pub config_file: PathBuf, pub custom_problems_dir: PathBuf }

pub fn resolve_paths(env: &EnvVars, config_override: Option<&Path>) -> Paths;

pub struct EnvVars(/* a snapshot of the process environment, taken in main */);

pub struct EnvOverrides {
    pub workspace: Option<String>,
    pub language: Option<LanguageId>,
    pub template_style: Option<TemplateStyle>,
    pub verbosity: Option<Verbosity>,
    pub use_colors: Option<bool>,
    pub use_emoji: Option<bool>,
    pub warnings: Vec<String>,
}

pub fn validate_env(env: &EnvVars) -> Result<EnvSettings>;
pub struct EnvSettings { pub overrides: EnvOverrides, pub seed: Option<u64>, pub fixed_time: Option<Timestamp>, pub config_path: Option<PathBuf> }

pub struct ConfigStore { /* path, file config, overrides */ }

impl ConfigStore {
    pub fn load(path: &Path, overrides: EnvOverrides) -> Result<(ConfigStore, Vec<Notice>)>;
    pub fn file(&self) -> &Config;
    pub fn effective(&self) -> Config;
    pub fn update(&mut self, change: impl FnOnce(&mut Config)) -> Result<Vec<Notice>>;
}
```

**Responsibilities**:

- `validate_env` is the only reader of the `AT_*` values and `SOURCE_DATE_EPOCH`. It takes a snapshot, so the core never calls `std::env`. Its errors keep today's two-line wording and exit code 2.
- Booleans accept `1`, `true`, `yes`, `on`, `0`, `false`, `no`, `off`, trimmed and in any case. Digits are matched as `[0-9]`, never with a Unicode digit class.
- `load` creates the default file when none exists, and returns the two notices that the TypeScript program prints (`No configuration found, creating default configuration`, `Configuration saved successfully`). The store returns notices and does not print, because it sits below `output`.
- `load` keeps unknown keys out, takes known keys over the defaults, and rejects an unsupported language and an invalid preference with today's messages, as an `Unexpected` config error.
- `update` changes the file config, validates it, writes it with two-space indentation, and returns the saved notice. It never writes a value that came from the environment.
- XDG paths on every platform: `XDG_CONFIG_HOME` or `~/.config`, `XDG_DATA_HOME` or `~/.local/share`.
- `Paths` loses `templatesDir` and `workspaceDataDir`, because the templates and the workspace guide are embedded.

Replaces `config/*`, `utils/clock.ts`, the config part of `utils/validation.ts`. Step 1.

### problem

**Purpose**: The catalog of bundled and custom problems, and the queries over it. [Problems]

**Interface**:

```rust
pub struct Catalog { /* problems in load order */ }

impl Catalog {
    pub fn load(custom_dir: &Path, notices: &mut Vec<Notice>) -> Result<Catalog>;
    pub fn by_slug(&self, slug: &str) -> Option<&Problem>;
    pub fn by_id(&self, id: &str) -> Option<&Problem>;
    pub fn all(&self) -> &[Problem];
}

pub struct Query {
    pub difficulty: Option<Difficulty>,
    pub tags: Vec<String>,
    pub text: Option<String>,
    pub limit: Option<usize>,
}

pub fn filter<'a>(problems: &'a [Problem], query: &Query) -> QueryResult<'a>;
pub fn pick<'a>(candidates: &[&'a Problem], seed: u64) -> Option<&'a Problem>;
pub fn seeded_index(seed: u64, len: usize) -> usize;
```

**Responsibilities**:

- Load the embedded problems first, in table order, then the files of the custom directory. A faulty custom file is reported with today's messages and does not stop the others.
- Sort the result of a query by title without case, and pick from that order, because the seeded pick of the TypeScript program indexes into the sorted list. The cases with `AT_SEED=7` fix this.
- `seeded_index` is the first SplitMix64 output for the seed, modulo `len`, in wrapping `u64` arithmetic.
- `config::env::parse_seed` reads a seed: ASCII digits only, up to `u64::MAX`. It is in `config`, because the environment check needs it and `config` does not use `problem`.
- Text search is case-insensitive over title, description and tags, as now.

Replaces `problem/database.ts`, `problem/manager.ts`, `utils/seed.ts`. Step 2.

### language

**Purpose**: What differs between practice languages. [Languages]

**Interface**:

```rust
pub struct ScaffoldFile { pub template: &'static str, pub output: &'static str, pub render: bool }

pub struct RunRequest<'a> { pub problem_dir: &'a Path, pub input_file: &'a Path, pub rebuild: bool }

pub enum Build { Ready(Command), Failed { output: String } }

pub struct Execution { pub exit_code: i32, pub stdout: String, pub stderr: String }
pub fn execute(command: &mut Command) -> Result<Execution>;

pub trait Language {
    fn solution_file(&self) -> &'static str;
    fn files(&self) -> &'static [ScaffoldFile];
    fn placeholders(&self, signature: &Signature, harness: Option<Harness>) -> Result<Vec<(&'static str, String)>>;
    fn build(&self, request: &RunRequest) -> Result<Build>;
}

pub fn definition(id: LanguageId) -> &'static dyn Language;
```

**Responsibilities**:

- `files` lists the rendered files (`input.txt`, `expected.txt`, `CMakeLists.txt`) and the copied one (`leetcode.hpp`), with `render` telling them apart. This replaces `extraFiles` and `sharedFiles`.
- `placeholders` builds the solution placeholders from the signature and the harness kind. The harness contract is fixed byte for byte, and the golden files check it.
- `build` checks the files, configures and builds with `cmake`, and returns the command that runs the solution, or what the failed build printed. The `run` command starts it with `execute` and measures the time, because only `cli/` may read the clock. A child ended by a signal reports `128 + signal`.

The trait of the plan had `scaffold` return finished files. Here the language returns the file list and the placeholders, and `workspace/scaffold` renders. This keeps `language/` below `template/` in the layer list.

Replaces `language/*`, `utils/process.ts`. Step 3 (`files`, `placeholders`), step 5 (`build`, `execute`).

### template

**Purpose**: Render a template, and format values for the harness. [Templates and the harness contract]

**Interface**:

```rust
pub fn render(template: &str, values: &[(&str, String)]) -> Result<String>;
pub fn lc_value(value: &Value) -> Result<String>;
pub fn lc_input(examples: &[Example]) -> Result<String>;
pub fn lc_expected(examples: &[Example]) -> Result<String>;
pub fn shared_template(language: LanguageId, file: &str) -> Result<&'static str>;

pub struct ProblemTemplates<'a> { pub problem: &'a Problem, pub language: LanguageId, pub style: TemplateStyle, pub now: Timestamp }
impl ProblemTemplates<'_> {
    pub fn solution(&self) -> Result<String>;
    pub fn readme(&self) -> Result<String>;
    pub fn shared(&self, template: &str) -> Result<String>;
}
```

**Responsibilities**:

- A placeholder is `{{NAME}}` with `NAME` matching `[A-Z_]+`. A placeholder that has no value is an error that names every unknown placeholder.
- One pass over the template. Text that a value inserts is never read as a placeholder.
- **The prefix rule.** A placeholder alone on its line, after indentation and an optional line comment marker (`//`, `///` or `//!` and one space), repeats that prefix on every line of its value. A multi-line description therefore stays inside its comment block. The plan calls the syntax plain substitution; this rule is part of today's behaviour and the golden files depend on it.
- `lc_value`: `null`, `true` and `false` as words, numbers through `text::js_number`, strings through `text::js_json`, arrays as `[a,b,c]` without spaces. An object is an error.
- `*/` in a problem's text is escaped in solution files, and nothing else is escaped.
- The date placeholder is the UTC date of the clock, as `YYYY-MM-DD`.

Replaces `template/templates.ts`. Step 3. The renderer is hand-written with no regular expression, which removes the 6 regular-expression sites of the analysis from this module.

### workspace

**Purpose**: Everything the program reads and writes inside a workspace. [Configuration and state]

**Interface**:

```rust
// layout.rs
pub struct Layout { root: PathBuf }
impl Layout {
    pub fn new(root: &Path, cwd: &Path) -> Result<Layout>;
    pub fn problems(&self) -> PathBuf;
    pub fn completed(&self) -> PathBuf;
    pub fn problem_dir(&self, slug: &Slug) -> PathBuf;
    pub fn is_initialized(&self) -> bool;
}
pub struct Slug(String);
impl Slug { pub fn parse(text: &str) -> Result<Slug>; }
pub fn find_workspace(start: &Path) -> Option<Layout>;
pub enum FolderLanguage { Supported(LanguageId), Unsupported(String), Unknown }
pub fn folder_language(problem_dir: &Path) -> FolderLanguage;

// scaffold.rs
pub enum Overwrite { Skip, Force }
pub struct Scaffolded { pub dir: PathBuf, pub created: Vec<PathBuf>, pub skipped: Vec<PathBuf> }
pub fn init(layout: &Layout) -> Result<()>;
pub fn scaffold(layout: &Layout, templates: &ProblemTemplates, overwrite: Overwrite)
    -> Result<Scaffolded>;

// metadata.rs
impl ProblemMeta {
    pub fn read(problem_dir: &Path) -> Option<ProblemMeta>;
    pub fn write(&self, problem_dir: &Path) -> Result<()>;
    pub fn text(&self, field: &str) -> Option<&str>;
    pub fn hints_used(&self) -> Vec<usize>;
    pub fn set_hints_used(&mut self, hints: &[usize], now: Timestamp);
}

// notes.rs, archive.rs, stats.rs
pub fn append_notes(problem_dir: &Path, notes: &str, now: Timestamp) -> Result<()>;
pub struct Archived { pub dir: PathBuf, pub renamed: bool }
pub fn archive(layout: &Layout, slug: &Slug, now: &ZonedDateTime) -> Result<Archived>;
pub fn stats(layout: &Layout, catalog: &Catalog) -> Result<Stats>;
```

**Responsibilities**:

- `Slug::parse` accepts `[a-z0-9]+(-[a-z0-9]+)*` up to 100 characters, and rejects path characters first, with today's three messages. A `Slug` is the only way to get a problem directory, so a path outside the workspace cannot be built.
- `scaffold` writes the files of `Language::files`, the README, the solution and `.problem.json`, and reports created and skipped names in today's order.
- `.problem.json` is written with two-space indentation and no final newline, with keys in today's order.
- `archive` moves a problem to `completed/`. When the target exists, it adds the suffix `-YYYYMMDD-HHMMSS` in local time.
- `stats` counts each problem once, from the metadata under `problems/` and `completed/`.
- Category names are sorted by completed count, then by name with `text::cmp_utf16` (owner decision). For the 37 tags of the bundled problems, all lowercase ASCII, this order is identical to the `localeCompare` order, checked by running both. A custom problem's tag with a capital or an accented letter may sort to a different place than before. This is a known difference, and no collation crate is added.

Replaces `workspace/*`, the workspace part of `cli/commands/shared.ts`, `utils/fs.ts`. Step 3 (`layout`, `scaffold`, and `metadata::write`, because a scaffolded problem holds `.problem.json`), step 4 (the rest).

### runner

**Purpose**: Judge the output of a solution. [Runner]

**Interface**:

```rust
pub fn output_matches(expected: &str, actual: &str, order: OutputOrder) -> bool;
pub fn diff(expected: &str, actual: &str) -> String;
```

**Responsibilities**:

- `output_matches`: equal text matches. Under `Exact` nothing else does. Otherwise both sides are split at lines that are exactly `---`, each part is parsed as JSON, arrays are sorted by the JSON text of their items (one level for `Any`, every level for `AnyNested`), and the results are compared. A side that does not parse does not match.
- The sort of the JSON texts uses `text::cmp_utf16`, and the texts come from `text::js_json`, so the comparison agrees with today's for every input.
- `diff` is empty for equal text. Otherwise it lists every line by index: two spaces, the number and the line when equal, a `-` line and a `+` line when not.

Replaces `runner/runner.ts`. Step 5.

### context

**Purpose**: The one value that `main` builds and every command receives. [Context]

**Interface**:

```rust
pub struct Context {
    pub config: ConfigStore,
    pub paths: Paths,
    pub cwd: PathBuf,
    pub now: Timestamp,
    pub zone: TimeZone,
    pub seed: Option<u64>,
    pub input: Box<dyn BufRead>,
    pub output: Output,
    pub interactive: bool,
}
```

**Responsibilities**:

- Only `cli/` takes a `Context`. Every other function takes the single value it needs.
- `now` is the fixed time of `SOURCE_DATE_EPOCH` when set, else the system time, read once in `main`. The TypeScript clock is a function called at each use; one reading per run gives the same output wherever the time is fixed, and differs by at most the run's duration elsewhere.
- `interactive` is true when standard input and standard output are terminals, read once in `main`.
- `zone` is the local time zone, used only for the archive suffix.

Replaces `context.ts`. Step 1.

### cli

**Purpose**: The terminal: arguments, output, prompts, and one function per command. [Command line] [Completions]

**Interface**:

```rust
// args.rs
#[derive(Parser)]
#[command(name = "algo-trainer", args_override_self = true)]
pub struct Cli {
    #[command(flatten)] pub global: GlobalArgs,
    #[command(subcommand)] pub command: Option<Command>,
}

#[derive(Args)]
pub struct GlobalArgs {
    #[arg(long, global = true)] pub verbose: bool,
    #[arg(long, global = true)] pub quiet: bool,
    #[arg(long = "no-color", global = true)] pub no_color: bool,
    #[arg(long = "no-emoji", global = true)] pub no_emoji: bool,
    #[arg(long, global = true, value_parser = non_blank)] pub config: Option<PathBuf>,
}

#[derive(Subcommand)]
pub enum Command {
    Challenge(ChallengeArgs), Complete(CompleteArgs), Completions(CompletionsArgs),
    Config(ConfigArgs), Hint(HintArgs), Init(InitArgs), List(ListArgs),
    Progress(ProgressArgs), Run(RunArgs),
}

// ../output.rs, a layer of its own below `context`, which holds an `Output`
pub struct OutputOptions { pub use_colors: bool, pub use_emoji: bool, pub verbosity: Verbosity }
pub struct Output { /* writers for stdout and stderr, options, indent level */ }
impl Output {
    pub fn new(out: Box<dyn Write>, err: Box<dyn Write>, options: OutputOptions) -> Output;
    pub fn data(&mut self, text: &str);
    pub fn json(&mut self, value: &Value);
    pub fn success(&mut self, message: &str);
    pub fn error(&mut self, message: &str, details: Option<&str>);
    pub fn warn(&mut self, message: &str);
    pub fn info(&mut self, message: &str);
    pub fn debug(&mut self, message: &str);
    pub fn log(&mut self, line: &str);
    pub fn key_value(&mut self, key: &str, value: &str, key_width: usize);
    pub fn table(&mut self, rows: &[Vec<String>], columns: &[Column]);
    pub fn notices(&mut self, notices: Vec<Notice>);
}

// prompt.rs
pub fn confirm(input: &mut dyn BufRead, output: &mut Output, message: &str) -> bool;
pub fn select(input: &mut dyn BufRead, output: &mut Output, message: &str, options: &[&str]) -> Option<usize>;
pub fn text(input: &mut dyn BufRead, output: &mut Output, message: &str) -> Option<String>;

// commands/*.rs
pub fn run(args: &ListArgs, ctx: &mut Context) -> Result<()>;
```

**Responsibilities of `args`**:

- The per-command flags are those of the TypeScript registry, with the same long and short names. `-c` is `--category` inside a command; `--config` has no short form. `-l` is `--language` in `challenge`, `complete` and `run`, and `--limit` in `list`.
- `--limit` and `--level` take a whole number from 1, with leading zeros allowed. A text flag rejects a blank value. Both checks are clap value parsers, so their message is clap's.
- `--build` and `--diff` exist only as `--no-build` and `--no-diff`.
- The version line stays `Algo Trainer v<version>`, set through clap's version text, because the smoke test looks for `v<version>`. `-V` and `--version` print it on stdout.
- The examples, the environment variable list and the exit code list of today's help are attached as clap's text after the help.
- All of today's help words carry over (owner decision): every flag keeps its description, and every command keeps its own examples, as text after its generated help. Only the layout is clap's.
- The global flags appear under their own heading in a command's help.
- A flag's set of accepted values that is fixed (difficulty, language, shell) is a clap value enum.

**Responsibilities of `output`**:

- Data goes to stdout through `data` and `json`. Every other method writes to stderr. This includes tables, which are human output.
- Each message kind has an emoji prefix and a word prefix, copied from the source with their exact spacing: the warning and info emoji are followed by two spaces, the others by one. Without emoji the prefixes are `SUCCESS:`, `ERROR:`, `WARNING:`, `INFO:` and `DEBUG:`.
- `info` is silent when quiet. `debug` prints only when verbose. `success`, `error` and `warn` always print.
- Colour codes are today's eight ANSI codes, written by the program. clap's own output is coloured by clap.
- Colour is on when `NO_COLOR` is unset, stdout is a terminal, `--no-color` is absent and the preference allows it. Emoji is on unless `--no-emoji`, `AT_NO_EMOJI` or the preference turns it off. Verbosity: `--verbose`, then `--quiet`, then the preference.
- The writers are injected, so a command can be run in a unit test with buffers.

**Responsibilities of `commands`**:

- One file per command, each a function from its arguments and the `Context` to `Result<()>`.
- `commands/mod.rs` holds what several commands share: find the workspace or fail with code 4, load the catalog, resolve a problem from a slug or from the current directory, and the problem summary.
- `completions` prints the script that `clap_complete` generates for bash, zsh or fish. It generates into a buffer and writes it, and ends quietly when the reader closes the pipe, because the library's own writer panics there.

**Known differences that follow from clap**, all under exception 1:

- `<command> --help` ends before the config is loaded. Today it loads the config first, which creates the default file and prints two info lines when none exists.
- Help goes to stdout. An unknown command is a clap error, not the line `Unknown command: ...`.
- The hint `Run "algo-trainer <command> --help" to see the flags` is replaced by clap's own hint.

Replaces `cli/*`, `utils/output.ts`, `utils/input.ts`, `completions/*`. Step 0 (`args`), step 1 (`output`), step 3 (`confirm`, which `challenge` uses), step 4 (`select` and `text`), commands in the step of their module.

### main.rs

**Purpose**: Build the `Context`, run the command, print a failure once, exit. [Design principles 4]

**Responsibilities**, in this order:

1. Take a snapshot of the environment and call `config::validate_env`. On failure print the message with the error prefix and exit with 2.
2. `Cli::try_parse`. On a clap error let clap print it and exit with clap's code, which is 2 for a usage error and 0 for help and version.
3. With no command, print the help and exit with 0.
4. Resolve the paths, load the `ConfigStore`, build the `Output` from the flags and the preferences, print the notices of the load.
5. Run the command.
6. On `Err`, print by its `Report` and exit with `exit_code()`.

`main.rs` and `cli/` are the only modules that may read the environment, the clock, the current directory and the terminal, and the only ones that print or exit. `clippy.toml` holds the list. [Layers and how they are enforced]

### Test harness

**Purpose**: The acceptance suite in Rust. [Acceptance suite and method]

- **`tests/cases.rs`** reads every `case.toml`, prepares a temporary directory, runs the binary and compares. It implements the whole format of `test/cases/README.md`: `args`, `exit_code`, `stdin`, `cwd`, `[env]`, `absent`, `needs`, `stdout_lines`, `stderr_lines`, the five kinds of `[[setup]]` step, and the three replacements (`<TMP>`, `<N>ms`, `platform: <OS>`). It runs each child with `TZ=UTC` and an environment cleared of `AT_*`, as the Bun runner does. `AT_CASES_UPDATE=1` records. Each case is one named test, so one case can be run alone.
- **`tests/golden.rs`** generates the 64 problems in 3 styles with the fixed clock and compares with the golden files, in both directions. `AT_GOLDEN_UPDATE=1` records.
- **`tests/layering.rs`** reads the `use crate::` paths of every file under `src/` and fails on one that points to a higher layer.
- **The Rust-only list.** `test/cases/rust-only.txt` holds one case name per line. The Bun runner skips these cases when it runs the TypeScript program and runs them when `AT_TEST_BINARY` names the Rust binary. A second variable, `AT_TEST_RUST=1`, tells the runner which program the binary is. The list and `case-changes.md` name the same cases; a check in `tests/cases.rs` fails when they differ.
- **The pending list.** `test/cases/rust-pending.txt` holds the cases the Rust program does not pass yet, one name per line. It starts with all 345 names. With `AT_TEST_RUST=1` the Bun runner skips the cases on it. Each step removes the cases it makes pass, so the CI job holds what the finished steps reached. It is empty at the end of step 5, and step 6 deletes it.

Step 0 (the list and the runner change), step 3 (`golden.rs`), step 6 (`cases.rs`, `layering.rs`).

## Data Models

### Config (the config file)

```rust
#[derive(Serialize, Deserialize)]
pub struct Config {
    pub language: LanguageId,
    pub workspace: String,
    pub companies: Vec<String>,
    pub preferences: Preferences,
    pub version: String,
}

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Preferences {
    pub verbosity: Verbosity,          // quiet | normal | verbose
    pub template_style: TemplateStyle, // minimal | documented | comprehensive
    pub use_emoji: bool,
    pub use_colors: bool,
}
```

**Validation Rules**:

- The file is JSON, written with two-space indentation, keys in the order above. [Configuration and state]
- Defaults: `cpp`, an empty workspace, no companies, `normal`, `documented`, emoji on, colours on, the running version.
- A missing key takes its default. An unknown key, such as the removed `theme` and `autoSave`, is ignored on load and absent after the next save.
- `version` is never checked, and a save keeps the value that the file holds. Only a new file and `config reset` get the running version.
- An unsupported `language` and an invalid preference value are config errors with today's messages.

### Problem (a problem file)

```rust
#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Problem {
    pub id: String,
    pub slug: String,
    pub title: String,
    pub difficulty: Difficulty,
    pub description: String,
    pub examples: Vec<Example>,
    pub constraints: Vec<String>,
    pub hints: Vec<String>,
    pub tags: Vec<String>,
    pub companies: Option<Vec<String>>,
    pub leetcode_url: Option<String>,
    pub signatures: Option<IndexMap<LanguageId, Signature>>,
    pub harness: Option<Harness>,
    pub output_order: Option<OutputOrder>,
    pub created_at: Option<String>,
    pub updated_at: Option<String>,
    pub metadata: Option<ProblemSource>,
}
```

**Validation Rules**:

- The grammar is the JSON of the files under `data/problems/`. `to_json` is the printer, and parsing its output gives an equal value (Property 8).
- `slug` matches `[a-z0-9]+(-[a-z0-9]+)*`, at most 100 characters. [Problems]
- `harness` is one of `cyclic-list`, `graph`, `in-place`. `outputOrder` is one of `exact`, `any`, `any-nested`.
- A class problem has a list of signatures with the constructor first, and examples with `operations` and `arguments`.
- The keys of an example's `input` keep their order in the file, because the order is the argument order in `input.txt`.
- For a bundled problem, a signature for every `LanguageId` is required, and a fault fails the build. For a custom problem, a fault is a message at run time.

### ProblemMeta (`.problem.json`)

```rust
pub struct ProblemMeta(serde_json::Map<String, Value>);
```

The fields, in the order of the file: `problemId`, `slug`, `language`, `generatedAt`, `templateStyle`, `lastModified`. The record keeps the JSON object as it was read, because the program uses few of the fields and must write back all of them, also those with a type it does not expect.

**Validation Rules**:

- Times are UTC with milliseconds, as `2026-01-01T00:00:00.000Z`. [Configuration and state]
- Two-space indentation, no final newline.
- Every other key keeps the order in which it was added, so a file written by the TypeScript program is read and rewritten without loss. The source adds one such key, `hintsUsed`, a list of numbers, and keeps any other key it finds.
- `language` is text here, not a `LanguageId`, because a folder with an unsupported language must be reported with today's message, not fail to parse.

### CaseFile (`case.toml`)

```rust
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct CaseFile {
    pub args: Vec<String>,
    pub exit_code: i32,
    pub stdin: Option<String>,
    pub cwd: Option<String>,
    #[serde(default)] pub env: BTreeMap<String, String>,
    #[serde(default)] pub absent: Vec<String>,
    #[serde(default)] pub needs: Vec<String>,
    pub stdout_lines: Option<Vec<String>>,
    pub stderr_lines: Option<Vec<String>>,
    #[serde(default)] pub setup: Vec<SetupStep>,
}
```

**Validation Rules**:

- An unknown key fails the run, so a misspelled key cannot make a case pass by checking less. [Costs and risks]
- With `needs`, only the exit code, the listed lines and `out/` are compared.

### case-changes.md

One table row for each case recorded again: the case name, the exception number (1, 2 or 3), the step, and one line of reason. [Every case is in one of two groups]

## Correctness Properties

The gate passes for the pure modules: the renderer, the value format, the comparison, the pick, the text helpers and the two serializers. The commands, the file operations and the process runs are side effects and are left to the cases and the golden files.

### Property 1: Rendering is one pass

_For all_ templates built from literal text and known placeholders, and for all value maps, including values that contain `{{NAME}}` text, `render` equals the template with each placeholder replaced by its value exactly once, and no text of a value is replaced.

**Validates: plan.md, Templates and the harness contract**

### Property 2: The prefix rule keeps every line inside its prefix

_For all_ indentation strings, comment markers and multi-line values, rendering a line that holds only the prefix and a placeholder gives one output line per line of the value, each starting with that prefix.

**Validates: plan.md, Templates and the harness contract; Golden files**

### Property 3: The value format is readable back

_For all_ JSON values made of `null`, booleans, integers, strings and arrays of these, `lc_value` gives one line that parses as JSON to the same value, and holds no space outside a string.

**Validates: plan.md, Rules (the harness contract)**

### Property 4: Comparison respects the order mode

_For all_ output texts, `output_matches(a, a, order)` is true for every mode. _For all_ lists of JSON values and all permutations of a list, the two texts match under `Any` and `AnyNested`, and match under `Exact` only when the permutation changes nothing.

**Validates: plan.md, Runner**

### Property 5: The diff is empty exactly for equal text

_For all_ pairs of texts, `diff(a, b)` is empty if and only if `a == b`. Otherwise it has one entry for each line index up to the longer text.

**Validates: plan.md, Runner**

### Property 6: The seeded pick is defined and stable

_For all_ seeds and all lengths from 1, `seeded_index(seed, len)` is below `len` and equals the reference value: the first SplitMix64 output for the seed, modulo `len`. Fixed vectors taken from the TypeScript program anchor the reference.

**Validates: plan.md, Problems (the seeded pick)**

### Property 7: Padding counts UTF-16 units

_For all_ strings and widths, `pad_end(s, w)` starts with `s`, and its `utf16_len` is the larger of `w` and `utf16_len(s)`. The same holds for `pad_start` with "ends with".

**Validates: plan.md, Behaviour that differs between JavaScript and Rust (string offsets)**

### Property 8: Records survive a round trip

_For all_ valid `Problem` values, `parse_problem(to_json(p))` equals `p`. _For all_ valid `Config` values, saving and loading gives the same value. _For all_ `ProblemMeta` values with extra keys, writing and reading keeps every key and its order.

**Validates: plan.md, Configuration and state; Problems; Behaviour that differs between JavaScript and Rust (JSON round trips)**

### Property 9: The environment never reaches the file

_For all_ file configs, environment overrides and updates, the file written by `ConfigStore::update` equals the file config with the update applied, whatever the overrides are.

**Validates: plan.md, Configuration and state; Command line (precedence)**

### Property 10: A slug never leaves the workspace

_For all_ strings, either `Slug::parse` fails, or `Layout::problem_dir` of the slug is a direct child of the problems directory.

**Validates: plan.md, Repository layout (path safety)**

### Property 11: JSON is printed as JavaScript prints it

_For all_ JSON values, `js_json` parses back to the same value, prints a whole number without a fraction, and keeps the key order. Fixed vectors from the TypeScript program anchor the number format.

**Validates: plan.md, Behaviour that differs between JavaScript and Rust (JSON round trips, number semantics)**

## Error Handling

### Invalid environment value

**Condition**: An `AT_*` variable or `SOURCE_DATE_EPOCH` has a value outside its set.
**Response**: `Invalid <NAME>: "<value>"` after the error prefix, and the line of supported values, on stderr. Exit code 2. This happens before the arguments are read.
**Recovery**: None. The user corrects the variable.

### Usage error from clap

**Condition**: An unknown flag or command, a missing or blank value, a number outside its range, an extra positional argument, a value on a boolean flag.
**Response**: clap's message on stderr. Exit code 2.
**Recovery**: None.

### Usage error from a command

**Condition**: A positional value that only the command can judge, such as a `config` key that does not exist or a `challenge` argument that is neither a difficulty nor a slug.
**Response**: An `Error` of class `Usage` with `Report::Plain`, in today's words. Exit code 2.
**Recovery**: None.

### Config file cannot be used

**Condition**: The file is not JSON, holds an unsupported language or an invalid preference, or cannot be written.
**Response**: An `Error` of class `Config` with `Report::Unexpected`: the line `Unexpected error occurred` and the detail line with `operation`, `timestamp`, `platform`, `version` and `path`. Exit code 3. The part of the message that comes from the JSON parser or the operating system is Rust's (exception 3).
**Recovery**: None. The file is left as it is.

### No workspace

**Condition**: A command that needs a workspace finds none from the current directory, the environment or the config.
**Response**: The error prefix and `Error: Workspace not initialized. Run "algo-trainer init" to create workspace structure.` Exit code 4.
**Recovery**: None.

### Problem not found or not valid

**Condition**: A slug that no problem has, a folder whose metadata names an unsupported language, a custom problem file with faults.
**Response**: Class `Problem`, exit code 5, in today's words. A faulty custom file is a warning and the other problems load.
**Recovery**: The catalog continues without the faulty file.

### File operation fails inside a workspace

**Condition**: A directory cannot be created, moved or read.
**Response**: The program's sentence, such as `Failed to move directory:`, followed by Rust's text for the operating-system error (exception 3). The class and the exit code are those of the calling command, as now.
**Recovery**: None. A partly written problem directory is left, as now.

### Build or run of a solution fails

**Condition**: `cmake` is missing, the build fails, the binary exits with a code other than 0 or is ended by a signal, or the output differs.
**Response**: As now: the build output, the exit code (`128 + signal` for a signal), the diff unless `--no-diff`. Exit code 1 for a wrong answer or a failed build, 4 for a missing workspace or problem directory.
**Recovery**: None.

### Template placeholder without a value

**Condition**: A template holds a placeholder that the value map lacks.
**Response**: A `Template` error that names every unknown placeholder. Exit code 1.
**Recovery**: None. With embedded templates this is a defect, and the golden test finds it before a user does.

## Testing Strategy

### Property-based testing

**Property Test Library**: `proptest`, as a development dependency of `algo-trainer` and of `problem-model`.

- One test for each property, with at least 100 cases.
- Each test carries the tag `Feature: rs-migration, Property <number>: <text>` in a comment above it.
- Generators: strings from a set that includes accented letters, CJK characters, characters outside the Basic Multilingual Plane, `{{`, `}}`, `*/` and line breaks; JSON values up to depth 3; `Problem` values built from valid parts.
- No mocks. The properties cover pure functions and two functions that write to a temporary directory (Properties 8 and 9).
- Properties 6 and 11 also hold fixed vectors recorded from the TypeScript program while it exists. After the cutover those vectors are the only link to the old behaviour, so each is recorded in the step that builds its function: step 1 for the JSON and number format, step 2 for the seeded pick.

### Unit testing

- Next to the code: the query filters, `validate_env` for each variable, the output prefixes and table layout with buffers as writers, the exit code of each error class, the prompt functions with a scripted reader.
- The 29 in-process TypeScript test files are each handled in step 6 as the plan says: moved to a Rust unit test, dropped because a type makes the state impossible, or replaced by `build.rs`, the golden files, `tests/layering.rs` or the clippy list. The table is in `test-triage.md` in this directory.

### Integration testing

- **Cases.** The 345 cases, first through the Bun runner with `AT_TEST_BINARY`, from step 6 also through `tests/cases.rs`. Both runners must agree on every case until the cutover.
- **Golden files.** 64 problems in 3 styles, from step 3.
- **Layering.** `tests/layering.rs`, from step 6. Until then the layer order is reviewed by hand at each step.
- **Trap inputs.** `rust-anything app replay` at the end of steps 3 and 6, comparing exit codes. Not in CI. The recording comes from the TypeScript program, so the replay reports differences that are intended. Each difference is sorted into one of two piles: explained by a named exception, or a defect to fix (owner decision). A crash is always a defect. The count of each pile and every defect found go into the note of the step's ticket. Nothing from the tool is committed.
- **Smoke.** `scripts/smoke.sh` against the release binary in CI, from step 3, when `init` and `challenge` exist. In steps 0 to 2 the CI job runs only the version check.

### What covers what

| Plan section | Properties | Unit | Cases and golden |
| --- | --- | --- | --- |
| Rules (output word for word) | 7, 11 | output prefixes | all cases |
| Rules (harness contract) | 1, 2, 3 | | golden files, the 13 `cmake` cases |
| Command line | 9 | `validate_env` | the 58 usage cases, the 10 global cases, the environment cases |
| Configuration and state | 8, 9 | | the 56 `config` cases |
| Problems | 6, 8 | query filters | the 61 `list` cases, the seeded `challenge` cases |
| Runner | 4, 5 | | the 47 `run` cases |
| Layers | 10 | | `tests/layering.rs`, clippy |

## Dependencies

| Crate | Used by | Why |
| --- | --- | --- |
| `clap` with `derive`, `clap_complete` | `algo-trainer` | arguments, help, completions |
| `serde`, `serde_json` with `preserve_order` | both packages, `build.rs` | JSON with key order kept |
| `indexmap` | both packages | ordered maps in records |
| `thiserror` | `algo-trainer` | the `Error` type |
| `jiff` | `algo-trainer` | UTC and local time |
| `fastrand` | `algo-trainer`, `cli/` only | the seed when none is given |
| `toml`, `tempfile`, `proptest` | tests only | case files, temporary directories, properties |

`anstream` and `anstyle` from the plan's table are not used by the program's own output, which writes its eight ANSI codes itself. clap brings them for its own output. `include_dir` is not used.

The toolchain is the stable release current at step 0, edition 2024, pinned in `rust-toolchain.toml`.

## Open Questions and Assumptions

### Open questions

None. The three questions of the first draft were settled on 2026-12-30, two by a throwaway clap program (clap 4.6.10, built outside the repository) and one by the owner.

### What the clap trial showed

- `--version --bogus` prints the version and exits with 0, as today. `--bogus --version` is a usage error with code 2, where today it prints the version. Accepted under exception 1.
- `--help --bogus` and `list --help --bogus` print help and exit with 0.
- Text given as `after_help` is printed after the options, in the order written. The environment variables, examples and exit codes blocks keep their place at the end of the global help.
- With `args_override_self`, a flag given twice is accepted and the last value counts, for long and short names mixed.
- Rejected with code 2, as agreed: an extra positional argument, `--json=false`, `--color`, `-v`, a blank value, `--limit 0`, a difficulty outside its set. `--limit 007` is accepted as 7.
- `list -- --limit` is rejected, because the text after `--` is an extra positional argument. Today it is ignored. Accepted under exception 1.
- A global flag is accepted before and after the command.
- The help of a command lists the global flags mixed with its own. They are given a heading of their own (`help_heading`), so each command's flags stand first.
- `clap_complete::generate` panics when its output is closed early, as in `algo-trainer completions fish | head`. The `completions` command therefore generates into a buffer and writes the buffer itself, treating a closed pipe as a normal end.
- The default version line is `algo-trainer v0.0.1`. The line `Algo Trainer v0.0.1` needs the display name set.

### Assumptions

- The candidate order of the seeded pick is the order of the query result, sorted by title without case. The `AT_SEED=7` cases of step 3 confirm it. [Problems]
- `truncate_utf16` stops before a character that JavaScript would cut in half. No bundled description has such a character at unit 100. [Behaviour that differs between JavaScript and Rust]
- One reading of the clock per run is enough. No command depends on time passing during its run, apart from the duration of `run`, which is measured separately. [Context]
- The version line stays `Algo Trainer v<version>`, with the display name set for it. [Command line]
- `-h` on a command prints the same help as `--help`, as the trial showed for flags with one-line descriptions. No flag gets a long description. [Command line]
- The extra keys of `.problem.json` are kept as untyped values. The TypeScript program keeps every key it finds in the file when it rewrites it, and adds only `hintsUsed`. [Configuration and state]
- The `fish` completion script is not checked on a machine without `fish`. [Not verified]
- The clippy list for principle 3 is `disallowed-methods`, `disallowed-macros` and `disallowed-types` in `clippy.toml`, with `#![allow]` at the top of `main.rs` and `cli/mod.rs`. It is tried in step 0, and step 0 fails if a banned call outside those modules is not reported. [Not verified]
