# Learnings

What the work on the specs showed and the code does not say by itself.

## Rust migration

- **Read the program, not only the design.** Two statements of the design were wrong and the cases or the source showed it: a save keeps the `version` of the config file, and a seeded pick indexes into the list sorted by title, not into the load order.
- **A recorded case can have more than one reader.** Recording `config-help` again for the Rust program broke `test/completions.test.ts`, which read the flags of the TypeScript program from that recording. Search the tests for the name of a case before recording it again, and run `bun run verify` after it, not only the cases.
- **A changed exit code of a recorded case needs a reason.** `list --version` failed in Rust and looked like one more text worded by clap. It was a global flag that clap does not pass on to commands unless `propagate_version` is set.
- **Take expected values from the TypeScript program while it exists.** The number, date, URL, fault and seed tables in the Rust tests were printed by it, so they test its behaviour and not a reading of its source.
- **Bun colours `console.error`.** In a terminal it puts a red code before each line. The recorded cases do not run in a terminal and cannot show it.
- **`--verbose` and `AT_VERBOSE` differ in `list`.** Only the flag adds the descriptions.
- **`toFixed(1)` and `{:.1}` round a tie differently.** 4 of 64 problems is 6.25 percent: JavaScript prints `6.3` and Rust prints `6.2`, because Rust rounds a tie to the even digit. `text::js_fixed1` gives the JavaScript result.
- **A completion script that passes `bash -n` can still complete nothing.** `clap_complete` 4.6.12 writes the hyphen of `algo-trainer` in two ways in the bash script, so nothing after a command was completed. `cli/commands/completions.rs` corrects it, and its test completes in a real bash.
- **A tool that replays the program needs a workspace of its own.** `AT_WORKSPACE` wins over the current directory and over a temporary `HOME`, so a wrapper that sets only `HOME` and `XDG_*_HOME` still writes to the real workspace of whoever runs it. Unset every `AT_*` variable, set `AT_WORKSPACE` to a temporary directory, and compare a listing of the real workspace before and after.
- **A replay sees only what the wrapper prints.** With the workspace outside the recorded directory, the files that a command writes are not compared. The wrapper has to print their hashes.
