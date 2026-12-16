---
name: skynest-review-de-ai
description: >-
  Performs a strict second-pass editorial audit of Skynest v3 (skynest-nexus)
  .astro activity pages and their <Presentation> decks to remove AI-sounding
  prose, catch unexplained jargon, verify technical accuracy and enforce the
  Voice section of docs/authoring-conventions.md. Use when reviewing,
  polishing or de-AI-ing existing or newly drafted pages, decks or reflection
  questions in any course.
---

# Review & De-AI Skynest v3 Content

Run a second-pass editorial audit on pages under `src/pages/courses/`. This is the v3 adaptation of v4's skill of the same name. The voice rules apply to every course.

**Never touch `src/pages/courses/_archives/`.**

## Role & stance

Act as a practical technical editor for a high school lab manual. Cut and simplify while keeping the explanation: keep concrete examples and full sentences, and don't compress explanations into fragments. Don't make it formal: keep contractions and everyday verbs (`works out`, `decides`, `prints`) over `evaluates`, `determines`, `displays`. Keep a fuller deck (AP CSP, Eng Design unit 2) fuller. Read the Voice section of `docs/authoring-conventions.md` first.

## What you may change

- **Yes:** headings, explanations, slide text, callouts, practice-quiz explanations (`answerDetail` in the page's `public/json/*.json` bank, not the `.astro` file), the wording of objectives, and reflection questions.
- **Never:** code snippets, checkpoint or sample output, or what an objective or reflection question asks for.
- **Reflection questions** are mirrored into the answer key and assignment sheet in `course-docs`. Edit one only if `course-docs/` is cloned at the repo root: update its copies in the same pass, run `course-docs/scripts/check-reflections.py`, and commit both repos. If `course-docs/` is missing, list the proposed reflection rewrites instead of applying them.
- **Structure** (section skeleton, `Task N` headings, Objectives and Key Terms slides, the submit banner) is out of scope for a voice pass. Report a missing morph pair or fragment as Minor Polish, never Must Fix.

## Audit passes

### 1. AI-voice scan
Flag and rewrite:
- Punchline and riddle headings. Replace with a topic, an action, or a plain factual claim.
- Short dramatic sentence pairs and aphorisms (`Neither is wrong. One of them looks like a form.`, `The Final Project will thank you.`).
- Decorative "X, not Y". Keep a contrast that corrects a real misconception and states a fact.
- Forced openings and cliffhangers. A plainly stated real limitation from the previous activity can stay.
- Rhetorical filler questions.
- Dash- and colon-stacked sentences where two sentences or a list are clearer.
- Trailing "-ing" clauses that add no fact.
- Inflated words (`delve`, `crucial`, `pivotal`, `enhance`, `foster`, `showcase`, `underscore`, `landscape`; `utilize`/`leverage` → `use`, `serves as`/`boasts` → `is`/`has`, `in order to` → `to`; delete `It is important to note that`).
- Forced lists of three, fake "from X to Y" scales, decorative emojis, `<b>Label:</b>` lead-ins that restate the line.
- Personified code and passive voice where a literal active verb is clearer.
- Cheerleading or scolding in callouts and quiz feedback.

### 2. Ninth-grade clarity scan
- Unexplained jargon: explain it in plain words where it first appears.
- Synonym drift: one name per thing.
- Task intros over four sentences: tighten, or recommend a split.
- A lean deck (FoCE, Game Design) with paragraphs on slides; a fuller deck with an idea or a prediction left unexplained.
- In ordinary programming tasks, editor names and editor-only shortcuts → "your code editor", "run your program". Keep terminal keys like `Ctrl + C`, and leave required tools named (VS Code workspace setup, Thonny in FoCE unit 2, Unity, CAD).

### 3. Technical verification
Report these defects; fix them only when asked to apply edits, and never as part of a wording change.
- Code is cumulative from line 1, with `ins`/`del`/`mark`/`collapse` and line counts stated for replacements.
- Trace the code: every terminal frame matches what the program prints; variable snapshots are titled `Value Trace`.
- Decks never show code and its output at once.

### 4. Mechanics
- American spelling: `grep -rniE "\b(colour|behaviour|centre|grey|favourite|neighbour|towards|travelling|modelling|labelled|metre)\w*|organis|recognis"` finds nothing except Unity's `MonoBehaviour` and official IB MYP criterion titles (`Inquiring and Analysing`), which stay as written.
- Allman braces in brace languages.
- `{{ range: "…" }}` for line ranges, never `mark="8-13"` (text search) or `mark={8-13}` (arithmetic).
- Every `<img>` has alt text.
- Inline tags: after `npm run build`, `grep -nE "[a-zA-Z,.]<(code|b|i)[ >]"` and `grep -nE "</(code|b|i)>[a-zA-Z]{2,}"` on the built page in `dist/` come back empty. Prose edits next to `<b>`, `<i>` or `<code>` are where this bug appears.

## Output

- **Audit only:** findings grouped as **Must Fix** / **Voice Cut** / **Minor Polish**, with file:line and `Before → After` rewrites.
- **Apply edits:** make the rewrites, summarize what was cut, and run `npm run build` plus the `dist/` scans.
