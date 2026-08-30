# AGENTS.md

Persistent instructions for coding agents working in this repository. Claude
Code reads the equivalent `CLAUDE.md` in this same directory — keep the two
in sync; neither should be more current than the other.

## What this is

`skynest-nexus` is the Astro static site for skynest.nexus — public-facing
course content for AP Computer Science Principles, AP Computer Science A,
Fundamentals of Computer Engineering (FoCE), Engineering: Design &
Fabrication, Fundamentals of Game Design, and a Lua bridge course.

## Repo topology — three sibling repos live inside this one

Three directories at the repo root are **separate git repositories**, each
with its own GitHub remote, each listed in `.gitignore` here on purpose:

| Directory | What it is | Why it's gitignored here |
|---|---|---|
| `course-docs/` | Instructor-facing material: answer keys, lecture guides, quizzes, rubrics, schedules, grading | Nothing in it may ship with the public site — there is no path from a built page to an answer key |
| `course-qa/` | The user's personal QA notes on course content | Private working notes, not for publication |
| `game-design-projects/` | Reference Godot builds the Game Design course's activities are cut from | A Godot web export runs ~40 MB, almost all engine binary; a few of those in this repo's history would dwarf the site |

**Do not remove any of the three from `.gitignore`.** If git stopped ignoring
one, it would start tracking that directory as an embedded repo (a gitlink),
which is not what anyone wants and breaks its independence.

Each has its own `git status`, its own commits, its own push. Nothing you do
inside them shows up in this repo's `git status`, and vice versa.

**Read each one's own `README.md`, `CLAUDE.md`, and `AGENTS.md` before
working inside it.** This file only covers what's true across all four
repos, plus what's specific to this one.

## Cross-machine handoffs

When `course-qa/` is available, read `course-qa/handoffs/project.md` and the
relevant course handoff before resuming substantial course-content work. A
handoff is current orientation, not authority: verify its branch, commit, and
worktree claims against Git, and prefer the repository's permanent plans and
authoring documentation when they disagree.

Keep handoffs in the private `course-qa` repository. Do not copy instructor
material, answer-key details, personal QA notes, or other private context into
this public repository.

## Build and dev commands

```
npm run dev       # local dev server
npm run build     # production build to dist/
npm run preview   # preview the build
npm run deploy    # build + firebase deploy
node scripts/export-games.mjs [game]   # export game-design-projects builds into public/games/
```

`export-games.mjs` requires `game-design-projects/` present as a sibling
directory (it is, per the topology above — the script resolves it as
`<repo-root>/game-design-projects`) and a Godot 4.7.1 binary. It defaults to
a macOS path (`/Applications/Godot.app/Contents/MacOS/Godot`) — **on any
other OS, set `GODOT_BIN` to the real binary path** before running it. The
generated `public/games/` output is deliberately never committed.

## Cross-cutting content conventions (all courses, all four repos)

These apply wherever code or course content is written, not just under
`src/`:

- **American spelling always** — `color`, `gray`, `neighbor`. Drafting habits
  tend to drift British; grep before calling something finished.
- **Allman braces** in every brace-language example taught (C-family, etc.).
  Inline one-liners and empty-brace shorthand (`{}`) stay K&R — don't force
  those onto their own lines just to be consistent.
- **Expressive Code line ranges use `{{ range: "8-13" }}`, not `mark="8-13"`.**
  `mark` is a text search against the code content and silently matches
  nothing if the text isn't present — no error, just a missing highlight
  that's easy not to notice.
- **A line break next to an inline tag (`<b>`, `<i>`, an inline
  `<CodeSnippet />`) eats the adjacent space** in Astro's compiled output —
  on **either** side. A break before the tag fuses it to the preceding word;
  a break after it fuses it to the following one. Guard with `{" "}` on
  whichever side the break falls, and verify against the built `dist/`
  output, not just the `.astro` source — the bug doesn't show up in the
  source itself. **Both directions have shipped undetected, and a scan that
  checks only one misses half of them.** Against `dist/`, `[a-zA-Z,.]<code`
  finds the break-before kind and `</code>[a-zA-Z]{2,}` the break-after kind.
- **`src/pages/courses/_archives/` is legacy, pending deletion.** Never fix,
  refactor, or QA anything under it, and never use it as a style reference
  for new content — it predates current conventions and isn't representative
  of them.
- **Page structure, code-snippet conventions, slide voice, and index-page
  layout** are documented in
  [`docs/authoring-conventions.md`](docs/authoring-conventions.md) — read it
  before writing or revising an activity page, a slide deck, a code challenge,
  or a course index page.
- **Slide decks are expressive, not neutral-textbook** — headings that assert
  rather than label, claims that carry their consequence, a hook naming what
  the last activity could not do. Just as important, **the reveal
  choreography**: a concept slide morphing into its own demo under a repeated
  `<h2>`, and output that arrives on click as a fragment rather than sitting
  there already answered. A deck of finished, unrelated cards is the failure
  mode. Fundamentals of Computer Engineering is the reference, and **FoCE
  decks are not to be expanded or revoiced** — they are lean on purpose
  because the instructor narrates live. AP CSP decks carry fuller explanation
  because students review them alone, and **AP CSP (C#) is deliberately
  over-explained for its first run — err toward the extra sentence and do not
  pre-emptively trim.** **Read the Slide voice section of
  [`docs/authoring-conventions.md`](docs/authoring-conventions.md) before
  writing deck content.**

## Git

**Commit and push freely** in this repo and in `course-docs`. Force-push,
rebasing already-pushed commits, and any other history rewrite still need to
be raised first.

**In `course-qa`, use path-scoped `git add <path>` — never `git add -A`.**
It holds the user's personal notes; a stray `-A` can sweep in an unrelated
in-progress edit.

## Working style

- Don't add a new runtime dependency (npm package, etc.) without being
  asked — the user prefers to own the code running on this site.
- Don't spawn subagents or fan work out across parallel agents unless the
  user explicitly asked for it — do the work directly.
