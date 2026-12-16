---
name: skynest-author-activity
description: >-
  Drafts or revises Skynest v3 (skynest-nexus) .astro activity pages, code
  challenges and their Key Terms, following the Voice section of
  docs/authoring-conventions.md. Use when creating, porting or editing an
  activity page under src/pages/courses/. Do not use for the slide deck inside
  a page's <Presentation> (use skynest-author-deck) or for a voice-only audit
  (use skynest-review-de-ai).
---

# Author a Skynest v3 Activity

Draft or revise `.astro` activity pages under `src/pages/courses/<course>/`. This is the v3 adaptation of v4's skill of the same name: the voice is the same, the page mechanics are v3's.

**Never touch `src/pages/courses/_archives/`**, and never use it as a style reference.

## Workflow

1. **Read the sources.** `CLAUDE.md`, then `docs/authoring-conventions.md` (Activity page skeleton, `Presentation.astro`, Voice, Multi-task activities, and the section for the page kind). For Game Design, read `docs/game-design-conventions.md` instead of the skeleton sections; it wins where the two disagree.
2. **Start from a template, never a copy of another page.** Pick the one in `templates/` that matches the page: `activity-template.astro`, `project-template.astro`, `foundation-activity-template.astro`, `enrichment-activity-template.astro`, `code-challenge-template.astro`, `code-challenge-set-template.astro`, `debug-challenge-template.astro`, `pseudocode-challenge-template.astro`, `question-set-template.astro`, or `game-design-activity-template.astro` (read with the Game Design conventions' list of deliberate changes).
3. **Follow the course's page skeleton.**
   - **Most courses:** `launch` (the `<Presentation>`) → `build` with one `<h3>` per task → `checkpoint` → `reflection` → `submit`, separated by `<Divider>`s.
   - **Game Design:** header with kind line and Objectives → Launch → Build (`<h3>Task 1: Add the player</h3>`, an action after the colon) → Wrap up (optional `PracticeQuiz`, `<section id="reflection">`, plain submit line) → Key terms page section split into Design terms and Unity terms.
4. **Write code the v3 way.** Snippets are template-literal constants in the `//#region CodeSnippets` frontmatter block, passed as `<Code code={Task1} />`. Never inline code strings in markup.
   - Cumulative from line 1 in every task. Mark changes with `ins={{ range: "5-8" }}`, `del`, `mark`, and `collapse` (never collapse added lines). Always `{{ range: "…" }}`: `mark="8-13"` is a text search that silently highlights nothing, and `mark={8-13}` is arithmetic (`-5`).
   - A task that replaces code says so and gives line counts before and after.
   - The only allowed fragment adds to code the student wrote, titled with where it goes (`"Add to the end of 1-8-registration"`).
   - Terminal frames hold only real program output; variable snapshots are titled `Value Trace`.
5. **Key terms.** Outside Game Design they are a Key Terms slide: `<div class="text-start"><dl>`, one `<dt>` and one plain `<dd>` sentence ending in a period. Copy an existing Key Terms slide's markup.
6. **Verify** (see Pre-finish checklist).

## Voice

Follow the Voice section of `docs/authoring-conventions.md`. In short:

- **Audience:** 14- and 15-year-olds with no prior programming or hardware experience. Explain each technical word in plain words where it first appears. One name per thing.
- **Explanations:** two to four plain sentences at the top of a task, then one action per step. Split a task that needs more.
- **Tool names:** "your code editor" and "run your program" in ordinary programming tasks. Name the tool and its menus exactly where the step depends on it (the VS Code workspace setup, Thonny, Unity, CAD).
- **Feedback** in callouts and practice quizzes states what happens and why. No cheerleading, no scolding. At most one callout per task.
- **Cut the patterns listed under Voice → Patterns to cut** (punchline headings, dramatic sentence pairs, decorative "X, not Y", inflated words and the rest). The full list lives there and in `skynest-review-de-ai`; don't work from memory.
- Keep the explanation while cutting: concrete examples, full sentences, contractions and everyday verbs.

## Pre-finish checklist

- [ ] Every step, output block and instruction checked against what really happens.
- [ ] Reflection questions changed only together with their copies in `course-docs`, and `check-reflections.py` run. If `course-docs/` isn't cloned at the repo root, leave existing reflection questions as they are and list proposed rewrites instead.
- [ ] American spelling: `grep -rniE "\b(colour|behaviour|centre|grey|favourite|neighbour|towards|travelling|modelling|labelled|metre)\w*|organis|recognis" <changed files>` finds nothing except Unity's `MonoBehaviour` and official IB MYP criterion titles (`Inquiring and Analysing`), which stay as written.
- [ ] Allman braces in every brace-language example (one-liners and empty `{}` stay on one line).
- [ ] Every `<img>` has alt text saying what it shows.
- [ ] `npm run build` passes, then both inline-tag scans of the built page in `dist/` come back empty: `grep -nE "[a-zA-Z,.]<(code|b|i)[ >]"` (break before a tag) and `grep -nE "</(code|b|i)>[a-zA-Z]{2,}"` (break after). Fix hits with `{" "}` on the side where the line break falls.
