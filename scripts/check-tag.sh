#!/usr/bin/env bash

set -o errexit
set -o nounset
set -o pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

tag="${1:?usage: check-tag.sh <tag>}"
version="$(sed -n 's/^version = "\(.*\)"$/\1/p' Cargo.toml)"

if [ "${tag}" != "v${version}" ]; then
    echo "the tag is ${tag}, but the version in Cargo.toml is ${version}" >&2
    exit 1
fi
