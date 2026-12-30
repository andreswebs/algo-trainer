//! The rules for a problem file. They report every fault, in the order of the fields.

use serde_json::{Map, Value};

use crate::{Difficulty, Harness, LanguageId, OutputOrder, date, url};

type Fields = Map<String, Value>;

/// Whether the text is in kebab case. The length is a separate rule.
pub fn is_slug(text: &str) -> bool {
    text.split('-').all(|part| {
        let plain = |byte: u8| byte.is_ascii_lowercase() || byte.is_ascii_digit();
        !part.is_empty() && part.bytes().all(plain)
    })
}

pub fn problem_faults(value: &Value) -> Vec<String> {
    let empty = Map::new();
    let problem = match value {
        Value::Object(fields) => fields,
        Value::Array(_) => &empty,
        _ => return vec!["problem must be an object".to_owned()],
    };
    let mut faults = Vec::new();

    for name in [
        "id",
        "slug",
        "title",
        "difficulty",
        "description",
        "examples",
    ] {
        if problem.get(name).is_none_or(Value::is_null) {
            faults.push(format!("{name} is required"));
        }
    }
    text(&mut faults, problem, "id", "id");
    if let Some(slug) = problem.get("slug") {
        slug_faults(&mut faults, slug);
    }
    text(&mut faults, problem, "title", "title");
    text(&mut faults, problem, "description", "description");
    one_of(
        &mut faults,
        problem,
        "difficulty",
        Difficulty::ALL.map(Difficulty::name),
    );

    match problem.get("examples") {
        None => {}
        Some(Value::Array(examples)) if examples.is_empty() => {
            faults.push("examples must have at least 1 item".to_owned());
        }
        Some(Value::Array(examples)) => {
            for (index, example) in examples.iter().enumerate() {
                example_faults(&mut faults, example, &format!("examples[{index}]"));
            }
        }
        Some(_) => faults.push("examples must be an array".to_owned()),
    }

    for name in ["constraints", "hints", "tags", "companies"] {
        match problem.get(name) {
            None => {}
            Some(Value::Array(items)) => {
                for (index, item) in items.iter().enumerate() {
                    let fault = text_fault(item, name);
                    faults.extend(fault.map(|fault| format!("{name}[{index}]: {fault}")));
                }
            }
            Some(_) => faults.push(format!("{name} must be an array")),
        }
    }

    one_of(
        &mut faults,
        problem,
        "harness",
        Harness::ALL.map(Harness::name),
    );
    one_of(
        &mut faults,
        problem,
        "outputOrder",
        OutputOrder::ALL.map(OutputOrder::name),
    );
    if let Some(value) = problem.get("leetcodeUrl") {
        match text_fault(value, "leetcodeUrl") {
            Some(fault) => faults.push(fault),
            None if !value.as_str().is_some_and(url::is_absolute) => {
                faults.push("leetcodeUrl must be a valid URL".to_owned());
            }
            None => {}
        }
    }
    if let Some(value) = problem.get("signatures") {
        signature_faults(&mut faults, value);
    }
    if let Some(value) = problem.get("metadata") {
        metadata_faults(&mut faults, value);
    }
    faults
}

fn text_fault(value: &Value, label: &str) -> Option<String> {
    match value.as_str() {
        None => Some(format!("{label} must be a string")),
        Some("") => Some(format!("{label} cannot be empty")),
        Some(_) => None,
    }
}

fn text(faults: &mut Vec<String>, fields: &Fields, name: &str, label: &str) {
    faults.extend(fields.get(name).and_then(|value| text_fault(value, label)));
}

fn one_of<const N: usize>(
    faults: &mut Vec<String>,
    fields: &Fields,
    name: &str,
    allowed: [&str; N],
) {
    let valid = |value: &Value| value.as_str().is_some_and(|text| allowed.contains(&text));
    if fields.get(name).is_some_and(|value| !valid(value)) {
        faults.push(format!("{name} must be one of: {}", allowed.join(", ")));
    }
}

fn slug_faults(faults: &mut Vec<String>, value: &Value) {
    if let Some(fault) = text_fault(value, "slug") {
        faults.push(fault);
        return;
    }
    let slug = value.as_str().unwrap_or_default();
    if slug.encode_utf16().count() > 100 {
        faults.push("slug must be no more than 100 characters".to_owned());
    }
    if !is_slug(slug) {
        faults.push(
            "slug must be kebab-case (lowercase letters, numbers, and hyphens only, \
             no leading/trailing/consecutive hyphens)"
                .to_owned(),
        );
    }
}

fn example_faults(faults: &mut Vec<String>, value: &Value, label: &str) {
    let empty = Map::new();
    let example = match value {
        Value::Object(fields) => fields,
        Value::Array(_) => &empty,
        _ => {
            faults.push(format!("{label} must be an object"));
            return;
        }
    };
    match example.get("input") {
        None => faults.push(format!("{label}.input is required")),
        Some(Value::Object(_)) => {}
        Some(_) => faults.push(format!(
            "{label}.input must be an object with named parameters"
        )),
    }
    if !example.contains_key("output") {
        faults.push(format!("{label}.output is required"));
    }
    text(
        faults,
        example,
        "explanation",
        &format!("{label}.explanation"),
    );
}

fn signature_faults(faults: &mut Vec<String>, value: &Value) {
    let Some(signatures) = value.as_object() else {
        faults.push("signatures must be an object".to_owned());
        return;
    };
    for (language, signature) in signatures {
        if LanguageId::parse(language).is_none() {
            faults.push(format!("signatures: unknown language '{language}'"));
            continue;
        }
        let label = format!("signatures.{language}");
        let declarations = match signature {
            Value::Array(declarations) if declarations.is_empty() => {
                faults.push(format!("{label} must have at least 1 item"));
                continue;
            }
            Value::Array(declarations) => declarations.as_slice(),
            _ => std::slice::from_ref(signature),
        };
        faults.extend(
            declarations
                .iter()
                .filter_map(|declaration| text_fault(declaration, &label)),
        );
    }
}

fn metadata_faults(faults: &mut Vec<String>, value: &Value) {
    let metadata = match value {
        Value::Object(fields) => fields,
        // JavaScript counts a list as an object, and this one has none of the fields.
        Value::Array(_) => return,
        _ => {
            faults.push("metadata must be an object".to_owned());
            return;
        }
    };
    for name in ["createdAt", "updatedAt"] {
        match metadata.get(name) {
            None => {}
            Some(Value::String(text)) if date::iso(text).is_some() => {}
            Some(Value::String(_)) => {
                faults.push(format!(
                    "metadata.{name} must be a valid ISO-8601 date string"
                ));
            }
            Some(_) => faults.push(format!("metadata.{name} must be a string")),
        }
    }
    text(faults, metadata, "source", "metadata.source");
    text(faults, metadata, "sourceId", "metadata.sourceId");
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Fields that replace those of a valid problem, and the faults that the TypeScript program
    /// reported for the result.
    #[rustfmt::skip]
    const FAULTS: &[(&str, &str)] = &[
        (r#"{}"#, ""),
        (r#"{"id":null}"#, "id is required; id must be a string"),
        (r#"{"id":""}"#, "id cannot be empty"),
        (r#"{"id":7}"#, "id must be a string"),
        (r#"{"slug":""}"#, "slug cannot be empty"),
        (r#"{"slug":3}"#, "slug must be a string"),
        (r#"{"slug":"Two-Sum"}"#, "slug must be kebab-case (lowercase letters, numbers, and hyphens only, no leading/trailing/consecutive hyphens)"),
        (r#"{"slug":"two_sum"}"#, "slug must be kebab-case (lowercase letters, numbers, and hyphens only, no leading/trailing/consecutive hyphens)"),
        (r#"{"slug":"-a"}"#, "slug must be kebab-case (lowercase letters, numbers, and hyphens only, no leading/trailing/consecutive hyphens)"),
        (r#"{"slug":"a-"}"#, "slug must be kebab-case (lowercase letters, numbers, and hyphens only, no leading/trailing/consecutive hyphens)"),
        (r#"{"slug":"a--b"}"#, "slug must be kebab-case (lowercase letters, numbers, and hyphens only, no leading/trailing/consecutive hyphens)"),
        (r#"{"slug":"a b"}"#, "slug must be kebab-case (lowercase letters, numbers, and hyphens only, no leading/trailing/consecutive hyphens)"),
        (r#"{"slug":"LONG"}"#, "slug must be no more than 100 characters"),
        (r#"{"slug":"3sum-2"}"#, ""),
        (r#"{"title":""}"#, "title cannot be empty"),
        (r#"{"title":null}"#, "title is required; title must be a string"),
        (r#"{"description":""}"#, "description cannot be empty"),
        (r#"{"difficulty":"extreme"}"#, "difficulty must be one of: easy, medium, hard"),
        (r#"{"difficulty":null}"#, "difficulty is required; difficulty must be one of: easy, medium, hard"),
        (r#"{"difficulty":1}"#, "difficulty must be one of: easy, medium, hard"),
        (r#"{"examples":null}"#, "examples is required; examples must be an array"),
        (r#"{"examples":[]}"#, "examples must have at least 1 item"),
        (r#"{"examples":{}}"#, "examples must be an array"),
        (r#"{"examples":[3]}"#, "examples[0] must be an object"),
        (r#"{"examples":[[]]}"#, "examples[0].input is required; examples[0].output is required"),
        (r#"{"examples":[{}]}"#, "examples[0].input is required; examples[0].output is required"),
        (r#"{"examples":[{"input":[1],"output":1}]}"#, "examples[0].input must be an object with named parameters"),
        (r#"{"examples":[{"input":null,"output":null}]}"#, "examples[0].input must be an object with named parameters"),
        (r#"{"examples":[{"input":{},"output":1,"explanation":""}]}"#, "examples[0].explanation cannot be empty"),
        (r#"{"examples":[{"input":{},"output":1},{"input":{},"explanation":null}]}"#, "examples[1].output is required; examples[1].explanation must be a string"),
        (r#"{"constraints":null}"#, "constraints must be an array"),
        (r#"{"constraints":["1 <= n",""]}"#, "constraints[1]: constraints cannot be empty"),
        (r#"{"hints":"x"}"#, "hints must be an array"),
        (r#"{"hints":["first",""]}"#, "hints[1]: hints cannot be empty"),
        (r#"{"tags":["a","",3]}"#, "tags[1]: tags cannot be empty; tags[2]: tags must be a string"),
        (r#"{"companies":["a",123]}"#, "companies[1]: companies must be a string"),
        (r#"{"companies":[null]}"#, "companies[0]: companies must be a string"),
        (r#"{"harness":"x"}"#, "harness must be one of: cyclic-list, graph, in-place"),
        (r#"{"harness":null}"#, "harness must be one of: cyclic-list, graph, in-place"),
        (r#"{"outputOrder":"some"}"#, "outputOrder must be one of: exact, any, any-nested"),
        (r#"{"outputOrder":"exact"}"#, ""),
        (r#"{"leetcodeUrl":""}"#, "leetcodeUrl cannot be empty"),
        (r#"{"leetcodeUrl":3}"#, "leetcodeUrl must be a string"),
        (r#"{"leetcodeUrl":"leetcode.com"}"#, "leetcodeUrl must be a valid URL"),
        (r#"{"leetcodeUrl":"https://leetcode.com"}"#, ""),
        (r#"{"signatures":null}"#, "signatures must be an object"),
        (r#"{"signatures":[]}"#, "signatures must be an object"),
        (r#"{"signatures":{}}"#, ""),
        (r#"{"signatures":{"cpp":"int f(int a)"}}"#, ""),
        (r#"{"signatures":{"cpp":["Stack()","int top()"]}}"#, ""),
        (r#"{"signatures":{"cobol":"x"}}"#, "signatures: unknown language 'cobol'"),
        (r#"{"signatures":{"cpp":""}}"#, "signatures.cpp cannot be empty"),
        (r#"{"signatures":{"cpp":[]}}"#, "signatures.cpp must have at least 1 item"),
        (r#"{"signatures":{"cpp":["A()","",2]}}"#, "signatures.cpp cannot be empty; signatures.cpp must be a string"),
        (r#"{"signatures":{"cpp":null,"rust":"x"}}"#, "signatures.cpp must be a string; signatures: unknown language 'rust'"),
        (r#"{"metadata":null}"#, "metadata must be an object"),
        (r#"{"metadata":"x"}"#, "metadata must be an object"),
        (r#"{"metadata":[]}"#, ""),
        (r#"{"metadata":{"createdAt":"no","updatedAt":4,"source":"","sourceId":9}}"#, "metadata.createdAt must be a valid ISO-8601 date string; metadata.updatedAt must be a string; metadata.source cannot be empty; metadata.sourceId must be a string"),
        (r#"{"metadata":{"createdAt":"2024-01-01","source":"x"}}"#, ""),
        (r#"{"createdAt":"never","updatedAt":5}"#, ""),
        (r#"{"unknown":1}"#, ""),
        (r#"{"metadata":null,"harness":"x","tags":3,"examples":[],"difficulty":"x","slug":"A","id":""}"#, "id cannot be empty; slug must be kebab-case (lowercase letters, numbers, and hyphens only, no leading/trailing/consecutive hyphens); difficulty must be one of: easy, medium, hard; examples must have at least 1 item; tags must be an array; harness must be one of: cyclic-list, graph, in-place; metadata must be an object"),
    ];

    #[test]
    fn faults_read_as_in_the_first_program() {
        let base = r#"{"id":"1","slug":"a","title":"A","difficulty":"easy","description":"D",
            "examples":[{"input":{"n":1},"output":2}]}"#;
        for (patch, expected) in FAULTS {
            let mut problem: Fields = serde_json::from_str(base).unwrap();
            let patch = patch.replace("LONG", &"a".repeat(101));
            problem.extend(serde_json::from_str::<Fields>(&patch).unwrap());
            let faults = problem_faults(&Value::Object(problem)).join("; ");
            assert_eq!(faults, *expected, "{patch}");
        }
    }

    #[test]
    fn a_value_that_is_no_problem_is_refused() {
        #[rustfmt::skip]
        let values = [
        (r#"{}"#, "id is required; slug is required; title is required; difficulty is required; description is required; examples is required"),
        (r#"[]"#, "id is required; slug is required; title is required; difficulty is required; description is required; examples is required"),
        (r#"3"#, "problem must be an object"),
        (r#"null"#, "problem must be an object"),
        (r#""x""#, "problem must be an object"),
        ];
        for (value, expected) in values {
            let value = serde_json::from_str(value).unwrap();
            assert_eq!(problem_faults(&value).join("; "), expected, "{value}");
        }
    }
}
