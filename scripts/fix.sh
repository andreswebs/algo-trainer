#!/usr/bin/env bash

set -o errexit
set -o nounset
set -o pipefail

bun run format
bun run lint:fix
bun run build
