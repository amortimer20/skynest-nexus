#!/usr/bin/env bash
# Pull all four repos before starting work on this machine.
#
# The three nested repos (course-docs, course-qa, game-design-projects) are
# gitignored here on purpose, so `git status` in the site repo never shows
# them -- which means it's easy to forget to pull one when switching
# machines. This exists to make "pull everything" one command instead of
# four separately-remembered ones.
#
# Usage:
#   scripts/sync-repos.sh          # pull all four
#   scripts/sync-repos.sh status   # show status of all four, pull nothing

set -euo pipefail
cd "$(dirname "$0")/.."

REPOS=(. course-docs course-qa game-design-projects)
MODE="${1:-pull}"

for repo in "${REPOS[@]}"; do
    echo "== $repo =="
    if [ "$MODE" = "status" ]; then
        git -C "$repo" status --short --branch
    else
        git -C "$repo" pull --ff-only
    fi
    echo
done
