#!/usr/bin/env bash

set -o errexit -o nounset -o pipefail

cargo clippy --all-targets --fix --allow-dirty --allow-staged
cargo fmt
cargo build --release
