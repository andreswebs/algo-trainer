//! Compares the generated directories of all bundled problems with the golden files.
//!
//! After an intended change, run the test with `AT_GOLDEN_UPDATE=1` and review the difference.

#![allow(clippy::disallowed_methods, clippy::unwrap_used)]

use std::collections::BTreeMap;
use std::path::{Path, PathBuf};
use std::{env, fs};

use algo_trainer::config::TemplateStyle;
use algo_trainer::problem::Catalog;
use algo_trainer::template::ProblemTemplates;
use algo_trainer::workspace::{Layout, Overwrite, scaffold};
use problem_model::LanguageId;

const REPOSITORY: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../..");
const GOLDEN_DIR: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/tests/golden");
const GENERATION_TIME: &str = "2026-01-01T00:00:00Z";

/// The same for every problem, so it is not kept with the golden files.
const HARNESS_HEADER: &str = "leetcode.hpp";

type Tree = BTreeMap<PathBuf, String>;

#[test]
fn every_problem_directory_is_as_its_golden_files() {
    let repository = Path::new(REPOSITORY);
    let source = repository
        .join("data/templates/cpp/_shared")
        .join(HARNESS_HEADER);
    let source = fs::read_to_string(source).unwrap();
    let (headers, generated): (Tree, Tree) = generate()
        .into_iter()
        .partition(|(file, _)| file.ends_with(HARNESS_HEADER));
    for (file, content) in &headers {
        assert_eq!(*content, source, "{}", file.display());
    }

    let golden_dir = Path::new(GOLDEN_DIR);
    if env::var_os("AT_GOLDEN_UPDATE").is_some_and(|value| value == "1") {
        update(golden_dir, &generated);
    }
    let golden = read_tree(golden_dir);

    let names = |tree: &Tree| tree.keys().cloned().collect::<Vec<_>>();
    assert_eq!(names(&generated), names(&golden));
    for (file, content) in &generated {
        assert_eq!(*content, golden[file], "{}", file.display());
    }
    let is_metadata = |file: &&PathBuf| file.ends_with(".problem.json");
    assert_eq!(generated.keys().filter(is_metadata).count(), headers.len());
}

/// The files of all bundled problems, by `<style>/<slug>/<file>`.
fn generate() -> Tree {
    let catalog = Catalog::load(Path::new("/nonexistent"), &mut Vec::new()).unwrap();
    let root = tempfile::tempdir().unwrap();
    let mut files = Tree::new();
    for &style in TemplateStyle::ALL {
        let layout = Layout::new(&root.path().join(style.name()), root.path()).unwrap();
        for problem in catalog.all() {
            let templates = ProblemTemplates {
                problem,
                language: LanguageId::Cpp,
                style,
                now: GENERATION_TIME.parse().unwrap(),
            };
            let written = scaffold(&layout, &templates, Overwrite::Skip).unwrap();
            assert!(written.skipped.is_empty(), "{:?}", written.skipped);
        }
        for (file, content) in read_tree(&layout.problems()) {
            files.insert(Path::new(style.name()).join(file), content);
        }
    }
    files
}

/// The content of every file below a directory, by its path from there.
fn read_tree(root: &Path) -> Tree {
    fn collect(root: &Path, directory: &Path, tree: &mut Tree) {
        for entry in fs::read_dir(directory).unwrap() {
            let path = entry.unwrap().path();
            if path.is_dir() {
                collect(root, &path, tree);
            } else {
                let name = path.strip_prefix(root).unwrap().to_owned();
                tree.insert(name, fs::read_to_string(&path).unwrap());
            }
        }
    }
    let mut tree = Tree::new();
    collect(root, root, &mut tree);
    tree
}

fn update(golden_dir: &Path, generated: &Tree) {
    fs::remove_dir_all(golden_dir).unwrap();
    for (file, content) in generated {
        let path = golden_dir.join(file);
        fs::create_dir_all(path.parent().unwrap()).unwrap();
        fs::write(path, content).unwrap();
    }
}
