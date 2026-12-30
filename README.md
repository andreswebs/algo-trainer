# algo-trainer

A CLI tool for practicing algorithmic problems offline. Work through coding challenges with hints and progress tracking, on your own or with an AI coding agent as your tutor.

**Note**: This is an experiment in AI spec-driven development. Don't take it too seriously. See the [story](docs/story.md) for more context.

## Installation

Build the program from source. These steps are temporary, until there are releases with prebuilt binaries.

1. Install the [Rust toolchain](https://rustup.rs/). `rustup` then picks the version that `rust-toolchain.toml` names.
2. Build the program and copy it to a directory on your `PATH`:

   ```sh
   git clone https://github.com/andreswebs/algo-trainer.git
   cd algo-trainer
   cargo build --release
   cp ./target/release/algo-trainer ~/.local/bin # or somewhere else in your PATH
   ```

To build and run your solutions, `algo-trainer run` needs `cmake` and a C++ compiler.

For completion in your shell, see [Shell Completions](docs/shell-completions.md).

## Usage

Initialize a workspace:

```sh
algo-trainer init
```

Start a challenge:

```sh
algo-trainer challenge
```

List available problems:

```sh
algo-trainer list
```

Get a hint:

```sh
algo-trainer hint two-sum
```

Mark a problem complete:

```sh
algo-trainer complete
```

To add problems of your own, see [Add Your Own Problems](docs/user-guide.md#add-your-own-problems).

View your progress:

```sh
algo-trainer progress
```

## Configuration

Config files follow XDG Base Directory specification:

- Config: `~/.config/algo-trainer/`
- Cache: `~/.cache/algo-trainer/`
- Data: `~/.local/share/algo-trainer/`

Set the language of the generated solutions:

```sh
algo-trainer config set language cpp
```

The only available language is `cpp` (C++), which is also the default.

## Development

Check the format, lint, and run the tests (run this before and after every change):

```sh
cargo fmt --check
cargo clippy --all-targets -- -D warnings
cargo test
```

Other commands:

```sh
cargo run -- list                # run the program from the source
cargo test --test cases hint     # run the cases with "hint" in their name
cargo build --release            # build target/release/algo-trainer
./scripts/validate.sh            # the three checks above and a release build
./scripts/fix.sh                 # apply lint fixes, format, and build
./scripts/smoke.sh "${PWD}/target/release/algo-trainer"  # smoke test the built binary
```

## Authors

**Andre Silva** - [@andreswebs](https://github.com/andreswebs)

## License

This project is licensed under the [GPL-3.0-or-later](LICENSE).
