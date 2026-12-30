//! The error of every failing operation, its exit code and its text.

use std::fmt;

use jiff::Timestamp;

/// What failed, as the exit code tells it.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
#[repr(u8)]
pub enum Class {
    General = 1,
    Usage = 2,
    Config = 3,
    Workspace = 4,
    Problem = 5,
}

/// The code at the start of the detail line.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Code {
    Config,
    FileSystem,
    Problem,
    Workspace,
    Validation,
    Command,
    Template,
    Unknown,
}

impl Code {
    pub fn name(self) -> &'static str {
        match self {
            Code::Config => "CONFIG_ERROR",
            Code::FileSystem => "FS_ERROR",
            Code::Problem => "PROBLEM_ERROR",
            Code::Workspace => "WORKSPACE_ERROR",
            Code::Validation => "VALIDATION_ERROR",
            Code::Command => "COMMAND_ERROR",
            Code::Template => "TEMPLATE_ERROR",
            Code::Unknown => "UNKNOWN_ERROR",
        }
    }

    pub fn class(self) -> Class {
        match self {
            Code::Config => Class::Config,
            Code::Workspace => Class::Workspace,
            Code::Problem => Class::Problem,
            Code::Validation | Code::Command => Class::Usage,
            Code::FileSystem | Code::Template | Code::Unknown => Class::General,
        }
    }
}

/// How `main` prints an error.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Report {
    /// The message, the details below it, and the hints.
    Plain,
    /// "Unexpected error occurred", and the detail line below it.
    Unexpected { operation: &'static str },
    /// Nothing: the command has printed it, because more output follows the error.
    Printed,
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Error {
    /// Decides the exit code, through its class.
    pub code: Code,
    pub message: String,
    /// A second line that says more.
    pub details: Option<String>,
    /// What the user can do about it.
    pub hints: Vec<String>,
    /// What the detail line shows after its own fields.
    pub context: Vec<(&'static str, String)>,
    pub report: Report,
}

pub type Result<T> = std::result::Result<T, Error>;

/// What the detail line shows and the error does not hold.
#[derive(Clone, Copy, Debug)]
pub struct ErrorEnv {
    pub now: Timestamp,
    /// The name that Node gives to the operating system.
    pub platform: &'static str,
    pub version: &'static str,
}

impl Error {
    pub fn new(code: Code, message: impl Into<String>) -> Error {
        Error {
            code,
            message: message.into(),
            details: None,
            hints: Vec::new(),
            context: Vec::new(),
            report: Report::Plain,
        }
    }

    #[must_use]
    pub fn details(mut self, details: impl Into<String>) -> Error {
        self.details = Some(details.into());
        self
    }

    #[must_use]
    pub fn hint(mut self, hint: impl Into<String>) -> Error {
        self.hints.push(hint.into());
        self
    }

    #[must_use]
    pub fn context(mut self, key: &'static str, value: impl Into<String>) -> Error {
        self.context.push((key, value.into()));
        self
    }

    #[must_use]
    pub fn unexpected(mut self, operation: &'static str) -> Error {
        self.report = Report::Unexpected { operation };
        self
    }

    pub fn exit_code(&self) -> u8 {
        self.code.class() as u8
    }

    /// `<CODE>: <message> (<field>: <value>, ...)`
    pub fn detail_line(&self, env: &ErrorEnv) -> String {
        let mut line = format!("{}: {}", self.code.name(), self.message);
        if let Report::Unexpected { operation } = self.report {
            let time = env.now.strftime("%Y-%m-%dT%H:%M:%SZ");
            line += &format!(
                " (operation: {operation}, timestamp: {time}, platform: {}, version: {}",
                env.platform, env.version
            );
            for (key, value) in &self.context {
                line += &format!(", {key}: {value}");
            }
            line.push(')');
        }
        line
    }
}

impl fmt::Display for Error {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(&self.message)
    }
}

impl std::error::Error for Error {}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn each_code_has_the_exit_code_of_its_class() {
        for (code, exit_code) in [
            (Code::Config, 3),
            (Code::FileSystem, 1),
            (Code::Problem, 5),
            (Code::Workspace, 4),
            (Code::Validation, 2),
            (Code::Command, 2),
            (Code::Template, 1),
            (Code::Unknown, 1),
        ] {
            assert_eq!(Error::new(code, "").exit_code(), exit_code, "{code:?}");
        }
    }

    #[test]
    fn the_detail_line_names_the_operation_and_its_context() {
        let cause = "FileSystemError: Failed to write file: /nonexistent/config.json";
        let error = Error::new(
            Code::Config,
            format!("Failed to save configuration: {cause}"),
        )
        .unexpected("saveConfig")
        .context("path", "/nonexistent/config.json")
        .context("error", cause);
        let env = ErrorEnv {
            now: Timestamp::from_second(1_767_225_600).unwrap(),
            platform: "linux",
            version: "0.0.1",
        };
        assert_eq!(
            error.detail_line(&env),
            "CONFIG_ERROR: Failed to save configuration: FileSystemError: Failed to write file: \
             /nonexistent/config.json (operation: saveConfig, timestamp: 2026-01-01T00:00:00Z, \
             platform: linux, version: 0.0.1, path: /nonexistent/config.json, error: \
             FileSystemError: Failed to write file: /nonexistent/config.json)"
        );
    }
}
