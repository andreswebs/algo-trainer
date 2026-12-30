# Environment Variable Configuration Guide

This document describes the environment variable support for Algo Trainer CLI.

## Overview

Algo Trainer supports configuration via environment variables with the `AT_*` prefix. Environment variables provide a convenient way to configure the application without modifying configuration files, which is especially useful in CI/CD environments, Docker containers, and different development setups.

## Configuration Precedence

Configuration is loaded with the following precedence (highest to lowest):

1. **Environment variables** (`AT_*`)
2. **Configuration file** (`config.json`)
3. **Default values**

This means environment variables will always override values from the configuration file and defaults.

## Supported Environment Variables

### Workspace Configuration

#### `AT_WORKSPACE`

**Type:** String (path)\
**Default:** `''` (empty string)\
**Description:** Specifies the workspace directory path where problems and solutions are stored. It wins over the workspace that holds the current directory.

```sh
export AT_WORKSPACE=/home/user/algo-practice
algo-trainer init
```

#### `AT_CONFIG_PATH`

**Type:** String (path)\
**Default:** System default config path\
**Description:** Specifies a custom location for the configuration file.

```sh
export AT_CONFIG_PATH=/custom/path/config.json
algo-trainer config list
```

The `--config` flag does the same for a single command, and takes precedence over this variable.

### Language Settings

#### `AT_LANGUAGE`

**Type:** String\
**Valid values:** `cpp`\
**Default:** `cpp`\
**Description:** Sets the default programming language for problem solutions.

```sh
export AT_LANGUAGE=cpp
algo-trainer challenge easy
```

### Template Settings

#### `AT_TEMPLATE_STYLE`

**Type:** String\
**Valid values:** `minimal`, `documented`, `comprehensive`\
**Default:** `documented`\
**Description:** Specifies the code template style for generated files.

```sh
export AT_TEMPLATE_STYLE=minimal
algo-trainer challenge two-sum
```

### Output Settings

**Type:** Boolean\
**Valid values:** `1`, `0`, `true`, `false`, `yes`, `no`\
**Default:** none, the configuration file decides

| Variable      | Effect when true                                                        |
| ------------- | ----------------------------------------------------------------------- |
| `AT_VERBOSE`  | Shows more messages. It wins over `AT_QUIET`, with a warning             |
| `AT_QUIET`    | Suppresses non-essential messages                                       |
| `AT_NO_COLOR` | Prints without colors                                                   |
| `AT_NO_EMOJI` | Prints without emoji                                                    |

The flags `--verbose`, `--quiet`, `--no-color` and `--no-emoji` do the same for a single command. Only the flag `--verbose` adds descriptions to `list`.

### Random Pick

#### `AT_SEED`

**Type:** Integer from 0 to 18446744073709551615\
**Default:** none, each pick is random\
**Description:** Makes `challenge` repeat its random pick. The same seed, the same filters and the same set of problems give the same problem. It has no effect when a problem slug is given.

```sh
export AT_SEED=7
algo-trainer challenge easy
```

The `--seed` flag of `challenge` does the same for a single command, and takes precedence over this variable.

### Reproducible Output

#### `SOURCE_DATE_EPOCH`

**Type:** Non-negative integer, seconds since 1970-01-01 00:00:00 UTC\
**Default:** none, the system clock is used\
**Description:** Fixes the current time, so that two runs write identical files. It is a [common convention](https://reproducible-builds.org/docs/source-date-epoch/) and has no `AT_` prefix.

```sh
export SOURCE_DATE_EPOCH=1767225600
algo-trainer challenge two-sum
```

The folder of a problem that you complete a second time has a suffix with the local time. Set `TZ` as well to get the same suffix on every machine. While the time is fixed, a third completion of the same problem fails, because the suffix is already used.

## Usage Examples

### Basic Setup

```sh
# Set up your workspace and language preference
export AT_WORKSPACE=~/algo-practice
export AT_LANGUAGE=cpp

# Initialize and start a challenge
algo-trainer init
algo-trainer challenge easy
```

### CI/CD Environment

```sh
# Configure for automated testing
export AT_WORKSPACE=/workspace
export AT_LANGUAGE=cpp
export AT_NO_COLOR=1
export AT_NO_EMOJI=1
export AT_QUIET=1

# Run commands without interactive prompts
algo-trainer init
algo-trainer challenge two-sum
```

## Testing

To test environment variable configuration:

```sh
cargo test --test cases env
```

## Implementation Details

- **Module:** `crates/algo-trainer/src/config/env.rs`
- **Integration:** `crates/algo-trainer/src/config/mod.rs`
- **Tests:** in the module itself, and the cases under `crates/algo-trainer/tests/cases/` with `env` in their name
