#!/usr/bin/env bash

set -o errexit
set -o nounset
set -o pipefail

cargo clippy --all-targets --fix --allow-dirty --allow-staged
cargo fmt
cargo build --release
