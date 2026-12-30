//! Judges what a solution printed.

use problem_model::OutputOrder;
use serde_json::Value;

use crate::text::{cmp_utf16, js_json};

/// Whether the output of a solution is the expected one.
///
/// Lines of `---` separate the results. Output that is not JSON has to match exactly.
pub fn output_matches(expected: &str, actual: &str, order: OutputOrder) -> bool {
    if expected == actual {
        return true;
    }
    if order == OutputOrder::Exact {
        return false;
    }
    let sorted = |output| -> Option<Vec<Value>> {
        results(output)
            .into_iter()
            .map(|result| Some(sort(serde_json::from_str(result).ok()?, order)))
            .collect()
    };
    match (sorted(expected), sorted(actual)) {
        (Some(expected), Some(actual)) => js_json(&expected.into()) == js_json(&actual.into()),
        _ => false,
    }
}

/// The parts of the output between the lines that are exactly `---`.
fn results(output: &str) -> Vec<&str> {
    const SEPARATOR: &str = "---";
    let is_line_end = |character| matches!(character, '\n' | '\r' | '\u{2028}' | '\u{2029}');
    let mut parts = Vec::new();
    let mut start = 0;
    for (index, _) in output.match_indices(SEPARATOR) {
        let end = index + SEPARATOR.len();
        let before = output[..index].chars().next_back();
        let after = output[end..].chars().next();
        if before.is_none_or(is_line_end) && after.is_none_or(is_line_end) {
            parts.push(&output[start..index]);
            start = end;
        }
    }
    parts.push(&output[start..]);
    parts
}

/// Sorts a list by the JSON text of its items, which take the place of the items.
fn sort(result: Value, order: OutputOrder) -> Value {
    let Value::Array(items) = result else {
        return result;
    };
    let mut texts: Vec<_> = items
        .into_iter()
        .map(|item| match order {
            OutputOrder::AnyNested => js_json(&sort(item, order)),
            OutputOrder::Any | OutputOrder::Exact => js_json(&item),
        })
        .collect();
    texts.sort_by(|a, b| cmp_utf16(a, b));
    texts.into()
}

/// Shows the lines side by side by their number, or nothing for equal text.
pub fn diff(expected: &str, actual: &str) -> String {
    if expected == actual {
        return String::new();
    }
    let expected: Vec<_> = expected.split('\n').collect();
    let actual: Vec<_> = actual.split('\n').collect();
    let lines = (0..expected.len().max(actual.len())).map(|index| {
        let line = |lines: &[&str]| lines.get(index).copied().unwrap_or_default().to_owned();
        let (expected, actual) = (line(&expected), line(&actual));
        let number = index + 1;
        if expected == actual {
            format!("  {number}: {expected}")
        } else {
            format!("- {number}: {expected}\n+ {number}: {actual}")
        }
    });
    lines.collect::<Vec<_>>().join("\n")
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::testing::{json_value, tricky_text};
    use OutputOrder::{Any, AnyNested, Exact};
    use proptest::prelude::*;

    #[test]
    fn each_order_accepts_its_own_differences() {
        for (expected, actual, orders) in [
            ("[1,2]\n", "[1,2]\n", &[Exact, Any, AnyNested][..]),
            ("[1,2]\n", "[2,1]\n", &[Any, AnyNested]),
            ("[1,2]\n", "[1, 2]\n", &[Any, AnyNested]),
            ("[[1,2],[3]]\n", "[[3],[2,1]]\n", &[AnyNested]),
            ("[1,2]\n---\n[3]\n", "[2,1]\n---\n[3]\n", &[Any, AnyNested]),
            (
                "[1,2]\r\n---\r\n[3]",
                "[2,1]\n---\n[3]\n",
                &[Any, AnyNested],
            ),
            ("[1]\n---\n[3]\n", "[3]\n---\n[1]\n", &[]),
            ("[1]\n---\n[3]\n", "[1]\n", &[]),
            ("[1,1,2]", "[1,2,2]", &[]),
            ("[1]", "[\"1\"]", &[]),
            ("[1.0,-0.0]", "[0,1]", &[Any, AnyNested]),
            ("{\"a\":[1,2]}", "{\"a\":[2,1]}", &[]),
            ("abc\n", "cba\n", &[]),
            ("[1,2]\n", "debug\n[2,1]\n", &[]),
            ("[1,2]\n ---\n", "[2,1]\n ---\n", &[]),
            ("", "\n", &[]),
        ] {
            for order in OutputOrder::ALL {
                assert_eq!(
                    output_matches(expected, actual, order),
                    orders.contains(&order),
                    "{expected:?} {actual:?} {order:?}"
                );
            }
        }
    }

    #[test]
    fn the_diff_shows_every_line_with_its_number() {
        for (expected, actual, text) in [
            ("a\nb\n", "a\nc\n", "  1: a\n- 2: b\n+ 2: c\n  3: "),
            ("a", "a\nb", "  1: a\n- 2: \n+ 2: b"),
            ("a", "a\n", "  1: a\n  2: "),
        ] {
            assert_eq!(diff(expected, actual), text);
        }
    }

    fn shuffled(depth: u32) -> impl Strategy<Value = (Vec<Value>, Vec<Value>)> {
        prop::collection::vec(json_value(), 0..6)
            .prop_flat_map(move |items| {
                let other = Just(items.clone()).prop_shuffle();
                (Just(items), other, any::<u64>())
            })
            .prop_map(move |(items, other, seed)| {
                let turn = |item: Value| if depth > 1 { rotated(item, seed) } else { item };
                (items, other.into_iter().map(turn).collect())
            })
    }

    /// Gives every list below a value another order.
    fn rotated(value: Value, by: u64) -> Value {
        match value {
            Value::Array(items) => {
                let mut items: Vec<_> = items.into_iter().map(|item| rotated(item, by)).collect();
                let count = items.len().max(1);
                items.rotate_left(usize::try_from(by % count as u64).unwrap());
                items.into()
            }
            other => other,
        }
    }

    fn text_of(items: &[Value]) -> String {
        js_json(&items.to_vec().into())
    }

    proptest! {
        // Property 4: the comparison respects the order mode.
        #[test]
        fn another_order_of_the_items_matches_under_any((items, other) in shuffled(1)) {
            let (expected, actual) = (text_of(&items), text_of(&other));
            prop_assert!(output_matches(&expected, &actual, Any));
            prop_assert!(output_matches(&expected, &actual, AnyNested));
            prop_assert_eq!(output_matches(&expected, &actual, Exact), expected == actual);
        }

        #[test]
        fn another_order_at_every_level_matches_under_any_nested((items, other) in shuffled(2)) {
            prop_assert!(output_matches(&text_of(&items), &text_of(&other), AnyNested));
        }

        #[test]
        fn one_more_item_never_matches((items, mut other) in shuffled(2), extra in json_value()) {
            other.push(extra);
            for order in OutputOrder::ALL {
                prop_assert!(!output_matches(&text_of(&items), &text_of(&other), order));
            }
        }

        // Property 5: the diff is empty exactly for equal text.
        #[test]
        fn only_equal_text_has_no_diff(a in tricky_text(), b in tricky_text()) {
            prop_assert_eq!(diff(&a, &b).is_empty(), a == b);
            prop_assert_eq!(diff(&a, &a), "");
        }
    }
}
