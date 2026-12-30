//! The `progress` command: shows how many problems are done.

use serde_json::json;

use super::{load_catalog, workspace_root};
use crate::cli::args::ProgressArgs;
use crate::cli::output::{Align, Column, Output};
use crate::context::Context;
use crate::error::{Code, Error, Result};
use crate::text::js_fixed1;
use crate::workspace::{Counts, Layout, Stats, stats};

/// How many categories are shown without `--detailed`.
const CATEGORY_LIMIT: usize = 10;

pub fn run(args: &ProgressArgs, ctx: &mut Context) -> Result<()> {
    let prefixed = |error: Error| Error {
        message: format!("Error calculating progress: {}", error.message),
        ..error
    };
    let layout = Layout::new(&workspace_root(ctx), &ctx.cwd).map_err(prefixed)?;
    if !layout.is_initialized() {
        return Err(Error::new(
            Code::Workspace,
            "Workspace not initialized. Run \"algo-trainer init\" first.",
        ));
    }
    let catalog = load_catalog(ctx).map_err(prefixed)?;
    let stats = stats(&layout, &catalog).map_err(prefixed)?;
    if args.json {
        ctx.output.json(&json!(stats));
    } else {
        print(&stats, args, &mut ctx.output);
    }
    Ok(())
}

#[allow(clippy::cast_precision_loss)]
fn print(stats: &Stats, args: &ProgressArgs, output: &mut Output) {
    let total = stats.total_problems.max(1) as f64;
    let completion = js_fixed1(stats.completed_problems as f64 / total * 100.0);

    output.newline();
    output.log("=== Progress Summary ===");
    output.newline();
    output.log(&format!(
        "Total Problems Available: {}",
        stats.total_problems
    ));
    output.log(&format!("Problems Completed: {}", stats.completed_problems));
    output.log(&format!("Problems In Progress: {}", stats.current_problems));
    output.log(&format!("Overall Completion: {completion}%"));
    output.newline();

    output.log("=== By Difficulty ===");
    output.newline();
    let rows = stats
        .by_difficulty
        .iter()
        .map(|row| (row.difficulty.as_str(), row.counts));
    print_counts(("Difficulty", 10), rows, output);
    output.newline();

    if args.category || args.detailed {
        print_categories(stats, args.detailed, output);
    }
}

fn print_categories(stats: &Stats, all: bool, output: &mut Output) {
    output.log("=== By Category ===");
    output.newline();
    let active: Vec<_> = stats
        .by_category
        .iter()
        .filter(|row| row.counts.current > 0 || row.counts.completed > 0)
        .map(|row| (row.category.as_str(), row.counts))
        .collect();
    let limit = if all { active.len() } else { CATEGORY_LIMIT };
    if active.is_empty() {
        output.log("No problems attempted yet in any category.");
    } else {
        let rows = active.iter().take(limit).copied();
        print_counts(("Category", 18), rows, output);
    }
    if active.len() > limit {
        output.newline();
        output.log(&format!("... and {} more categories", active.len() - limit));
        output.log("Use --detailed to see all categories");
    }
    output.newline();
}

fn print_counts<'a>(
    (label, width): (&'static str, usize),
    rows: impl Iterator<Item = (&'a str, Counts)>,
    output: &mut Output,
) {
    let column = |label, width, align| Column {
        label,
        width: Some(width),
        align,
    };
    let columns = [
        column(label, width, Align::Left),
        column("In Progress", 11, Align::Right),
        column("Completed", 9, Align::Right),
        column("Total", 5, Align::Right),
    ];
    let rows: Vec<_> = rows
        .map(|(name, counts)| {
            vec![
                name.to_owned(),
                counts.current.to_string(),
                counts.completed.to_string(),
                counts.total.to_string(),
            ]
        })
        .collect();
    output.table(&columns, &rows);
}
