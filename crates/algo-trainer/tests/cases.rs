//! Runs the cases of `test/cases/`, described in the `README.md` there. Each case is one test.
//!
//! `cargo test --test cases hint` runs the cases with `hint` in their name. `AT_CASES_UPDATE=1`
//! records the actual output as the expected one.

#![allow(
    clippy::disallowed_methods,
    clippy::disallowed_macros,
    clippy::disallowed_types,
    clippy::unwrap_used
)]

use std::collections::{BTreeMap, BTreeSet};
use std::fs::{self, Permissions};
use std::io::Write;
use std::os::unix::fs::PermissionsExt;
use std::os::unix::process::ExitStatusExt;
use std::path::{Path, PathBuf};
use std::process::{Command, ExitCode, Stdio};
use std::sync::Mutex;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::{env, thread};

use serde::Deserialize;

const REPOSITORY: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../..");
const CASES_DIR: &str = "test/cases";
const CASE_CHANGES: &str = "docs/specs/rs-migration/case-changes.md";
/// Stands for the temporary directory of the case.
const TMP: &str = "<TMP>";

type Outcome<T = ()> = Result<T, String>;

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct CaseFile {
    args: Vec<String>,
    exit_code: i32,
    #[serde(default)]
    stdin: String,
    cwd: Option<String>,
    #[serde(default)]
    env: BTreeMap<String, String>,
    #[serde(default)]
    absent: Vec<String>,
    #[serde(default)]
    needs: Vec<String>,
    stdout_lines: Option<Vec<String>>,
    stderr_lines: Option<Vec<String>>,
    #[serde(default)]
    setup: Vec<SetupStep>,
}

#[derive(Deserialize)]
#[serde(untagged)]
enum SetupStep {
    Run(RunStep),
    File(FileStep),
    Mkdir(MkdirStep),
    Remove(RemoveStep),
    Chmod(ChmodStep),
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct RunStep {
    args: Vec<String>,
    #[serde(default)]
    stdin: String,
    cwd: Option<String>,
    #[serde(default)]
    env: BTreeMap<String, String>,
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct FileStep {
    file: String,
    content: String,
    mode: Option<String>,
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct MkdirStep {
    mkdir: String,
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct RemoveStep {
    remove: String,
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct ChmodStep {
    chmod: String,
    mode: String,
}

struct Execution {
    status: i32,
    stdout: String,
    stderr: String,
}

fn main() -> ExitCode {
    // Flags of the default test framework, such as `--nocapture`, have no effect here.
    let filters: Vec<_> = env::args()
        .skip(1)
        .filter(|arg| !arg.starts_with('-'))
        .collect();
    let is_chosen = |name: &str| {
        filters.is_empty() || filters.iter().any(|filter| name.contains(filter.as_str()))
    };
    let repository = Path::new(REPOSITORY);
    let cases = repository.join(CASES_DIR);

    let names = match case_names(&cases) {
        Ok(names) => names,
        Err(error) => {
            println!("{error}");
            return ExitCode::FAILURE;
        }
    };
    let mut failures = Vec::new();
    let lists = "lists";
    if is_chosen(lists)
        && let Err(error) = check_lists(repository, &names)
    {
        failures.push((lists.to_owned(), error));
    }

    let chosen: Vec<_> = names.iter().filter(|name| is_chosen(name)).collect();
    let next = AtomicUsize::new(0);
    let skipped = Mutex::new(Vec::new());
    let failed = Mutex::new(&mut failures);
    thread::scope(|scope| {
        for _ in 0..thread::available_parallelism().map_or(4, usize::from) {
            scope.spawn(|| {
                while let Some(name) = chosen.get(next.fetch_add(1, Ordering::Relaxed)) {
                    match run_case(&cases.join(name)) {
                        Ok(None) => {}
                        Ok(Some(tool)) => skipped.lock().unwrap().push((*name, tool)),
                        Err(error) => failed.lock().unwrap().push(((*name).clone(), error)),
                    }
                }
            });
        }
    });

    let skipped = skipped.into_inner().unwrap();
    for (name, tool) in &skipped {
        println!("{name}: skipped, {tool} is not installed");
    }
    for (name, error) in &failures {
        println!("\n---- {name} ----\n{error}");
    }
    println!(
        "\ncases: {} run, {} failed, {} skipped, {} filtered out",
        chosen.len() - skipped.len(),
        failures.len(),
        skipped.len(),
        names.len() - chosen.len()
    );
    if failures.is_empty() {
        ExitCode::SUCCESS
    } else {
        ExitCode::FAILURE
    }
}

fn case_names(cases: &Path) -> Outcome<BTreeSet<String>> {
    let mut names = BTreeSet::new();
    for entry in fs::read_dir(cases).map_err(at(cases))? {
        let entry = entry.map_err(at(cases))?;
        if entry.path().is_dir() {
            names.insert(entry.file_name().to_string_lossy().into_owned());
        }
    }
    Ok(names)
}

/// Every case that expects the output of the Rust program alone has a reason in `CASE_CHANGES`.
fn check_lists(repository: &Path, names: &BTreeSet<String>) -> Outcome {
    let listed = read(&repository.join(CASES_DIR).join("rust-only.txt"))?;
    let listed: BTreeSet<_> = listed.lines().filter(|line| !line.is_empty()).collect();
    let table = read(&repository.join(CASE_CHANGES))?;
    let explained: BTreeSet<_> = table
        .lines()
        .filter_map(|line| line.strip_prefix("| `")?.split('`').next())
        .collect();
    let unknown: Vec<_> = listed
        .iter()
        .filter(|name| !names.contains(**name))
        .collect();
    let different: Vec<_> = listed.symmetric_difference(&explained).collect();
    if unknown.is_empty() && different.is_empty() {
        Ok(())
    } else {
        Err(format!(
            "rust-only.txt names cases that do not exist: {unknown:?}\n\
             only in one of rust-only.txt and {CASE_CHANGES}: {different:?}"
        ))
    }
}

/// Runs one case, or gives the program that it needs and that is not installed.
fn run_case(dir: &Path) -> Outcome<Option<String>> {
    let source = read(&dir.join("case.toml"))?;
    let temporary = tempfile::Builder::new()
        .prefix("algo-trainer-case-")
        .tempdir()
        .map_err(|error| error.to_string())?;
    // On macOS the temporary directory is behind a symbolic link, which the program resolves.
    let root = Root(temporary.path().canonicalize().map_err(at(dir))?);
    let tmp = root.0.to_string_lossy().into_owned();
    let case: CaseFile =
        toml::from_str(&source.replace(TMP, &tmp)).map_err(|error| error.to_string())?;
    if let Some(tool) = case.needs.iter().find(|tool| !is_installed(tool)) {
        return Ok(Some(tool.clone()));
    }

    for step in &case.setup {
        prepare(&root.0, step)?;
    }
    let result = run(
        &root.0,
        &case.args,
        &case.stdin,
        case.cwd.as_deref(),
        &case.env,
    )?;
    if result.status != case.exit_code {
        return Err(format!(
            "exit code {} instead of {}\n{}{}",
            result.status, case.exit_code, result.stdout, result.stderr
        ));
    }

    let update = env::var_os("AT_CASES_UPDATE").is_some_and(|value| value == "1");
    let streams = [
        ("stdout", &result.stdout, &case.stdout_lines),
        ("stderr", &result.stderr, &case.stderr_lines),
    ];
    for (name, actual, lines) in streams {
        let actual = normalize(actual, &tmp);
        let expected = dir.join(name);
        if let Some(lines) = lines {
            for line in lines.iter().map(|line| line.replace(&tmp, TMP)) {
                if !actual.split('\n').any(|actual| actual == line) {
                    return Err(format!("{name} lacks the line: {line}\n{actual}"));
                }
            }
        } else if case.needs.is_empty() && (update || expected.exists()) {
            compare(&expected, &actual, name, update)?;
        }
    }
    let out = dir.join("out");
    for file in files_below(&out)? {
        let actual = normalize(&read(&root.0.join(&file))?, &tmp);
        compare(
            &out.join(&file),
            &actual,
            &file.display().to_string(),
            update,
        )?;
    }
    match case
        .absent
        .iter()
        .find(|file| root.0.join(file.as_str()).exists())
    {
        Some(file) => Err(format!("{file} must not exist")),
        None => Ok(None),
    }
}

/// The temporary directory of a case, which must be writable again to be deleted.
struct Root(PathBuf);

impl Drop for Root {
    fn drop(&mut self) {
        let _ = Command::new("chmod")
            .args(["-R", "u+rwX"])
            .arg(&self.0)
            .status();
    }
}

fn prepare(root: &Path, step: &SetupStep) -> Outcome {
    match step {
        SetupStep::Run(step) => {
            let result = run(
                root,
                &step.args,
                &step.stdin,
                step.cwd.as_deref(),
                &step.env,
            )?;
            if result.status != 0 {
                return Err(format!(
                    "setup step failed: {}\n{}",
                    step.args.join(" "),
                    result.stderr
                ));
            }
            Ok(())
        }
        SetupStep::File(step) => {
            let file = root.join(&step.file);
            if let Some(parent) = file.parent() {
                fs::create_dir_all(parent).map_err(at(parent))?;
            }
            fs::write(&file, &step.content).map_err(at(&file))?;
            step.mode
                .as_deref()
                .map_or(Ok(()), |mode| set_mode(&file, mode))
        }
        SetupStep::Mkdir(step) => {
            let directory = root.join(&step.mkdir);
            fs::create_dir_all(&directory).map_err(at(&directory))
        }
        SetupStep::Remove(step) => {
            let target = root.join(&step.remove);
            if target.is_dir() {
                fs::remove_dir_all(&target)
            } else {
                fs::remove_file(&target)
            }
            .map_err(at(&target))
        }
        SetupStep::Chmod(step) => set_mode(&root.join(&step.chmod), &step.mode),
    }
}

fn set_mode(file: &Path, mode: &str) -> Outcome {
    let mode = u32::from_str_radix(mode, 8).map_err(|error| format!("mode {mode}: {error}"))?;
    fs::set_permissions(file, Permissions::from_mode(mode)).map_err(at(file))
}

fn run(
    root: &Path,
    args: &[String],
    stdin: &str,
    cwd: Option<&str>,
    env: &BTreeMap<String, String>,
) -> Outcome<Execution> {
    let program = Path::new(env!("CARGO_BIN_EXE_algo-trainer"));
    let mut child = Command::new(program)
        .args(args)
        .current_dir(root.join(cwd.unwrap_or(".")))
        .env_clear()
        .env("PATH", env::var_os("PATH").unwrap_or_default())
        .env("HOME", root.join("home"))
        .env("XDG_CONFIG_HOME", root.join("xdg/config"))
        .env("XDG_DATA_HOME", root.join("xdg/data"))
        .env("XDG_CACHE_HOME", root.join("xdg/cache"))
        .env("XDG_STATE_HOME", root.join("xdg/state"))
        .env("TZ", "UTC")
        .env("AT_SEED", "7")
        .env("SOURCE_DATE_EPOCH", "1767225600")
        .envs(env)
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()
        .map_err(at(program))?;
    if let Some(mut input) = child.stdin.take() {
        // A program that does not read its input may have ended.
        let _ = input.write_all(stdin.as_bytes());
    }
    let output = child.wait_with_output().map_err(at(program))?;
    let status = output.status;
    Ok(Execution {
        status: status
            .code()
            .or_else(|| Some(128 + status.signal()?))
            .unwrap_or(-1),
        stdout: String::from_utf8_lossy(&output.stdout).into_owned(),
        stderr: String::from_utf8_lossy(&output.stderr).into_owned(),
    })
}

/// Replaces what differs between two runs or two machines: the temporary directory, durations
/// such as `12ms`, and the platform of an error message.
fn normalize(text: &str, tmp: &str) -> String {
    let text = text.replace(tmp, TMP);
    let is_word = |character: char| character.is_ascii_alphanumeric() || character == '_';
    let mut pieces: Vec<&str> = Vec::new();
    let mut rest = text.as_str();
    while let Some(first) = rest.chars().next() {
        let end = rest
            .find(|character| is_word(character) != is_word(first))
            .unwrap_or(rest.len());
        let (piece, after) = rest.split_at(end);
        pieces.push(piece);
        rest = after;
    }
    for index in 0..pieces.len() {
        let is_duration = pieces[index].strip_suffix("ms").is_some_and(|number| {
            !number.is_empty() && number.bytes().all(|byte| byte.is_ascii_digit())
        });
        if is_duration {
            pieces[index] = "<N>ms";
        }
        if index >= 2 && pieces[index - 2] == "platform" && pieces[index - 1] == ": " {
            pieces[index] = "<OS>";
        }
    }
    pieces.concat()
}

fn compare(expected_file: &Path, actual: &str, label: &str, update: bool) -> Outcome {
    if update {
        return fs::write(expected_file, actual).map_err(at(expected_file));
    }
    let expected = read(expected_file)?;
    if expected == actual {
        return Ok(());
    }
    let line = expected
        .split('\n')
        .zip(actual.split('\n'))
        .take_while(|(expected, actual)| expected == actual)
        .count()
        + 1;
    Err(format!(
        "{label} differs from line {line}\nexpected:\n{expected}\nactual:\n{actual}"
    ))
}

/// The files at every level below a directory, by their path from there.
fn files_below(root: &Path) -> Outcome<Vec<PathBuf>> {
    let mut files = Vec::new();
    let mut directories = vec![root.to_owned()];
    while let Some(directory) = directories.pop() {
        if !directory.exists() {
            continue;
        }
        for entry in fs::read_dir(&directory).map_err(at(&directory))? {
            let path = entry.map_err(at(&directory))?.path();
            if path.is_dir() {
                directories.push(path);
            } else if let Ok(name) = path.strip_prefix(root) {
                files.push(name.to_owned());
            }
        }
    }
    Ok(files)
}

fn is_installed(tool: &str) -> bool {
    let path = env::var_os("PATH").unwrap_or_default();
    env::split_paths(&path).any(|directory| directory.join(tool).is_file())
}

fn read(file: &Path) -> Outcome<String> {
    fs::read(file)
        .map(|bytes| String::from_utf8_lossy(&bytes).into_owned())
        .map_err(at(file))
}

/// Names the file in an error message.
fn at(file: &Path) -> impl Fn(std::io::Error) -> String {
    move |error| format!("{}: {error}", file.display())
}
