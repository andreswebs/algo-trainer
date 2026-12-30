//! The file that says how a problem directory was made.

use jiff::Timestamp;
use problem_model::{LanguageId, Problem};
use serde_json::{Map, Value, json};

use crate::config::TemplateStyle;
use crate::text::js_json_pretty;

/// The fields in the order of the file. They stay as they were read, so that a file with other
/// fields loses nothing when it is written again.
#[derive(Clone, Debug, PartialEq)]
pub struct ProblemMeta(Map<String, Value>);

impl ProblemMeta {
    pub fn new(
        problem: &Problem,
        language: LanguageId,
        style: TemplateStyle,
        now: Timestamp,
    ) -> ProblemMeta {
        let time = now.strftime("%Y-%m-%dT%H:%M:%S%.3fZ").to_string();
        let fields = [
            ("problemId", json!(problem.id)),
            ("slug", json!(problem.slug)),
            ("language", json!(language)),
            ("generatedAt", json!(time)),
            ("templateStyle", json!(style)),
            ("lastModified", json!(time)),
        ];
        ProblemMeta(
            fields
                .map(|(name, value)| (name.to_owned(), value))
                .into_iter()
                .collect(),
        )
    }

    /// The content of the file, which has no line end after it.
    pub fn to_text(&self) -> String {
        js_json_pretty(&Value::Object(self.0.clone()), 2)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::embedded::PROBLEMS;
    use problem_model::parse_problem;

    #[test]
    fn times_have_milliseconds() {
        let problem = parse_problem(PROBLEMS[0].1).unwrap();
        for (now, expected) in [
            ("2026-01-01T00:00:00Z", "2026-01-01T00:00:00.000Z"),
            ("2026-01-01T00:00:00.123999Z", "2026-01-01T00:00:00.123Z"),
        ] {
            let now = now.parse().unwrap();
            let meta = ProblemMeta::new(&problem, LanguageId::Cpp, TemplateStyle::Minimal, now);
            assert_eq!(meta.0["generatedAt"], expected);
            assert_eq!(meta.0["lastModified"], expected);
        }
    }
}
