# Game Design Authoring Conventions

For writing the Game Design course on this site during 2026–27, so it moves to the new site (v4) over summer 2027 with as little rework as possible. The new site shows activities as steps; this site shows them as one long page. Everything else (the order, the voice, how tasks and code are written) is the same on both, on purpose.

Read this before writing any Game Design activity, deck or course-index change. Where it disagrees with [`authoring-conventions.md`](authoring-conventions.md), this file wins for Game Design. The course plan is `course-docs/schedules/game-design/course-plan.md`.

> **Adapted to Unity 6.7 and C# on 2026-11-25.** The source text was written for Godot. Engine-specific words, panel names, file names and examples were swapped for their Unity equivalents; the structure and rules are unchanged.

## Who you're writing for

High school students, often 14 or 15, with no programming, game-engine or hardware experience. Read every sentence as one of them would. If a ninth grader would have to ask what a word means, explain it in a few words where it first appears, or swap it for something they know.

Game design jargon to watch: GameObject, component, prefab, sprite, collider, Rigidbody, trigger, `Time.deltaTime`, Inspector, build. Each gets a one-sentence explanation the first time it's used, in words from games they play ("a sprite is a 2D picture the game can move around, like Mario"). Examples come from their world: games, phones, school.

## Every page has the same sections, in the same order

Sections are `<section>` blocks separated by `<Divider>`s:

1. Header: back link, `<h1>Activity 1.3: Title</h1>`, a line naming the activity kind and game ("Lesson · Junkyard"), then an Objectives list. **The first objective is the design idea**, true in any engine; the Unity skill comes second.
2. Launch: the `<Presentation>` deck, if there is one.
3. Build: the tasks, one `<h3>` each.
4. Wrap up: an optional practice quiz, then reflection questions, then what to submit. **The reflection sits in its own `<section id="reflection">` inside Wrap up**, or `course-docs/scripts/check-reflections.py` cannot find it.
5. Key terms: every term the page explained, with its definition, split under two headings: **Design terms** (true in any engine) and **Unity terms**.

Activity 1.2 (`unit-1/1-2.astro`) is the reference page for all of this.

Changes from `templates/game-design-activity-template.astro`, on purpose:
- Objectives go on the page under the title, not on a slide.
- No separate Checkpoint section: each task ends with its own expected result.
- Key terms are a page section at the end, not slides.
- No "Activity Complete" flashing banner and no decoration. The submit line is plain text inside Wrap up.

## Activity kinds

Name the kind under the `<h1>` and on the course index:
- Lesson: new ideas taught in small pieces inside guided tasks. The default. (Core)
- Lab: apply what was taught with less hand-holding. (Core)
- Project: a multi-day build; each task is a milestone ending in "Done when:". (Core)
- Review: unit review and test prep; teaches nothing new. (Core)
- Foundation: extra practice on a required idea; later work may use the idea, never depend on having done this. (Optional)
- Challenge: a brief to turn into a game feature, including debugging; optional or assigned as "any 2 of these 3". (Optional)
- Enrichment: beyond the required path; no later required work may assume it. (Optional)

## Tasks

- Headings say what the student does: `<h3>Task 1: Add the player</h3>`. Keep the "Task N:" prefix (a long page has no step counter), but everything after the colon is an action, never a label.
- Explain in small pieces, right where it's needed: two to four sentences at the top of a task about the one idea it uses, then the steps. If it needs more, split the task. Students skip long blocks of reading.
- Steps are a numbered list (`<ol>`), one action each.
- Editor steps (add a GameObject, add a component, set a property, import an asset): numbered steps, then a still of what the screen should look like. Name Unity's panels every time ("in the Inspector, set Speed to 5"; the Hierarchy, the Project window, the Scene view, the Game view).
- Scripting steps: the explanation, then the code (see Code).
- Every task ends with its expected result: "Press Play. You should see…" plus a still, or a clip when the result is motion. Add a terminal block if it prints to the Console.
- At most one callout per task.
- Check every instruction against what really happens, in the Unity version students use.
- Tasks without a build (sorting, tracing, reading a diagram) are answered where the reflection is answered, so the activity is one submission.

## Code

Snippets stay as template-literal constants in the `//#region CodeSnippets` frontmatter block, passed to `<Code code={Task1}>`. Then:
- Code is cumulative: each task's block is the whole script from line 1, never a fragment.
- Mark what changed: `ins={{ range: "5-8" }}` for added lines, `del` for removed lines, `mark` for a line the explanation is about. Always `{{ range: "…" }}` in a prop; a bare `mark={8-13}` is arithmetic and marks nothing.
- A task that replaces code says so, with line counts before and after.
- Fold earlier tasks with `collapse` once a block gets long; never collapse the lines being added.
- Titles name the script: `title="PlayerMovement.cs"`. A second script's block is titled with that script.
- The only fragment allowed adds to code the student wrote themselves, titled with where it goes: "Add inside PlayerMovement.cs, below Update()".
- `showLineNumbers` on every block students follow; none on output.
- A terminal frame is only for what the game actually prints to the Console; a snapshot of variable values is titled Value Trace.
- Allman braces in every C# example.

## Wrap up

1. Optional practice quiz (`PracticeQuiz.svelte`): two or three questions on ideas this activity taught. Never graded.
2. Reflection questions, numbered.
3. What to submit, in a plain sentence.

## Key terms

The last section lists every term the page explained, as `<dl>` with one `<dt>` and one `<dd>` each:
- One plain sentence per term, ending in a period, in words students know.
- Lowercase unless a proper noun; code words stay as written (`Update`, `Time.deltaTime`, `Rigidbody2D`).

## Decks

Decks are lean: the teacher narrates, and the page holds the full explanation.

Choreography:
1. Concept slide: `<section data-auto-animate data-auto-animate-restart>`, a heading naming the idea, a sentence.
2. Demo slide: `<section data-auto-animate>` with the same heading word for word, the sentence replaced by code or a still.
3. The result arrives on a click: output, Value Trace or result image gets `class="fragment"`.
- Never show code and its result at the same time.
- Build a snippet up across slides, one more line or mark each time.
- `data-auto-animate-restart` on the first slide of each new idea.
- No Objectives, Key Concepts or Key Terms slides.

Voice follows the **Voice** section of [`authoring-conventions.md`](authoring-conventions.md), the same as every course:
- Headings are a topic, an action, or a plain factual claim ("Every Frame Is a Fresh Drawing" is fine; "The Player Has Other Plans" is not).
- Open on what the previous activity couldn't do only when that limitation is real, and say it plainly.
- Say what happens and why ("multiply by `Time.deltaTime`, or your game runs twice as fast on a faster computer").
- Name the failure concretely ("the player falls through the floor").
- End when the demonstration is done. No cliffhangers, punchlines or short dramatic sentence pairs.

## Images and media

- A still by default; a clip only when motion is the point, always with a text description under it.
- Placeholders carry their own shot spec: `[STILL — the Inspector with Speed set to 5 · from tag junkyard/1-3]`. Tags are the `unity-game-projects` tags, `<game>/<activity>`.
- Every image has alt text saying what it shows.
- Editor figures are real captures from the pinned editor, never mock-ups, with changed fields marked by red boxes. How they are made: the course plan's *Media* section.
- Names: activity number, then what it shows (`1-3-inspector-speed.png`). One folder per unit: `src/assets/courses/game-design/unit-1/`.
- Formats: `.png` screenshots, `.jpg` photos, `.svg` diagrams, short `.webm` or `.mp4` clips.
- `PlayableGame.astro` embeds a web build (Unity's web export, once the build pipeline is rewritten); use it where playing the finished feature teaches more than describing it.

## Project names

Activity number, then a short name (`1-3-platformer`). If one game is built across several activities, name it once per unit (`unit-1-platformer`) and say so on every page that continues it.

## Writing style

"You", short sentences, plain words. American spelling (color, center, behavior). No banners or flashing text.

## Migration to the new site (summer 2027)

- `<h1>Activity 1.3: Title</h1>` and the kind line become `title:` and `kind:` in frontmatter; the Objectives list becomes `objectives:`.
- `<Presentation>` becomes a `1-3-name.slides.mdx` deck; `data-auto-animate` becomes `<Slide morph>`, `data-auto-animate-restart` becomes `morph restart`, `class="fragment"` becomes `<Fragment>`.
- `<h3>Task 1: Add the player</h3>` becomes `## Add the player`.
- Frontmatter code constants become code fences; `ins={{ range: "5-8" }}` becomes `ins={5-8}` in the fence.
- `PracticeQuiz` questions become `<CheckYourself>`.
- The Key Terms list becomes `glossary.yaml` entries, with `<Term>` on first use.
- The unit image folder becomes `src/content/game-design/unit-1/img/`; diagrams get redrawn as theme-following SVGs.
- `PlayableGame.astro` has no equivalent on the new site yet; raise it when migrating.
