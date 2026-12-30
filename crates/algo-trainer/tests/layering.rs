//! The modules of the program are layers. A module uses only modules of lower layers, so that each
//! can be read and tested without those above it. The compiler accepts any direction.

#![allow(clippy::unwrap_used)]

use std::fs;
use std::path::Path;

/// From the top to the bottom. The modules of one layer do not use each other.
const LAYERS: &[&[&str]] = &[
    &["main"],
    &["cli"],
    &["context"],
    &["output"],
    &["workspace", "runner"],
    &["template"],
    &["language"],
    &["problem", "config"],
    &["embedded", "error", "notice", "text"],
];

/// Helpers of the unit tests, which every module may use.
const TESTING: &str = "testing";

#[test]
fn a_module_uses_only_lower_layers() {
    let src = Path::new(env!("CARGO_MANIFEST_DIR")).join("src");
    let mut files = 0;
    let mut uses = 0;
    let mut violations = Vec::new();
    visit(&src, &mut |path, source| {
        let file = path.strip_prefix(&src).unwrap();
        let module = file.components().next().unwrap().as_os_str();
        let module = Path::new(module).file_stem().unwrap().to_str().unwrap();
        if module == "lib" || module == TESTING {
            return;
        }
        files += 1;
        assert!(!source.contains("super::super::"), "{}", file.display());
        let is_root = path.parent() == Some(&src) || file.ends_with(format!("{module}/mod.rs"));
        let source = if is_root {
            source.replace("\nuse super::", "\nuse crate::")
        } else {
            source.to_owned()
        };
        for used in used_modules(&source) {
            uses += 1;
            if used != module && used != TESTING && layer(&used) <= layer(module) {
                violations.push(format!("{} uses crate::{used}", file.display()));
            }
        }
    });
    assert!(files > 20 && uses > 50, "{files} files, {uses} uses");
    assert_eq!(violations, Vec::<String>::new());
}

#[test]
fn every_form_of_a_path_is_found() {
    let source = "use crate::text::pad_end;\nuse crate::{error::{Code, Error}, config};\n\
                  fn f() { algo_trainer::cli::run(crate::VERSION) }";
    let used: Vec<_> = used_modules(source).collect();
    assert_eq!(used, ["text", "error", "config", "cli"]);
}

fn layer(module: &str) -> usize {
    LAYERS
        .iter()
        .position(|layer| layer.contains(&module))
        .unwrap_or_else(|| panic!("{module} has no layer"))
}

/// The modules that follow `crate::`, or the name of the crate, which `main` uses.
fn used_modules(source: &str) -> impl Iterator<Item = String> {
    let paths = source
        .split("crate::")
        .skip(1)
        .chain(source.split("algo_trainer::").skip(1));
    paths.flat_map(|path| match path.strip_prefix('{') {
        Some(group) => first_names(group),
        None => name(path).into_iter().collect(),
    })
}

/// The first name of each path in a group, up to the brace that closes it.
fn first_names(group: &str) -> Vec<String> {
    let mut names: Vec<_> = name(group).into_iter().collect();
    let mut depth = 0;
    for (index, character) in group.char_indices() {
        match character {
            '{' => depth += 1,
            '}' if depth == 0 => break,
            '}' => depth -= 1,
            ',' if depth == 0 => names.extend(name(group[index + 1..].trim_start())),
            _ => {}
        }
    }
    names
}

/// The name of a module. Constants and types of the crate itself start with a capital.
fn name(path: &str) -> Option<String> {
    let is_word = |character: char| character.is_ascii_alphanumeric() || character == '_';
    let end = path
        .find(|character| !is_word(character))
        .unwrap_or(path.len());
    path[..end]
        .starts_with(|first: char| first.is_ascii_lowercase())
        .then(|| path[..end].to_owned())
}

fn visit(directory: &Path, see: &mut impl FnMut(&Path, &str)) {
    for entry in fs::read_dir(directory).unwrap() {
        let path = entry.unwrap().path();
        if path.is_dir() {
            visit(&path, see);
        } else if path.extension().is_some_and(|extension| extension == "rs") {
            see(&path, &fs::read_to_string(&path).unwrap());
        }
    }
}
