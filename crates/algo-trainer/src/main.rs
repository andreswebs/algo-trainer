//! Builds the context, runs the command and turns the result into an exit code.

#![allow(clippy::disallowed_methods, clippy::disallowed_macros)]

use std::env;
use std::io::{self, IsTerminal};
use std::path::Path;
use std::process::ExitCode;

use algo_trainer::VERSION;
use algo_trainer::cli::args::{Cli, Command, GlobalArgs};
use algo_trainer::cli::commands;
use algo_trainer::cli::output::{Output, OutputOptions};
use algo_trainer::config::env::{EnvVars, validate_env};
use algo_trainer::config::paths::resolve_paths;
use algo_trainer::config::{ConfigStore, Preferences, Verbosity};
use algo_trainer::context::Context;
use algo_trainer::error::{Code, Error, ErrorEnv, Report};
use clap::{CommandFactory, Parser};
use jiff::Timestamp;
use jiff::tz::TimeZone;

fn main() -> ExitCode {
    let env = environment();
    let detected = OutputOptions {
        use_colors: env.get("NO_COLOR").is_none() && io::stdout().is_terminal(),
        use_emoji: env.get("AT_NO_EMOJI").is_none(),
        verbosity: Verbosity::Normal,
    };
    let mut output = Output::new(Box::new(io::stdout()), Box::new(io::stderr()), detected);

    let settings = match validate_env(&env) {
        Ok(settings) => settings,
        Err(error) => {
            output.error(&error.message, None);
            return ExitCode::from(error.exit_code());
        }
    };

    let cli = match Cli::try_parse() {
        Ok(cli) => cli,
        Err(error) => {
            // A closed pipe, as in `algo-trainer --help | head -1`, is not a failure.
            let _ = error.print();
            return u8::try_from(error.exit_code()).map_or(ExitCode::FAILURE, ExitCode::from);
        }
    };
    let Some(command) = cli.command else {
        let _ = Cli::command().print_help();
        return ExitCode::SUCCESS;
    };

    let now = settings.fixed_time.unwrap_or_else(Timestamp::now);
    output.set_options(with_flags(detected, &cli.global));
    if let Command::Completions(args) = &command {
        // A shell runs this at its start, where the messages about a new config are in the way.
        commands::completions::run(args, &mut output);
        return ExitCode::SUCCESS;
    }

    let config_path = cli
        .global
        .config
        .as_deref()
        .or(settings.config_path.as_deref());
    let paths = resolve_paths(&env, config_path.map(Path::new));
    let mut notices = Vec::new();
    let loaded = ConfigStore::load(&paths.config_file, settings.overrides, &mut notices);
    output.notices(notices);
    let config = match loaded {
        Ok(config) => config,
        Err(error) => return fail(&error, now, &mut output),
    };
    let preferences = config.effective().preferences;
    output.set_options(with_flags(
        with_preferences(detected, &preferences),
        &cli.global,
    ));

    let cwd = match env::current_dir() {
        Ok(cwd) => cwd,
        Err(error) => {
            let message = format!("Cannot read the current directory: {error}");
            return fail(&Error::new(Code::Unknown, message), now, &mut output);
        }
    };
    let mut ctx = Context {
        config,
        paths,
        cwd,
        now,
        zone: TimeZone::system(),
        seed: settings.seed,
        input: Box::new(io::stdin().lock()),
        interactive: io::stdin().is_terminal() && io::stdout().is_terminal(),
        output,
    };
    match commands::run(&command, &cli.global, &mut ctx) {
        Ok(()) => ExitCode::SUCCESS,
        Err(error) => fail(&error, now, &mut ctx.output),
    }
}

fn environment() -> EnvVars {
    env::vars_os()
        .map(|(name, value)| {
            (
                name.to_string_lossy().into_owned(),
                value.to_string_lossy().into_owned(),
            )
        })
        .collect()
}

fn with_preferences(detected: OutputOptions, preferences: &Preferences) -> OutputOptions {
    OutputOptions {
        use_colors: detected.use_colors && preferences.use_colors,
        use_emoji: preferences.use_emoji,
        verbosity: preferences.verbosity,
    }
}

fn with_flags(options: OutputOptions, flags: &GlobalArgs) -> OutputOptions {
    OutputOptions {
        use_colors: options.use_colors && !flags.no_color,
        use_emoji: options.use_emoji && !flags.no_emoji,
        verbosity: if flags.verbose {
            Verbosity::Verbose
        } else if flags.quiet {
            Verbosity::Quiet
        } else {
            options.verbosity
        },
    }
}

/// Prints an error and gives its exit code.
fn fail(error: &Error, now: Timestamp, output: &mut Output) -> ExitCode {
    match error.report {
        Report::Plain => {
            output.error(&error.message, error.details.as_deref());
            for hint in &error.hints {
                output.info(hint);
            }
        }
        Report::Unexpected { .. } => {
            let env = ErrorEnv {
                now,
                platform: platform(),
                version: VERSION,
            };
            output.error("Unexpected error occurred", Some(&error.detail_line(&env)));
        }
        Report::Printed => {}
    }
    ExitCode::from(error.exit_code())
}

/// The name that Node gives to the operating system.
fn platform() -> &'static str {
    match env::consts::OS {
        "macos" => "darwin",
        "windows" => "win32",
        os => os,
    }
}
