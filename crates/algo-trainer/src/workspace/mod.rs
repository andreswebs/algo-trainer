//! What the program reads and writes inside a workspace.

mod archive;
mod layout;
mod metadata;
mod notes;
mod scaffold;
mod stats;

use std::fs;
use std::path::Path;

pub use archive::{Archived, archive};
pub use layout::{FolderLanguage, Layout, Slug, find_problem_dir, find_workspace, folder_language};
pub use metadata::ProblemMeta;
pub use notes::append_notes;
pub use scaffold::{Overwrite, Scaffolded, init, scaffold};
pub use stats::{CategoryStats, Counts, DifficultyStats, Stats, stats};

use crate::error::{Code, Error, Result};

/// The notes of the user about a problem.
pub const NOTES_FILE: &str = "NOTES.md";

const METADATA_FILE: &str = ".problem.json";

fn create_dir(path: &Path) -> Result<()> {
    fs::create_dir_all(path).map_err(|_| failure("create directory", path))
}

fn write_file(path: &Path, content: &str) -> Result<()> {
    fs::write(path, content).map_err(|_| failure("write file", path))
}

fn failure(action: &str, path: &Path) -> Error {
    let message = format!("Failed to {action}: {}", path.display());
    Error::new(Code::FileSystem, message)
}
