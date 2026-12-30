//! The `list` command: shows the problems that match some filters.

use problem_model::{Problem, to_json};
use serde_json::json;

use super::load_catalog;
use crate::cli::args::ListArgs;
use crate::cli::output::{Align, Column, Output};
use crate::context::Context;
use crate::error::{Error, Result};
use crate::problem::{Query, QueryResult, filter};
use crate::text::{truncate_utf16, utf16_len};

const DEFAULT_LIMIT: usize = 20;
const DESCRIPTION_LENGTH: usize = 100;

/// `verbose` is the flag. The verbosity of the environment or the config file adds no details here.
pub fn run(args: &ListArgs, verbose: bool, ctx: &mut Context) -> Result<()> {
    let catalog = load_catalog(ctx).map_err(|error| Error {
        message: format!("Error listing problems: {}", error.message),
        ..error
    })?;
    let query = Query {
        difficulty: args.difficulty.map(Into::into),
        tags: args
            .tag
            .as_ref()
            .or(args.category.as_ref())
            .cloned()
            .into_iter()
            .collect(),
        text: args.search.clone(),
        limit: Some(args.limit.unwrap_or(DEFAULT_LIMIT)),
    };
    let result = filter(catalog.all(), &query);

    if args.json {
        let problems: Vec<_> = result
            .problems
            .iter()
            .map(|problem| to_json(problem))
            .collect();
        ctx.output.json(&json!({
            "problems": problems,
            "total": result.total,
            "hasMore": result.problems.len() < result.total,
        }));
    } else {
        print_table(&result, verbose, &mut ctx.output);
    }
    Ok(())
}

fn print_table(result: &QueryResult, verbose: bool, output: &mut Output) {
    let QueryResult { problems, total } = result;
    if problems.is_empty() {
        output.info("No problems found.");
        return;
    }

    let column = |label, width| Column {
        label,
        width,
        align: Align::Left,
    };
    let columns = [
        column("ID", Some(6)),
        column("Difficulty", Some(10)),
        column("Title", None),
    ];
    let row = |problem: &&Problem| {
        vec![
            problem.id.clone(),
            problem.difficulty.name().to_owned(),
            problem.title.clone(),
        ]
    };
    output.newline();
    output.table(&columns, &problems.iter().map(row).collect::<Vec<_>>());

    if verbose {
        output.newline();
        for problem in problems {
            print_details(problem, output);
        }
    }

    output.newline();
    let plural = if *total == 1 { "" } else { "s" };
    output.log(&format!("Total: {total} problem{plural}"));
    if problems.len() < *total {
        output.log(&format!(
            "Showing the first {}. Use --limit {total} to show all.",
            problems.len()
        ));
    }
}

fn print_details(problem: &Problem, output: &mut Output) {
    output.log(&format!("{}:", problem.id));
    output.indented(|output| {
        let description = &problem.description;
        let more = if utf16_len(description) > DESCRIPTION_LENGTH {
            "..."
        } else {
            ""
        };
        let start = truncate_utf16(description, DESCRIPTION_LENGTH);
        output.log(&format!("Description: {start}{more}"));
        if !problem.tags.is_empty() {
            output.log(&format!("Tags: {}", problem.tags.join(", ")));
        }
    });
    output.newline();
}
