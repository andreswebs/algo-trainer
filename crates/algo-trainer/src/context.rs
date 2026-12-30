//! What `main` builds once and passes to every command.

use std::io::BufRead;
use std::path::PathBuf;

use jiff::Timestamp;
use jiff::tz::TimeZone;

use crate::cli::output::Output;
use crate::config::ConfigStore;
use crate::config::paths::Paths;

/// Only `cli` uses the whole value. Other code takes the single value it needs.
pub struct Context {
    pub config: ConfigStore,
    pub paths: Paths,
    pub cwd: PathBuf,
    /// The time of the run, which `SOURCE_DATE_EPOCH` fixes.
    pub now: Timestamp,
    /// The local time zone, for the names of archived problems.
    pub zone: TimeZone,
    /// The seed of `AT_SEED`.
    pub seed: Option<u64>,
    pub input: Box<dyn BufRead>,
    /// Whether a person is at the terminal, who can answer a question.
    pub interactive: bool,
    pub output: Output,
}
