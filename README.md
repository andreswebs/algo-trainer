# algo-trainer

A CLI tool for practicing algorithmic problems offline. Work through coding challenges with hints and progress tracking, on your own or with an AI coding agent as your tutor.

**Note**: This is an experiment in AI spec-driven development. Don't take it too seriously. See the [story](docs/story.md) for more context.

## Installation

On macOS and Linux, install it with [Homebrew](https://brew.sh/):

```sh
brew install andreswebs/tap/algo-trainer
```

Without Homebrew, take the archive for your system from the [releases page](https://github.com/andreswebs/algo-trainer/releases). There are archives for macOS (`darwin`) and Linux, each for `amd64` and `arm64`:

```sh
VERSION="v0.1.0"
PLATFORM="linux-amd64"
NAME="algo-trainer-${PLATFORM}-${VERSION}"
curl -fLO "https://github.com/andreswebs/algo-trainer/releases/download/${VERSION}/${NAME}.tar.gz"
tar -xzf "${NAME}.tar.gz"
cp "${NAME}/algo-trainer" ~/.local/bin/ # or somewhere else in your PATH
```

The notes of each release tell how to verify the archive. macOS blocks the program when a browser downloaded the archive. To allow it, run:

```sh
xattr -d com.apple.quarantine ~/.local/bin/algo-trainer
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

To build from source, install the [Rust toolchain](https://rustup.rs/). `rustup` then picks the version that `rust-toolchain.toml` names.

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

### Releases

1. Set `version` in `Cargo.toml` and in the user guide, run `cargo check` to update `Cargo.lock`, commit and push.
2. Optional: start the Release workflow by hand on `main`. It builds, tests and packages all platforms, and publishes nothing.
3. Push the tag of the version:

   ```sh
   VERSION="v0.1.0"
   git tag -a "${VERSION}" -m "${VERSION}"
   git push origin "${VERSION}"
   ```

The workflow then publishes the release with checksums, signatures and build provenance. It stops when the tag and the version differ, or when a test fails on any platform. A version with a suffix, such as `0.2.0-rc1`, becomes a pre-release.

## Authors

**Andre Silva** - [@andreswebs](https://github.com/andreswebs)

## License

This project is licensed under the [GPL-3.0-or-later](LICENSE).
