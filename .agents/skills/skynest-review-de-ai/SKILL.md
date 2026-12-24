---
name: skynest-review-de-ai
description: >-
  Editorial audit of Skynest v3 (skynest-nexus) .astro activity pages and
  their <Presentation> decks: removes AI-sounding prose, catches unexplained
  jargon and verifies technical accuracy. Use when reviewing, polishing or
  de-AI-ing existing or newly drafted pages, decks or reflection questions in
  any course.
---

# Review & De-AI Skynest v3 Content

Work as a practical technical editor for a high school lab manual. The standard is the Voice section of `docs/authoring-conventions.md`; read it first. It applies to every course. Skip `_archives/` and `ap-csp-js/` entirely.

Cut the patterns and keep the explanation: concrete examples, full sentences, contractions, everyday verbs. Don't compress prose into fragments or make it formal. Keep a fuller deck (AP CSP, Eng Design unit 2) fuller.

## What you may change

- **Yes:** headings, explanations, slide text, callouts, the wording of objectives, reflection questions, and practice-quiz explanations (`answerDetail` in the page's `public/json/*.json` bank, not the `.astro` file).
- **Never in a voice pass:** code snippets, checkpoint or sample output, or what an objective or reflection question asks for.
- **Out of scope:** section skeleton, `Task N` headings, Objectives and Key Terms slides, the submit banner. Report a missing morph pair or fragment as Minor Polish, never Must Fix.

## Passes

1. **Voice.** Check headings, slides, task text, callouts, quiz feedback and reflection questions against every item in "Patterns to cut", plus personified code and cheerleading or scolding. Leave a contrast that corrects a real misconception, and a plainly stated limitation from the previous activity.
2. **Ninth-grade clarity.** Look for unexplained jargon, more than one name for the same thing, task intros over four sentences, lean decks with paragraphs, fuller decks that leave an idea or prediction unexplained, and editor names or shortcuts in ordinary programming tasks. Keep terminal keys like `Ctrl + C` and required tools (VS Code workspace setup, Thonny in FoCE unit 2, Unity, CAD).
3. **Accuracy.** Trace the code and compare every terminal frame with what it prints. Check that programs are cumulative from line 1, replacements state line counts, variable snapshots are titled `Value Trace`, and decks never show code and output at once. Report these; fix them only when asked to apply edits, and list them separately from wording changes.
4. **Mechanics.** Run "Checks before finishing" in `docs/authoring-conventions.md`. Prose edits next to `<b>`, `<i>` or `<code>` are where lost spaces appear.

## Output

- **Audit only:** findings grouped as **Must Fix** / **Voice Cut** / **Minor Polish**, with file:line and `Before → After` rewrites. Don't edit files.
- **Apply edits:** make the rewrites, summarize what was cut, and report the results of the checks.
