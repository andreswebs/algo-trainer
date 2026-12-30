//! The file that says how a problem directory was made.

use std::fs;
use std::path::Path;

use jiff::Timestamp;
use problem_model::{LanguageId, Problem};
use serde_json::{Map, Value, json};

use super::{METADATA_FILE, write_file};
use crate::config::TemplateStyle;
use crate::error::Result;
use crate::text::js_json_pretty;

const HINTS_USED: &str = "hintsUsed";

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
        let time = time_text(now);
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

    /// Reads the file of a problem directory. A file that is missing or damaged gives nothing.
    pub fn read(problem_dir: &Path) -> Option<ProblemMeta> {
        let bytes = fs::read(problem_dir.join(METADATA_FILE)).ok()?;
        serde_json::from_str(&String::from_utf8_lossy(&bytes))
            .ok()
            .map(ProblemMeta)
    }

    pub fn write(&self, problem_dir: &Path) -> Result<()> {
        write_file(&problem_dir.join(METADATA_FILE), &self.to_text())
    }

    /// A field, when it holds a text.
    pub fn text(&self, field: &str) -> Option<&str> {
        self.0.get(field)?.as_str()
    }

    /// The texts of a field that holds a list.
    pub fn texts(&self, field: &str) -> Vec<String> {
        self.list(field, |value| value.as_str().map(str::to_owned))
    }

    /// The indexes of the hints that the user has seen.
    pub fn hints_used(&self) -> Vec<usize> {
        self.list(HINTS_USED, |value| value.as_u64()?.try_into().ok())
    }

    pub fn set_hints_used(&mut self, hints: &[usize], now: Timestamp) {
        self.0.insert(HINTS_USED.to_owned(), json!(hints));
        self.0
            .insert("lastModified".to_owned(), json!(time_text(now)));
    }

    fn list<T>(&self, field: &str, item: impl Fn(&Value) -> Option<T>) -> Vec<T> {
        let values = self.0.get(field).and_then(Value::as_array);
        values.into_iter().flatten().filter_map(item).collect()
    }

    /// The content of the file, which has no line end after it.
    pub fn to_text(&self) -> String {
        js_json_pretty(&Value::Object(self.0.clone()), 2)
    }
}

fn time_text(time: Timestamp) -> String {
    time.strftime("%Y-%m-%dT%H:%M:%S%.3fZ").to_string()
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::embedded::PROBLEMS;
    use crate::testing::tricky_text;
    use problem_model::parse_problem;
    use proptest::prelude::*;

    #[test]
    fn seen_hints_leave_the_other_fields_as_they_are() {
        let dir = tempfile::tempdir().unwrap();
        let file = dir.path().join(METADATA_FILE);
        fs::write(
            &file,
            r#"{"slug":"a","lastModified":"x","mine":{"b":1.50,"a":null}}"#,
        )
        .unwrap();
        let mut meta = ProblemMeta::read(dir.path()).unwrap();
        assert!(meta.hints_used().is_empty());
        meta.set_hints_used(&[0, 2], "2026-01-01T00:00:00Z".parse().unwrap());
        meta.write(dir.path()).unwrap();
        assert_eq!(
            fs::read_to_string(&file).unwrap(),
            r#"{
  "slug": "a",
  "lastModified": "2026-01-01T00:00:00.000Z",
  "mine": {
    "b": 1.5,
    "a": null
  },
  "hintsUsed": [
    0,
    2
  ]
}"#
        );
        assert_eq!(ProblemMeta::read(dir.path()).unwrap().hints_used(), [0, 2]);
    }

    #[test]
    fn a_missing_or_damaged_file_gives_nothing() {
        for content in ["", "{", "[]", "null", "7"] {
            let dir = tempfile::tempdir().unwrap();
            fs::write(dir.path().join(METADATA_FILE), content).unwrap();
            assert_eq!(ProblemMeta::read(dir.path()), None, "{content}");
        }
        let missing = tempfile::tempdir().unwrap();
        assert_eq!(ProblemMeta::read(missing.path()), None);
    }

    proptest! {
        // Property 8, for the metadata.
        #[test]
        fn every_field_survives_a_round_trip(
            fields in prop::collection::vec((tricky_text(), field_value()), 0..8)
        ) {
            let dir = tempfile::tempdir().unwrap();
            let meta = ProblemMeta(fields.into_iter().collect());
            meta.write(dir.path()).unwrap();
            let read = ProblemMeta::read(dir.path()).unwrap();
            prop_assert!(meta.0.iter().eq(read.0.iter()));
        }
    }

    fn field_value() -> impl Strategy<Value = Value> {
        prop_oneof![
            tricky_text().prop_map(Value::from),
            any::<i32>().prop_map(Value::from),
            any::<bool>().prop_map(Value::from),
            prop::collection::vec(tricky_text(), 0..4).prop_map(Value::from),
        ]
    }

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
