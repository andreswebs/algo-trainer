//! Every problem that the commands can use.

use std::fs;
use std::path::{Path, PathBuf};

use problem_model::{Problem, parse_problem};

use crate::embedded::PROBLEMS;
use crate::error::{Code, Error, Result};
use crate::notice::Notice;
use crate::text::cmp_utf16;

#[derive(Debug)]
pub struct Catalog {
    problems: Vec<Problem>,
}

impl Catalog {
    /// Reads the bundled problems, then the files of the custom directory, which need not exist.
    /// A custom file with a fault is left out with a warning.
    pub fn load(custom_dir: &Path, notices: &mut Vec<Notice>) -> Result<Catalog> {
        let mut catalog = Catalog {
            problems: Vec::new(),
        };
        for (slug, json) in PROBLEMS {
            let problem = parse_problem(json)
                .map_err(|fault| Error::new(Code::Problem, format!("{slug}.json: {fault}")))?;
            catalog.problems.push(problem);
        }
        if fs::metadata(custom_dir).is_ok() {
            for file in problem_files(custom_dir)? {
                if let Err(fault) = catalog.add_custom(&file) {
                    notices.push(Notice::warning(format!(
                        "Skipping invalid custom problem: {} - {fault}",
                        file.display()
                    )));
                }
            }
        }
        Ok(catalog)
    }

    /// The problems in the order in which they were loaded.
    pub fn all(&self) -> &[Problem] {
        &self.problems
    }

    pub fn by_slug(&self, slug: &str) -> Option<&Problem> {
        self.problems.iter().find(|problem| problem.slug == slug)
    }

    pub fn by_id(&self, id: &str) -> Option<&Problem> {
        self.problems.iter().find(|problem| problem.id == id)
    }

    fn add_custom(&mut self, file: &Path) -> std::result::Result<(), String> {
        let path = file.display();
        let bytes = fs::read(file).map_err(|_| format!("Failed to read problem file: {path}"))?;
        let problem =
            parse_problem(&String::from_utf8_lossy(&bytes)).map_err(|fault| fault.to_string())?;

        let name = file.file_name().unwrap_or_default().to_string_lossy();
        let expected = format!("{}.json", problem.slug);
        if name != expected {
            return Err(format!(
                "Filename must match slug: expected '{expected}', got '{name}'"
            ));
        }
        if self.by_id(&problem.id).is_some() {
            return Err(format!("Duplicate problem ID: '{}' in {path}", problem.id));
        }
        if self.by_slug(&problem.slug).is_some() {
            return Err(format!(
                "Duplicate problem slug: '{}' in {path}",
                problem.slug
            ));
        }
        self.problems.push(problem);
        Ok(())
    }
}

/// The JSON files of a directory, sorted by path. A hidden file is no problem file.
fn problem_files(directory: &Path) -> Result<Vec<PathBuf>> {
    let list = || -> std::io::Result<Vec<PathBuf>> {
        let mut files = Vec::new();
        for entry in fs::read_dir(directory)? {
            let entry = entry?;
            let name = entry.file_name();
            let name = name.to_string_lossy();
            if !name.starts_with('.') && name.ends_with(".json") && !entry.file_type()?.is_dir() {
                files.push(entry.path());
            }
        }
        Ok(files)
    };
    let mut files = list().map_err(|error| {
        let message = format!("Failed to list directory: {}", directory.display());
        Error::new(Code::FileSystem, message).details(error.to_string())
    })?;
    files.sort_by(|a, b| cmp_utf16(&a.to_string_lossy(), &b.to_string_lossy()));
    Ok(files)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn without_a_custom_directory_the_catalog_has_the_bundled_problems() {
        let mut notices = Vec::new();
        let catalog = Catalog::load(Path::new("/nonexistent"), &mut notices).unwrap();
        assert_eq!(catalog.all().len(), PROBLEMS.len());
        assert_eq!(notices, []);
        assert_eq!(catalog.by_id("1").unwrap().slug, "two-sum");
        assert_eq!(catalog.by_slug("two-sum").unwrap().id, "1");
        assert!(catalog.by_slug("Two-Sum").is_none());
    }

    #[test]
    fn a_custom_file_with_a_fault_does_not_stop_the_others() {
        let directory = tempfile::tempdir().unwrap();
        let problem = |id: &str, slug: &str| {
            format!(
                r#"{{"id":"{id}","slug":"{slug}","title":"T","difficulty":"easy",
                "description":"D","examples":[{{"input":{{"n":1}},"output":2}}]}}"#
            )
        };
        for (name, content) in [
            ("a.json", "{".to_owned()),
            ("b.json", problem("9002", "b")),
            ("c.json", problem("9002", "c")),
            ("d.json", problem("9004", "e")),
            ("two-sum.json", problem("9005", "two-sum")),
            (".hidden.json", "{".to_owned()),
            ("notes.txt", "{".to_owned()),
        ] {
            fs::write(directory.path().join(name), content).unwrap();
        }
        fs::create_dir(directory.path().join("folder.json")).unwrap();
        std::os::unix::fs::symlink("nowhere", directory.path().join("gone.json")).unwrap();

        let mut notices = Vec::new();
        let catalog = Catalog::load(directory.path(), &mut notices).unwrap();
        assert_eq!(catalog.all().len(), PROBLEMS.len() + 1);
        assert_eq!(catalog.by_id("9002").unwrap().slug, "b");
        let path = |name: &str| directory.path().join(name).display().to_string();
        let skipped = |name: &str, fault: String| {
            let path = path(name);
            Notice::warning(format!("Skipping invalid custom problem: {path} - {fault}"))
        };
        assert_eq!(
            notices,
            [
                skipped("a.json", "Invalid JSON format".to_owned()),
                skipped(
                    "c.json",
                    format!("Duplicate problem ID: '9002' in {}", path("c.json"))
                ),
                skipped(
                    "d.json",
                    "Filename must match slug: expected 'e.json', got 'd.json'".to_owned()
                ),
                skipped(
                    "gone.json",
                    format!("Failed to read problem file: {}", path("gone.json"))
                ),
                skipped(
                    "two-sum.json",
                    format!(
                        "Duplicate problem slug: 'two-sum' in {}",
                        path("two-sum.json")
                    )
                ),
            ]
        );
    }

    #[test]
    fn a_custom_directory_that_cannot_be_listed_is_an_error() {
        let file = tempfile::NamedTempFile::new().unwrap();
        let error = Catalog::load(file.path(), &mut Vec::new()).unwrap_err();
        assert_eq!(error.code, Code::FileSystem);
    }
}
