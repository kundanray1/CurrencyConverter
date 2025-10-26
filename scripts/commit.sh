#!/usr/bin/env bash

set -euo pipefail

if [[ $# -lt 3 ]]; then
  cat <<'USAGE'
Usage: commit.sh <tag> <title> <bullet> [bullet...]

tag     : commit type (e.g. feature, fix, chore)
title   : short summary for the change
bullet  : at least one bullet describing the work (additional bullets optional)

Example:
  ./commit.sh feature "Polish welcome screen" \
    "simplify layout" \
    "add copy-to-clipboard for currency rows"
USAGE
  exit 1
fi

if ! git diff --cached --quiet; then
  :
else
  echo "No staged changes detected. Stage files before committing."
  exit 1
fi

tag_raw="$1"
shift
title="$1"
shift

if [[ -z "${title// }" ]]; then
  echo "Commit title cannot be empty."
  exit 1
fi

if [[ $# -lt 1 ]]; then
  echo "Provide at least one bullet point."
  exit 1
fi

tag_formatted="$(printf "%s" "$tag_raw" | awk '{print toupper(substr($0,1,1)) tolower(substr($0,2))}')"

tmp_file="$(mktemp)"
{
  printf "%s: %s\n" "$tag_formatted" "$title"
  while [[ $# -gt 0 ]]; do
    bullet="${1#- }"
    printf " - %s\n" "$bullet"
    shift
  done
} >"$tmp_file"

git commit -F "$tmp_file"
rm -f "$tmp_file"
