//! Creates workspaces and problem directories.

use std::fs::OpenOptions;
use std::io::{self, Write};
use std::path::{Path, PathBuf};

use super::metadata::ProblemMeta;
use super::{Layout, METADATA_FILE, Slug, create_dir, write_file};
use crate::embedded::AGENT_GUIDE;
use crate::error::{Code, Error, Result};
use crate::language::definition;
use crate::template::{ProblemTemplates, shared_template};

/// What happens to the files of a problem that exist.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Overwrite {
    Skip,
    Force,
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Scaffolded {
    pub dir: PathBuf,
    pub created: Vec<PathBuf>,
    pub skipped: Vec<PathBuf>,
}

/// Creates the directories of a workspace and its `AGENTS.md`. What exists stays as it is.
pub fn init(layout: &Layout) -> Result<()> {
    let create = || {
        for directory in layout.directories() {
            create_dir(&directory)?;
        }
        let guide = layout.agent_guide();
        write_new(&guide, AGENT_GUIDE).map_err(|error| {
            let message = format!("Failed to write file: {}: {error}", guide.display());
            Error::new(Code::FileSystem, message)
        })
    };
    create().map_err(|error| wrapped("Failed to initialize workspace", &error))
}

fn write_new(path: &Path, content: &str) -> io::Result<()> {
    match OpenOptions::new().write(true).create_new(true).open(path) {
        Ok(mut file) => file.write_all(content.as_bytes()),
        Err(error) if error.kind() == io::ErrorKind::AlreadyExists => Ok(()),
        Err(error) => Err(error),
    }
}

/// Writes the files of a problem. After a failure the files that were written stay.
pub fn scaffold(
    layout: &Layout,
    templates: &ProblemTemplates,
    overwrite: Overwrite,
) -> Result<Scaffolded> {
    let write = || {
        let slug = Slug::parse(&templates.problem.slug)?;
        let dir = layout.problem_dir(&slug);
        create_dir(&dir)?;

        let (mut created, mut skipped) = (Vec::new(), Vec::new());
        for (name, content) in files(templates)? {
            let path = dir.join(name);
            if overwrite == Overwrite::Skip && path.exists() {
                skipped.push(path);
            } else {
                write_file(&path, &content)?;
                created.push(path);
            }
        }
        Ok(Scaffolded {
            dir,
            created,
            skipped,
        })
    };
    write().map_err(|error| wrapped("Failed to generate problem files", &error))
}

/// The names and contents of the files, in the order in which they are written.
fn files(templates: &ProblemTemplates) -> Result<Vec<(&'static str, String)>> {
    let &ProblemTemplates {
        problem,
        language,
        style,
        now,
    } = templates;
    let definition = definition(language);
    let mut files = vec![
        (definition.solution_file(), templates.solution()?),
        ("README.md", templates.readme()?),
    ];
    for file in definition.files() {
        let content = if file.render {
            templates.shared(file.template)?
        } else {
            shared_template(language, file.template)?.to_owned()
        };
        files.push((file.output, content));
    }
    let meta = ProblemMeta::new(problem, language, style, now);
    files.push((METADATA_FILE, meta.to_text()));
    Ok(files)
}

fn wrapped(what: &str, error: &Error) -> Error {
    Error::new(Code::Workspace, format!("{what}: {}", error.message))
}
