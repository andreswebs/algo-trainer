//! The format in which the harness reads its input and prints its results.

use problem_model::Example;
use serde_json::Value;

use crate::error::{Code, Error, Result};
use crate::text::{js_json, js_number};

/// Prints a value on one line, with no space outside a string. The format has no objects.
pub fn lc_value(value: &Value) -> Result<String> {
    match value {
        Value::Null => Ok("null".to_owned()),
        Value::Bool(value) => Ok(value.to_string()),
        Value::Number(number) => Ok(js_number(number)),
        Value::String(_) => Ok(js_json(value)),
        Value::Array(items) => {
            let items = items.iter().map(lc_value).collect::<Result<Vec<_>>>()?;
            Ok(format!("[{}]", items.join(",")))
        }
        Value::Object(_) => Err(Error::new(
            Code::Template,
            format!(
                "Cannot format value for LC input (unsupported type object): {}",
                js_json(value)
            ),
        )),
    }
}

/// One line for each example, with its arguments separated by spaces.
pub fn lc_input(examples: &[Example]) -> Result<String> {
    let line = |example: &Example| {
        let values = example.input.values().map(lc_value);
        Ok(values.collect::<Result<Vec<_>>>()?.join(" "))
    };
    let lines = examples.iter().map(line).collect::<Result<Vec<_>>>()?;
    Ok(lines.join("\n"))
}

/// The results of the examples, with a line of three dashes between them.
pub fn lc_expected(examples: &[Example]) -> Result<String> {
    let results = examples.iter().map(|example| lc_value(&example.output));
    Ok(results.collect::<Result<Vec<_>>>()?.join("\n---\n"))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::testing::scalar;
    use proptest::prelude::*;
    use serde_json::json;

    #[test]
    fn values_are_printed_without_spaces() {
        for (value, expected) in [
            (json!(-1), "-1"),
            (json!(2.0), "2"),
            (json!(2.5), "2.5"),
            (json!(true), "true"),
            (json!(null), "null"),
            (json!(""), "\"\""),
            (json!("a \"b\""), r#""a \"b\"""#),
            (json!([]), "[]"),
            (json!([[1, 2], [3, null]]), "[[1,2],[3,null]]"),
        ] {
            assert_eq!(lc_value(&value).unwrap(), expected);
        }
    }

    #[test]
    fn no_examples_give_no_text() {
        assert_eq!(lc_input(&[]).unwrap(), "");
        assert_eq!(lc_expected(&[]).unwrap(), "");
    }

    #[test]
    fn an_object_is_an_error() {
        let error = lc_value(&json!([{ "a": 1 }])).unwrap_err();
        assert_eq!(error.code, Code::Template);
        assert_eq!(
            error.message,
            "Cannot format value for LC input (unsupported type object): {\"a\":1}"
        );
    }

    fn arrays() -> impl Strategy<Value = Value> {
        scalar().prop_recursive(3, 24, 4, |inner| {
            prop::collection::vec(inner, 0..4).prop_map(Value::from)
        })
    }

    fn without_strings(text: &str) -> String {
        let (mut out, mut inside, mut escaped) = (String::new(), false, false);
        for character in text.chars() {
            if !inside {
                out.push(character);
            }
            if character == '"' && !escaped {
                inside = !inside;
            }
            escaped = character == '\\' && !escaped;
        }
        out
    }

    proptest! {
        // Feature: rs-migration, Property 3: The value format is readable back
        #[test]
        fn a_printed_value_reads_back(value in arrays()) {
            let text = lc_value(&value).unwrap();
            prop_assert_eq!(serde_json::from_str::<Value>(&text).unwrap(), value);
            prop_assert!(!text.contains('\n'));
            prop_assert!(!without_strings(&text).contains(' '), "{}", text);
        }
    }
}
