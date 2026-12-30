//! Everything the program prints: data on standard output, messages on standard error.

use std::io::Write;

use serde_json::Value;

use crate::config::Verbosity;
use crate::notice::Notice;
use crate::text::{js_json_pretty, pad_end, pad_start, utf16_len};

const INDENT: usize = 2;

const RESET: &str = "\x1b[0m";

#[derive(Clone, Copy)]
enum Style {
    Red,
    Green,
    Yellow,
    Cyan,
    Dim,
}

impl Style {
    fn code(self) -> &'static str {
        match self {
            Style::Red => "\x1b[31m",
            Style::Green => "\x1b[32m",
            Style::Yellow => "\x1b[33m",
            Style::Cyan => "\x1b[36m",
            Style::Dim => "\x1b[2m",
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct OutputOptions {
    pub use_colors: bool,
    pub use_emoji: bool,
    pub verbosity: Verbosity,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Align {
    Left,
    Right,
}

pub struct Column {
    pub label: &'static str,
    /// The widest text of the column when not given.
    pub width: Option<usize>,
    pub align: Align,
}

pub struct Output {
    out: Box<dyn Write>,
    err: Box<dyn Write>,
    options: OutputOptions,
    level: usize,
}

impl Output {
    pub fn new(out: Box<dyn Write>, err: Box<dyn Write>, options: OutputOptions) -> Output {
        Output {
            out,
            err,
            options,
            level: 0,
        }
    }

    pub fn options(&self) -> OutputOptions {
        self.options
    }

    pub fn set_options(&mut self, options: OutputOptions) {
        self.options = options;
    }

    /// Prints data for another program to read.
    pub fn data(&mut self, text: &str) {
        // A closed pipe, as in `algo-trainer list --json | head -1`, is not a failure.
        let _ = self.out.write_all(format!("{text}\n").as_bytes());
        let _ = self.out.flush();
    }

    pub fn json(&mut self, value: &Value) {
        self.data(&js_json_pretty(value, 2));
    }

    pub fn success(&mut self, message: &str) {
        self.message(("✅ ", "SUCCESS: "), message, Style::Green);
    }

    pub fn error(&mut self, message: &str, details: Option<&str>) {
        self.message(("❌ ", "ERROR: "), message, Style::Red);
        if let Some(details) = details.filter(|details| !details.is_empty()) {
            let line = self.colorize(&format!("   {details}"), Style::Dim);
            self.line(&line);
        }
    }

    pub fn warn(&mut self, message: &str) {
        self.message(("⚠️  ", "WARNING: "), message, Style::Yellow);
    }

    /// Prints a message that quiet mode leaves out.
    pub fn info(&mut self, message: &str) {
        if self.options.verbosity != Verbosity::Quiet {
            self.message(("ℹ️  ", "INFO: "), message, Style::Cyan);
        }
    }

    /// Prints a message that only verbose mode shows.
    pub fn debug(&mut self, message: &str) {
        if self.options.verbosity == Verbosity::Verbose {
            self.message(("🐛 ", "DEBUG: "), message, Style::Dim);
        }
    }

    pub fn notices(&mut self, notices: Vec<Notice>) {
        for notice in notices {
            match notice {
                Notice::Info(message) => self.info(&message),
                Notice::Warning(message) => self.warn(&message),
            }
        }
    }

    /// A symbol in front of a line, or nothing when emoji are off.
    pub fn emoji(&self, symbol: &str) -> String {
        if self.options.use_emoji {
            format!("{symbol} ")
        } else {
            String::new()
        }
    }

    pub fn log(&mut self, text: &str) {
        let indent = " ".repeat(self.level * INDENT);
        self.line(&format!("{indent}{text}"));
    }

    pub fn newline(&mut self) {
        self.line("");
    }

    /// Prints without ending the line.
    pub fn prompt(&mut self, text: &str) {
        let _ = self.err.write_all(text.as_bytes());
        let _ = self.err.flush();
    }

    pub fn key_value(&mut self, key: &str, value: &str, key_width: usize) {
        self.log(&format!(
            "  {} {value}",
            pad_end(&format!("{key}:"), key_width)
        ));
    }

    pub fn separator(&mut self, width: usize) {
        self.log(&"─".repeat(width));
    }

    /// Prints what the function prints, one level further in.
    pub fn indented(&mut self, print: impl FnOnce(&mut Output)) {
        self.level += 1;
        print(self);
        self.level -= 1;
    }

    pub fn table(&mut self, columns: &[Column], rows: &[Vec<String>]) {
        if rows.is_empty() {
            return;
        }
        let widths: Vec<usize> = columns
            .iter()
            .enumerate()
            .map(|(index, column)| {
                column.width.unwrap_or_else(|| {
                    rows.iter()
                        .filter_map(|row| row.get(index))
                        .map(|cell| utf16_len(cell))
                        .fold(utf16_len(column.label), usize::max)
                })
            })
            .collect();
        let join = |cells: Vec<String>| cells.join("  ");

        let sized = || columns.iter().zip(&widths);
        self.log(&join(
            sized()
                .map(|(column, &width)| pad_end(column.label, width))
                .collect(),
        ));
        self.log(&join(
            widths.iter().map(|&width| "─".repeat(width)).collect(),
        ));
        for row in rows {
            let cells = sized()
                .zip(row)
                .map(|((column, &width), cell)| match column.align {
                    Align::Left => pad_end(cell, width),
                    Align::Right => pad_start(cell, width),
                });
            self.log(&join(cells.collect()));
        }
    }

    fn message(&mut self, (emoji, word): (&str, &str), message: &str, style: Style) {
        let prefix = if self.options.use_emoji { emoji } else { word };
        let line = self.colorize(&format!("{prefix}{message}"), style);
        self.line(&line);
    }

    fn colorize(&self, text: &str, style: Style) -> String {
        if self.options.use_colors {
            format!("{}{text}{RESET}", style.code())
        } else {
            text.to_owned()
        }
    }

    fn line(&mut self, text: &str) {
        let _ = self.err.write_all(format!("{text}\n").as_bytes());
    }
}

#[cfg(test)]
pub(crate) mod tests {
    use super::*;
    use std::cell::RefCell;
    use std::io;
    use std::rc::Rc;

    #[derive(Clone, Default)]
    pub struct Buffer(Rc<RefCell<Vec<u8>>>);

    impl Buffer {
        pub fn text(&self) -> String {
            String::from_utf8(self.0.borrow().clone()).unwrap()
        }
    }

    impl Write for Buffer {
        fn write(&mut self, bytes: &[u8]) -> io::Result<usize> {
            self.0.borrow_mut().extend_from_slice(bytes);
            Ok(bytes.len())
        }

        fn flush(&mut self) -> io::Result<()> {
            Ok(())
        }
    }

    const PLAIN: OutputOptions = OutputOptions {
        use_colors: false,
        use_emoji: true,
        verbosity: Verbosity::Normal,
    };

    /// An output without colors that keeps its messages.
    pub fn plain(err: &Buffer) -> Output {
        Output::new(Box::new(Buffer::default()), Box::new(err.clone()), PLAIN)
    }

    /// Gives what the function prints on standard output and standard error.
    fn printed(options: OutputOptions, print: impl FnOnce(&mut Output)) -> (String, String) {
        let (out, err) = (Buffer::default(), Buffer::default());
        print(&mut Output::new(
            Box::new(out.clone()),
            Box::new(err.clone()),
            options,
        ));
        (out.text(), err.text())
    }

    fn print_all(output: &mut Output) {
        output.success("s");
        output.error("e", Some("d"));
        output.warn("w");
        output.info("i");
        output.debug("b");
    }

    #[test]
    fn each_message_has_a_prefix_of_its_kind() {
        let verbose = OutputOptions {
            verbosity: Verbosity::Verbose,
            ..PLAIN
        };
        assert_eq!(
            printed(verbose, print_all).1,
            "✅ s\n❌ e\n   d\n⚠️  w\nℹ️  i\n🐛 b\n"
        );
        let words = OutputOptions {
            use_emoji: false,
            ..verbose
        };
        assert_eq!(
            printed(words, print_all).1,
            "SUCCESS: s\nERROR: e\n   d\nWARNING: w\nINFO: i\nDEBUG: b\n"
        );
    }

    #[test]
    fn the_verbosity_decides_about_info_and_debug() {
        assert_eq!(
            printed(PLAIN, print_all).1,
            "✅ s\n❌ e\n   d\n⚠️  w\nℹ️  i\n"
        );
        let quiet = OutputOptions {
            verbosity: Verbosity::Quiet,
            ..PLAIN
        };
        assert_eq!(printed(quiet, print_all).1, "✅ s\n❌ e\n   d\n⚠️  w\n");
    }

    #[test]
    fn colors_surround_each_message() {
        let colors = OutputOptions {
            use_colors: true,
            verbosity: Verbosity::Verbose,
            ..PLAIN
        };
        assert_eq!(
            printed(colors, print_all).1,
            "\x1b[32m✅ s\x1b[0m\n\x1b[31m❌ e\x1b[0m\n\x1b[2m   d\x1b[0m\n\x1b[33m⚠️  w\x1b[0m\n\
             \x1b[36mℹ️  i\x1b[0m\n\x1b[2m🐛 b\x1b[0m\n"
        );
        assert_eq!(printed(colors, |output| output.log("plain")).1, "plain\n");
    }

    #[test]
    fn data_goes_to_standard_output() {
        let print = |output: &mut Output| {
            output.data("text");
            output.json(&serde_json::json!({"a": 1.0}));
        };
        assert_eq!(
            printed(PLAIN, print),
            ("text\n{\n  \"a\": 1\n}\n".to_owned(), String::new())
        );
    }

    #[test]
    fn a_table_pads_by_utf16_units() {
        let columns = [
            Column {
                label: "Name",
                width: None,
                align: Align::Left,
            },
            Column {
                label: "Count",
                width: Some(5),
                align: Align::Right,
            },
        ];
        let rows = [["éé", "7"], ["😀😀😀", "12"]].map(|row| row.map(str::to_owned).to_vec());
        assert_eq!(
            printed(PLAIN, |output| output.table(&columns, &rows)).1,
            "Name    Count\n──────  ─────\néé          7\n😀😀😀     12\n"
        );
        assert_eq!(printed(PLAIN, |output| output.table(&columns, &[])).1, "");
    }

    #[test]
    fn an_indented_part_is_two_spaces_further_in() {
        let print = |output: &mut Output| {
            output.key_value("a", "1", 4);
            output.indented(|output| {
                output.log("one");
                output.indented(|output| output.key_value("b", "2", 4));
                output.log("one");
            });
            output.log("end");
        };
        assert_eq!(
            printed(PLAIN, print).1,
            "  a:   1\n  one\n      b:   2\n  one\nend\n"
        );
    }
}
