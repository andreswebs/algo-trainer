# Interactive Prompts

When an argument is missing, some commands ask for it, so you need not remember every option.

## Features

### Automatic Detection

The CLI automatically detects whether it's running in an interactive terminal or a non-interactive environment (CI, pipelines, etc.). In a non-interactive environment it asks for no missing argument.

### Smart Prompts

When required arguments are missing, the CLI will prompt for them interactively:

- **Text Input**: For notes, descriptions, and custom values
- **Selection**: For choosing from predefined options (difficulty, problems)
- **Confirmation**: For yes/no decisions

## Supported Commands

### Challenge Command

When starting a new challenge without specifying all options:

```sh
# Without arguments - prompts for difficulty
algo-trainer challenge

# With a difficulty - no prompt
algo-trainer challenge easy
```

**Prompts:**

- Difficulty level (easy, medium, hard) - if not provided

### Complete Command

When marking a problem as complete:

```sh
# Without arguments - prompts for problem selection
algo-trainer complete

# Single problem auto-selected
algo-trainer complete
```

**Prompts:**

- Problem selection - from available problems in workspace
- Completion notes - optional text input

## Non-Interactive Mode

In CI/CD pipelines or when stdin is not a TTY, the CLI:

- `challenge` without a difficulty picks among the problems of all difficulties
- `complete` without a slug takes the problem in progress when there is only one. With several, it ends with exit code 2
- `complete` asks for no notes. Give them with `--notes`
- `challenge` for a problem that already exists reads the answer to the overwrite question from the input. At the end of the input it changes nothing and ends with exit code 0. Use `--force` to overwrite

## Examples

### Interactive Challenge Start

```sh
$ algo-trainer challenge
Select difficulty level:
  1. easy
  2. medium
  3. hard
Enter number or name: 1
Selected difficulty: easy

✅ Started challenge: Two Sum
```

### Interactive Problem Completion

```sh
$ algo-trainer complete
Select problem to complete:
  1. two-sum
  2. add-two-numbers
  3. longest-substring-without-repeating-characters
Enter number or name: 1

Add completion notes (optional):: Great problem for hash tables!
ℹ️  Notes added to NOTES.md
ℹ️  Archiving problem: two-sum
✅ Completed and archived: two-sum
ℹ️  Archived to: /workspace/completed/two-sum
```

## Implementation Details

### API Reference

The prompts are in `crates/algo-trainer/src/cli/prompt.rs`. Each takes the reader and the output of the `Context` that every command receives:

```rust
// Ask only a person at a terminal
if ctx.interactive {
    // A text, or nothing at the end of the input
    let name = prompt::text(&mut *ctx.input, &mut ctx.output, "Enter your name");

    // The index of the chosen option, or nothing at the end of the input
    let styles = ["minimal", "documented", "comprehensive"];
    let style = prompt::select(&mut *ctx.input, &mut ctx.output, "Choose template style:", &styles);

    // Yes or no. Every answer but `y` and `yes` is a no
    let sure = prompt::confirm(&mut *ctx.input, &mut ctx.output, "Overwrite?");
}
```

### Integration Pattern

Commands follow this pattern for integrating prompts:

1. Parse command-line arguments
2. Check if required values are missing
3. Prompt for missing values if interactive
4. Go on without them, or fail, when not interactive
5. Validate all values
6. Execute command

This ensures a consistent user experience across all commands.
