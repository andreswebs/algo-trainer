//! Runs other programs.

use std::os::unix::process::ExitStatusExt;
use std::process::{Command, Stdio};

use crate::error::{Code, Error, Result};

/// What a program that ran has left.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Execution {
    /// 128 plus the number of the signal, as in a shell, when a signal ended the program.
    pub exit_code: i32,
    pub stdout: String,
    pub stderr: String,
}

/// Runs a program to its end, without input.
pub fn execute(command: &mut Command) -> Result<Execution> {
    let output = command.stdin(Stdio::null()).output().map_err(|error| {
        let program = command.get_program().to_string_lossy();
        Error::new(Code::Unknown, format!("Cannot start {program}: {error}"))
    })?;
    let status = output.status;
    Ok(Execution {
        exit_code: status
            .code()
            .or_else(|| Some(128 + status.signal()?))
            .unwrap_or(1),
        stdout: String::from_utf8_lossy(&output.stdout).into_owned(),
        stderr: String::from_utf8_lossy(&output.stderr).into_owned(),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn shell(script: &str) -> Execution {
        execute(Command::new("sh").args(["-c", script])).unwrap()
    }

    #[test]
    fn the_streams_and_the_exit_code_are_kept_apart() {
        let expected = Execution {
            exit_code: 7,
            stdout: "a\n".to_owned(),
            stderr: "b".to_owned(),
        };
        assert_eq!(shell("echo a; printf b >&2; exit 7"), expected);
    }

    #[test]
    fn a_signal_gives_the_exit_code_of_a_shell() {
        assert_eq!(shell("kill -ABRT $$").exit_code, 134);
        assert_eq!(shell("kill -SEGV $$").exit_code, 139);
    }

    #[test]
    fn a_missing_program_is_named() {
        let error = execute(&mut Command::new("/nonexistent/cmake")).unwrap_err();
        assert!(
            error
                .message
                .starts_with("Cannot start /nonexistent/cmake: "),
            "{}",
            error.message
        );
    }
}
