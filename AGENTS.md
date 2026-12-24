# AGENTS.md

Project instructions for every coding agent working in this repository. `CLAUDE.md` imports this file, so edit only this one.

## What this is

`skynest-nexus` (v3) is the Astro static site for skynest.nexus: public course content for AP Computer Science Principles, AP Computer Science A, Fundamentals of Computer Engineering (FoCE), Engineering: Design & Fabrication, Fundamentals of Game Design, a Lua bridge course, and a few smaller pages. The replacement site, v4, launches for 2027–28.

**v3 is in maintenance for the 2026–27 school year.** The one course still getting new content is AP CSP in C# (`src/pages/courses/ap-csp/`), and only what the class needs to finish the year. Elsewhere, fix what blocks students and leave the rest. Don't start refactors, voice passes, or upgrades here unless asked.

**This repository is public.** Never put instructor material, answer keys, or graded-assessment details in it.

## Nested repositories

Up to four separate git repositories can sit at this repo's root, each with its own remote, commits, and instructions. Not every machine has them cloned. All four are in `.gitignore` on purpose. **Keep them there,** or git will track them as embedded repos. Before working in one you're allowed to use, read its own README and agent instructions.

| Directory | Status |
|---|---|
| `unity-game-projects/` | **Active.** Unity reference projects for Game Design, one tag per activity. Students download its tags as zips. |
| `course-docs/` | Being retired (2026-12). Don't read it, write to it, or keep anything in step with it |
| `course-qa/` | Retired 2026-10-16. Private. Don't read or write it unless asked |
| `game-design-projects/` | Retired 2026-11-25 (Godot builds). Kept until the user decides what to do with it |

## Legacy content

Never fix, revoice, refactor, or QA these, and never use them as a style reference:

- `src/pages/courses/_archives/`: pending deletion
- `src/pages/courses/ap-csp-js/`: the old JavaScript version of AP CSP, to be removed soon

## Commands

```
npm run dev       # local dev server
npm run build     # production build to dist/
npm run preview   # preview the build
npm run deploy    # build + firebase deploy
node scripts/export-games.mjs [game]   # copy Unity web builds into public/games/
```

**Run `export-games.mjs` before `npm run deploy`.** Nothing else fills `public/games/`, which is never committed, so deploying without it makes the Play page a 404. The script needs `unity-game-projects/` cloned at the root of this repo, with the web builds already made. It copies each game's `Builds/Web` and doesn't run Unity. The `GAMES` list in the script says which project each game comes from (`junkyard` uses `junkyard-showcase`). Make the build first with the Unity CLI, editor open on that project: `unity command build run --target WebGL --output-path Builds/Web`. It refuses a build older than the game's committed `Assets/`; rebuild rather than working around that.

## Content conventions

Read these before writing or revising a page, deck, challenge, reflection, or course index:

- [`docs/authoring-conventions.md`](docs/authoring-conventions.md): page structure, voice, code snippets, index pages, and the checks to run before finishing
- [`docs/game-design-conventions.md`](docs/game-design-conventions.md): Game Design only. It wins where the two disagree

These apply everywhere, including code outside `src/`:

- **American spelling:** `color`, `gray`, `neighbor`.
- **Allman braces** in every brace-language example taught. Inline one-liners and empty `{}` stay on one line.
- **Line ranges in Expressive Code props are `{{ range: "8-13" }}`.** `mark="8-13"` is a text search that silently matches nothing, and `mark={8-13}` is arithmetic.
- **A line break next to an inline tag eats the space** in Astro's output, on either side. Guard it with `{" "}`. It shows only in the built page, so run the scans in `docs/authoring-conventions.md` after a build.

Skills are in `.agents/skills/` (linked from `.claude/skills/`): `skynest-author-activity`, `skynest-author-deck`, and `skynest-review-de-ai`. They adapt v4's skills of the same names to this site's `.astro` pages.

## Collaboration and review

The user works with three agents that review one another. The session the user is talking to is the orchestrator: it splits up the work, does or delegates each part, checks what comes back, and reports where the reviewers disagreed.

| Agent | Model | Effort |
|---|---|---|
| Claude Code | Opus 5.6 | high |
| Codex | Astra 6.3 (`gpt-6.3-astra`) | medium |
| Gemini (Antigravity) | Neon (`gemini-4-neon`) | medium |

- **Before every commit, at least one agent other than the author reviews the change.** Prefer a different model. For conventions, skills, and new course content, prefer all three.
- Give a reviewer the brief and the diff, not your own verdict. Check each finding before acting on it.
- If you were started as a sub-agent or reviewer, do only the task you were given. Don't delegate further, commit, or push.
- If a model isn't available, say so. Don't quietly swap in another.

## Git

To pick work back up, read `git log`. There are no handoff files.

**Commit and push freely once the change has been reviewed** (see above). Raise force-pushes, rebases of pushed commits, and any other history rewrite first.

`public/workspaces/csharp-workspace.zip` and `js-workspace.zip` are downloaded by students in session 1. Never remove them. Each new version of the C# zip stays in git history for good, so replace it only when its contents change.

## Working style

- Don't add a dependency without being asked. The user prefers to own the code running on this site.
