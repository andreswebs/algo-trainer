//! Reads the arguments, runs the command and turns the result into an exit code.

#![allow(clippy::disallowed_methods, clippy::disallowed_macros)]

use std::process::ExitCode;

use algo_trainer::cli::args::Cli;
use clap::{CommandFactory, Parser};

fn main() -> ExitCode {
    let cli = match Cli::try_parse() {
        Ok(cli) => cli,
        Err(error) => {
            // A closed pipe, as in `algo-trainer --help | head -1`, is not a failure.
            let _ = error.print();
            return exit_code(error.exit_code());
        }
    };

    let Some(command) = cli.command else {
        let _ = Cli::command().print_help();
        return ExitCode::SUCCESS;
    };

    eprintln!("ERROR: {} is not implemented yet", command.name());
    ExitCode::FAILURE
}

fn exit_code(code: i32) -> ExitCode {
    u8::try_from(code).map_or(ExitCode::FAILURE, ExitCode::from)
}
