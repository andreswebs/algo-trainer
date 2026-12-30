//! The notes of the user about a problem.

use std::fs::{self, OpenOptions};
use std::io::{self, Write};
use std::path::Path;

use jiff::Timestamp;

use super::NOTES_FILE;
use crate::error::{Code, Error, Result};

/// Adds a note at the end of the notes file, under a heading with the UTC date.
pub fn append_notes(problem_dir: &Path, notes: &str, now: Timestamp) -> Result<()> {
    let path = problem_dir.join(NOTES_FILE);
    append(&path, notes, now).map_err(|_| {
        Error::new(
            Code::Workspace,
            format!("Failed to save the notes in {}", path.display()),
        )
    })
}

fn append(path: &Path, notes: &str, now: Timestamp) -> io::Result<()> {
    let existing = match fs::read(path) {
        Err(error) if error.kind() == io::ErrorKind::NotFound => Vec::new(),
        read => read?,
    };
    let separator = match existing.last() {
        None => "",
        Some(b'\n') => "\n",
        Some(_) => "\n\n",
    };
    let date = now.strftime("%Y-%m-%d");
    OpenOptions::new()
        .append(true)
        .create(true)
        .open(path)?
        .write_all(format!("{separator}## {date}\n\n{notes}\n").as_bytes())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn one_empty_line_is_between_two_notes() {
        for (existing, start) in [
            (None, ""),
            (Some(""), ""),
            (Some("mine"), "mine\n\n"),
            (Some("mine\n"), "mine\n\n"),
        ] {
            let dir = tempfile::tempdir().unwrap();
            let path = dir.path().join(NOTES_FILE);
            if let Some(text) = existing {
                fs::write(&path, text).unwrap();
            }
            let now = "2026-01-01T23:59:59Z".parse().unwrap();
            append_notes(dir.path(), "a hash map", now).unwrap();
            assert_eq!(
                fs::read_to_string(&path).unwrap(),
                format!("{start}## 2026-01-01\n\na hash map\n"),
                "{existing:?}"
            );
        }
    }
}
