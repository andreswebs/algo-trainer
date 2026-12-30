//! The types of a practice problem, shared by the program and its build script.

mod check;
mod date;
mod url;

use std::fmt;

use indexmap::IndexMap;
use serde::{Deserialize, Serialize};
use serde_json::Value;

pub use check::is_slug;

/// A language that problems are solved in.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum LanguageId {
    Cpp,
}

impl LanguageId {
    pub const ALL: &'static [LanguageId] = &[LanguageId::Cpp];

    pub fn name(self) -> &'static str {
        match self {
            LanguageId::Cpp => "cpp",
        }
    }

    pub fn parse(text: &str) -> Option<LanguageId> {
        Self::ALL
            .iter()
            .copied()
            .find(|language| language.name() == text)
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Difficulty {
    Easy,
    Medium,
    Hard,
}

impl Difficulty {
    pub const ALL: [Difficulty; 3] = [Difficulty::Easy, Difficulty::Medium, Difficulty::Hard];

    pub fn name(self) -> &'static str {
        match self {
            Difficulty::Easy => "easy",
            Difficulty::Medium => "medium",
            Difficulty::Hard => "hard",
        }
    }
}

/// How `run` builds the arguments or reads the result, when the signature does not say it.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum Harness {
    /// The example has a list and the index that its last node links back to (-1 for none), and the
    /// method takes only the list.
    CyclicList,
    /// The method takes and returns the first `Node` of a graph, and the example has the neighbors
    /// of each node.
    Graph,
    /// The method edits its first argument and returns the new length. The example output is the
    /// elements up to that length.
    InPlace,
}

impl Harness {
    pub const ALL: [Harness; 3] = [Harness::CyclicList, Harness::Graph, Harness::InPlace];

    pub fn name(self) -> &'static str {
        match self {
            Harness::CyclicList => "cyclic-list",
            Harness::Graph => "graph",
            Harness::InPlace => "in-place",
        }
    }
}

/// Which differences in order `run` accepts between the expected and the actual output.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum OutputOrder {
    #[default]
    Exact,
    /// The order of the elements of the result.
    Any,
    /// Also the order inside each of those elements.
    AnyNested,
}

impl OutputOrder {
    pub const ALL: [OutputOrder; 3] =
        [OutputOrder::Exact, OutputOrder::Any, OutputOrder::AnyNested];

    pub fn name(self) -> &'static str {
        match self {
            OutputOrder::Exact => "exact",
            OutputOrder::Any => "any",
            OutputOrder::AnyNested => "any-nested",
        }
    }
}

/// What the learner implements, as LeetCode declares it.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(untagged)]
pub enum Signature {
    Method(String),
    /// The constructor, then the methods.
    Class(Vec<String>),
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct Example {
    /// The arguments by name, in the order in which the solution reads them.
    pub input: IndexMap<String, Value>,
    pub output: Value,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub explanation: Option<String>,
}

#[derive(Clone, Debug, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ProblemSource {
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub source: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub source_id: Option<String>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Problem {
    pub id: String,
    pub slug: String,
    pub title: String,
    pub difficulty: Difficulty,
    pub description: String,
    pub examples: Vec<Example>,
    #[serde(default)]
    pub constraints: Vec<String>,
    #[serde(default)]
    pub hints: Vec<String>,
    #[serde(default)]
    pub tags: Vec<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub companies: Option<Vec<String>>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub leetcode_url: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub signatures: Option<IndexMap<LanguageId, Signature>>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub harness: Option<Harness>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub output_order: Option<OutputOrder>,
    /// In the form `2024-01-15T10:30:00.000Z`. A date that cannot be read is left out.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub created_at: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub updated_at: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub metadata: Option<ProblemSource>,
}

/// Why a problem file cannot be used.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum ProblemFault {
    Syntax,
    /// Every rule that the file breaks.
    Rules(Vec<String>),
}

impl fmt::Display for ProblemFault {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            ProblemFault::Syntax => f.write_str("Invalid JSON format"),
            ProblemFault::Rules(faults) => {
                write!(f, "Invalid problem data: {}", faults.join("; "))
            }
        }
    }
}

impl std::error::Error for ProblemFault {}

/// Reads and checks a problem file.
pub fn parse_problem(json: &str) -> Result<Problem, ProblemFault> {
    let mut value: Value = serde_json::from_str(json).map_err(|_| ProblemFault::Syntax)?;
    let faults = check::problem_faults(&value);
    if !faults.is_empty() {
        return Err(ProblemFault::Rules(faults));
    }
    if let Some(fields) = value.as_object_mut() {
        for name in ["createdAt", "updatedAt"] {
            let date = fields.get(name).and_then(Value::as_str).and_then(date::iso);
            match date {
                Some(date) => fields.insert(name.to_owned(), Value::from(date)),
                None => fields.shift_remove(name),
            };
        }
    }
    serde_json::from_value(value).map_err(|error| ProblemFault::Rules(vec![error.to_string()]))
}

pub fn to_json(problem: &Problem) -> Value {
    serde_json::to_value(problem).unwrap_or_default()
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn every_language_is_read_back_from_its_name() {
        for &language in LanguageId::ALL {
            assert_eq!(LanguageId::parse(language.name()), Some(language));
            let json = serde_json::to_string(&language).unwrap();
            assert_eq!(json, format!("\"{}\"", language.name()));
        }
        assert_eq!(LanguageId::parse("Cpp"), None);
        assert_eq!(LanguageId::parse("cobol"), None);
    }

    /// A problem with every field, in the order in which a file has them.
    fn full() -> Value {
        json!({
            "id": "1",
            "slug": "two-sum",
            "title": "Two Sum",
            "difficulty": "easy",
            "description": "Find two numbers.",
            "examples": [
                { "input": { "nums": [2, 7], "target": 9 }, "output": [0, 1], "explanation": "Sum." }
            ],
            "constraints": ["2 <= nums.length"],
            "hints": ["Use a map"],
            "tags": ["array"],
            "companies": ["acme"],
            "leetcodeUrl": "https://leetcode.com/problems/two-sum/",
            "signatures": { "cpp": ["Stack()", "int top()"] },
            "harness": "graph",
            "outputOrder": "any-nested",
            "createdAt": "2024-01-15T10:30:00.000Z",
            "updatedAt": "2024-06-20T14:45:00.000Z",
            "metadata": { "source": "leetcode", "sourceId": "1" }
        })
    }

    #[test]
    fn a_full_problem_keeps_every_field_and_its_order() {
        let problem = parse_problem(&full().to_string()).unwrap();
        assert_eq!(problem.output_order, Some(OutputOrder::AnyNested));
        assert_eq!(to_json(&problem).to_string(), full().to_string());
    }

    #[test]
    fn a_missing_list_is_empty_and_the_other_optional_fields_stay_out() {
        let text = r#"{"id":"2","slug":"a","title":"A","difficulty":"hard","description":"D",
            "examples":[{"input":{"b":1,"a":2},"output":null}],"createdAt":"never"}"#;
        let problem = parse_problem(text).unwrap();
        let names: Vec<_> = problem.examples[0].input.keys().collect();
        assert_eq!(names, ["b", "a"]);
        assert_eq!(
            to_json(&problem).to_string(),
            r#"{"id":"2","slug":"a","title":"A","difficulty":"hard","description":"D","examples":[{"input":{"b":1,"a":2},"output":null}],"constraints":[],"hints":[],"tags":[]}"#
        );
    }

    #[test]
    fn a_fault_reads_as_one_line() {
        assert_eq!(
            parse_problem("{").unwrap_err().to_string(),
            "Invalid JSON format"
        );
        let mut problem = full();
        problem["title"] = json!("");
        problem["difficulty"] = json!("extreme");
        assert_eq!(
            parse_problem(&problem.to_string()).unwrap_err().to_string(),
            "Invalid problem data: title cannot be empty; \
             difficulty must be one of: easy, medium, hard"
        );
    }

    #[test]
    fn the_name_of_each_value_is_its_name_in_a_file() {
        for (name, value) in Difficulty::ALL
            .map(|item| (item.name(), json!(item)))
            .into_iter()
            .chain(Harness::ALL.map(|item| (item.name(), json!(item))))
            .chain(OutputOrder::ALL.map(|item| (item.name(), json!(item))))
        {
            assert_eq!(value, name);
        }
    }
}
