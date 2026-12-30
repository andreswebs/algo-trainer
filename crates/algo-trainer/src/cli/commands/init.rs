//! The `init` command: creates a workspace.

use std::path::PathBuf;

use crate::cli::args::InitArgs;
use crate::config::paths::normalize;
use crate::context::Context;
use crate::error::{Error, Result};
use crate::output::Output;
use crate::workspace::{self, Layout};

pub fn run(args: &InitArgs, ctx: &mut Context) -> Result<()> {
    let path = args.path.as_deref().filter(|path| !path.is_empty());
    let root = match path {
        Some(path) => normalize(&ctx.cwd.join(path)),
        None => match ctx.config.effective().workspace {
            configured if configured.trim().is_empty() => ctx.cwd.clone(),
            configured => PathBuf::from(configured),
        },
    };
    let failed = |error: Error| {
        Error::new(error.code, "Failed to initialize workspace").details(error.message)
    };
    let layout = Layout::new(&root, &ctx.cwd).map_err(failed)?;

    if layout.is_initialized() {
        if !args.force {
            let root = root.display();
            ctx.output
                .info(&format!("Workspace already initialized at: {root}"));
            ctx.output.info("Use --force to reinitialize");
            return Ok(());
        }
        ctx.output.info("Reinitializing existing workspace...");
    }
    workspace::init(&layout).map_err(failed)?;
    ctx.output
        .success(&format!("Workspace initialized at: {}", root.display()));
    print_directories(&layout, &mut ctx.output);

    if path.is_some() {
        save_workspace(&root.display().to_string(), ctx);
    }
    Ok(())
}

fn print_directories(layout: &Layout, output: &mut Output) {
    output.newline();
    output.log("Directory structure:");
    let entries = [
        (layout.problems(), "/", "Current challenges"),
        (layout.completed(), "/", "Completed problems"),
        (layout.templates(), "/", "Code templates"),
        (layout.config(), "/", "Workspace config"),
        (layout.agent_guide(), "", "Tutor guide for AI agents"),
    ]
    .map(|(path, end, description)| (format!("{}{end}", path.display()), description));
    let width = entries.iter().map(|(path, _)| path.chars().count()).max();
    let width = width.unwrap_or_default();
    for (path, description) in entries {
        output.log(&format!("  {path:<width$} - {description}"));
    }
}

/// Makes the workspace the configured one. The workspace is there, so a failure is only a note.
fn save_workspace(root: &str, ctx: &mut Context) {
    let mut notices = Vec::new();
    let saved = ctx.config.update(&mut notices, |config| {
        root.clone_into(&mut config.workspace)
    });
    ctx.output.notices(notices);
    match saved {
        Ok(()) => ctx
            .output
            .info("Configuration updated with new workspace path"),
        Err(error) => ctx
            .output
            .info(&format!("Note: Could not update configuration: {error}")),
    }
}
