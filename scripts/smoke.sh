#!/usr/bin/env bash

set -o errexit
set -o nounset
set -o pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" >/dev/null 2>&1 && pwd)"

function echo_stderr() {
    echo "${*}" >&2
}

function fail() {
    if [ -s "${LOG:-}" ]; then
        cat "${LOG}" >&2
    fi
    echo_stderr "smoke: ${*}"
    exit 1
}

function default_version() {
    sed -n "s/^export const VERSION = '\(.*\)';$/\1/p" "${SCRIPT_DIR}/../src/version.ts"
}

# A developer's AT_* variables override the workspace and language, and the real XDG
# directories hold their config, so the binary must see neither.
function isolate_environment() {
    local -r root="${1}"
    local name

    while IFS= read -r name; do
        unset "${name}"
    done < <(compgen -e | grep '^AT_' || true)

    export XDG_CONFIG_HOME="${root}/config"
    export XDG_DATA_HOME="${root}/data"
    export XDG_CACHE_HOME="${root}/cache"
    export XDG_STATE_HOME="${root}/state"
}

function main() {
    if [ "${#}" -lt 1 ] || [ "${#}" -gt 2 ]; then
        echo_stderr "usage: ${0} <path to algo-trainer binary> [expected version]"
        exit 2
    fi

    local bin_dir
    bin_dir="$(cd "$(dirname "${1}")" >/dev/null 2>&1 && pwd)" || fail "no directory for ${1}"
    local -r bin="${bin_dir}/$(basename "${1}")"
    if [ ! -f "${bin}" ] || [ ! -x "${bin}" ]; then
        fail "not an executable file: ${bin}"
    fi

    local version="${2:-}"
    if [ -z "${version}" ]; then
        version="$(default_version)" || fail "cannot read the default version"
    fi
    if [ -z "${version}" ]; then
        fail "no default version found"
    fi

    # not local: the EXIT trap runs after main has returned
    TMP_DIR="$(mktemp -d)" || fail "cannot create a temporary directory"
    trap 'rm -rf "${TMP_DIR}"' EXIT
    LOG="${TMP_DIR}/smoke.log"

    isolate_environment "${TMP_DIR}"
    cd / || fail "cannot change to /"

    local actual_version
    actual_version="$("${bin}" --version)" || fail "--version failed"
    if [[ "${actual_version}" != *"v${version}" ]]; then
        fail "expected --version to print v${version}, got '${actual_version}'"
    fi

    local -r workspace="${TMP_DIR}/workspace"
    "${bin}" init "${workspace}" </dev/null >>"${LOG}" 2>&1 || fail "init failed"
    [ -s "${workspace}/AGENTS.md" ] || fail "expected a non-empty AGENTS.md in the workspace"

    (cd "${workspace}" && "${bin}" challenge two-sum --language cpp </dev/null) >>"${LOG}" 2>&1 ||
        fail "challenge two-sum failed"

    local name file
    for name in solution.cpp CMakeLists.txt leetcode.hpp; do
        file="${workspace}/problems/two-sum/${name}"
        [ -s "${file}" ] || fail "expected a non-empty ${file}"
    done

    echo "smoke: ok"
}

if [[ "${BASH_SOURCE[0]:-${0}}" == "${0}" ]]; then
    main "${@}"
fi
