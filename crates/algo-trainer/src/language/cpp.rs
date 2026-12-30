//! C++. A problem is a CMake project that includes the `leetcode.hpp` harness.

use std::process::Command;

use problem_model::{Harness, Signature};

use super::{Build, Language, RunRequest, ScaffoldFile, execute};
use crate::error::{Code, Error, Result};

/// What the generated methods throw.
const NOT_IMPLEMENTED: &str = "Not implemented";

/// How the C++ libraries, libc++ and libstdc++, report that exception when nothing catches it: the
/// start of the report and its text up to the message.
const UNCAUGHT: [(&str, &str); 2] = [
    ("libc++abi: terminating", "std::runtime_error: "),
    (
        "terminate called",
        "after throwing an instance of 'std::runtime_error'\n  what():  ",
    ),
];

pub struct Cpp;

impl Language for Cpp {
    fn solution_file(&self) -> &'static str {
        "solution.cpp"
    }

    fn files(&self) -> &'static [ScaffoldFile] {
        &[
            ScaffoldFile {
                template: "cmakelists.tpl",
                output: "CMakeLists.txt",
                render: true,
            },
            ScaffoldFile {
                template: "input.tpl",
                output: "input.txt",
                render: true,
            },
            ScaffoldFile {
                template: "expected.tpl",
                output: "expected.txt",
                render: true,
            },
            ScaffoldFile {
                template: "leetcode.hpp",
                output: "leetcode.hpp",
                render: false,
            },
        ]
    }

    fn placeholders(
        &self,
        signature: &Signature,
        harness: Option<Harness>,
    ) -> Result<Vec<(&'static str, String)>> {
        let (class, declarations) = match signature {
            Signature::Method(method) => ("Solution", std::slice::from_ref(method)),
            Signature::Class(declarations) => {
                let constructor = declarations.first().map_or("", String::as_str);
                (declared_name(constructor)?, declarations.as_slice())
            }
        };
        let include = "#include \"leetcode.hpp\"";
        let include = match harness {
            Some(Harness::Graph) => format!("{include}\nusing Node = lc::GraphNode;"),
            _ => include.to_owned(),
        };
        let methods: Vec<_> = declarations
            .iter()
            .map(|declaration| {
                format!(
                    "{declaration} {{\n    // TODO: Implement your solution here\n    \
                     throw std::runtime_error(\"{NOT_IMPLEMENTED}\");\n}}"
                )
            })
            .collect();
        Ok(vec![
            ("CLASS_NAME", class.to_owned()),
            ("HARNESS_INCLUDE", include),
            ("METHODS", methods.join("\n\n")),
            ("RUN_CALL", run_call(signature, harness)?),
        ])
    }

    fn build(&self, request: &RunRequest) -> Result<Build> {
        let &RunRequest {
            problem_dir,
            input_file,
            rebuild,
        } = request;
        for name in ["CMakeLists.txt", self.solution_file()] {
            if !problem_dir.join(name).exists() {
                return missing(format!("Missing {name} in {}", problem_dir.display()));
            }
        }
        if !input_file.exists() {
            return missing(format!("Input file not found: {}", input_file.display()));
        }

        // CMakeLists.txt names the program after the problem, as the directory is.
        let program = problem_dir
            .join("bin")
            .join(problem_dir.file_name().unwrap_or_default());
        let mut output = String::new();
        if rebuild {
            let build_dir = problem_dir.join("build");
            let mut configure = Command::new("cmake");
            configure
                .arg("-S")
                .arg(problem_dir)
                .arg("-B")
                .arg(&build_dir);
            let mut build = Command::new("cmake");
            build.arg("--build").arg(&build_dir);
            for mut step in [configure, build] {
                let execution = execute(step.current_dir(problem_dir))?;
                output += &execution.stdout;
                output += &execution.stderr;
                if execution.exit_code != 0 {
                    return Ok(Build::Failed { output });
                }
            }
        }
        if program.exists() {
            let mut command = Command::new(program);
            command.arg(input_file).current_dir(problem_dir);
            Ok(Build::Ready(command))
        } else if rebuild {
            Ok(Build::Failed { output })
        } else {
            missing(format!(
                "Binary not found at {} (did you skip --rebuild without an existing build?)",
                program.display()
            ))
        }
    }

    fn unimplemented<'a>(&self, stderr: &'a str) -> Option<&'a str> {
        let report = stderr.trim_end().strip_suffix(NOT_IMPLEMENTED)?;
        UNCAUGHT.iter().find_map(|(start, end)| {
            let before = report.strip_suffix(end)?;
            Some(&before[..before.rfind(start)?])
        })
    }
}

fn missing(message: String) -> Result<Build> {
    Err(Error::new(Code::Workspace, message))
}

/// The call of the harness that runs the solution.
fn run_call(signature: &Signature, harness: Option<Harness>) -> Result<String> {
    match signature {
        Signature::Class(declarations) => {
            let (constructor, methods) = declarations
                .split_first()
                .ok_or_else(|| no_method_name(""))?;
            let class = declared_name(constructor)?;
            let mut call = format!("run_design(lc::Design<{constructor}>{{}}");
            for method in methods {
                let name = declared_name(method)?;
                call += &format!("\n    .method(\"{name}\", &{class}::{name})");
            }
            Ok(call + ",\n    argc, argv);")
        }
        Signature::Method(method) => {
            let method = format!("&Solution::{}", declared_name(method)?);
            Ok(match harness {
                Some(Harness::CyclicList) => {
                    format!("run_as<lc::CyclicList>({method}, argc, argv);")
                }
                Some(Harness::InPlace) => format!("run_in_place({method}, argc, argv);"),
                Some(Harness::Graph) | None => format!("run({method}, argc, argv);"),
            })
        }
    }
}

/// The word before the first parenthesis that has one.
fn declared_name(declaration: &str) -> Result<&str> {
    declaration
        .match_indices('(')
        .find_map(|(index, _)| {
            let before = declaration[..index].trim_end();
            let is_word = |character: char| character.is_ascii_alphanumeric() || character == '_';
            let name = &before[before.trim_end_matches(is_word).len()..];
            (!name.is_empty()).then_some(name)
        })
        .ok_or_else(|| no_method_name(declaration))
}

fn no_method_name(declaration: &str) -> Error {
    Error::new(
        Code::Template,
        format!("No method name in signature: {declaration}"),
    )
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::embedded::PROBLEMS;
    use problem_model::{LanguageId, parse_problem};
    use serde_json::Value;

    fn value(signature: Signature, harness: Option<Harness>, name: &str) -> String {
        let values = Cpp.placeholders(&signature, harness).unwrap();
        let (_, value) = values.into_iter().find(|(key, _)| *key == name).unwrap();
        value
    }

    fn method() -> Signature {
        Signature::Method("vector<int> twoSum(vector<int>& nums, int target)".to_owned())
    }

    #[test]
    fn the_harness_decides_how_a_method_is_run() {
        for (harness, call) in [
            (None, "run(&Solution::twoSum, argc, argv);"),
            (Some(Harness::Graph), "run(&Solution::twoSum, argc, argv);"),
            (
                Some(Harness::InPlace),
                "run_in_place(&Solution::twoSum, argc, argv);",
            ),
            (
                Some(Harness::CyclicList),
                "run_as<lc::CyclicList>(&Solution::twoSum, argc, argv);",
            ),
        ] {
            assert_eq!(value(method(), harness, "RUN_CALL"), call);
        }
        assert_eq!(
            value(method(), Some(Harness::Graph), "HARNESS_INCLUDE"),
            "#include \"leetcode.hpp\"\nusing Node = lc::GraphNode;"
        );
    }

    #[test]
    fn only_the_placeholder_makes_a_solution_unimplemented() {
        let clang = "libc++abi: terminating due to uncaught exception of type";
        let gcc = "terminate called after throwing an instance of";
        for (stderr, own_output) in [
            (
                format!("{clang} std::runtime_error: Not implemented\n"),
                Some(""),
            ),
            (
                format!("{gcc} 'std::runtime_error'\n  what():  Not implemented\n"),
                Some(""),
            ),
            (
                format!("a\n{clang} std::runtime_error: Not implemented"),
                Some("a\n"),
            ),
            (
                format!("{clang} std::runtime_error: Not implemented: x"),
                None,
            ),
            (
                format!("{clang} std::runtime_error: x: Not implemented"),
                None,
            ),
            (format!("{clang} std::logic_error: Not implemented"), None),
            (
                format!("{gcc} 'std::logic_error'\n  what():  Not implemented\n"),
                None,
            ),
            ("Not implemented\n".to_owned(), None),
            (String::new(), None),
        ] {
            assert_eq!(Cpp.unimplemented(&stderr), own_output, "{stderr:?}");
        }
    }

    /// Counts the parameters of a declaration. A comma inside template arguments separates none.
    fn parameters(declaration: &str) -> usize {
        let start = declaration.find('(').unwrap() + 1;
        let list = &declaration[start..declaration.rfind(')').unwrap()];
        let mut depth = 0;
        let mut commas = 0;
        for character in list.chars() {
            match character {
                '<' => depth += 1,
                '>' => depth -= 1,
                ',' if depth == 0 => commas += 1,
                _ => {}
            }
        }
        if list.trim().is_empty() {
            0
        } else {
            commas + 1
        }
    }

    #[test]
    fn the_examples_of_every_bundled_problem_fit_its_signature() {
        for (slug, json) in PROBLEMS {
            let problem = parse_problem(json).unwrap();
            let signature = &problem.signatures.as_ref().unwrap()[&LanguageId::Cpp];
            for example in &problem.examples {
                match signature {
                    Signature::Method(method) => {
                        // The position at which the list is closed is no parameter.
                        let hidden = usize::from(problem.harness == Some(Harness::CyclicList));
                        assert_eq!(example.input.len(), parameters(method) + hidden, "{slug}");
                    }
                    Signature::Class(declarations) => {
                        let list = |value: &Value| value.as_array().unwrap().clone();
                        let operations = list(&example.input["operations"]);
                        let calls = list(&example.input["arguments"]);
                        assert_eq!(list(&example.output).len(), operations.len(), "{slug}");
                        assert_eq!(calls.len(), operations.len(), "{slug}");
                        for (operation, arguments) in operations.iter().zip(&calls) {
                            let method = declarations
                                .iter()
                                .find(|method| declared_name(method).unwrap() == operation)
                                .unwrap_or_else(|| panic!("{slug}: unknown method {operation}"));
                            assert_eq!(
                                list(arguments).len(),
                                parameters(method),
                                "{slug}: {method}"
                            );
                        }
                    }
                }
            }
        }
    }

    #[test]
    fn the_name_of_a_method_is_the_word_before_its_parameters() {
        for (declaration, name) in [
            ("int top()", "top"),
            ("int top ()", "top"),
            ("MinStack()", "MinStack"),
            ("vector<int> f_2(vector<int>& a)", "f_2"),
            ("decltype(auto) g(int a)", "decltype"),
            ("(x) h(int a)", "h"),
        ] {
            assert_eq!(declared_name(declaration).unwrap(), name, "{declaration}");
        }
        let error = declared_name("int top").unwrap_err();
        assert_eq!(error.code, Code::Template);
        assert_eq!(error.message, "No method name in signature: int top");
    }
}
