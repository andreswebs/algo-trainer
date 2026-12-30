//! Puts values in place of the `{{NAME}}` placeholders of a template.

use crate::error::{Code, Error, Result};

/// Fills a template. A name that has no value is an error.
///
/// A placeholder alone on its line, after indentation or a `//`, `///` or `//!` marker, repeats that
/// prefix on every line of its value, so that the value stays inside its block or comment. The text
/// of a value is never read as a placeholder.
pub fn render(template: &str, values: &[(&str, String)]) -> Result<String> {
    let mut out = String::with_capacity(template.len());
    let mut unknown: Vec<&str> = Vec::new();
    let mut value_of = |name| match values.iter().find(|(key, _)| *key == name) {
        Some((_, value)) => value.as_str(),
        None => {
            if !unknown.contains(&name) {
                unknown.push(name);
            }
            ""
        }
    };

    for (index, line) in template.split('\n').enumerate() {
        if index > 0 {
            out.push('\n');
        }
        if let Some((prefix, name)) = placeholder_line(line) {
            push_with_prefix(&mut out, prefix, value_of(name));
            continue;
        }
        let mut rest = line;
        while let Some((before, name, after)) = next_placeholder(rest) {
            out.push_str(before);
            out.push_str(value_of(name));
            rest = after;
        }
        out.push_str(rest);
    }

    if unknown.is_empty() {
        Ok(out)
    } else {
        let names = unknown.join(", ");
        let message = format!("Unknown placeholders found in template: {names}");
        Err(Error::new(Code::Template, message))
    }
}

/// The prefix and the name of a line that holds one placeholder and nothing else.
fn placeholder_line(line: &str) -> Option<(&str, &str)> {
    let (prefix, name, after) = next_placeholder(line)?;
    let marker = prefix.trim_start_matches([' ', '\t']);
    let alone = ["", "// ", "/// ", "//! "].contains(&marker)
        && after.trim_start_matches([' ', '\t']).is_empty();
    alone.then_some((prefix, name))
}

fn push_with_prefix(out: &mut String, prefix: &str, value: &str) {
    for (index, line) in value.split('\n').enumerate() {
        if index > 0 {
            out.push('\n');
        }
        // An empty line keeps the marker, but no space at its end.
        out.push_str(if line.is_empty() {
            prefix.trim_end()
        } else {
            prefix
        });
        out.push_str(line);
    }
}

/// The text before the first placeholder, its name, and the text after it.
fn next_placeholder(text: &str) -> Option<(&str, &str, &str)> {
    text.match_indices("}}").find_map(|(end, _)| {
        let is_name = |character: char| character.is_ascii_uppercase() || character == '_';
        let start = text[..end].trim_end_matches(is_name).len();
        let before = text[..start].strip_suffix("{{")?;
        (start < end).then(|| (before, &text[start..end], &text[end + 2..]))
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::testing::tricky_text;
    use proptest::prelude::*;

    fn body(template: &str, value: &str) -> String {
        render(template, &[("BODY", value.to_owned())]).unwrap()
    }

    #[test]
    fn a_placeholder_alone_on_its_line_repeats_its_indentation() {
        assert_eq!(
            body("class A:\n    {{BODY}}\n    pass\n", "# one\n\n# two"),
            "class A:\n    # one\n\n    # two\n    pass\n"
        );
    }

    #[test]
    fn a_placeholder_alone_on_its_line_repeats_a_comment_marker() {
        assert_eq!(
            body(
                "  //! {{BODY}}\n/// {{BODY}}\n// {{BODY}}  \n",
                "one\n\ntwo"
            ),
            "  //! one\n  //!\n  //! two\n/// one\n///\n/// two\n// one\n//\n// two\n"
        );
    }

    #[test]
    fn other_text_on_the_line_is_not_repeated() {
        assert_eq!(body("# {{BODY}}", "one\ntwo"), "# one\ntwo");
        assert_eq!(body(" * {{BODY}}", "one\ntwo"), " * one\ntwo");
        assert_eq!(body("//{{BODY}}", "one\ntwo"), "//one\ntwo");
        assert_eq!(body("  {{BODY}}.", "one\ntwo"), "  one\ntwo.");
        assert_eq!(body("  {{BODY}}{{BODY}}", "one\ntwo"), "  one\ntwoone\ntwo");
    }

    #[test]
    fn only_capitals_and_underscores_make_a_placeholder() {
        assert_eq!(body("{{{BODY}}}", "x"), "{x}");
        assert_eq!(body("{{{{BODY}}}}", "x"), "{{x}}");
        for text in [
            "{{body}}",
            "{{BO DY}}",
            "{{}}",
            "{BODY}",
            "{{BODY}",
            "}}{{",
            "{{B1}}",
        ] {
            assert_eq!(body(text, "x"), text);
        }
    }

    #[test]
    fn the_error_names_every_unknown_placeholder_once() {
        let values = [("TITLE", "T".to_owned())];
        let error = render("{{TITLE}} {{A}}\n{{B_C}}\n{{A}}", &values).unwrap_err();
        assert_eq!(error.code, Code::Template);
        assert_eq!(
            error.message,
            "Unknown placeholders found in template: A, B_C"
        );
    }

    proptest! {
        // Feature: rs-migration, Property 1: Rendering is one pass
        #[test]
        fn a_value_is_inserted_once_and_never_read_again(
            // A literal that starts with `x` keeps each placeholder from being alone on its line.
            pieces in prop::collection::vec(("x[a-z0-9 {}\n]{0,8}", 0_usize..3), 0..6),
            values in prop::collection::vec(tricky_text(), 3),
        ) {
            const NAMES: [&str; 3] = ["TITLE", "BODY", "A_B"];
            let mut template = String::new();
            let mut expected = String::new();
            for (literal, index) in &pieces {
                template += &format!("{literal}{{{{{}}}}}", NAMES[*index]);
                expected += &format!("{literal}{}", values[*index]);
            }
            let values: Vec<_> = NAMES.into_iter().zip(values).collect();
            prop_assert_eq!(render(&(template + "x"), &values).unwrap(), expected + "x");
        }

        // Feature: rs-migration, Property 2: The prefix rule keeps every line inside its prefix
        #[test]
        fn every_line_of_a_value_starts_with_the_prefix(
            indent in "[ \t]{0,6}",
            marker in prop::sample::select(vec!["", "// ", "/// ", "//! "]),
            value in tricky_text(),
        ) {
            let prefix = format!("{indent}{marker}");
            let rendered = body(&format!("{prefix}{{{{BODY}}}}"), &value);
            let lines: Vec<_> = rendered.split('\n').collect();
            let expected: Vec<_> = value.split('\n').collect();
            prop_assert_eq!(lines.len(), expected.len());
            for (line, expected) in lines.into_iter().zip(expected) {
                if expected.is_empty() {
                    prop_assert_eq!(line, prefix.trim_end());
                } else {
                    prop_assert_eq!(line.strip_prefix(&prefix), Some(expected));
                }
            }
        }
    }
}
