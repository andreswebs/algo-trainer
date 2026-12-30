//! Text operations that give the same bytes as JavaScript.
//!
//! The program was first written in JavaScript, which counts text in UTF-16 units and prints every
//! number as a 64-bit float. Files and output keep that form.

use std::cmp::Ordering;

use serde_json::{Number, Value};

/// The length of the text as `.length` gives it.
pub fn utf16_len(text: &str) -> usize {
    text.chars().map(char::len_utf16).sum()
}

fn padding(text: &str, width: usize) -> String {
    " ".repeat(width.saturating_sub(utf16_len(text)))
}

pub fn pad_end(text: &str, width: usize) -> String {
    format!("{text}{}", padding(text, width))
}

pub fn pad_start(text: &str, width: usize) -> String {
    format!("{}{text}", padding(text, width))
}

/// The longest start of the text with at most `units` UTF-16 units.
///
/// JavaScript cuts a character outside the Basic Multilingual Plane in half when the limit falls
/// inside it. This stops before that character.
pub fn truncate_utf16(text: &str, units: usize) -> &str {
    let mut used = 0;
    for (index, character) in text.char_indices() {
        used += character.len_utf16();
        if used > units {
            return &text[..index];
        }
    }
    text
}

/// The order of JavaScript's `sort()`, which differs from the order of `str` for characters outside
/// the Basic Multilingual Plane.
pub fn cmp_utf16(a: &str, b: &str) -> Ordering {
    a.encode_utf16().cmp(b.encode_utf16())
}

/// Prints a number with one decimal as `toFixed(1)` does.
///
/// Rust rounds a tie to the even digit, JavaScript rounds it up. Only a number that ends in .25 or
/// .75 can be a tie, and for .75 both go up.
pub fn js_fixed1(number: f64) -> String {
    let tie = number.fract() == 0.25;
    format!("{:.1}", if tie { number + 0.05 } else { number })
}

/// Prints a number as `String(number)` does.
pub fn js_number(number: &Number) -> String {
    // Without the `arbitrary_precision` feature every number has an f64 value.
    let value = number.as_f64().unwrap_or(f64::NAN);
    if value == 0.0 {
        return "0".to_owned();
    }

    let scientific = format!("{:e}", value.abs());
    let (mantissa, exponent) = scientific.split_once('e').unwrap_or((&scientific, "0"));
    let digits = mantissa.replace('.', "");
    let exponent: i32 = exponent.parse().unwrap_or_default();
    let sign = if value < 0.0 { "-" } else { "" };

    let count = i32::try_from(digits.len()).unwrap_or(i32::MAX);
    let point = exponent + 1;
    let magnitude = match point {
        1..=21 if count <= point => digits + &zeros(point - count),
        1..=21 => {
            let (whole, fraction) = digits.split_at(usize::try_from(point).unwrap_or_default());
            format!("{whole}.{fraction}")
        }
        -5..=0 => format!("0.{}{digits}", zeros(-point)),
        _ => {
            let sign = if exponent < 0 { "-" } else { "+" };
            format!("{mantissa}e{sign}{}", exponent.abs())
        }
    };
    format!("{sign}{magnitude}")
}

fn zeros(count: i32) -> String {
    "0".repeat(usize::try_from(count).unwrap_or_default())
}

/// Prints JSON on one line, as `JSON.stringify(value)` does.
///
/// JavaScript moves keys that are whole numbers to the front of an object. This keeps their order.
pub fn js_json(value: &Value) -> String {
    let mut out = String::new();
    write_json(&mut out, value, None, 0);
    out
}

/// Prints JSON on several lines, as `JSON.stringify(value, null, indent)` does.
pub fn js_json_pretty(value: &Value, indent: usize) -> String {
    let mut out = String::new();
    write_json(&mut out, value, Some(indent), 0);
    out
}

/// Prints a JSON value inside other text, as `String(value)` does.
pub fn js_string(value: &Value) -> String {
    match value {
        Value::String(text) => text.clone(),
        Value::Array(items) => {
            let item = |item: &Value| {
                if item.is_null() {
                    String::new()
                } else {
                    js_string(item)
                }
            };
            items.iter().map(item).collect::<Vec<_>>().join(",")
        }
        Value::Object(_) => "[object Object]".to_owned(),
        Value::Null | Value::Bool(_) | Value::Number(_) => js_json(value),
    }
}

fn write_json(out: &mut String, value: &Value, indent: Option<usize>, depth: usize) {
    match value {
        Value::Number(number) => out.push_str(&js_number(number)),
        Value::Array(items) if !items.is_empty() => {
            out.push('[');
            for (index, item) in items.iter().enumerate() {
                start_item(out, index, indent, depth);
                write_json(out, item, indent, depth + 1);
            }
            new_line(out, indent, depth);
            out.push(']');
        }
        Value::Object(fields) if !fields.is_empty() => {
            out.push('{');
            for (index, (key, item)) in fields.iter().enumerate() {
                start_item(out, index, indent, depth);
                out.push_str(&quoted(key));
                out.push_str(if indent.is_some() { ": " } else { ":" });
                write_json(out, item, indent, depth + 1);
            }
            new_line(out, indent, depth);
            out.push('}');
        }
        // serde_json escapes a string exactly as JavaScript does.
        Value::Null | Value::Bool(_) | Value::String(_) | Value::Array(_) | Value::Object(_) => {
            out.push_str(&value.to_string());
        }
    }
}

fn start_item(out: &mut String, index: usize, indent: Option<usize>, depth: usize) {
    if index > 0 {
        out.push(',');
    }
    new_line(out, indent, depth + 1);
}

fn new_line(out: &mut String, indent: Option<usize>, depth: usize) {
    if let Some(indent) = indent {
        out.push('\n');
        out.push_str(&" ".repeat(indent * depth));
    }
}

fn quoted(text: &str) -> String {
    Value::from(text).to_string()
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::testing::{json_value, tricky_text};
    use proptest::prelude::*;

    /// The JSON text of a number and what `String(JSON.parse(text))` gives, from Bun 1.5.0.
    const NUMBERS: &[(&str, &str)] = &[
        ("0", "0"),
        ("-0", "0"),
        ("1", "1"),
        ("-1", "-1"),
        ("42", "42"),
        ("1.5", "1.5"),
        ("-2.25", "-2.25"),
        ("0.1", "0.1"),
        ("100", "100"),
        ("1.0", "1"),
        ("1e2", "100"),
        ("123456789012", "123456789012"),
        ("9007199254740991", "9007199254740991"),
        ("9007199254740993", "9007199254740992"),
        ("1e20", "100000000000000000000"),
        ("123456789012345680000", "123456789012345680000"),
        ("1e21", "1e+21"),
        ("1.5e21", "1.5e+21"),
        ("-1e21", "-1e+21"),
        ("1e300", "1e+300"),
        ("1e-6", "0.000001"),
        ("0.000001234", "0.000001234"),
        ("1e-7", "1e-7"),
        ("1.5e-7", "1.5e-7"),
        ("5e-324", "5e-324"),
        ("1.7976931348623157e308", "1.7976931348623157e+308"),
        ("0.30000000000000004", "0.30000000000000004"),
        ("18446744073709551615", "18446744073709552000"),
        ("12345678901234567890123", "1.2345678901234568e+22"),
        ("3.0e-10", "3e-10"),
    ];

    /// JSON text and what `JSON.stringify(JSON.parse(text))` gives, from Bun 1.5.0.
    const VALUES: &[(&str, &str)] = &[
        (r#""plain""#, r#""plain""#),
        (
            r#""a \"quote\" and \\ back""#,
            r#""a \"quote\" and \\ back""#,
        ),
        (
            r#""tab\t nl\n cr\r bs\b ff\f""#,
            r#""tab\t nl\n cr\r bs\b ff\f""#,
        ),
        (r#""\u0000\u001f\u007f""#, "\"\\u0000\\u001f\u{7f}\""),
        (r#""é ü 日本""#, r#""é ü 日本""#),
        (r#""😀""#, r#""😀""#),
        (r#""\u2028\u2029""#, "\"\u{2028}\u{2029}\""),
        (r#""\/""#, r#""/""#),
        ("[]", "[]"),
        ("{}", "{}"),
        ("[1,[2,[]],{}]", "[1,[2,[]],{}]"),
        (
            r#"{"b":1,"a":[true,false,null],"z":{"y":"x"}}"#,
            r#"{"b":1,"a":[true,false,null],"z":{"y":"x"}}"#,
        ),
        ("[[1, 2], [3, 4]]", "[[1,2],[3,4]]"),
        ("[1.0,2.50,-0]", "[1,2.5,0]"),
    ];

    fn json(text: &str) -> Value {
        serde_json::from_str(text).unwrap()
    }

    #[test]
    fn one_decimal_is_rounded_as_in_javascript() {
        for (part, total, expected) in [
            (4.0, 64.0, "6.3"),
            (20.0, 64.0, "31.3"),
            (12.0, 64.0, "18.8"),
            (1.0, 64.0, "1.6"),
            (64.0, 64.0, "100.0"),
            (1.0, 3.0, "33.3"),
            (1.0, 80.0, "1.3"),
            (3.0, 80.0, "3.8"),
            (1.0, 400.0, "0.3"),
            (9.0, 80.0, "11.3"),
            (7.0, 1000.0, "0.7"),
            (65.0, 64.0, "101.6"),
            (0.0, 64.0, "0.0"),
        ] {
            assert_eq!(js_fixed1(part / total * 100.0), expected, "{part}/{total}");
        }
    }

    #[test]
    fn numbers_print_as_in_javascript() {
        for (source, expected) in NUMBERS {
            assert_eq!(js_json(&json(source)), *expected, "{source}");
        }
    }

    #[test]
    fn values_print_as_in_javascript() {
        for (source, expected) in VALUES {
            assert_eq!(js_json(&json(source)), *expected, "{source}");
        }
    }

    #[test]
    fn indented_json_prints_as_in_javascript() {
        // `JSON.stringify(value, null, 2)` of Bun 1.5.0
        assert_eq!(
            js_json_pretty(&json("[1,[2,[]],{}]"), 2),
            "[\n  1,\n  [\n    2,\n    []\n  ],\n  {}\n]"
        );
        assert_eq!(
            js_json_pretty(&json(r#"{"b":1,"a":[true],"z":{"y":"x"}}"#), 2),
            "{\n  \"b\": 1,\n  \"a\": [\n    true\n  ],\n  \"z\": {\n    \"y\": \"x\"\n  }\n}"
        );
    }

    #[test]
    fn values_in_text_print_as_in_javascript() {
        // `String(JSON.parse(text))` of Bun 1.5.0
        for (source, expected) in [
            (r#""a""#, "a"),
            ("null", "null"),
            ("1.0", "1"),
            ("[1,null,[2,\"x\"]]", "1,,2,x"),
            ("{}", "[object Object]"),
        ] {
            assert_eq!(js_string(&json(source)), expected);
        }
    }

    #[test]
    fn text_sorts_as_in_javascript() {
        // The order of `[a, b].sort()`, from Bun 1.5.0
        for (a, b, expected) in [
            ("a", "b", Ordering::Less),
            ("b", "a", Ordering::Greater),
            ("a", "a", Ordering::Equal),
            ("a", "A", Ordering::Greater),
            ("Z", "a", Ordering::Less),
            ("ab", "a", Ordering::Greater),
            ("é", "z", Ordering::Greater),
            ("\u{ffee}", "😀", Ordering::Greater),
            ("\u{e000}", "😀", Ordering::Greater),
            ("日", "😀", Ordering::Less),
            ("", "a", Ordering::Less),
            ("10", "9", Ordering::Less),
            ("a-b", "ab", Ordering::Less),
        ] {
            assert_eq!(cmp_utf16(a, b), expected, "{a} {b}");
        }
    }

    #[test]
    fn truncation_counts_units_and_keeps_characters_whole() {
        assert_eq!(truncate_utf16("abc", 2), "ab");
        assert_eq!(truncate_utf16("abc", 3), "abc");
        assert_eq!(truncate_utf16("éa", 1), "é");
        assert_eq!(truncate_utf16("a😀b", 3), "a😀");
        assert_eq!(truncate_utf16("a😀b", 2), "a");
    }

    /// Equality of values, with every number read as JavaScript reads it.
    fn same(a: &Value, b: &Value) -> bool {
        match (a, b) {
            (Value::Number(a), Value::Number(b)) => a.as_f64() == b.as_f64(),
            (Value::Array(a), Value::Array(b)) => {
                a.len() == b.len() && a.iter().zip(b).all(|(a, b)| same(a, b))
            }
            (Value::Object(a), Value::Object(b)) => {
                a.len() == b.len()
                    && a.iter()
                        .zip(b)
                        .all(|((ka, a), (kb, b))| ka == kb && same(a, b))
            }
            _ => a == b,
        }
    }

    proptest! {
        // Feature: rs-migration, Property 7: Padding counts UTF-16 units
        #[test]
        fn padding_counts_utf16_units(text in tricky_text(), width in 0_usize..40) {
            let expected = width.max(utf16_len(&text));
            let (end, start) = (pad_end(&text, width), pad_start(&text, width));
            prop_assert!(end.starts_with(&text));
            prop_assert!(start.ends_with(&text));
            prop_assert_eq!(utf16_len(&end), expected);
            prop_assert_eq!(utf16_len(&start), expected);
        }

        // Feature: rs-migration, Property 11: JSON is printed as JavaScript prints it
        #[test]
        fn printed_json_reads_back(value in json_value()) {
            for text in [js_json(&value), js_json_pretty(&value, 2)] {
                prop_assert!(same(&json(&text), &value), "{}", text);
            }
        }

        // Feature: rs-migration, Property 11: JSON is printed as JavaScript prints it
        #[test]
        fn whole_numbers_have_no_fraction(number in -9_007_199_254_740_991_i64..=9_007_199_254_740_991) {
            #[expect(clippy::cast_precision_loss, reason = "the range is exact in f64")]
            let float = Value::from(number as f64);
            prop_assert_eq!(js_json(&float), number.to_string());
            prop_assert_eq!(js_json(&Value::from(number)), number.to_string());
        }
    }
}
