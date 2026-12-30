#!/usr/bin/env bash

set -o errexit
set -o nounset
set -o pipefail

if [ "${#}" -ne 2 ]; then
    echo "usage: ${0} <platform, such as linux-amd64> <rust target>" >&2
    exit 2
fi

cd "$(dirname "${BASH_SOURCE[0]}")/.."

platform="${1}"
target="${2}"
version="$(sed -n 's/^version = "\(.*\)"$/\1/p' Cargo.toml)"
name="algo-trainer-${platform}-v${version}"
stage="dist/${name}"

cargo build --locked --release --target "${target}"

mkdir -p "${stage}"
cp "target/${target}/release/algo-trainer" LICENSE README.md "${stage}/"

if [[ "${target}" == *-musl ]] && readelf --program-headers "${stage}/algo-trainer" | grep INTERP; then
    echo "the binary is not static" >&2
    exit 1
fi
./scripts/smoke.sh "${stage}/algo-trainer" "${version}"

# without the variable, the tar of macOS adds a ._ file for each file with extended attributes
COPYFILE_DISABLE=1 tar -C dist -czf "${stage}.tar.gz" "${name}"
rm -r "${stage}"
echo "${stage}.tar.gz"
