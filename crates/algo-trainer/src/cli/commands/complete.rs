//! The `complete` command: marks a problem as done and moves it out of the way.

use std::fs;

use super::{
    chosen_language, find_problem, load_catalog, problem_summary, require_workspace,
    unsupported_folder, with_kind,
};
use crate::cli::args::CompleteArgs;
use crate::cli::prompt::{select, text};
use crate::context::Context;
use crate::error::{Code, Error, Result};
use crate::language::definition;
use crate::problem::{Query, filter};
use crate::workspace::{
    FolderLanguage, Layout, NOTES_FILE, Slug, append_notes, archive, folder_language,
};

pub fn run(args: &CompleteArgs, ctx: &mut Context) -> Result<()> {
    let layout = require_workspace(ctx).map_err(with_kind)?;
    let language = chosen_language(args.language.as_deref(), ctx)?;
    let solution = definition(language).solution_file();
    let slug = target(args, &layout, ctx)
        .and_then(|name| existing(&name, solution, &layout))
        .map_err(with_kind)?;

    if let Some(notes) = notes(args, ctx) {
        append_notes(&layout.problem_dir(&slug), &notes, ctx.now).map_err(with_kind)?;
        ctx.output.info(&format!("Notes added to {NOTES_FILE}"));
    }
    if args.no_archive {
        ctx.output
            .success(&format!("Marked as completed: {}", slug.as_str()));
        ctx.output
            .info("Files kept in current workspace (--no-archive)");
    } else {
        move_away(&layout, &slug, ctx).map_err(with_kind)?;
    }
    suggest_next(&slug, ctx);
    Ok(())
}

/// The name of the problem to complete: the given one, the only one, or the one that the user
/// selects.
fn target(args: &CompleteArgs, layout: &Layout, ctx: &mut Context) -> Result<String> {
    if let Some(name) = args.slug.as_deref().filter(|name| !name.is_empty()) {
        // Without the problem data the name can still be that of a directory.
        let slug = load_catalog(ctx)
            .ok()
            .and_then(|catalog| find_problem(&catalog, name).map(|problem| problem.slug.clone()));
        return Ok(slug.unwrap_or_else(|| name.to_owned()));
    }

    let mut names = directories(layout).map_err(|error| {
        let message = format!("Failed to read problems directory: {error}");
        Error::new(Code::Command, message)
    })?;
    match names.len() {
        0 => Err(Error::new(Code::Problem, "No problems found in workspace")),
        1 => {
            ctx.output
                .info(&format!("Auto-selected problem: {}", names[0]));
            Ok(names.remove(0))
        }
        _ => {
            let options: Vec<_> = names.iter().map(String::as_str).collect();
            let message = "Select problem to complete:";
            ctx.interactive
                .then(|| select(&mut ctx.input, &mut ctx.output, message, &options))
                .flatten()
                .map(|index| names.remove(index))
                .ok_or_else(|| Error::new(Code::Command, "No problem selected"))
        }
    }
}

fn directories(layout: &Layout) -> std::io::Result<Vec<String>> {
    let mut names = Vec::new();
    for entry in fs::read_dir(layout.problems())? {
        let entry = entry?;
        if entry.file_type()?.is_dir() {
            names.push(entry.file_name().to_string_lossy().into_owned());
        }
    }
    Ok(names)
}

/// The slug of a problem that has a solution in the workspace.
fn existing(name: &str, solution: &str, layout: &Layout) -> Result<Slug> {
    if let Ok(slug) = Slug::parse(name) {
        let dir = layout.problem_dir(&slug);
        if dir.join(solution).exists() {
            return Ok(slug);
        }
        if let FolderLanguage::Unsupported(language) = folder_language(&dir) {
            return Err(unsupported_folder(&dir, &slug, &language));
        }
    }
    Err(Error::new(
        Code::Problem,
        format!("Problem '{name}' not found in workspace"),
    ))
}

/// The notes of the flag, or those that the user types.
fn notes(args: &CompleteArgs, ctx: &mut Context) -> Option<String> {
    let given = args.notes.as_deref().map(|notes| notes.trim().to_owned());
    given
        .or_else(|| {
            let message = "Add completion notes (optional):";
            ctx.interactive
                .then(|| text(&mut ctx.input, &mut ctx.output, message))
                .flatten()
        })
        .filter(|notes| !notes.is_empty())
}

fn move_away(layout: &Layout, slug: &Slug, ctx: &mut Context) -> Result<()> {
    let name = slug.as_str();
    ctx.output.info(&format!("Archiving problem: {name}"));
    let archived = archive(layout, slug, &ctx.now.to_zoned_datetime(ctx.zone.clone()))?;
    ctx.output
        .success(&format!("Completed and archived: {name}"));
    if archived.renamed {
        ctx.output
            .info("Note: A previous completion exists. Archived with timestamp.");
    }
    ctx.output
        .info(&format!("Archived to: {}", archived.dir.display()));
    Ok(())
}

/// Shows the problem and up to three others of its difficulty. The problem is completed by now, so
/// a fault here is no failure.
fn suggest_next(slug: &Slug, ctx: &mut Context) {
    let Ok(catalog) = load_catalog(ctx) else {
        return;
    };
    let Some(problem) = catalog.by_slug(slug.as_str()) else {
        return;
    };
    let output = &mut ctx.output;
    output.newline();
    output.log(&problem_summary(problem));
    output.newline();
    output.info("Looking for next challenge...");

    let query = Query {
        difficulty: Some(problem.difficulty),
        limit: Some(3),
        ..Query::default()
    };
    let mut similar = filter(catalog.all(), &query).problems;
    similar.retain(|other| other.slug != problem.slug);
    for other in &similar {
        output.info(&format!("  - {} ({})", other.title, other.slug));
    }
    if let Some(first) = similar.first() {
        let command = format!("algo-trainer challenge {}", first.slug);
        output.info(&format!("\nStart with: {command}"));
    }
}
