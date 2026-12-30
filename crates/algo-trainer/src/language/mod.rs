//! What differs between the languages that problems are solved in.

mod cpp;
mod process;

use std::path::Path;
use std::process::Command;

use problem_model::{Harness, LanguageId, Signature};

pub use process::{Execution, execute};

use crate::error::Result;

/// A file that every problem directory of the language has, next to the solution and the readme.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct ScaffoldFile {
    /// The name in the `_shared` template directory of the language.
    pub template: &'static str,
    pub output: &'static str,
    /// Whether the file has placeholders. Without them it is copied.
    pub render: bool,
}

pub struct RunRequest<'a> {
    pub problem_dir: &'a Path,
    /// The file that the solution reads.
    pub input_file: &'a Path,
    /// Without it, the solution runs as it was built before.
    pub rebuild: bool,
}

#[derive(Debug)]
pub enum Build {
    /// Runs the solution.
    Ready(Command),
    /// What the build printed.
    Failed { output: String },
}

pub trait Language: Sync {
    fn solution_file(&self) -> &'static str;

    /// The files must include `input.txt` and `expected.txt`.
    fn files(&self) -> &'static [ScaffoldFile];

    /// The values of the placeholders that only the templates of this language have.
    fn placeholders(
        &self,
        signature: &Signature,
        harness: Option<Harness>,
    ) -> Result<Vec<(&'static str, String)>>;

    /// Builds the solution of a problem directory.
    fn build(&self, request: &RunRequest) -> Result<Build>;

    /// When the generated placeholder ended the solution, what the solution itself wrote to
    /// standard error before that.
    fn unimplemented<'a>(&self, stderr: &'a str) -> Option<&'a str>;
}

pub fn definition(id: LanguageId) -> &'static dyn Language {
    match id {
        LanguageId::Cpp => &cpp::Cpp,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::config::TemplateStyle;
    use crate::embedded::TEMPLATES;

    #[test]
    fn every_language_has_its_templates_and_the_two_files_that_run_reads() {
        for &id in LanguageId::ALL {
            let files = definition(id).files();
            let shared = files
                .iter()
                .map(|file| format!("_shared/{}", file.template));
            let styled = TemplateStyle::ALL.iter().flat_map(|style| {
                ["solution", "readme"].map(|kind| format!("{}/{kind}.tpl", style.name()))
            });
            for path in shared.chain(styled) {
                let path = format!("{}/{path}", id.name());
                assert!(TEMPLATES.iter().any(|(name, _)| *name == path), "{path}");
            }
            for output in ["input.txt", "expected.txt"] {
                assert!(files.iter().any(|file| file.output == output), "{output}");
            }
        }
    }
}
