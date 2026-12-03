#!/usr/bin/env bash
# Pull the active repos before starting work on this machine.
#
# The nested repos (course-docs, unity-game-projects) are gitignored here on
# purpose, so `git status` in the site repo never shows them -- which means
# it's easy to forget to pull one when switching machines. This exists to
# make "pull everything" one command instead of several separately-remembered
# ones.
#
# course-qa (retired 2026-10-16) and game-design-projects (retired
# 2026-11-25) are deliberately left out. Both still exist on disk and on
# GitHub; pull them by hand if either comes back.
#
# A repo that isn't cloned on this machine is reported and skipped, not
# treated as an error, so one missing clone doesn't stop the others syncing.
#
# Usage:
#   scripts/sync-repos.sh          # pull all active repos
#   scripts/sync-repos.sh status   # show status of each, pull nothing

set -euo pipefail
cd "$(dirname "$0")/.."

REPOS=(. course-docs unity-game-projects)
MODE="${1:-pull}"

for repo in "${REPOS[@]}"; do
    echo "== $repo =="
    if [ ! -d "$repo/.git" ]; then
        echo "not cloned on this machine -- skipped"
    elif [ "$MODE" = "status" ]; then
        git -C "$repo" status --short --branch
    else
        git -C "$repo" pull --ff-only
    fi
    echo
done
