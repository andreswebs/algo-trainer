//! Checks the bundled problems and embeds the data files in the program.

#![allow(clippy::disallowed_methods, clippy::disallowed_macros)]

use std::collections::BTreeSet;
use std::error::Error;
use std::fmt::Write;
use std::path::{Path, PathBuf};
use std::{env, fs};

use problem_model::{LanguageId, parse_problem};

fn main() -> Result<(), Box<dyn Error>> {
    let data = PathBuf::from(env::var("CARGO_MANIFEST_DIR")?).join("../../data");
    let data = data.canonicalize()?;
    println!("cargo:rerun-if-changed={}", data.display());

    let problems = files(&data.join("problems"), "")?;
    let faults = faults(&problems)?;
    if !faults.is_empty() {
        for fault in faults {
            println!("cargo:error={fault}");
        }
        return Err("a file in data/problems is not valid".into());
    }

    let mut code = String::new();
    table(
        &mut code,
        "PROBLEMS",
        "The bundled problems, by slug.",
        &problems,
        ".json",
    )?;
    let templates = files(&data.join("templates"), "")?;
    table(
        &mut code,
        "TEMPLATES",
        "The template files, by path.",
        &templates,
        "",
    )?;
    writeln!(
        code,
        "/// The guide that a workspace gets as `AGENTS.md`.\n\
         pub static AGENT_GUIDE: &str = include_str!({:?});",
        data.join("workspace/agent-guide.md")
    )?;
    fs::write(
        PathBuf::from(env::var("OUT_DIR")?).join("embedded.rs"),
        code,
    )?;
    Ok(())
}

/// The files below a directory with their relative names, sorted by name.
fn files(directory: &Path, prefix: &str) -> Result<Vec<(String, PathBuf)>, Box<dyn Error>> {
    let mut found = Vec::new();
    for entry in fs::read_dir(directory)? {
        let entry = entry?;
        let name = entry.file_name();
        let name = name.to_str().ok_or("a data file name is not valid UTF-8")?;
        // The file manager of macOS leaves `.DS_Store` files behind.
        if name.starts_with('.') {
            continue;
        }
        if entry.file_type()?.is_dir() {
            found.extend(files(&entry.path(), &format!("{prefix}{name}/"))?);
        } else {
            found.push((format!("{prefix}{name}"), entry.path()));
        }
    }
    found.sort();
    Ok(found)
}

fn faults(problems: &[(String, PathBuf)]) -> Result<Vec<String>, Box<dyn Error>> {
    let mut faults = Vec::new();
    let (mut slugs, mut ids) = (BTreeSet::new(), BTreeSet::new());
    for (name, file) in problems {
        let problem = match parse_problem(&fs::read_to_string(file)?) {
            Ok(problem) => problem,
            Err(fault) => {
                faults.push(format!("{name}: {fault}"));
                continue;
            }
        };
        if *name != format!("{}.json", problem.slug) {
            faults.push(format!("{name}: the slug is '{}'", problem.slug));
        }
        for language in LanguageId::ALL {
            if !problem
                .signatures
                .iter()
                .any(|all| all.contains_key(language))
            {
                faults.push(format!("{name}: no signature for '{}'", language.name()));
            }
        }
        if !slugs.insert(problem.slug.clone()) {
            faults.push(format!("{name}: duplicate slug '{}'", problem.slug));
        }
        if !ids.insert(problem.id.clone()) {
            faults.push(format!("{name}: duplicate id '{}'", problem.id));
        }
    }
    Ok(faults)
}

fn table(
    code: &mut String,
    constant: &str,
    description: &str,
    files: &[(String, PathBuf)],
    suffix: &str,
) -> std::fmt::Result {
    writeln!(
        code,
        "/// {description}\npub static {constant}: &[(&str, &str)] = &["
    )?;
    for (name, file) in files {
        let name = name.strip_suffix(suffix).unwrap_or(name);
        writeln!(code, "    ({name:?}, include_str!({file:?})),")?;
    }
    writeln!(code, "];")
}
