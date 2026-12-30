//! One module for each command, and what several of them share.

mod config;

use super::args::Command;
use crate::context::Context;
use crate::error::{Code, Error, Result};

pub fn run(command: &Command, ctx: &mut Context) -> Result<()> {
    match command {
        Command::Config(args) => config::run(args, ctx),
        _ => Err(Error::new(
            Code::Unknown,
            format!("{} is not implemented yet", command.name()),
        )),
    }
}
