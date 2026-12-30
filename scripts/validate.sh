#!/usr/bin/env bash

set -o errexit
set -o nounset
set -o pipefail

bun run verify
bun run build
