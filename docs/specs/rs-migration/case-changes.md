# Cases recorded again

Each row is a case under `test/cases/` whose expected output is the output of the Rust program, not of the TypeScript program. `test/cases/rust-only.txt` lists the same names. The exceptions are those of [the plan](plan.md#rules):

1. What clap produces: help text, usage errors, and the conventions in the table under "Command line".
2. The timestamp of an unexpected error, in RFC 3339.
3. Text worded by the runtime: operating-system errors and JSON syntax errors.

| Case | Exception | Step | Reason |
| --- | --- | --- | --- |
| `help` | 1 | 0 | clap writes the help, on stdout |
| `no-arguments` | 1 | 0 | clap writes the help, on stdout |
| `no-command-quiet` | 1 | 0 | clap writes the help, on stdout |
| `help-command` | 1 | 0 | there is a `help` command: exit code 0 in place of 2 |
| `version-short` | 1 | 0 | `-v` is not a flag, the short form is `-V`: exit code 2 in place of 0 |
| `unknown-command` | 1 | 0 | clap words the usage error, and the config file is not created before it |
| `unknown-command-object-property` | 1 | 0 | clap words the usage error, and the config file is not created before it |
| `unknown-command-with-flag` | 1 | 0 | clap words the usage error, and the config file is not created before it |
| `unknown-flag-no-command` | 1 | 0 | clap words the usage error |
| `config-invalid-value` | 2 | 1 | the detail line shows the time in RFC 3339 |
| `config-missing-value` | 2 | 1 | the detail line shows the time in RFC 3339 |
| `config-path-unwritable` | 2 | 1 | the detail line shows the time in RFC 3339 |
| `config-unsupported-language` | 2 | 1 | the detail line shows the time in RFC 3339 |
| `config-path-flag-empty` | 1 | 1 | clap words the usage error |
| `config-path-flag-no-value` | 1 | 1 | clap words the usage error |
| `config-help` | 1 | 1 | clap writes the help, on stdout, and the config file is not created before it |
| `list-difficulty-invalid` | 1 | 2 | clap words the usage error, and the config file is not created before it |
| `unknown-flag` | 1 | 2 | clap words the usage error |
| `unknown-flag-value` | 1 | 2 | clap words the usage error |
| `unknown-flag-short` | 1 | 2 | clap words the usage error |
| `unknown-flag-misspelled` | 1 | 2 | clap words the usage error |
| `list-limit-zero` | 1 | 2 | clap words the usage error |
| `list-limit-no-value` | 1 | 2 | clap words the usage error |
| `list-limit-text` | 1 | 2 | clap words the usage error |
| `list-limit-negative` | 1 | 2 | clap words the usage error |
| `list-help` | 1 | 2 | clap writes the help, on stdout, and the config file is not created before it |
| `help-short` | 1 | 2 | clap writes the help, on stdout, and the config file is not created before it |
| `challenge-help` | 1 | 3 | clap writes the help, on stdout, and the config file is not created before it |
| `challenge-help-short` | 1 | 3 | clap writes the help, on stdout, and the config file is not created before it |
| `init-help` | 1 | 3 | clap writes the help, on stdout, and the config file is not created before it |
| `challenge-topic-no-value` | 1 | 3 | clap words the usage error |
| `challenge-invalid-difficulty` | 1 | 3 | clap words the usage error |
| `challenge-seed-invalid-empty` | 1 | 3 | clap words the usage error |
| `hint-help` | 1 | 4 | clap writes the help, on stdout, and the config file is not created before it |
| `progress-help` | 1 | 4 | clap writes the help, on stdout, and the config file is not created before it |
| `complete-help` | 1 | 4 | clap writes the help, on stdout, and the config file is not created before it |
| `hint-level-fraction` | 1 | 4 | clap words the usage error |
| `complete-notes-no-value` | 1 | 4 | clap words the usage error |
| `unknown-flag-of-other-command` | 1 | 4 | clap words the usage error |
| `hint-level-text` | 1 | 4 | clap words the usage error |
| `hint-level-negative` | 1 | 4 | clap words the usage error |
| `hint-level-zero` | 1 | 4 | clap words the usage error |
| `complete-unwritable` | 3 | 4 | the text of the operating system error comes from Rust and not from Node |
| `run-help` | 1 | 5 | clap writes the help, on stdout, and the config file is not created before it |
| `run-input-no-value` | 1 | 5 | clap words the usage error |
| `completions-bash` | new | 6 | new command |
| `completions-zsh` | new | 6 | new command |
| `completions-fish` | new | 6 | new command |
| `completions-no-shell` | new | 6 | new command |
| `completions-unknown-shell` | new | 6 | new command |
