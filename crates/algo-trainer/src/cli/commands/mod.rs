//! One module for each command, and what several of them share.

mod challenge;
mod complete;
pub mod completions;
mod config;
mod hint;
mod init;
mod list;
mod progress;
mod run;

use std::path::{Path, PathBuf};

use problem_model::{LanguageId, Problem};

use super::args::{Command, GlobalArgs};
use crate::context::Context;
use crate::error::{Code, Error, Result};
use crate::language::definition;
use crate::problem::Catalog;
use crate::text::{truncate_utf16, utf16_len};
use crate::workspace::{Layout, find_workspace};

pub fn run(command: &Command, flags: &GlobalArgs, ctx: &mut Context) -> Result<()> {
    match command {
        Command::Completions(args) => {
            completions::run(args, &mut ctx.output);
            Ok(())
        }
        Command::Challenge(args) => challenge::run(args, ctx),
        Command::Complete(args) => complete::run(args, ctx),
        Command::Config(args) => config::run(args, ctx),
        Command::Hint(args) => hint::run(args, ctx),
        Command::Init(args) => init::run(args, ctx),
        Command::List(args) => list::run(args, flags.verbose, ctx),
        Command::Progress(args) => progress::run(args, ctx),
        Command::Run(args) => run::run(args, ctx),
    }
}

/// The root of the workspace that a command works in, as it was given: that of `AT_WORKSPACE`, then
/// the one that holds the current directory, then the configured one, then the current directory.
fn workspace_root(ctx: &Context) -> PathBuf {
    let given = |text: &String| (!text.is_empty()).then(|| PathBuf::from(text));
    ctx.config
        .overrides()
        .workspace
        .as_ref()
        .and_then(given)
        .or_else(|| find_workspace(&ctx.cwd).map(|layout| layout.root().to_owned()))
        .or_else(|| given(&ctx.config.file().workspace))
        .unwrap_or_else(|| ctx.cwd.clone())
}

/// The workspace that a command works in, which must exist.
fn require_workspace(ctx: &Context) -> Result<Layout> {
    let layout = Layout::new(&workspace_root(ctx), &ctx.cwd).map_err(|error| {
        let message = format!("Failed to validate workspace: {}", error.message);
        Error::new(Code::Workspace, message)
    })?;
    if layout.is_initialized() {
        Ok(layout)
    } else {
        Err(Error::new(
            Code::Workspace,
            "Workspace not initialized. Run \"algo-trainer init\" to create workspace structure.",
        ))
    }
}

/// The language of a flag, or the configured one.
fn chosen_language(flag: Option<&str>, ctx: &Context) -> Result<LanguageId> {
    let Some(name) = flag else {
        return Ok(ctx.config.effective().language);
    };
    LanguageId::parse(name).ok_or_else(|| {
        Error::new(Code::Validation, format!("Invalid language: {name}"))
            .hint(format!("Valid languages: {}", language_names()))
    })
}

fn language_names() -> String {
    let names: Vec<_> = LanguageId::ALL.iter().map(|id| id.name()).collect();
    names.join(", ")
}

/// A problem by its ID or its slug.
fn find_problem<'a>(catalog: &'a Catalog, name: &str) -> Option<&'a Problem> {
    catalog.by_id(name).or_else(|| catalog.by_slug(name))
}

/// The error for a problem directory in a language that the program does not have.
///
/// It names the solution in a supported language when there is one, because `challenge --force`
/// would overwrite it.
fn unsupported_folder(problem_dir: &Path, language: &str) -> Error {
    let slug = problem_dir.file_name().unwrap_or_default();
    let slug = slug.to_string_lossy();
    let solution = LanguageId::ALL.iter().find_map(|&id| {
        let file = definition(id).solution_file();
        problem_dir.join(file).exists().then_some((id, file))
    });
    let advice = match solution {
        Some((id, file)) => format!(
            "To use its {file}, run: algo-trainer run {slug} --language {}",
            id.name()
        ),
        None => format!(
            "To start again, replacing README.md but keeping your old solution file, run: \
             algo-trainer challenge {slug} --force"
        ),
    };
    Error::new(
        Code::Workspace,
        format!(
            "Problem '{slug}' was created in {language}, which is not supported. Supported \
             languages: {}. {advice}",
            language_names()
        ),
    )
}

/// Loads the problems, and warns about each custom problem that cannot be used.
fn load_catalog(ctx: &mut Context) -> Result<Catalog> {
    let mut notices = Vec::new();
    let loaded = Catalog::load(&ctx.paths.custom_problems_dir, &mut notices);
    ctx.output.notices(notices);
    loaded.map_err(|_| {
        Error::new(
            Code::Problem,
            "Failed to initialize problem database. Ensure the problem data files are accessible \
             and properly formatted.",
        )
    })
}

/// Puts the kind of the error in front of its message.
fn with_kind(error: Error) -> Error {
    let (code, kind) = match error.code {
        Code::Workspace => (Code::Workspace, "Workspace error:"),
        Code::Problem => (Code::Problem, "Problem error:"),
        Code::Command => (Code::Command, "Command error:"),
        _ => (Code::Unknown, "Unexpected error:"),
    };
    Error::new(code, kind).details(error.message)
}

/// The start of a description, on which the lists show what a problem is about.
fn short_description(problem: &Problem) -> String {
    const LENGTH: usize = 100;
    let description = &problem.description;
    if utf16_len(description) > LENGTH {
        format!("{}...", truncate_utf16(description, LENGTH))
    } else {
        description.clone()
    }
}

fn problem_summary(problem: &Problem) -> String {
    let mut lines = vec![
        format!(
            "{} [{}]",
            problem.title,
            problem.difficulty.name().to_uppercase()
        ),
        format!("ID: {} | Slug: {}", problem.id, problem.slug),
    ];
    if !problem.tags.is_empty() {
        lines.push(format!("Tags: {}", problem.tags.join(", ")));
    }
    lines.extend([String::new(), short_description(problem), String::new()]);
    lines.push(format!("Examples: {}", problem.examples.len()));
    if !problem.hints.is_empty() {
        lines.push(format!("Hints available: {}", problem.hints.len()));
    }
    lines.join("\n")
}
