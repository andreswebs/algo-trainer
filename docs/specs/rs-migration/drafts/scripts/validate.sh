#!/usr/bin/env bash

set -o errexit -o nounset -o pipefail

cargo fmt --check
cargo clippy --all-targets -- -D warnings
cargo test
cargo build --release
