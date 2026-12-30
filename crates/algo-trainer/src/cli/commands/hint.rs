//! The `hint` command: shows the hints of a problem one after the other.

use problem_model::Problem;

use super::{find_problem, load_catalog, require_workspace};
use crate::cli::args::HintArgs;
use crate::cli::output::Output;
use crate::context::Context;
use crate::error::{Code, Error, Result};
use crate::language::definition;
use crate::workspace::{ProblemMeta, Slug};

const LEVEL_NAMES: [&str; 3] = [
    "General Approach",
    "Algorithm/Data Structure",
    "Solution Strategy",
];

pub fn run(args: &HintArgs, ctx: &mut Context) -> Result<()> {
    let prefixed = |error: Error| Error {
        message: format!("Error: {}", error.message),
        ..error
    };
    let layout = require_workspace(ctx).map_err(prefixed)?;
    let catalog = load_catalog(ctx).map_err(prefixed)?;
    let Some(name) = args.problem.as_deref().filter(|name| !name.is_empty()) else {
        return Err(Error::new(
            Code::Validation,
            "Problem slug is required. Usage: algo-trainer hint <slug>",
        ));
    };
    let problem = find_problem(&catalog, name).ok_or_else(|| {
        Error::new(Code::Problem, format!("Problem '{name}' not found.")).hint(
            "Use \"algo-trainer list\" to see available problems, or provide a valid problem ID \
             or slug",
        )
    })?;
    let count = problem.hints.len();
    if let Some(level) = args.level.filter(|&level| level > count) {
        return Err(Error::new(
            Code::Validation,
            format!("Invalid hint level: {level}. Available levels: 1-{count}"),
        )
        .hint(format!("Available hint levels for this problem: 1-{count}")));
    }

    let solution = definition(ctx.config.effective().language).solution_file();
    let dir = Slug::parse(&problem.slug)
        .map(|slug| layout.problem_dir(&slug))
        .ok()
        .filter(|dir| dir.join(solution).exists());
    let meta = dir.as_deref().and_then(ProblemMeta::read);
    let used = meta
        .as_ref()
        .map(ProblemMeta::hints_used)
        .unwrap_or_default();

    let shown = show(problem, args, &used, &mut ctx.output);
    let mut now_used = used.clone();
    now_used.extend(shown.into_iter().filter(|index| !used.contains(index)));
    now_used.sort_unstable();

    if let (Some(dir), true) = (dir, now_used.len() > used.len()) {
        let saved = meta.is_some_and(|mut meta| {
            meta.set_hints_used(&now_used, ctx.now);
            meta.write(&dir).is_ok()
        });
        if !saved {
            ctx.output.warn("Could not update hint tracking metadata.");
        }
    }
    ctx.output.newline();
    Ok(())
}

/// Prints the hints that the arguments ask for, and gives their indexes.
fn show(problem: &Problem, args: &HintArgs, used: &[usize], output: &mut Output) -> Vec<usize> {
    let hints = &problem.hints;
    output.newline();
    output.log(&format!(
        "{}{} [{}]",
        output.emoji("📝"),
        problem.title,
        problem.difficulty.name().to_uppercase()
    ));
    if hints.is_empty() {
        output.info("No hints available for this problem.");
        return Vec::new();
    }

    let next = (0..hints.len()).find(|index| !used.contains(index));
    let (shown, symbol, title) = match (args.all, args.level, next) {
        (true, ..) => (
            (0..hints.len()).collect(),
            "📚",
            "All Available Hints:".to_owned(),
        ),
        (_, Some(level), _) => (vec![level - 1], "💡", format!("Hint Level {level}:")),
        (.., Some(index)) => (
            vec![index],
            "💡",
            format!("Next Hint (Level {} of {}):", index + 1, hints.len()),
        ),
        (.., None) => (
            (0..hints.len()).collect::<Vec<_>>(),
            "✨",
            "All hints have been viewed!".to_owned(),
        ),
    };
    output.newline();
    output.log(&format!("{}{title}", output.emoji(symbol)));
    output.newline();
    for &index in &shown {
        print_hint(index, &hints[index], used.contains(&index), output);
    }
    if let (false, None, Some(index)) = (args.all, args.level, next) {
        print_progress(problem, used, index, output);
    }
    shown
}

fn print_hint(index: usize, hint: &str, is_used: bool, output: &mut Output) {
    let mark = if is_used { '✓' } else { '•' };
    let name = LEVEL_NAMES
        .get(index)
        .map(|name| format!(": {name}"))
        .unwrap_or_default();
    output.newline();
    output.log(&format!("{mark} Hint {}{name}", index + 1));
    output.separator(50);
    output.log(hint);
}

fn print_progress(problem: &Problem, used: &[usize], shown: usize, output: &mut Output) {
    let count = problem.hints.len();
    let bar: String = (0..count)
        .map(|index| {
            if index == shown || used.contains(&index) {
                '█'
            } else {
                '░'
            }
        })
        .collect();
    let seen = used.len() + 1;
    output.newline();
    output.log(&format!("Progress: {bar} ({seen}/{count})"));
    if seen < count {
        output.newline();
        output.log(&format!(
            "{}Use 'algo-trainer hint {} --level {}' for the next hint",
            output.emoji("💬"),
            problem.slug,
            shown + 2
        ));
    }
}
