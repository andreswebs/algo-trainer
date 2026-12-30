//! Questions to the user. They go to standard error, so that they stay out of the data.

use std::io::BufRead;

use crate::output::Output;

/// Asks for a yes. Every other answer, and the end of the input, is a no.
pub fn confirm(input: &mut dyn BufRead, output: &mut Output, message: &str) -> bool {
    read_line(input, output, &format!("{message} [y/N]: "))
        .is_some_and(|line| ["y", "yes"].contains(&line.trim().to_lowercase().as_str()))
}

/// Asks for one of the options, by number or by name, and gives its index. The end of the input
/// gives nothing.
pub fn select(
    input: &mut dyn BufRead,
    output: &mut Output,
    message: &str,
    options: &[&str],
) -> Option<usize> {
    output.log(message);
    for (index, option) in options.iter().enumerate() {
        output.log(&format!("  {}. {option}", index + 1));
    }
    loop {
        let line = read_line(input, output, "Enter number or name: ")?;
        let answer = line.trim();
        let choice = leading_number(answer)
            .and_then(|number| number.checked_sub(1))
            .filter(|index| *index < options.len())
            .or_else(|| {
                let answer = answer.to_lowercase();
                options
                    .iter()
                    .position(|option| option.to_lowercase() == answer)
            });
        if choice.is_some() {
            return choice;
        }
        output.log(&format!(
            "Invalid selection. Enter a number (1-{}) or option name.",
            options.len()
        ));
    }
}

/// Asks for a text, which may be empty. The end of the input gives nothing.
pub fn text(input: &mut dyn BufRead, output: &mut Output, message: &str) -> Option<String> {
    read_line(input, output, &format!("{message}: ")).map(|line| line.trim().to_owned())
}

/// The number that the text starts with, so that `2.` and `2)` are answers too.
fn leading_number(text: &str) -> Option<usize> {
    let end = text
        .find(|character: char| !character.is_ascii_digit())
        .unwrap_or(text.len());
    text[..end].parse().ok()
}

/// A line without its end, or nothing at the end of the input.
fn read_line(input: &mut dyn BufRead, output: &mut Output, prompt: &str) -> Option<String> {
    output.prompt(prompt);
    let mut line = Vec::new();
    match input.read_until(b'\n', &mut line) {
        Ok(0) | Err(_) => None,
        Ok(_) => Some(
            String::from_utf8_lossy(&line)
                .trim_end_matches(['\n', '\r'])
                .to_owned(),
        ),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::output::tests::{Buffer, plain};

    #[test]
    fn each_read_takes_one_line_until_the_input_ends() {
        for (given, lines) in [
            ("a\nb\nc\n", &["a", "b", "c"][..]),
            ("x\r\ny", &["x", "y"]),
            ("", &[]),
        ] {
            let mut input = given.as_bytes();
            let mut output = plain(&Buffer::default());
            for line in lines {
                let read = read_line(&mut input, &mut output, "");
                assert_eq!(read.as_deref(), Some(*line), "{given:?}");
            }
            for _ in 0..2 {
                assert_eq!(read_line(&mut input, &mut output, ""), None, "{given:?}");
            }
        }
    }

    #[test]
    fn only_a_yes_confirms() {
        for (answer, expected) in [
            ("y\n", true),
            (" YES \r\n", true),
            ("yes", true),
            ("n\n", false),
            ("yep\n", false),
            ("\n", false),
            ("", false),
        ] {
            let err = Buffer::default();
            let confirmed = confirm(&mut answer.as_bytes(), &mut plain(&err), "Sure?");
            assert_eq!(confirmed, expected, "{answer:?}");
            assert_eq!(err.text(), "Sure? [y/N]: ");
        }
    }

    #[test]
    fn a_text_is_a_line_without_the_spaces_around_it() {
        for (answer, expected) in [
            (" a note \r\nmore\n", Some("a note")),
            ("\n", Some("")),
            ("", None),
        ] {
            let err = Buffer::default();
            let given = text(&mut answer.as_bytes(), &mut plain(&err), "Note");
            assert_eq!(given.as_deref(), expected, "{answer:?}");
            assert_eq!(err.text(), "Note: ");
        }
    }

    #[test]
    fn a_choice_is_a_number_or_a_name() {
        let options = ["easy", "medium", "hard"];
        for (answer, expected) in [
            ("1\n", Some(0)),
            ("3) please\n", Some(2)),
            (" Medium \n", Some(1)),
            ("0\n4\nx\n\nhard\n", Some(2)),
            ("nothing", None),
            ("", None),
        ] {
            let mut output = plain(&Buffer::default());
            let choice = select(&mut answer.as_bytes(), &mut output, "Level:", &options);
            assert_eq!(choice, expected, "{answer:?}");
        }
    }

    #[test]
    fn a_wrong_choice_is_asked_again() {
        let err = Buffer::default();
        select(
            &mut "9\n2\n".as_bytes(),
            &mut plain(&err),
            "Level:",
            &["easy", "hard"],
        );
        assert_eq!(
            err.text(),
            "Level:\n  1. easy\n  2. hard\nEnter number or name: \
             Invalid selection. Enter a number (1-2) or option name.\nEnter number or name: "
        );
    }
}
