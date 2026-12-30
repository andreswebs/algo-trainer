//! The `challenge` command: writes a problem into the workspace.

use problem_model::{Difficulty, LanguageId, Problem};

use super::{load_catalog, problem_summary, with_kind, workspace_root};
use crate::cli::args::ChallengeArgs;
use crate::cli::output::Output;
use crate::cli::prompt::{confirm, select};
use crate::config::env::{SEED_FORMAT, parse_seed};
use crate::context::Context;
use crate::error::{Code, Error, Result};
use crate::language::definition;
use crate::problem::{Catalog, Query, filter, pick};
use crate::template::ProblemTemplates;
use crate::workspace::{
    self, FolderLanguage, Layout, Overwrite, Scaffolded, Slug, folder_language, scaffold,
};

pub fn run(args: &ChallengeArgs, ctx: &mut Context) -> Result<()> {
    let seed = match &args.seed {
        None => ctx.seed,
        Some(text) => Some(parse_seed(text).ok_or_else(|| {
            Error::new(Code::Validation, format!("Invalid seed: \"{text}\"")).hint(SEED_FORMAT)
        })?),
    };
    let layout = open_workspace(ctx).map_err(with_kind)?;
    let catalog = load_catalog(ctx).map_err(with_kind)?;
    let problem = choose(args, seed, &catalog, ctx)?;

    let config = ctx.config.effective();
    let language = match args.language.as_deref() {
        None => config.language,
        Some(name) => LanguageId::parse(name).ok_or_else(|| {
            let names: Vec<_> = LanguageId::ALL.iter().map(|id| id.name()).collect();
            Error::new(Code::Validation, format!("Invalid language: {name}"))
                .hint(format!("Valid languages: {}", names.join(", ")))
        })?,
    };
    let templates = ProblemTemplates {
        problem,
        language,
        style: config.preferences.template_style,
        now: ctx.now,
    };
    if let Some(written) = write(&layout, &templates, args.force, ctx).map_err(with_kind)? {
        print_result(&templates, &written, &mut ctx.output);
    }
    Ok(())
}

/// The workspace, created when it is not there.
fn open_workspace(ctx: &mut Context) -> Result<Layout> {
    let root = workspace_root(ctx);
    let layout = Layout::new(&root, &ctx.cwd)?;
    if !layout.is_initialized() {
        ctx.output
            .info("Workspace not initialized. Initializing now...");
        workspace::init(&layout)?;
        ctx.output
            .info(&format!("Workspace initialized at: {}", root.display()));
    }
    Ok(layout)
}

fn choose<'a>(
    args: &ChallengeArgs,
    seed: Option<u64>,
    catalog: &'a Catalog,
    ctx: &mut Context,
) -> Result<&'a Problem> {
    let target = args.target.as_deref().filter(|text| !text.is_empty());
    let named = target.and_then(|text| {
        let text = text.to_lowercase();
        Difficulty::ALL
            .into_iter()
            .find(|difficulty| difficulty.name() == text)
    });
    if let (Some(slug), None) = (target, named) {
        return catalog.by_slug(slug).ok_or_else(|| {
            Error::new(Code::Problem, format!("Problem not found: {slug}")).hint(
                "Use \"algo-trainer list\" to see available problems, or try a search with \
                 \"algo-trainer list -s <term>\"",
            )
        });
    }

    let mut difficulty = named.or(args.difficulty.map(Into::into));
    if difficulty.is_none() && !args.random && ctx.interactive {
        difficulty = ask_difficulty(ctx);
    }
    let query = Query {
        difficulty,
        tags: args.category.iter().chain(&args.topic).cloned().collect(),
        ..Query::default()
    };
    let candidates = filter(catalog.all(), &query).problems;
    let seed = seed.unwrap_or_else(|| fastrand::u64(..));
    pick(&candidates, seed).ok_or_else(|| {
        let message = "No problems found matching the specified filters";
        Error::new(Code::Problem, message)
    })
}

fn ask_difficulty(ctx: &mut Context) -> Option<Difficulty> {
    let names = Difficulty::ALL.map(Difficulty::name);
    let message = "Select difficulty level:";
    let index = select(&mut ctx.input, &mut ctx.output, message, &names)?;
    ctx.output
        .info(&format!("Selected difficulty: {}", names[index]));
    Some(Difficulty::ALL[index])
}

/// Writes the files, or nothing when the user wants to keep those that exist.
fn write(
    layout: &Layout,
    templates: &ProblemTemplates,
    force: bool,
    ctx: &mut Context,
) -> Result<Option<Scaffolded>> {
    let problem = templates.problem;
    let dir = layout.problem_dir(&Slug::parse(&problem.slug)?);
    let folder = folder_language(&dir);
    let solution = definition(templates.language).solution_file();
    let exists = matches!(folder, FolderLanguage::Unsupported(_)) || dir.join(solution).exists();

    if exists && !force {
        ctx.output.warn(&format!(
            "Problem '{}' already exists in workspace",
            problem.slug
        ));
        if let FolderLanguage::Unsupported(language) = folder {
            ctx.output.info(&format!(
                "It was created in {language}, which is not supported"
            ));
        }
        ctx.output.info("Use --force to overwrite existing files");
        let question = "Do you want to overwrite existing files?";
        if !confirm(&mut ctx.input, &mut ctx.output, question) {
            ctx.output.info("Operation cancelled");
            return Ok(None);
        }
    }

    ctx.output
        .info(&format!("Generating files for: {}", problem.title));
    let overwrite = if force || exists {
        Overwrite::Force
    } else {
        Overwrite::Skip
    };
    scaffold(layout, templates, overwrite).map(Some)
}

fn print_result(templates: &ProblemTemplates, written: &Scaffolded, output: &mut Output) {
    let problem = templates.problem;
    output.success(&format!("Started challenge: {}", problem.title));
    output.newline();
    output.log(&problem_summary(problem));
    output.newline();

    output.info(&format!("Language: {}", templates.language.name()));
    output.info(&format!("Template style: {}", templates.style.name()));
    output.info(&format!("Problem directory: {}", written.dir.display()));
    if !written.created.is_empty() {
        output.info(&format!("Created {} file(s)", written.created.len()));
    }
    if !written.skipped.is_empty() {
        output.info(&format!(
            "Skipped {} existing file(s)",
            written.skipped.len()
        ));
    }
}
