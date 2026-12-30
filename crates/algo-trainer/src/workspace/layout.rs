//! Where things are in a workspace.

use std::path::{Path, PathBuf};

use problem_model::{LanguageId, is_slug};

use super::METADATA_FILE;
use super::metadata::ProblemMeta;
use crate::config::paths::normalize;
use crate::error::{Code, Error, Result};

const MAX_SLUG_LENGTH: usize = 100;

/// The directories of a workspace, which need not exist.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Layout {
    root: PathBuf,
}

impl Layout {
    /// Refuses a root that climbs up with `..`. A relative root starts at `cwd`.
    pub fn new(root: &Path, cwd: &Path) -> Result<Layout> {
        let refuse = |reason: &str| {
            Err(Error::new(
                Code::Validation,
                format!("Root directory {reason}"),
            ))
        };
        let text = root.to_string_lossy();
        if text.trim().is_empty() {
            return refuse("cannot be empty");
        }
        if text.contains('\0') {
            return refuse("contains invalid null bytes");
        }
        let climbs = |slash: char| {
            text.contains(&format!("{slash}..{slash}")) || text.ends_with(&format!("{slash}.."))
        };
        if climbs('/') || climbs('\\') {
            return refuse("contains potentially unsafe path traversal patterns");
        }
        Ok(Layout {
            root: normalize(&cwd.join(root)),
        })
    }

    pub fn root(&self) -> &Path {
        &self.root
    }

    /// The problems that are being solved.
    pub fn problems(&self) -> PathBuf {
        self.root.join("problems")
    }

    pub fn completed(&self) -> PathBuf {
        self.root.join("completed")
    }

    pub fn templates(&self) -> PathBuf {
        self.root.join("templates")
    }

    pub fn config(&self) -> PathBuf {
        self.root.join("config")
    }

    pub fn agent_guide(&self) -> PathBuf {
        self.root.join("AGENTS.md")
    }

    pub fn problem_dir(&self, slug: &Slug) -> PathBuf {
        self.problems().join(&slug.0)
    }

    pub fn completed_dir(&self, slug: &Slug) -> PathBuf {
        self.completed().join(&slug.0)
    }

    pub(super) fn directories(&self) -> [PathBuf; 5] {
        [
            self.root.clone(),
            self.problems(),
            self.completed(),
            self.templates(),
            self.config(),
        ]
    }

    pub fn is_initialized(&self) -> bool {
        self.directories()
            .iter()
            .all(|directory| directory.exists())
    }
}

/// The nearest workspace that holds a directory.
pub fn find_workspace(start: &Path) -> Option<Layout> {
    start
        .ancestors()
        .map(|directory| Layout {
            root: directory.to_owned(),
        })
        .find(Layout::is_initialized)
}

/// The nearest directory of a problem that holds a directory.
pub fn find_problem_dir(start: &Path) -> Option<PathBuf> {
    start
        .ancestors()
        .find(|directory| directory.join(METADATA_FILE).exists())
        .map(Path::to_owned)
}

/// The name of a problem, which is also the name of its directory. No other text can name one, so
/// that the directory is always inside the workspace.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Slug(String);

impl Slug {
    pub fn parse(text: &str) -> Result<Slug> {
        let refuse = |reason: &str| {
            Err(Error::new(
                Code::Validation,
                format!("Problem slug {reason}"),
            ))
        };
        if text.trim().is_empty() {
            return refuse("cannot be empty");
        }
        if text.contains("..") || text.contains(['/', '\\']) {
            return refuse("contains invalid path characters (must be a simple directory name)");
        }
        if !is_slug(text) {
            return refuse(
                "must be in kebab-case format (lowercase letters, numbers, and hyphens only)",
            );
        }
        if text.len() > MAX_SLUG_LENGTH {
            return refuse("must not exceed 100 characters");
        }
        Ok(Slug(text.to_owned()))
    }

    pub fn as_str(&self) -> &str {
        &self.0
    }
}

/// The language that the metadata of a problem directory names.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum FolderLanguage {
    Supported(LanguageId),
    Unsupported(String),
    /// The metadata is missing, cannot be read or names no language.
    Unknown,
}

pub fn folder_language(problem_dir: &Path) -> FolderLanguage {
    let metadata = ProblemMeta::read(problem_dir);
    let name = metadata
        .as_ref()
        .and_then(|metadata| metadata.text("language"));
    match name {
        None => FolderLanguage::Unknown,
        Some(name) => LanguageId::parse(name).map_or_else(
            || FolderLanguage::Unsupported(name.to_owned()),
            FolderLanguage::Supported,
        ),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::testing::tricky_text;
    use proptest::prelude::*;

    fn layout(root: &str) -> Result<Layout> {
        Layout::new(Path::new(root), Path::new("/home/me"))
    }

    #[test]
    fn a_relative_root_starts_at_the_current_directory() {
        for (root, expected) in [
            ("ws", "/home/me/ws"),
            ("./ws/", "/home/me/ws"),
            ("../ws", "/home/ws"),
            ("/srv//ws", "/srv/ws"),
        ] {
            assert_eq!(layout(root).unwrap().root(), Path::new(expected), "{root}");
        }
    }

    #[test]
    fn a_root_that_climbs_up_or_is_no_path_is_refused() {
        let climbs = "Root directory contains potentially unsafe path traversal patterns";
        for (root, message) in [
            ("/srv/../etc", climbs),
            ("/srv/..", climbs),
            ("C:\\ws\\..\\x", climbs),
            ("ws\\..", climbs),
            ("", "Root directory cannot be empty"),
            (" ", "Root directory cannot be empty"),
            ("/srv/w\0s", "Root directory contains invalid null bytes"),
        ] {
            let error = layout(root).unwrap_err();
            assert_eq!(
                (error.code, error.message.as_str()),
                (Code::Validation, message)
            );
        }
    }

    #[test]
    fn a_wrong_slug_says_what_is_wrong() {
        let path =
            "Problem slug contains invalid path characters (must be a simple directory name)";
        let case = "Problem slug must be in kebab-case format (lowercase letters, numbers, and hyphens only)";
        let long = "a".repeat(101);
        for (text, message) in [
            ("", "Problem slug cannot be empty"),
            ("  ", "Problem slug cannot be empty"),
            ("../two-sum", path),
            ("a/b", path),
            ("a\\b", path),
            ("Two-Sum", case),
            ("two--sum", case),
            ("two\0sum", case),
            (&long, "Problem slug must not exceed 100 characters"),
        ] {
            assert_eq!(Slug::parse(text).unwrap_err().message, message, "{text}");
        }
        assert_eq!(Slug::parse(&long[1..]).unwrap().as_str(), &long[1..]);
    }

    proptest! {
        // Feature: rs-migration, Property 10: A slug never leaves the workspace
        #[test]
        fn a_problem_directory_is_a_child_of_the_problems_directory(
            text in prop_oneof![
                "[a-z0-9./\\\\-]{0,12}",
                "[a-z0-9]{1,5}(-[a-z0-9]{1,5}){0,3}",
                any::<String>(),
                tricky_text(),
            ],
        ) {
            let layout = layout("/srv/ws").unwrap();
            let problems = layout.problems();
            if let Ok(slug) = Slug::parse(&text) {
                let directory = layout.problem_dir(&slug);
                prop_assert_eq!(directory.parent(), Some(problems.as_path()));
                prop_assert_eq!(normalize(&directory), directory);
            }
        }
    }
}
