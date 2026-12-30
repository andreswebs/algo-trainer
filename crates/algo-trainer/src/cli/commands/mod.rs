//! One module for each command, and what several of them share.

mod config;
mod list;

use super::args::{Command, GlobalArgs};
use crate::context::Context;
use crate::error::{Code, Error, Result};
use crate::problem::Catalog;

pub fn run(command: &Command, flags: &GlobalArgs, ctx: &mut Context) -> Result<()> {
    match command {
        Command::Config(args) => config::run(args, ctx),
        Command::List(args) => list::run(args, flags.verbose, ctx),
        _ => Err(Error::new(
            Code::Unknown,
            format!("{} is not implemented yet", command.name()),
        )),
    }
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
