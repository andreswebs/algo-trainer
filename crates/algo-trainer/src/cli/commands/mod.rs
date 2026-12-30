//! One module for each command, and what several of them share.

mod challenge;
mod config;
mod init;
mod list;

use std::path::PathBuf;

use problem_model::Problem;

use super::args::{Command, GlobalArgs};
use crate::context::Context;
use crate::error::{Code, Error, Result};
use crate::problem::Catalog;
use crate::text::{truncate_utf16, utf16_len};
use crate::workspace::find_workspace;

pub fn run(command: &Command, flags: &GlobalArgs, ctx: &mut Context) -> Result<()> {
    match command {
        Command::Challenge(args) => challenge::run(args, ctx),
        Command::Config(args) => config::run(args, ctx),
        Command::Init(args) => init::run(args, ctx),
        Command::List(args) => list::run(args, flags.verbose, ctx),
        _ => Err(Error::new(
            Code::Unknown,
            format!("{} is not implemented yet", command.name()),
        )),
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
