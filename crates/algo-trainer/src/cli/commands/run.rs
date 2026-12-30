//! The `run` command: builds a solution, runs it and compares its output.

use std::fs;
use std::path::{Path, PathBuf};
use std::time::Instant;

use problem_model::{LanguageId, OutputOrder};

use super::{chosen_language, load_catalog, require_workspace, unsupported_folder};
use crate::cli::args::RunArgs;
use crate::config::paths::normalize;
use crate::context::Context;
use crate::error::{Code, Error, Report, Result};
use crate::language::{Build, Execution, RunRequest, definition, execute};
use crate::output::Output;
use crate::runner::{diff, output_matches};
use crate::workspace::{FolderLanguage, Layout, Slug, find_problem_dir, folder_language};

pub fn run(args: &RunArgs, ctx: &mut Context) -> Result<()> {
    let prefixed = |error: Error| match error.report {
        Report::Printed => error,
        _ => Error {
            message: format!("Run failed: {}", error.message),
            ..error
        },
    };
    let given = args.language.as_deref();
    let given = given.map(|name| chosen_language(Some(name), ctx));
    let given = given.transpose()?;
    let layout = require_workspace(ctx).map_err(prefixed)?;
    let dir = problem_dir(args.slug.as_deref(), &layout, ctx)?;
    let language = match given {
        Some(language) => language,
        None => language_of(&dir, ctx)?,
    };
    build_and_run(args, &dir, language, ctx).map_err(prefixed)
}

/// The directory of the given problem, or the one that holds the current directory.
fn problem_dir(name: Option<&str>, layout: &Layout, ctx: &Context) -> Result<PathBuf> {
    let Some(name) = name.filter(|name| !name.is_empty()) else {
        return find_problem_dir(&ctx.cwd).ok_or_else(|| {
            Error::new(
                Code::Workspace,
                "Couldn't determine which problem to run. Pass a slug (e.g. 'algo-trainer run \
                 two-sum') or cd into a problem directory.",
            )
        });
    };
    Slug::parse(name)
        .ok()
        .map(|slug| layout.problem_dir(&slug))
        .filter(|dir| dir.exists())
        .ok_or_else(|| {
            let dir = normalize(&layout.problems().join(name));
            Error::new(
                Code::Workspace,
                format!(
                    "No scaffolded problem at {}. Run 'algo-trainer challenge {name}' first.",
                    dir.display()
                ),
            )
        })
}

fn language_of(problem_dir: &Path, ctx: &Context) -> Result<LanguageId> {
    match folder_language(problem_dir) {
        FolderLanguage::Supported(language) => Ok(language),
        FolderLanguage::Unsupported(name) => Err(unsupported_folder(problem_dir, &name)),
        FolderLanguage::Unknown => Ok(ctx.config.effective().language),
    }
}

fn build_and_run(
    args: &RunArgs,
    problem_dir: &Path,
    language: LanguageId,
    ctx: &mut Context,
) -> Result<()> {
    let file = |given: &Option<String>, name: &str| match given {
        Some(path) => normalize(&ctx.cwd.join(path)),
        None => problem_dir.join(name),
    };
    let input_file = file(&args.input, "input.txt");
    let expected_file = file(&args.expected, "expected.txt");

    let output = &mut ctx.output;
    output.info(&format!("Problem: {}", problem_dir.display()));
    output.info(&format!("Language: {}", language.name()));
    output.info(&format!("Input: {}", input_file.display()));
    if args.no_build {
        output.info("Skipping build (--no-build)");
    }

    let request = RunRequest {
        problem_dir,
        input_file: &input_file,
        rebuild: !args.no_build,
    };
    let language = definition(language);
    let mut solution = match language.build(&request)? {
        Build::Ready(command) => command,
        Build::Failed { output: text } => {
            output.error("Build failed:", None);
            output.log(&text);
            return Err(printed());
        }
    };
    let start = Instant::now();
    let execution = execute(&mut solution)?;
    let millis = (start.elapsed().as_micros() + 500) / 1000;

    if execution.exit_code != 0 {
        let own_stderr = language.unimplemented(&execution.stderr);
        if own_stderr.is_some() {
            output.error("The solution is not implemented yet", None);
            let file = problem_dir.join(language.solution_file());
            output.info(&format!("Write it in {} and run it again", file.display()));
        } else {
            let code = execution.exit_code;
            let message = format!("Binary exited with code {code} after {millis}ms");
            output.error(&message, None);
        }
        print_stream("stderr", own_stderr.unwrap_or(&execution.stderr), output);
        print_stream("stdout", &execution.stdout, output);
        return Err(printed());
    }

    let stdout = &execution.stdout;
    output.data(stdout.strip_suffix('\n').unwrap_or(stdout));
    print_stream("stderr", &execution.stderr, output);
    if args.no_diff {
        output.info(&format!("Run completed in {millis}ms (diff skipped)"));
        return Ok(());
    }
    check(&execution, &expected_file, problem_dir, millis, ctx)
}

fn print_stream(name: &str, text: &str, output: &mut Output) {
    if !text.is_empty() {
        output.log(&format!("--- {name} ---"));
        output.log(text);
    }
}

fn check(
    execution: &Execution,
    expected_file: &Path,
    problem_dir: &Path,
    millis: u128,
    ctx: &mut Context,
) -> Result<()> {
    if !expected_file.exists() {
        ctx.output.info(&format!(
            "No expected.txt at {} — skipping diff. Run with --no-diff to silence this.",
            expected_file.display()
        ));
        ctx.output.info(&format!("Run completed in {millis}ms"));
        return Ok(());
    }
    let expected = fs::read(expected_file).map_err(|error| {
        let message = format!("Failed to read file: {}: {error}", expected_file.display());
        Error::new(Code::FileSystem, message)
    })?;
    let expected = String::from_utf8_lossy(&expected);
    let actual = &execution.stdout;
    if expected == *actual {
        ctx.output
            .info(&format!("PASS — output matches expected.txt ({millis}ms)"));
        return Ok(());
    }

    let order = load_catalog(ctx)?
        .by_slug(
            &problem_dir
                .file_name()
                .unwrap_or_default()
                .to_string_lossy(),
        )
        .and_then(|problem| problem.output_order)
        .unwrap_or_default();
    let output = &mut ctx.output;
    if output_matches(&expected, actual, order) {
        output.info(&format!(
            "PASS — output matches expected.txt in a different order ({millis}ms)"
        ));
        return Ok(());
    }
    output.error("FAIL — output does not match expected.txt", None);
    if order != OutputOrder::Exact {
        output.info("This problem accepts the results in any order.");
    }
    output.log("--- diff (- expected, + actual) ---");
    output.log(&diff(&expected, actual));
    Err(printed())
}

/// The end of a run that failed and has said why.
fn printed() -> Error {
    Error {
        report: Report::Printed,
        ..Error::new(Code::Unknown, "The run failed")
    }
}
