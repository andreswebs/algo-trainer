# Process-level cases

Each directory here is one run of the program: arguments, input and the expected results. A case names nothing from the source code, so it can check any implementation of the program. `test/cases.test.ts` runs them.

## Running

```sh
# Against the source
bun test test/cases.test.ts

# One case, by name
bun test test/cases.test.ts -t hint-first

# Against a built program
AT_TEST_BINARY="${PWD}/bin/algo-trainer" bun test test/cases.test.ts

# Record the actual output as the expected output
AT_CASES_UPDATE=1 bun test test/cases.test.ts
```

### Two programs

The program is being ported to Rust. Until the TypeScript program is deleted, two lists say which program a case is for, one case name per line:

| List | Cases |
| --- | --- |
| `rust-only.txt` | Expect the output of the Rust program. Skipped unless `AT_TEST_RUST=1`. Each has a row in `docs/specs/rs-migration/case-changes.md` |
| `rust-pending.txt` | The Rust program does not pass them yet. Skipped with `AT_TEST_RUST=1` |

A name that is not a case fails the run. `AT_TEST_RUST=1` says that `AT_TEST_BINARY` is the Rust program, and `AT_TEST_PENDING=1` runs the pending cases too:

```sh
cargo build

# The cases that the Rust program must pass
AT_TEST_RUST=1 AT_TEST_BINARY="${PWD}/target/debug/algo-trainer" bun test test/cases.test.ts

# Every case, to see which pending ones pass
AT_TEST_RUST=1 AT_TEST_PENDING=1 AT_TEST_BINARY="${PWD}/target/debug/algo-trainer" bun test test/cases.test.ts
```

### Update mode

Update mode writes `stdout`, `stderr` and the files that exist in `out/`. It does not change `case.toml`, so the exit code must still match. Read the difference before you keep it.

## Files

| File        | Content                                                                                        |
| ----------- | ---------------------------------------------------------------------------------------------- |
| `case.toml` | The run and what prepares it                                                                   |
| `stdout`    | Expected standard output. Not compared when the file is missing                                |
| `stderr`    | Expected standard error. Not compared when the file is missing                                 |
| `out/`      | Expected files, by path relative to the temporary directory. Other written files are ignored   |

To compare one more file, create it empty in `out/` and run update mode.

## `case.toml`

| Key                            | Meaning                                                                              |
| ------------------------------ | ------------------------------------------------------------------------------------ |
| `args`                         | Arguments of the program. Required                                                   |
| `exit_code`                    | Expected exit code. Required                                                         |
| `stdin`                        | Standard input. Default: empty                                                       |
| `cwd`                          | Working directory, relative to the temporary directory. Default: the directory itself |
| `[env]`                        | Extra environment variables. An empty `AT_SEED` counts as not set                    |
| `absent`                       | Paths that must not exist after the run                                              |
| `needs`                        | Programs the case needs. It is skipped when one is not installed                     |
| `stdout_lines`, `stderr_lines` | Lines that must be present, compared instead of the whole stream                     |
| `[[setup]]`                    | Steps that prepare the run, in order                                                 |

With `needs`, only the exit code, the listed lines and `out/` are compared, because the output of other programs differs between machines.

A setup step is one of:

| Step                                                  | Effect                                                                             |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `args = [...]`, optional `stdin`, `cwd` and `env`     | Runs the program, which must succeed. The `[env]` of the case does not apply to it |
| `file = "..."`, `content = "..."`, optional `mode`    | Writes a file and its parent directories. `mode` is octal, as in `"755"`           |
| `mkdir = "..."`                                       | Creates a directory                                                                |
| `remove = "..."`                                      | Removes a file or a directory                                                      |
| `chmod = "..."`, `mode = "..."`                       | Changes the permissions of a file or a directory                                   |

## Environment

Each case has its own temporary directory, which is also its working directory. The environment holds only `PATH`, `HOME` (`home`), the four `XDG_*_HOME` variables (`xdg/config`, `xdg/data`, `xdg/cache`, `xdg/state`), `TZ=UTC`, `AT_SEED=7`, `SOURCE_DATE_EPOCH=1767225600` (2026-01-01) and the `[env]` of the case.

`<TMP>` stands for the temporary directory, in `case.toml` and in the expected output. Durations such as `12ms` are compared as `<N>ms`, and the platform in an error message as `platform: <OS>`.
