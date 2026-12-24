---
name: skynest-author-activity
description: >-
  Drafts or revises Skynest v3 (skynest-nexus) .astro activity pages, code
  challenges and their Key Terms. Use when creating, porting or editing an
  activity page under src/pages/courses/. Do not use for the slide deck inside
  a page's <Presentation> (use skynest-author-deck) or for a voice-only audit
  (use skynest-review-de-ai).
---

# Author a Skynest v3 Activity

`docs/authoring-conventions.md` is the source of truth for structure, voice and code. For Game Design, `docs/game-design-conventions.md` replaces its skeleton sections and wins where they disagree; the Voice section still applies. Read what covers your page before drafting. Skip `_archives/` and `ap-csp-js/` entirely.

## Workflow

1. **Start from the matching file in `templates/`,** never a copy of another page. For Game Design, use `game-design-activity-template.astro` with the list of deliberate changes in the Game Design conventions.
2. **Follow the course's skeleton.**
   - **Most courses:** `launch` (the `<Presentation>`) → `build` with one `<h3>` per task → `checkpoint` → `reflection` → `submit`, separated by `<Divider>`s.
   - **Game Design:** header with kind line and Objectives → Launch → Build (`<h3>Task 1: Add the player</h3>`, an action after the colon) → Wrap up (optional `PracticeQuiz`, `<section id="reflection">`, plain submit line) → Key terms, split into Design terms and Unity terms.
3. **Write the code.** Block snippets are template-literal constants in the `//#region CodeSnippets` frontmatter block, passed as `<Code code={Task1} />`.
   - Every block is the whole program from line 1. Mark changes with `ins`, `del`, `mark` and `collapse`; never collapse added lines.
   - A task that replaces code says so, with line counts before and after.
   - The only fragment allowed adds to code the student wrote, titled with where it goes (`"Add to the end of 1-8-registration"`).
   - Terminal frames hold only real program output. Variable snapshots are titled `Value Trace`.
4. **Write Key Terms.** Outside Game Design they are a slide: `<div class="text-start"><dl>`, one `<dt>` and one plain `<dd>` sentence per term.
5. **Run what you wrote.** Run each program and paste its real output. For steps you can't perform (Unity, Thonny, hardware, CAD), list them for the instructor to try.
6. **Run "Checks before finishing"** in `docs/authoring-conventions.md`.

## Easy to miss

- Two to four plain sentences at the top of a task, then one action per step. Split a task that needs more.
- Say "your code editor" and "run your program" unless the step depends on a specific tool.
- At most one callout per task.
- Cutting slop must not cut the explanation: keep concrete examples, full sentences, contractions and everyday verbs.
