//! Turns a problem into the text of the files that a learner gets.

mod lcformat;
mod render;

use jiff::Timestamp;
use problem_model::{Example, LanguageId, Problem, Signature};

pub use lcformat::{lc_expected, lc_input, lc_value};
pub use render::render;

use crate::config::TemplateStyle;
use crate::embedded::TEMPLATES;
use crate::error::{Code, Error, Result};
use crate::language::definition;
use crate::text::js_json;

/// The files of one problem.
#[derive(Clone, Copy, Debug)]
pub struct ProblemTemplates<'a> {
    pub problem: &'a Problem,
    pub language: LanguageId,
    pub style: TemplateStyle,
    /// The files show its date in UTC.
    pub now: Timestamp,
}

impl ProblemTemplates<'_> {
    pub fn solution(&self) -> Result<String> {
        // The solution holds the text of the problem in a comment, which `*/` would end.
        let values = self.values(|text| text.replace("*/", "* /"))?;
        render(self.styled("solution.tpl")?, &values)
    }

    pub fn readme(&self) -> Result<String> {
        render(self.styled("readme.tpl")?, &self.values(|text| text)?)
    }

    /// A file that is the same in every style.
    pub fn shared(&self, template: &str) -> Result<String> {
        let template = shared_template(self.language, template)?;
        render(template, &self.values(|text| text)?)
    }

    fn styled(&self, file: &str) -> Result<&'static str> {
        template(self.language, self.style.name(), file)
    }

    /// The values of the placeholders. `format` changes those that are text of the problem.
    fn values(&self, format: fn(String) -> String) -> Result<Vec<(&'static str, String)>> {
        let problem = self.problem;
        let unprintable = |error: Error| Error {
            message: format!("Failed to render template: {}", error.message),
            ..error
        };
        let mut values = vec![
            ("PROBLEM_TITLE", format(problem.title.clone())),
            ("PROBLEM_SLUG", problem.slug.clone()),
            ("PROBLEM_ID", problem.id.clone()),
            ("PROBLEM_DIFFICULTY", problem.difficulty.name().to_owned()),
            ("PROBLEM_DESCRIPTION", format(problem.description.clone())),
            ("EXAMPLES", format(examples(&problem.examples))),
            (
                "EXAMPLES_LC_INPUT",
                lc_input(&problem.examples).map_err(unprintable)?,
            ),
            (
                "EXAMPLES_LC_OUTPUT",
                lc_expected(&problem.examples).map_err(unprintable)?,
            ),
            ("CONSTRAINTS", format(constraints(&problem.constraints))),
            ("HINTS", format(hints(&problem.hints))),
            ("TAGS", format(names(&problem.tags))),
            (
                "COMPANIES",
                format(names(problem.companies.as_deref().unwrap_or_default())),
            ),
            ("LANGUAGE", self.language.name().to_owned()),
            ("TEMPLATE_STYLE", self.style.name().to_owned()),
            (
                "LEETCODE_URL",
                format(problem.leetcode_url.clone().unwrap_or("N/A".to_owned())),
            ),
            ("DATE", self.now.strftime("%Y-%m-%d").to_string()),
        ];
        let signature = signature(problem, self.language);
        values.extend(definition(self.language).placeholders(&signature, problem.harness)?);
        Ok(values)
    }
}

/// The text of a file that every problem of a language has.
pub fn shared_template(language: LanguageId, file: &str) -> Result<&'static str> {
    template(language, "_shared", file)
}

fn template(language: LanguageId, directory: &str, file: &str) -> Result<&'static str> {
    let path = format!("{}/{directory}/{file}", language.name());
    TEMPLATES
        .iter()
        .find(|(name, _)| *name == path)
        .map(|(_, text)| *text)
        .ok_or_else(|| Error::new(Code::Template, format!("Template file not found: {file}")))
}

/// The signature of the problem, or one for the learner to complete.
fn signature(problem: &Problem, language: LanguageId) -> Signature {
    let trimmed = |text: &String| text.trim().to_owned();
    let declared = problem
        .signatures
        .as_ref()
        .and_then(|all| all.get(&language));
    match declared {
        Some(Signature::Class(declarations)) => {
            Signature::Class(declarations.iter().map(trimmed).collect())
        }
        Some(Signature::Method(method)) if !method.trim().is_empty() => {
            Signature::Method(trimmed(method))
        }
        _ => Signature::Method(format!(
            "auto {}(/* TODO: declare params */)",
            function_name(&problem.slug)
        )),
    }
}

/// The slug in camel case. Digits at the start of a word are spelled out, as in `threeSum`.
fn function_name(slug: &str) -> String {
    const DIGITS: [&str; 10] = [
        "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
    ];
    let mut name = String::new();
    for word in slug.split('-') {
        let rest = word.trim_start_matches(|character: char| character.is_ascii_digit());
        for digit in word[..word.len() - rest.len()].bytes() {
            push_word(&mut name, DIGITS[usize::from(digit - b'0')]);
        }
        push_word(&mut name, rest);
    }
    name
}

/// Adds a word with a capital, unless it is the first.
fn push_word(name: &mut String, word: &str) {
    if name.is_empty() {
        name.push_str(word);
    } else if let Some(first) = word.chars().next() {
        name.push(first.to_ascii_uppercase());
        name.push_str(&word[first.len_utf8()..]);
    }
}

fn examples(examples: &[Example]) -> String {
    let example = |(index, example): (usize, &Example)| {
        let input: Vec<_> = example
            .input
            .iter()
            .map(|(name, value)| format!("{name} = {}", js_json(value)))
            .collect();
        let mut text = format!(
            "Example {}:\nInput: {}\nOutput: {}",
            index + 1,
            input.join(", "),
            js_json(&example.output)
        );
        if let Some(explanation) = &example.explanation {
            text += &format!("\nExplanation: {explanation}");
        }
        text
    };
    let examples: Vec<_> = examples.iter().enumerate().map(example).collect();
    examples.join("\n\n")
}

fn constraints(constraints: &[String]) -> String {
    if constraints.is_empty() {
        return "No constraints specified.".to_owned();
    }
    let lines: Vec<_> = constraints.iter().map(|text| format!("- {text}")).collect();
    lines.join("\n")
}

fn hints(hints: &[String]) -> String {
    if hints.is_empty() {
        return "No hints available.".to_owned();
    }
    let line = |(index, hint): (usize, &String)| format!("{}. {hint}", index + 1);
    let lines: Vec<_> = hints.iter().enumerate().map(line).collect();
    lines.join("\n")
}

fn names(names: &[String]) -> String {
    if names.is_empty() {
        return "None".to_owned();
    }
    names.join(", ")
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::embedded::PROBLEMS;
    use problem_model::parse_problem;
    use std::path::Path;

    fn bundled(slug: &str) -> Problem {
        let (_, json) = PROBLEMS.iter().find(|(name, _)| *name == slug).unwrap();
        parse_problem(json).unwrap()
    }

    fn templates(problem: &Problem, style: TemplateStyle) -> ProblemTemplates<'_> {
        ProblemTemplates {
            problem,
            language: LanguageId::Cpp,
            style,
            now: "2026-01-01T00:00:00Z".parse().unwrap(),
        }
    }

    fn assert_golden(problem: &Problem, style: TemplateStyle) {
        let templates = templates(problem, style);
        let golden = Path::new(env!("CARGO_MANIFEST_DIR"))
            .join("../../test/golden")
            .join(style.name())
            .join(&problem.slug);
        for (file, content) in [
            ("solution.cpp", templates.solution()),
            ("README.md", templates.readme()),
            ("CMakeLists.txt", templates.shared("cmakelists.tpl")),
            ("input.txt", templates.shared("input.tpl")),
            ("expected.txt", templates.shared("expected.tpl")),
        ] {
            let expected = std::fs::read_to_string(golden.join(file)).unwrap();
            assert_eq!(content.unwrap(), expected, "{} {file}", problem.slug);
        }
    }

    #[test]
    fn a_method_and_a_class_problem_render_as_their_golden_files() {
        for slug in ["two-sum", "min-stack"] {
            assert_golden(&bundled(slug), TemplateStyle::Documented);
        }
    }

    #[test]
    fn only_the_solution_escapes_the_end_of_a_comment() {
        let mut problem = bundled("two-sum");
        problem.title = "Strip /* */".to_owned();
        let templates = templates(&problem, TemplateStyle::Minimal);
        assert!(templates.solution().unwrap().contains("Strip /* * /"));
        assert!(templates.readme().unwrap().contains("Strip /* */"));
    }

    #[test]
    fn an_example_with_an_object_cannot_be_rendered() {
        let mut problem = bundled("two-sum");
        problem.examples[0].output = serde_json::json!({ "a": 1 });
        let error = templates(&problem, TemplateStyle::Minimal)
            .readme()
            .unwrap_err();
        assert_eq!(
            error.message,
            "Failed to render template: Cannot format value for LC input \
             (unsupported type object): {\"a\":1}"
        );
    }

    #[test]
    fn a_template_that_does_not_exist_is_named() {
        let error = shared_template(LanguageId::Cpp, "nothing.tpl").unwrap_err();
        assert_eq!(error.code, Code::Template);
        assert_eq!(error.message, "Template file not found: nothing.tpl");
    }

    #[test]
    fn a_problem_without_a_signature_gets_one_to_complete() {
        for (slug, name) in [
            ("two-sum", "twoSum"),
            ("reverse", "reverse"),
            ("3sum", "threeSum"),
            ("4sum-ii", "fourSumIi"),
            ("number-1-problem", "numberOneProblem"),
            ("a-b-c-d-e", "aBCDE"),
            ("123-test", "oneTwoThreeTest"),
            ("test-123", "testOneTwoThree"),
            ("test-2x", "testTwoX"),
        ] {
            assert_eq!(function_name(slug), name);
        }
        let mut problem = bundled("two-sum");
        for signatures in [
            None,
            Some([(LanguageId::Cpp, Signature::Method("  ".to_owned()))].into()),
        ] {
            problem.signatures = signatures;
            assert_eq!(
                signature(&problem, LanguageId::Cpp),
                Signature::Method("auto twoSum(/* TODO: declare params */)".to_owned())
            );
        }
    }
}
