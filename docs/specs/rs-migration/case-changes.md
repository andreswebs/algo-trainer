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
