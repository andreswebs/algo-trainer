# What becomes of the in-process tests

The TypeScript program has 31 test files. Two of them, the case runner and the golden test, have a Rust counterpart that reads the same files. The other 29 test code in the same process. This table says what becomes of each of their tests when the TypeScript program is deleted.

- **Moved**: a Rust test checks the same thing. One Rust test often stands for several TypeScript tests, because it goes through a table of inputs.
- **Dropped**: the state cannot occur in the Rust program, or the test covers only the tooling of the Bun tests. The reason names the type, the function or the test that shows it.
- **Replaced**: something other than a unit test checks it: `build.rs`, the golden files, the layering test, the clippy list, or a script that is generated.

The counts are those of `bun test`, which counts each test that a loop creates.

| File under `test/` | Tests | Moved | Dropped | Replaced | Reason |
| --- | ---: | ---: | ---: | ---: | --- |
| `cli/commands/challenge.test.ts` | 1 | 0 | 1 | 0 | The test configures `cobol`, to tell the flag from the configuration. `LanguageId` has no such value, so no test can tell them apart until a second language exists. |
| `cli/commands/complete.test.ts` | 1 | 0 | 1 | 0 | As for `challenge`. |
| `cli/commands/run.test.ts` | 1 | 0 | 1 | 0 | As for `challenge`, with the language of the problem folder in place of the flag. A folder in a language that is not supported is the case `unsupported-folder-run`. |
| `cli/commands/shared.test.ts` | 3 | 0 | 3 | 0 | `find_problem` takes a `&str`, so the slug cannot be missing. `problem_summary` has no verbose form. A problem without examples does not load: `faults_read_as_in_the_first_program`. |
| `cli/exit-codes.test.ts` | 7 | 4 | 3 | 0 | Moved: `each_code_has_the_exit_code_of_its_class`. Dropped: a text, `null` and `undefined` as an error, because every failure is an `Error` with a `Code`. |
| `cli/integration.test.ts` | 1 | 0 | 1 | 0 | Several `challenge` commands at the same time in one process. A command takes `&mut Context`, so the compiler refuses two at once. |
| `cli/prompts.test.ts` | 6 | 3 | 3 | 0 | Moved: the lines read one after the other, `each_read_takes_one_line_until_the_input_ends`. Dropped: the default values, because `select` and `text` take none. |
| `completions.test.ts` | 29 | 0 | 3 | 26 | Replaced: the command `completions` generates the scripts and the help from the one definition of the flags in `cli/args.rs`, so they cannot differ. `bash_completes_commands_flags_and_values` runs the bash script. Dropped: the lists of languages, because the generated scripts have none. |
| `config/env.test.ts` | 3 | 0 | 3 | 0 | `validate_env` returns either valid `EnvOverrides` or an error, and the fields of `EnvOverrides` are enums. No invalid value can be left to ignore. |
| `config/manager.test.ts` | 2 | 2 | 0 | 0 | `a_change_counts_at_once_unless_the_environment_overrides_it`. |
| `helpers/assert.test.ts` | 6 | 0 | 6 | 0 | Tests a helper of the Bun tests. It goes with them. |
| `language/registry.test.ts` | 5 | 5 | 0 | 0 | `every_language_has_its_templates_and_the_two_files_that_run_reads`. |
| `layering.test.ts` | 1 | 0 | 0 | 1 | `tests/layering.rs`. |
| `module-state.test.ts` | 1 | 0 | 0 | 1 | The types and the macro that clippy rejects, in `clippy.toml`. A static that changes needs one of them, because the workspace forbids unsafe code. |
| `problem/database.test.ts` | 5 | 1 | 3 | 1 | Moved: a slug used twice, `a_custom_file_with_a_fault_does_not_stop_the_others`. Replaced: an ID used twice among the bundled problems, which `build.rs` refuses. Dropped: an empty and a missing directory of bundled problems, which are in the program itself, and the copied list, because `Catalog::all` gives a `&[Problem]` that nobody can change. |
| `problem/manager.test.ts` | 8 | 0 | 8 | 0 | `Query` has no match mode, company, order or offset, which no command used. `Catalog::load` is the only way to get a `Catalog`, so none is uninitialized. The order by title and the limit, which commands use, have tests in `problem/query.rs`. |
| `problem/parser.test.ts` | 11 | 11 | 0 | 0 | In `problem-model`: `a_full_problem_keeps_every_field_and_its_order`, `a_missing_list_is_empty_and_the_other_optional_fields_stay_out`, `a_fault_reads_as_one_line`, `a_value_that_is_no_problem_is_refused`, `dates_read_as_in_javascript`. A file that cannot be read: `a_custom_file_with_a_fault_does_not_stop_the_others`. |
| `problem/signatures.test.ts` | 128 | 64 | 0 | 64 | Moved: `the_examples_of_every_bundled_problem_fit_its_signature`, one test for the 64 problems. Replaced: `build.rs` refuses a problem without a signature for each language, and `tests/golden.rs` compares the solution of each problem in each style. |
| `runner/runner.test.ts` | 3 | 2 | 1 | 0 | Moved: `only_equal_text_has_no_diff`, `each_order_accepts_its_own_differences`. Dropped: a language that is not supported, which `LanguageId` cannot hold. |
| `setup.test.ts` | 2 | 0 | 2 | 0 | Tests the preload of the Bun tests. `tests/cases.rs` gives each case an empty environment. |
| `template/templates.test.ts` | 20 | 16 | 4 | 0 | Moved: the function names and the blank signature, `a_problem_without_a_signature_gets_one_to_complete`; the placeholders, `template/render.rs`; the values and no examples, `template/lcformat.rs`; a missing template, `a_template_that_does_not_exist_is_named`. Dropped: the text for no examples, because such a problem does not load (`faults_read_as_in_the_first_program`); a language that is not supported (`LanguageId`); unknown placeholders on request and custom placeholders, because `render` and `ProblemTemplates` have no such option. |
| `utils/fs.test.ts` | 3 | 2 | 1 | 0 | Moved: hidden files and directories are skipped, and a directory that cannot be listed is an error, both in `problem/catalog.rs`. Dropped: the recursive listing, which no function has. |
| `utils/output.test.ts` | 12 | 7 | 5 | 0 | Moved: `each_message_has_a_prefix_of_its_kind`, `the_verbosity_decides_about_info_and_debug`, `an_indented_part_is_two_spaces_further_in`, `a_table_pads_by_utf16_units`. Dropped: several arguments and objects, because `log` takes one `&str`; the indented heading and the other separator, which `Output` does not have; one `groupEnd` too many, because `indented` takes a closure and ends with it. |
| `utils/seed.test.ts` | 1 | 1 | 0 | 0 | `a_seed_gives_the_index_of_the_first_program`. |
| `utils/validation.test.ts` | 31 | 31 | 0 | 0 | `faults_read_as_in_the_first_program` and `a_value_that_is_no_problem_is_refused` check the wording of each rule, `dates_read_as_in_javascript` and `urls_are_accepted_as_in_javascript` what is a date and a URL. |
| `workspace/archive.test.ts` | 3 | 1 | 2 | 0 | Moved: `a_problem_that_does_not_exist_is_not_archived`. Dropped: `archive` has no choice of what to do when the name is taken; it adds the time. |
| `workspace/files.test.ts` | 13 | 9 | 4 | 0 | Moved: `a_root_that_climbs_up_or_is_no_path_is_refused`, `a_wrong_slug_says_what_is_wrong`. Dropped: a root that is no text and a missing configuration (`&Path`), a language that is not supported (`LanguageId`), and the second check for archived problems, because both directories take a `Slug`, which only `Slug::parse` makes. |
| `workspace/generation.test.ts` | 2 | 1 | 1 | 0 | Moved: `a_missing_or_damaged_file_gives_nothing`. Dropped: the policy `error`, because `Overwrite` has only `Skip` and `Force`. |
| `workspace/manager.test.ts` | 1 | 1 | 0 | 0 | An empty root: `a_root_that_climbs_up_or_is_no_path_is_refused`. |
| Total | 310 | 161 | 56 | 93 | |

## Found on the way

A workspace path with a null byte, which only the configuration file can hold, was refused by the TypeScript program and accepted by the Rust program, which then failed to create the directory and ended with another exit code. The Rust program now refuses it with the same message. No case showed the difference, so there are three new ones: `init-workspace-null-byte`, `challenge-workspace-null-byte` and `progress-workspace-null-byte`.

## For a second practice language

Three dropped tests check which language wins: that of the flag, of the problem folder or of the configuration. With one language no run and no test can show a mistake there. Whoever adds a second language should add a case for each of `challenge`, `complete` and `run`.
