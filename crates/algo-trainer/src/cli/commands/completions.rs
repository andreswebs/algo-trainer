//! The `completions` command: prints a script that completes commands and flags in a shell.

use clap::CommandFactory;
use clap_complete::{Shell, generate};

use crate::cli::args::{Cli, CompletionsArgs, ShellArg};
use crate::cli::output::Output;

pub fn run(args: &CompletionsArgs, output: &mut Output) {
    let shell = match args.shell {
        ShellArg::Bash => Shell::Bash,
        ShellArg::Zsh => Shell::Zsh,
        ShellArg::Fish => Shell::Fish,
    };
    output.data(script(shell).trim_end());
}

fn script(shell: Shell) -> String {
    let mut cli = Cli::command();
    let name = cli.get_name().to_owned();
    // `generate` panics when its writer fails, as standard output does when a pipe is closed.
    let mut script = Vec::new();
    generate(shell, &mut cli, name, &mut script);
    // clap_complete 4.6.12 writes the hyphen of the program name in two ways in the bash script,
    // and nothing after a command is completed.
    String::from_utf8_lossy(&script).replace("algo__subcmd__trainer", "algo__trainer")
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::process::Command;

    #[test]
    fn bash_completes_commands_flags_and_values() {
        for (words, expected) in [
            ("comple", "complete completions"),
            ("run --no-b", "--no-build"),
            ("list --difficulty ''", "easy medium hard"),
            ("completions ''", "bash zsh fish"),
        ] {
            let ask = format!(
                "{}\nCOMP_WORDS=(algo-trainer {words}); COMP_CWORD=$((${{#COMP_WORDS[@]}} - 1))\n\
                 _algo__trainer algo-trainer \"${{COMP_WORDS[COMP_CWORD]}}\" \
                 \"${{COMP_WORDS[COMP_CWORD - 1]}}\"\necho \"${{COMPREPLY[*]}}\"",
                script(Shell::Bash)
            );
            let output = Command::new("bash").args(["-c", &ask]).output().unwrap();
            let replies = String::from_utf8(output.stdout).unwrap();
            for word in expected.split(' ') {
                assert!(
                    replies.split_whitespace().any(|reply| reply == word),
                    "{words}: {replies}"
                );
            }
        }
    }
}
