# CLAUDE.md

Project instructions for Claude Code working in this repository. Codex reads
this same file via `AGENTS.md`'s redirect in this directory — this is the
only copy; there is nothing to keep in sync.

## What this is

`skynest-nexus` is the Astro static site for skynest.nexus — public-facing
course content for AP Computer Science Principles, AP Computer Science A,
Fundamentals of Computer Engineering (FoCE), Engineering: Design &
Fabrication, Fundamentals of Game Design, and a Lua bridge course.

## Repo topology — four sibling repos live inside this one

Four directories at the repo root are **separate git repositories**, each
with its own GitHub remote, each listed in `.gitignore` here on purpose:

| Directory | What it is | Why it's gitignored here |
|---|---|---|
| `course-docs/` | Instructor-facing material: answer keys, lecture guides, quizzes, rubrics, schedules, grading | Nothing in it may ship with the public site — there is no path from a built page to an answer key |
| `course-qa/` | **Retired 2026-10-16.** The user's personal QA notes and old cross-machine handoffs | Private; kept on disk and on GitHub in case it returns. Do not read it or write to it unless asked |
| `unity-game-projects/` | Unity reference projects the Game Design course's activities are cut from, one tag per activity | Students download its tags as zips; web builds of it are generated into `public/games/`, never committed |
| `game-design-projects/` | **Retired 2026-11-25** when Game Design moved from Godot to Unity. The old Godot reference builds | Same as above; kept until the user decides whether to archive or delete it |

**Do not remove any of the four from `.gitignore`.** If git stopped ignoring
one, it would start tracking that directory as an embedded repo (a gitlink),
which is not what anyone wants and breaks its independence.

Each has its own `git status`, its own commits, its own push. Nothing you do
inside them shows up in this repo's `git status`, and vice versa.

**Read each one's own `README.md`, `CLAUDE.md`, and `AGENTS.md` before
working inside it.** This file only covers what's true across all of these
repos, plus what's specific to this one.

## Picking work back up

There are no handoff files. Orient from `git log` in this repo and in
`course-docs`, then the permanent plans: `course-docs/schedules/<course>/` and
`course-docs/schedules/ap-csp/port-notes.md`, which also holds the AP CSP
authoring rules learned the hard way. Do not copy instructor material or
answer-key details into this public repository.

**`course-qa/handoffs/` is retired and stale** (last updated 2026-09-29). Its
durable rules now live in `port-notes.md`.

**Deferred, not urgent:** about 37.5 MB of this repo's 55 MB `.git` is
republished workspace ZIPs, because `public/workspaces/csharp-workspace.zip`
is committed. Stopping the growth would mean gitignoring it and generating it
at deploy time, like `public/games/`. Reclaiming the space needs a history
rewrite and force-push — raise it first. **The ZIP itself is load-bearing:**
students download it from `/workspaces/csharp-workspace.zip` in session 1, so
never remove it, or `js-workspace.zip`.

## Build and dev commands

```
npm run dev       # local dev server
npm run build     # production build to dist/
npm run preview   # preview the build
npm run deploy    # build + firebase deploy
node scripts/export-games.mjs [game]   # copy unity-game-projects web builds into public/games/
```

`export-games.mjs` copies each game's existing web build,
`unity-game-projects/<game>/Builds/Web`, into `public/games/<game>/` and adds
a stylesheet that makes Unity's canvas fill the site's iframe. **It does not
run Unity:** make the build first in that project with the Unity CLI
(`unity command build run --target WebGL --output-path Builds/Web`, editor
open on the project). It refuses a build older than any committed file under
the game's `Assets/`, because a stale build plays as if it were current —
Junkyard's page once served the Activity 1.6 game this way. **Run it before
`npm run deploy`**; nothing else fills `public/games/`, and a missing build is
a 404 on the Play page. The generated `public/games/` output is deliberately
never committed.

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
- **Page structure, code-snippet conventions, voice, and index-page
  layout** are documented in
  [`docs/authoring-conventions.md`](docs/authoring-conventions.md) — read it
  before writing or revising an activity page, a slide deck, a code challenge,
  or a course index page.
- **Game Design follows [`docs/game-design-conventions.md`](docs/game-design-conventions.md)**
  for every activity, deck and course-index change — read it before writing
  any Game Design content. It adapts the new site's (v4) conventions so the
  course migrates in summer 2027 with little rework, and where it disagrees
  with `authoring-conventions.md`, it wins for Game Design.
- **Voice is the same in every course** and matches the new site's (v4)
  `docs/conventions.md`: plain explanations, one name per thing, no
  punchline headings, dramatic sentence pairs, cliffhangers or inflated
  words. Decks keep the reveal choreography (a concept slide morphing into its
  own demo under a repeated `<h2>`, output arriving as a fragment). Only the
  register differs: FoCE and Game Design decks are lean because the
  instructor narrates live; AP CSP and Eng Design unit 2 decks explain more
  because students read them alone. Reflection questions are mirrored in
  `course-docs`, so change them only together with their copies there.
  **Read the Voice section of
  [`docs/authoring-conventions.md`](docs/authoring-conventions.md) before
  writing or revising any page, deck or reflection.**
- **Authoring skills** live in `.agents/skills/`: `skynest-author-activity`,
  `skynest-author-deck` and `skynest-review-de-ai`. They adapt the v4 skills
  of the same names to this site's `.astro` pages.

## Git

**Commit and push freely** in this repo and in `course-docs`. Force-push,
rebasing already-pushed commits, and any other history rewrite still need to
be raised first.

## Working style

- Don't add a new runtime dependency (npm package, etc.) without being
  asked — the user prefers to own the code running on this site.
- Don't spawn subagents or fan work out across parallel agents unless the
  user explicitly asked for it — do the work directly.
