//! The command line: global flags, commands and their flags.

use clap::{Args, Parser, Subcommand, ValueEnum};
use problem_model::Difficulty;

/// What the version line starts with, for the program and for each command.
const DISPLAY_NAME: &str = "Algo Trainer";

const GLOBAL_HEADING: &str = "Global options";

const PROGRAM_HELP: &str = "\
ENVIRONMENT VARIABLES:
    AT_WORKSPACE         Workspace directory path
    AT_LANGUAGE          Default language (cpp)
    AT_VERBOSE           Enable verbose output (1/0, true/false)
    AT_QUIET             Enable quiet mode (1/0, true/false)
    AT_NO_COLOR          Disable colored output (1/0, true/false)
    AT_NO_EMOJI          Disable emoji in output (1/0, true/false)
    AT_CONFIG_PATH       Custom config file path
    AT_TEMPLATE_STYLE    Template style (minimal, documented, comprehensive)
    AT_SEED              Seed for the random pick of challenge (non-negative integer)
    SOURCE_DATE_EPOCH    Fixed current time, in seconds since 1970-01-01 UTC

Note: Environment variables take precedence over configuration file settings.

EXAMPLES:
    algo-trainer challenge easy           Start an easy challenge
    algo-trainer complete two-sum         Mark 'two-sum' as completed
    algo-trainer hint two-sum             Get a hint for 'two-sum'
    algo-trainer config set language cpp  Set default language to C++
    algo-trainer init ~/my-practice       Initialize workspace

EXIT CODES:
    0    Success - Command completed successfully
    1    General error - Unexpected error occurred
    2    Usage error - Invalid arguments or usage
    3    Config error - Configuration issues
    4    Workspace error - Workspace not initialized or invalid
    5    Problem error - Problem not found or invalid

For more information about a specific command, run:
    algo-trainer <command> --help";

const CHALLENGE_HELP: &str = "\
EXAMPLES:
    algo-trainer challenge easy               Start an easy random challenge
    algo-trainer challenge two-sum            Start the \"two-sum\" problem
    algo-trainer challenge -d medium          Start a medium difficulty challenge
    algo-trainer challenge -d hard -c array   Start a hard array problem
    algo-trainer challenge --random           Start any random problem";

const COMPLETE_HELP: &str = "\
EXAMPLES:
    algo-trainer complete two-sum                      Mark \"two-sum\" as completed
    algo-trainer complete                              Complete current problem (interactive)
    algo-trainer complete two-sum -n \"Great problem!\"  Complete with notes
    algo-trainer complete --no-archive                 Mark as complete without archiving";

const COMPLETIONS_HELP: &str = "\
EXAMPLES:
    algo-trainer completions bash   Print the completion script for bash
    algo-trainer completions zsh    Print the completion script for zsh
    algo-trainer completions fish   Print the completion script for fish";

const CONFIG_HELP: &str = "\
EXAMPLES:
    algo-trainer config list                            List all configuration values
    algo-trainer config get language                    Get the language setting
    algo-trainer config set language cpp                Set default language to C++
    algo-trainer config set preferences.useEmoji false  Turn off emoji in the output
    algo-trainer config reset language                  Reset language to default
    algo-trainer config reset                           Reset all settings to defaults
    algo-trainer config list --json                     Get config as JSON";

const HINT_HELP: &str = "\
EXAMPLES:
    algo-trainer hint two-sum             Get next hint for \"two-sum\"
    algo-trainer hint 1                   Get next hint by problem ID
    algo-trainer hint two-sum --level 2   Get hint level 2
    algo-trainer hint two-sum --all       Show all hints";

const INIT_HELP: &str = "\
EXAMPLES:
    algo-trainer init                 Initialize in current directory
    algo-trainer init ~/my-practice   Initialize algo-trainer specific path
    algo-trainer init --force         Reinitialize existing workspace";

const LIST_HELP: &str = "\
EXAMPLES:
    algo-trainer list                List first 20 problems
    algo-trainer list -d easy        List easy problems
    algo-trainer list -t array       List problems with array tag
    algo-trainer list -c array       List array problems (same as -t)
    algo-trainer list -s \"two sum\"   Search for problems
    algo-trainer list -l 50          List first 50 problems
    algo-trainer list --verbose      Show detailed descriptions
    algo-trainer list --json         Output as JSON";

const PROGRESS_HELP: &str = "\
EXAMPLES:
    algo-trainer progress              Show overall progress summary
    algo-trainer progress --detailed   Show detailed breakdown
    algo-trainer progress --category   Group by category
    algo-trainer progress --json       Output as JSON";

const RUN_HELP: &str = "\
EXAMPLES:
    algo-trainer run                             Run the problem in the current directory
    algo-trainer run two-sum                     Run two-sum from anywhere inside the workspace
    algo-trainer run two-sum --no-build          Re-execute the existing binary without rebuilding
    algo-trainer run two-sum --no-diff           Just print stdout; ignore expected.txt
    algo-trainer run two-sum --input custom.txt  Run with another input file";

/// Algo Trainer - Practice algorithmic problem solving
#[derive(Debug, Parser)]
#[command(
    name = "algo-trainer",
    display_name = DISPLAY_NAME,
    version = concat!("v", env!("CARGO_PKG_VERSION")),
    propagate_version = true,
    after_help = PROGRAM_HELP,
    args_override_self = true
)]
pub struct Cli {
    #[command(flatten)]
    pub global: GlobalArgs,
    #[command(subcommand)]
    pub command: Option<Command>,
}

#[derive(Debug, Args)]
pub struct GlobalArgs {
    /// Enable verbose output (in list: show full descriptions)
    #[arg(long, global = true, help_heading = GLOBAL_HEADING)]
    pub verbose: bool,
    /// Suppress non-essential output
    #[arg(long, global = true, help_heading = GLOBAL_HEADING)]
    pub quiet: bool,
    /// Disable colored output
    #[arg(long, global = true, help_heading = GLOBAL_HEADING)]
    pub no_color: bool,
    /// Disable emoji in output
    #[arg(long, global = true, help_heading = GLOBAL_HEADING)]
    pub no_emoji: bool,
    /// Specify custom config file path
    #[arg(long, value_name = "PATH", global = true, value_parser = non_blank, help_heading = GLOBAL_HEADING)]
    pub config: Option<String>,
}

#[derive(Debug, Subcommand)]
pub enum Command {
    /// Start a new coding challenge
    #[command(display_name = DISPLAY_NAME, after_help = CHALLENGE_HELP)]
    Challenge(ChallengeArgs),
    /// Mark a problem as completed and archive it
    #[command(display_name = DISPLAY_NAME, after_help = COMPLETE_HELP)]
    Complete(CompleteArgs),
    /// Get progressive hints for a problem
    #[command(display_name = DISPLAY_NAME, after_help = HINT_HELP)]
    Hint(HintArgs),
    /// Manage configuration settings
    #[command(display_name = DISPLAY_NAME, after_help = CONFIG_HELP)]
    Config(ConfigArgs),
    /// Initialize a new workspace
    #[command(display_name = DISPLAY_NAME, after_help = INIT_HELP)]
    Init(InitArgs),
    /// List and filter available problems
    #[command(display_name = DISPLAY_NAME, after_help = LIST_HELP)]
    List(ListArgs),
    /// View progress stats and completion
    #[command(display_name = DISPLAY_NAME, after_help = PROGRESS_HELP)]
    Progress(ProgressArgs),
    /// Build and run the scaffolded solution; diff against expected.txt
    #[command(display_name = DISPLAY_NAME, after_help = RUN_HELP)]
    Run(RunArgs),
    /// Print the completion script for a shell
    #[command(display_name = DISPLAY_NAME, after_help = COMPLETIONS_HELP)]
    Completions(CompletionsArgs),
}

impl Command {
    pub fn name(&self) -> &'static str {
        match self {
            Command::Challenge(_) => "challenge",
            Command::Complete(_) => "complete",
            Command::Hint(_) => "hint",
            Command::Config(_) => "config",
            Command::Init(_) => "init",
            Command::List(_) => "list",
            Command::Progress(_) => "progress",
            Command::Run(_) => "run",
            Command::Completions(_) => "completions",
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, ValueEnum)]
pub enum DifficultyArg {
    Easy,
    Medium,
    Hard,
}

impl From<DifficultyArg> for Difficulty {
    fn from(arg: DifficultyArg) -> Difficulty {
        match arg {
            DifficultyArg::Easy => Difficulty::Easy,
            DifficultyArg::Medium => Difficulty::Medium,
            DifficultyArg::Hard => Difficulty::Hard,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, ValueEnum)]
pub enum ShellArg {
    Bash,
    Zsh,
    Fish,
}

#[derive(Debug, Args)]
pub struct ChallengeArgs {
    /// A difficulty (easy, medium, hard) or the slug of a problem
    #[arg(value_name = "DIFFICULTY|SLUG")]
    pub target: Option<String>,
    /// Filter by difficulty (easy, medium, hard)
    #[arg(
        short,
        long,
        value_name = "LEVEL",
        value_enum,
        hide_possible_values = true,
        ignore_case = true
    )]
    pub difficulty: Option<DifficultyArg>,
    /// Filter by category
    #[arg(short, long, value_name = "CAT", value_parser = non_blank)]
    pub category: Option<String>,
    /// Filter by topic
    #[arg(short, long, value_parser = non_blank)]
    pub topic: Option<String>,
    /// Override default language
    #[arg(short, long, value_name = "LANG", value_parser = non_blank)]
    pub language: Option<String>,
    /// Overwrite existing files
    #[arg(short, long)]
    pub force: bool,
    /// Start random problem (any difficulty)
    #[arg(long)]
    pub random: bool,
    /// Repeat the random pick: the same seed picks the same problem
    #[arg(long, value_name = "INTEGER", value_parser = non_blank)]
    pub seed: Option<String>,
}

#[derive(Debug, Args)]
pub struct CompleteArgs {
    /// The slug of a problem (default: the current problem)
    pub slug: Option<String>,
    /// Add notes to NOTES.md of the problem
    #[arg(short, long, value_name = "TEXT", value_parser = non_blank)]
    pub notes: Option<String>,
    /// Language of the solution to complete (default: configured language)
    #[arg(short, long, value_name = "LANG", value_parser = non_blank)]
    pub language: Option<String>,
    /// Keep files in current (don't move)
    #[arg(long)]
    pub no_archive: bool,
}

#[derive(Debug, Args)]
pub struct HintArgs {
    /// The slug or the ID of a problem
    #[arg(value_name = "SLUG|ID")]
    pub problem: Option<String>,
    /// Get specific hint level (1-3)
    #[arg(long, value_name = "N", value_parser = count)]
    pub level: Option<usize>,
    /// Show all available hints
    #[arg(short, long)]
    pub all: bool,
}

#[derive(Debug, Args)]
pub struct ConfigArgs {
    /// What to do: list, get, set or reset (default: list)
    pub action: Option<String>,
    /// The setting to get, set or reset
    pub key: Option<String>,
    /// The new value, for set
    pub value: Option<String>,
    /// Output in JSON format
    #[arg(long)]
    pub json: bool,
}

#[derive(Debug, Args)]
pub struct InitArgs {
    /// The directory of the workspace (default: the configured workspace, or the current directory)
    pub path: Option<String>,
    /// Reinitialize existing workspace
    #[arg(short, long)]
    pub force: bool,
}

#[derive(Debug, Args)]
pub struct ListArgs {
    /// Filter by difficulty (easy, medium, hard)
    #[arg(
        short,
        long,
        value_name = "LEVEL",
        value_enum,
        hide_possible_values = true
    )]
    pub difficulty: Option<DifficultyArg>,
    /// Filter by tag
    #[arg(short, long, value_parser = non_blank)]
    pub tag: Option<String>,
    /// Filter by category (alias for --tag)
    #[arg(short, long, value_name = "CAT", value_parser = non_blank)]
    pub category: Option<String>,
    /// Search in title/description
    #[arg(short, long, value_name = "TEXT", value_parser = non_blank)]
    pub search: Option<String>,
    /// Limit results (default: 20)
    #[arg(short, long, value_name = "N", value_parser = count)]
    pub limit: Option<usize>,
    /// Output in JSON format
    #[arg(long)]
    pub json: bool,
}

#[derive(Debug, Args)]
pub struct ProgressArgs {
    /// Show detailed breakdown
    #[arg(short, long)]
    pub detailed: bool,
    /// Group by category
    #[arg(short, long)]
    pub category: bool,
    /// Output in JSON format
    #[arg(long)]
    pub json: bool,
}

#[derive(Debug, Args)]
pub struct RunArgs {
    /// The slug of a problem (default: the problem in the current directory)
    pub slug: Option<String>,
    /// Override the language detected from .problem.json
    #[arg(short, long, value_name = "LANG", value_parser = non_blank)]
    pub language: Option<String>,
    /// Input file (default: input.txt inside the problem dir)
    #[arg(short, long, value_name = "PATH", value_parser = non_blank)]
    pub input: Option<String>,
    /// Expected output file (default: expected.txt). Skip diff with --no-diff
    #[arg(short, long, value_name = "PATH", value_parser = non_blank)]
    pub expected: Option<String>,
    /// Skip cmake configure + build steps
    #[arg(long)]
    pub no_build: bool,
    /// Skip diff against expected.txt; just print stdout
    #[arg(long)]
    pub no_diff: bool,
}

#[derive(Debug, Args)]
pub struct CompletionsArgs {
    /// The shell to complete for
    #[arg(value_enum)]
    pub shell: ShellArg,
}

fn non_blank(text: &str) -> Result<String, String> {
    if text.trim().is_empty() {
        Err("a value is required".to_owned())
    } else {
        Ok(text.to_owned())
    }
}

/// A whole number from 1. A number too large for `usize` counts as the largest one, because every
/// count is compared with the length of a list.
fn count(text: &str) -> Result<usize, String> {
    let digits = !text.is_empty() && text.bytes().all(|byte| byte.is_ascii_digit());
    if digits && text.bytes().any(|byte| byte != b'0') {
        Ok(text.parse().unwrap_or(usize::MAX))
    } else {
        Err("a whole number from 1 is required".to_owned())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use clap::CommandFactory;
    use clap::error::ErrorKind;

    fn parse(args: &[&str]) -> Result<Cli, clap::Error> {
        Cli::try_parse_from(std::iter::once(&"algo-trainer").chain(args))
    }

    fn list(args: &[&str]) -> ListArgs {
        match parse(args).unwrap().command {
            Some(Command::List(list)) => list,
            other => panic!("not a list command: {other:?}"),
        }
    }

    #[test]
    fn the_definitions_are_consistent() {
        Cli::command().debug_assert();
    }

    #[test]
    fn a_wrong_argument_is_a_usage_error() {
        for args in [
            &["--bogus"][..],
            &["bogus"],
            &["-v"],
            &["--color"],
            &["list", "extra"],
            &["list", "--json=false"],
            &["list", "--limit", "0"],
            &["list", "--limit", "+5"],
            &["list", "--limit", "1.5"],
            &["list", "--search", ""],
            &["list", "--search", "  "],
            &["list", "-d", "Easy"],
            &["run", "--build"],
            &["complete", "--archive"],
            &["completions", "elvish"],
            &["completions"],
        ] {
            assert_eq!(parse(args).unwrap_err().exit_code(), 2, "{args:?}");
        }
    }

    #[test]
    fn help_and_version_are_not_failures() {
        for (args, kind) in [
            (&["--version"][..], ErrorKind::DisplayVersion),
            (&["-V"], ErrorKind::DisplayVersion),
            (&["--help"], ErrorKind::DisplayHelp),
            (&["help", "list"], ErrorKind::DisplayHelp),
            (&["list", "-h"], ErrorKind::DisplayHelp),
        ] {
            let error = parse(args).unwrap_err();
            assert_eq!((error.kind(), error.exit_code()), (kind, 0), "{args:?}");
        }
        let version = |args: &[&str]| parse(args).unwrap_err().to_string();
        assert_eq!(version(&["-V"]), "Algo Trainer v0.0.1\n");
        for command in Cli::command().get_subcommands() {
            let name = command.get_name();
            assert_eq!(
                version(&[name, "--version"]),
                "Algo Trainer v0.0.1\n",
                "{name}"
            );
        }
    }

    #[test]
    fn the_last_value_of_a_repeated_flag_counts() {
        assert_eq!(list(&["list", "--limit", "3", "-l", "5"]).limit, Some(5));
        assert!(list(&["list", "--json", "--json"]).json);
    }

    #[test]
    fn a_count_may_have_leading_zeros_and_any_size() {
        assert_eq!(list(&["list", "--limit", "007"]).limit, Some(7));
        let huge = "9".repeat(40);
        assert_eq!(list(&["list", "--limit", &huge]).limit, Some(usize::MAX));
    }

    #[test]
    fn a_global_flag_may_stand_on_either_side_of_the_command() {
        for args in [["--quiet", "list"], ["list", "--quiet"]] {
            assert!(parse(&args).unwrap().global.quiet);
        }
    }

    #[test]
    fn challenge_ignores_the_case_of_a_difficulty() {
        let Some(Command::Challenge(args)) = parse(&["challenge", "-d", "HARD"]).unwrap().command
        else {
            panic!("not a challenge command");
        };
        assert_eq!(args.difficulty, Some(DifficultyArg::Hard));
    }
}
