//! Counts the problems of a workspace.

use std::collections::HashSet;
use std::fs;
use std::io;
use std::path::Path;

use indexmap::IndexMap;
use serde::Serialize;

use super::metadata::ProblemMeta;
use super::{Layout, METADATA_FILE};
use crate::error::{Code, Error, Result};
use crate::problem::Catalog;
use crate::text::cmp_utf16;

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Stats {
    pub total_problems: usize,
    pub current_problems: usize,
    pub completed_problems: usize,
    pub by_difficulty: Vec<DifficultyStats>,
    /// The most completed first.
    pub by_category: Vec<CategoryStats>,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
pub struct DifficultyStats {
    pub difficulty: String,
    #[serde(flatten)]
    pub counts: Counts,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
pub struct CategoryStats {
    pub category: String,
    #[serde(flatten)]
    pub counts: Counts,
}

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Serialize)]
pub struct Counts {
    pub current: usize,
    pub completed: usize,
    pub total: usize,
}

/// What the counts need to know about a problem.
#[derive(Default)]
struct Traits {
    difficulty: Option<String>,
    tags: Vec<String>,
}

pub fn stats(layout: &Layout, catalog: &Catalog) -> Result<Stats> {
    let current = problems_in(&layout.problems(), catalog)?;
    let completed = problems_in(&layout.completed(), catalog)?;
    let all: Vec<_> = catalog
        .all()
        .iter()
        .map(|problem| Traits {
            difficulty: Some(problem.difficulty.name().to_owned()),
            tags: problem.tags.clone(),
        })
        .collect();

    let mut difficulties = IndexMap::<String, Counts>::new();
    let mut categories = IndexMap::<String, Counts>::new();
    let mut count = |problems: &[Traits], field: fn(&mut Counts) -> &mut usize| {
        for problem in problems {
            if let Some(difficulty) = &problem.difficulty {
                *field(difficulties.entry(difficulty.clone()).or_default()) += 1;
            }
            for tag in &problem.tags {
                *field(categories.entry(tag.clone()).or_default()) += 1;
            }
        }
    };
    count(&all, |counts| &mut counts.total);
    count(&current, |counts| &mut counts.current);
    count(&completed, |counts| &mut counts.completed);
    difficulties.retain(|_, counts| counts.total > 0);
    categories.sort_by(|a, x, b, y| y.completed.cmp(&x.completed).then_with(|| cmp_utf16(a, b)));

    Ok(Stats {
        total_problems: all.len(),
        current_problems: current.len(),
        completed_problems: completed.len(),
        by_difficulty: difficulties
            .into_iter()
            .map(|(difficulty, counts)| DifficultyStats { difficulty, counts })
            .collect(),
        by_category: categories
            .into_iter()
            .map(|(category, counts)| CategoryStats { category, counts })
            .collect(),
    })
}

/// The problems that have a directory in `parent`.
///
/// The slug comes from the metadata, because the directory of a problem that was completed again
/// has a time in its name. A problem with more than one directory counts once.
fn problems_in(parent: &Path, catalog: &Catalog) -> Result<Vec<Traits>> {
    let entries = match fs::read_dir(parent) {
        Err(error) if error.kind() == io::ErrorKind::NotFound => return Ok(Vec::new()),
        entries => entries.map_err(|error| unreadable(parent, &error))?,
    };
    let mut seen = HashSet::new();
    let mut problems = Vec::new();
    for entry in entries {
        let entry = entry.map_err(|error| unreadable(parent, &error))?;
        let dir = entry.path();
        let is_dir = entry.file_type().is_ok_and(|kind| kind.is_dir());
        if !is_dir || !dir.join(METADATA_FILE).exists() {
            continue;
        }
        let meta = ProblemMeta::read(&dir);
        let slug = meta
            .as_ref()
            .and_then(|meta| meta.text("slug"))
            .map_or_else(
                || entry.file_name().to_string_lossy().into_owned(),
                str::to_owned,
            );
        if !seen.insert(slug.clone()) {
            continue;
        }
        problems.push(match (catalog.by_slug(&slug), meta) {
            (Some(problem), _) => Traits {
                difficulty: Some(problem.difficulty.name().to_owned()),
                tags: problem.tags.clone(),
            },
            (None, Some(meta)) => Traits {
                difficulty: meta.text("difficulty").map(str::to_owned),
                tags: meta.texts("tags"),
            },
            (None, None) => Traits::default(),
        });
    }
    Ok(problems)
}

fn unreadable(directory: &Path, error: &io::Error) -> Error {
    let message = format!("Failed to read directory: {}: {error}", directory.display());
    Error::new(Code::FileSystem, message)
}
