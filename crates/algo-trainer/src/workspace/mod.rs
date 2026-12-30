//! What the program reads and writes inside a workspace.

mod layout;
mod metadata;
mod scaffold;

use std::fs;
use std::path::Path;

pub use layout::{FolderLanguage, Layout, Slug, find_workspace, folder_language};
pub use scaffold::{Overwrite, Scaffolded, init, scaffold};

use crate::error::{Code, Error, Result};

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
