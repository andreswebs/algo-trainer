# Algo-Trainer User Guide

**Version:** 0.1.0
**Last Updated:** 2026-12-30

A comprehensive guide to using Algo-Trainer for practicing algorithmic problem solving.

---

## Table of Contents

1. [Getting Started](#getting-started)
2. [Basic Workflow](#basic-workflow)
3. [Working with Problems](#working-with-problems)
4. [Managing Your Progress](#managing-your-progress)
5. [Configuration](#configuration)
6. [Common Use Cases](#common-use-cases)
7. [Tips and Best Practices](#tips-and-best-practices)
8. [Troubleshooting](#troubleshooting)

---

## Getting Started

### Installation

Install the [Rust toolchain](https://rustup.rs/). From a clone of the repository, build the program:

```sh
cargo build --release
```

This creates the `target/release/algo-trainer` executable. Copy it to a directory on your `PATH`. These steps are temporary, until there are releases with prebuilt binaries.

`algo-trainer run` builds your solutions with `cmake` and a C++ compiler, so install both.

### First Time Setup

1. **Verify installation**:

   ```sh
   algo-trainer --version
   algo-trainer --help
   ```

2. **Initialize a workspace** in your desired practice directory:

   ```sh
   # Initialize in current directory
   algo-trainer init

   # Or specify a path
   algo-trainer init ~/algo-practice
   ```

This creates the following structure:

```txt
your-workspace/
├── problems/      # Active challenges
├── completed/     # Solved problems archive
├── templates/     # Language templates
├── config/        # Workspace configuration
└── AGENTS.md      # Tutor guide for AI coding agents
```

Every command that needs a workspace uses the first of these:

1. The directory in `AT_WORKSPACE`
2. The workspace that holds the current directory: the nearest directory, from the current one upwards, with all four subdirectories above
3. The configured workspace, which `algo-trainer init <path>` sets
4. The current directory

---

## Basic Workflow

The typical workflow for practicing algorithmic problems:

### 1. Browse Available Problems

```sh
# List all problems
algo-trainer list

# Filter by difficulty
algo-trainer list -d easy
algo-trainer list -d medium
algo-trainer list -d hard

# Search by keyword
algo-trainer list -s "two sum"

# Filter by tag/category
algo-trainer list -t array
algo-trainer list -c string

# Show more details
algo-trainer list --verbose

# Get JSON output
algo-trainer list --json
```

### 2. Start a Challenge

```sh
# Start a specific problem
algo-trainer challenge two-sum

# Start a random problem by difficulty
algo-trainer challenge easy
algo-trainer challenge medium
algo-trainer challenge hard

# Start any random problem
algo-trainer challenge --random

# Repeat a random pick: the same seed picks the same problem
algo-trainer challenge easy --seed 7

# Use a specific language
algo-trainer challenge two-sum -l cpp

# Filter by topic
algo-trainer challenge -t "dynamic-programming"
```

**What happens:**

- Problem files are generated in `problems/[problem-slug]/`
- You get a solution template in your chosen language
- The problem description, example input and output, build files and metadata are included

### 3. Solve the Problem

Navigate to the problem directory and work on your solution:

```sh
cd problems/two-sum/
# Edit solution.cpp, then build it and compare its output with expected.txt
algo-trainer run
```

Some problems accept their results in any order. For those, `run` also passes when only the order differs.

If you created a problem folder with an earlier version, it keeps its old `leetcode.hpp`. To replace it, move your `solution.cpp` elsewhere, run `algo-trainer challenge [problem-slug] --force`, and paste your solution back.

### 4. Get Hints (Optional)

If you're stuck, get progressive hints:

```sh
# Get the next hint
algo-trainer hint two-sum

# Get a specific hint level (1-3)
algo-trainer hint two-sum --level 2

# Show all hints algo-trainer once
algo-trainer hint two-sum --all
```

**Hint Levels:**

1. **General Approach** - High-level strategy
2. **Algorithm/Data Structure** - Specific techniques to use
3. **Solution Strategy** - Detailed implementation guidance

### 5. Practice with an AI Agent (Optional)

`algo-trainer init` puts an `AGENTS.md` file in your workspace. It tells an AI coding agent to act as a tutor: to ask questions, give the problem's hints in order, run your solution, and leave the solution to you unless you ask for it. It works for every problem.

Start your agent in the workspace directory and tell it which problem you are working on. If your agent does not read `AGENTS.md` by itself, ask it to read the file first.

You can edit the file to change how the agent teaches. `algo-trainer` never overwrites it. To add it to a workspace that you created with an earlier version, run `algo-trainer init --force`, which keeps your existing files. To get the original text back, delete the file and run the same command.

### 6. Complete the Problem

When you've solved it:

```sh
# Mark as complete - archives to completed/
# You'll be prompted for notes
algo-trainer complete two-sum

# Give the notes in the command
algo-trainer complete two-sum --notes "Used a hash map to get O(n)."

# Complete without archiving
algo-trainer complete two-sum --no-archive
```

Notes are added to the end of `NOTES.md` in the folder of the problem, under a heading with the date. Text that is already in the file stays, so you can also write in it yourself.

---

## Working with Problems

### Problem Selection Strategies

**By Difficulty:**

```sh
# Good for beginners
algo-trainer challenge easy

# Intermediate practice
algo-trainer challenge medium

# Advanced challenges
algo-trainer challenge hard
```

**By Topic:**

```sh
# Focus on specific data structures
algo-trainer list -t array
algo-trainer list -t tree
algo-trainer list -t graph

# Focus on algorithms
algo-trainer list -t "dynamic-programming"
algo-trainer list -t greedy
algo-trainer list -t sorting
```

These tags cover the common coding patterns: `two-pointers`, `fast-slow-pointers`, `sliding-window`, `prefix-sum`, `intervals`, `hash-table`, `stack`, `monotonic-stack`, `heap`, `linked-list`, `tree`, `trie`, `graph`, `binary-search`, `backtracking`, `dynamic-programming` and `greedy`.

A few problems, such as `meeting-rooms-ii`, need a LeetCode Premium subscription to open or submit them there. You can still solve them here.

**By Company:**

```sh
# Some problems name companies. The JSON output shows them
algo-trainer list --json --limit 100 | jq -r '.problems[] | select(.companies // [] | index("Google")) | .slug'
```

### Managing Active Problems

```sh
# See what you're currently working on
ls problems/

# Multiple problems at once is okay
algo-trainer challenge binary-search
algo-trainer challenge valid-parentheses
# Work on whichever you prefer
```

### Add Your Own Problems

Your own problems work in every command, like the bundled ones. Each problem is one JSON file in this directory:

```txt
~/.local/share/algo-trainer/problems/
```

If `XDG_DATA_HOME` is set, the directory is `${XDG_DATA_HOME}/algo-trainer/problems/`. Create it if it does not exist.

This is a complete problem. Save it as `sum-of-digits.json`:

```json
{
  "id": "my-1",
  "slug": "sum-of-digits",
  "title": "Sum of Digits",
  "difficulty": "easy",
  "description": "Return the sum of the decimal digits of the integer `n`.",
  "examples": [
    { "input": { "n": 38 }, "output": 11, "explanation": "3 + 8 = 11" },
    { "input": { "n": 0 }, "output": 0 }
  ],
  "constraints": ["0 <= n <= 10^9"],
  "hints": ["What does `n % 10` give you?"],
  "tags": ["math"],
  "signatures": {
    "cpp": "int sumOfDigits(int n)"
  }
}
```

Then start it:

```sh
algo-trainer challenge sum-of-digits
```

**Rules:**

- The file name is the `slug` followed by `.json`. A slug has lowercase letters, numbers and single hyphens.
- The `id` and the `slug` must differ from those of every other problem. An `id` is any text; a prefix such as `my-` keeps it apart from the bundled problems, whose ids are numbers.
- `id`, `slug`, `title`, `difficulty` (`easy`, `medium` or `hard`), `description` and at least one entry in `examples` are required.
- The values in the `input` of an example are in the order of the parameters of the method.
- `signatures` holds the C++ declaration of the method. Without it, the solution file has a placeholder that you replace yourself.
- `constraints`, `hints`, `tags`, `companies` and `leetcodeUrl` are optional.
- `createdAt` and `updatedAt` are optional dates in ISO 8601 form, such as `2026-01-31` or `2026-01-31T09:00:00Z`. A time without an offset is read as UTC. A date in another form is ignored.
- `outputOrder` is optional. Set it to `any` if `run` should accept the elements of the result in any order, or to `any-nested` if the order inside each element does not matter either.

A file that breaks a rule is skipped, and every command that reads the problems prints a warning with the file and the reason.

To change a problem, edit its file. To remove it, delete the file. The folders that `challenge` made in your workspace stay as they are.

### Problem Files Structure

Each problem generates:

```txt
problems/two-sum/
├── solution.cpp        # Your solution
├── README.md            # Problem description
├── input.txt            # Example inputs, read by `algo-trainer run`
├── expected.txt         # Expected output, compared by `algo-trainer run`
├── CMakeLists.txt       # Build configuration
├── leetcode.hpp         # Harness that parses the input and prints the result
└── .problem.json        # Metadata and hint tracking
```

---

## Managing Your Progress

### View Your Progress

```sh
# Basic progress overview
algo-trainer progress

# All categories with activity
algo-trainer progress --detailed

# The 10 categories with the most completed problems
algo-trainer progress --category

# Get JSON output for scripts
algo-trainer progress --json
```

**Sample Output:**

```txt
=== Progress Summary ===

Total Problems Available: 64
Problems Completed: 2
Problems In Progress: 1
Overall Completion: 3.1%

=== By Difficulty ===

Difficulty  In Progress  Completed  Total
──────────  ───────────  ─────────  ─────
medium                1          1     38
easy                  0          1     19
hard                  0          0      7
```

A problem that you solve more than once counts once. A completed problem that you started again counts as completed and as in progress.

### Archive Management

Completed problems are moved to `completed/` with metadata:

```sh
# View completed problems
ls completed/

# Review a past solution
cat completed/two-sum/solution.cpp
cat completed/two-sum/.problem.json

# Read your notes
cat completed/two-sum/NOTES.md
```

**Metadata includes:**

- Problem ID, slug and language
- When the files were generated and last changed
- Hints used

---

## Configuration

### View Configuration

```sh
# Show all settings
algo-trainer config list

# Get specific value
algo-trainer config get language
algo-trainer config get workspace
algo-trainer config get preferences.verbosity
```

### Update Settings

```sh
# Set default language
algo-trainer config set language cpp

# Set preferences
algo-trainer config set preferences.verbosity verbose
algo-trainer config set preferences.useEmoji false
```

### Supported Languages

The only available language is `cpp` (C++), which is also the default.

### Reset Configuration

```sh
# Reset specific key
algo-trainer config reset language

# Reset entire configuration
algo-trainer config reset
```

### Environment Variables

Override configuration with environment variables:

```sh
# Temporary language override
AT_LANGUAGE=cpp algo-trainer challenge two-sum

# Custom workspace location
AT_WORKSPACE=/tmp/practice algo-trainer init

# Disable colors
AT_NO_COLOR=1 algo-trainer list

# Verbose output
AT_VERBOSE=1 algo-trainer challenge easy
```

See [environment-variables.md](./environment-variables.md) for full list.

---

## Common Use Cases

### Use Case 1: Daily Practice Routine

**Goal:** Solve one problem every day

```sh
# Morning routine
cd ~/algo-practice

# Start an easy warm-up
algo-trainer challenge easy

# Check your streak
algo-trainer progress

# Solve the problem...

# Mark complete when done
algo-trainer complete <problem-slug>
```

### Use Case 2: Topic-Focused Learning

**Goal:** Master a specific topic (e.g., arrays)

```sh
# Find all array problems
algo-trainer list -t array

# Start with easy ones
algo-trainer challenge easy -t array

# Progress through difficulty levels
algo-trainer list -t array -d medium
algo-trainer challenge <slug>

# Track progress
algo-trainer progress --category
```

### Use Case 3: Interview Preparation

**Goal:** Practice company-specific problems

```sh
# Find problems by company
algo-trainer list --json --limit 100 | jq -r '.problems[] | select(.companies // [] | index("Google")) | .slug'

# Mix of difficulties
algo-trainer challenge -d easy
algo-trainer challenge -d medium
algo-trainer challenge -d hard

# Time yourself (manual timing)
time algo-trainer complete <slug>
```

### Use Case 4: Review Past Solutions

**Goal:** Revisit and improve old solutions

```sh
# Check completed problems
ls completed/

# Re-do a problem with better approach
algo-trainer challenge two-sum --force

# Compare with old solution
diff problems/two-sum/solution.cpp completed/two-sum/solution.cpp

# Mark new version complete
algo-trainer complete two-sum
```

---

## Tips and Best Practices

### Effective Problem-Solving Workflow

1. **Read the problem carefully**
   - Understand input/output formats
   - Note constraints and edge cases
   - Read the examples thoroughly

2. **Plan before coding**
   - Sketch out the approach
   - Consider time/space complexity
   - Think about edge cases

3. **Start simple**
   - Get a working solution first
   - Optimize later if needed
   - Test with examples

4. **Use hints wisely**
   - Try for 15-30 minutes first
   - Use progressive hints
   - Don't skip to the final hint immediately

5. **Review and reflect**
   - Add notes when completing
   - Review the optimal solution
   - Understand why it works

### Organizing Your Practice

**Daily Goals:**

```sh
# Set realistic targets
- Beginners: 1 easy problem/day
- Intermediate: 1 medium problem/day
- Advanced: 1 hard problem/day or 2 medium
```

**Weekly Themes:**

```sh
# Week 1: Arrays and Strings
algo-trainer list -t array
algo-trainer list -t string

# Week 2: Linked Lists and Trees
algo-trainer list -t linked-list
algo-trainer list -t tree

# Week 3: Dynamic Programming
algo-trainer list -t dynamic-programming
```

**Track Your Time:**

```sh
# Use external timer or shell timing
time algo-trainer complete two-sum

# Set time goals
- Easy: 15-20 minutes
- Medium: 30-45 minutes
- Hard: 45-60 minutes
```

### Workspace Organization

```sh
# Keep workspace clean
# Complete or remove abandoned problems regularly

# Archive old workspaces
mv ~/algo-practice ~/algo-practice-2024
algo-trainer init ~/algo-practice-2025

# Use multiple workspaces for different goals
~/interview-prep/     # Interview practice
~/graph-problems/     # One topic in depth
~/daily-practice/     # Regular practice
```

---

## Troubleshooting

### Common Issues and Solutions

#### Issue: "Workspace not initialized"

**Symptom:**

```txt
❌ Workspace error: Workspace not initialized. Run "algo-trainer init" to create workspace structure.
```

**Solution:**

```sh
# Initialize workspace first
algo-trainer init

# Or specify workspace path
algo-trainer init ~/my-practice
```

A workspace needs all four of its subdirectories. Git does not store empty directories, so run `algo-trainer init` again in a workspace that you cloned.

---

#### Issue: "Problem already exists"

**Symptom:**

```txt
⚠️  Problem 'two-sum' already exists in workspace
```

**Solutions:**

```sh
# Option 1: Work on the existing problem
cd problems/two-sum

# Option 2: Force overwrite (loses current progress)
algo-trainer challenge two-sum --force

# Option 3: Complete current one first
algo-trainer complete two-sum
algo-trainer challenge two-sum  # Now will work
```

---

#### Issue: Invalid hint level

**Symptom:**

```txt
❌ Invalid hint level: 5. Available levels: 1-3
```

**Solution:**

```sh
# Valid hint levels are 1-3
algo-trainer hint two-sum --level 1
algo-trainer hint two-sum --level 2
algo-trainer hint two-sum --level 3

# Or just get next hint
algo-trainer hint two-sum
```

---

#### Issue: Cannot find problem

**Symptom:**

```txt
❌ Problem 'xyz' not found.
```

**Solutions:**

```sh
# Find the problem by a part of its title
algo-trainer list -s "two sum"
# Shows: 1    easy    Two Sum

algo-trainer challenge two-sum  # Use lowercase with hyphens
```

---

#### Issue: Wrong language template generated

**Solution:**

```sh
# Set default language
algo-trainer config set language cpp

# Or override per-challenge
algo-trainer challenge two-sum -l cpp --force
```

---

#### Issue: Unsupported language in the configuration file

**Symptom:**

```txt
Unsupported language "python" in <config file>. Edit "language" in that file. Supported values: cpp
```

Every command fails with this error when the configuration file names a language that is not supported, for example one from an earlier version.

**Solution:** open the file named in the message and change the value:

```json
"language": "cpp"
```

`algo-trainer config set` and `algo-trainer config reset` cannot fix this, because they load the same file first.

---

#### Issue: Exit code errors

**Understanding exit codes:**

- `0` - Success
- `1` - General error
- `2` - Usage error (invalid arguments, an unknown flag, or a flag without its value)
- `3` - Config error (invalid setting or configuration file)
- `4` - Workspace error (not initialized)
- `5` - Problem error (problem not found)

**Debugging:**

```sh
# Check exit code
algo-trainer challenge no-such-problem
echo $?

# Enable verbose output
algo-trainer challenge easy --verbose

# Use environment variable
AT_VERBOSE=1 algo-trainer list
```

---

#### Issue: Environment variable not working

**Symptom:**

```txt
❌ Invalid AT_LANGUAGE: "c++"
```

**Solution:**

```sh
# Check valid values
algo-trainer --help  # Shows valid options

# Use a valid value
AT_LANGUAGE=cpp algo-trainer challenge easy
```

---

### Getting Help

**Command-specific help:**

```sh
algo-trainer --help
algo-trainer challenge --help
algo-trainer hint --help
algo-trainer complete --help
algo-trainer list --help
algo-trainer progress --help
algo-trainer config --help
algo-trainer init --help
algo-trainer run --help
algo-trainer completions --help

# The same text, with the command `help`
algo-trainer help challenge
```

The help goes to standard output, so you can search it: `algo-trainer list --help | grep tag`.

**Check version:**

```sh
algo-trainer --version  # or -V
```

**Report issues:**

- GitHub: <https://github.com/andreswebs/algo-trainer/issues>
- Check existing documentation in `docs/`

---

## Quick Reference

### Essential Commands

| Command                  | Description          | Example                                   |
| ------------------------ | -------------------- | ----------------------------------------- |
| `algo-trainer init`      | Initialize workspace | `algo-trainer init ~/practice`            |
| `algo-trainer challenge` | Start a problem      | `algo-trainer challenge two-sum`          |
| `algo-trainer hint`      | Get hints            | `algo-trainer hint two-sum --level 2`     |
| `algo-trainer complete`  | Mark as complete     | `algo-trainer complete two-sum`           |
| `algo-trainer list`      | Browse problems      | `algo-trainer list -d easy -t array`      |
| `algo-trainer progress`  | View stats           | `algo-trainer progress --detailed`        |
| `algo-trainer config`    | Manage settings      | `algo-trainer config set language cpp`    |
| `algo-trainer run`       | Run your solution    | `algo-trainer run two-sum`                |
| `algo-trainer completions` | Print a completion script | `algo-trainer completions zsh`     |

### Useful Flags

| Flag               | Description          | Works With               |
| ------------------ | -------------------- | ------------------------ |
| `-d, --difficulty` | Filter by difficulty | challenge, list          |
| `-t, --topic`      | Filter by topic      | challenge                |
| `-t, --tag`        | Filter by tag        | list                     |
| `-l, --language`   | Override language    | challenge, complete, run |
| `--force`          | Force overwrite      | challenge, init          |
| `--json`           | JSON output          | list, progress, config   |
| `--verbose`        | Detailed output      | list, global             |
| `-h, --help`       | Show help            | all commands             |
| `-V, --version`    | Show the version     | all commands             |

An error in the command line ends with exit code 2 and changes nothing. That includes:

- an unknown flag, and an argument too many: `algo-trainer list extra`
- a value on a flag that takes none: `--json=false`. Leave the flag out instead
- the positive form of `--no-color`, `--no-emoji`, `--no-build` or `--no-diff`: there is no `--color`

### File Locations

| Path                      | Description         |
| ------------------------- | ------------------- |
| `problems/`               | Active challenges   |
| `completed/`              | Archived solutions  |
| `templates/`              | Language templates  |
| `config/`                 | Workspace config    |
| `AGENTS.md`               | AI tutor guide      |
| `~/.config/algo-trainer/` | Global config (XDG) |

---

For more advanced features, see:

- [environment-variables.md](./environment-variables.md)
- [interactive-prompts.md](./interactive-prompts.md)
- [shell-completions.md](./shell-completions.md)
