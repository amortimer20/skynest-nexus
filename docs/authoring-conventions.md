# Content Authoring Conventions

How activity pages, code challenges, and course index pages are structured
in `src/pages/courses/`. Follow this for new pages; only deviate if asked.

## Activity page skeleton

`Layout` → back-link → `<h1>` → `Divider(variant="8")`, then `<section id="...">`
blocks separated by `Divider`s, in order:

1. **launch** — a `Presentation` (reveal.js) slide intro
2. **build** / **activity-tasks** — Task 1, Task 2, … each with bullets and a `<Code>` block
3. **checkpoint** / **sample-output**
4. **reflection** — numbered questions
5. **submit** — ends in an "Activity Complete" `slow-flash` banner

Presentation-only sessions (orientation, lecture days) legitimately drop
everything but `launch`.

Start a new page from `templates/activity-template.astro` or
`templates/code-challenge-template.astro` rather than copying an existing
page — copying carries over whatever that page happened to need.

## `Presentation.astro`

Props-free reveal.js wrapper; slides are raw `<section>` children.

- `data-auto-animate` / `data-auto-animate-restart` — morph code across
  slides to build up a demo incrementally
- `class="fragment"` — click-to-reveal
- Block code snippets are always hoisted into named template-literal consts in
  a `//#region CodeSnippets` frontmatter block and referenced by variable in
  `<Code code={X}>` — **never inlined as raw strings in markup.** A short
  inline snippet (`<CodeSnippet code="public" inline />`) is fine as it is.

Use fragments to control predictions, explanations, and results, and use
auto-animate for genuine staged changes rather than treating every slide as an
unrelated card. Read **Voice** below before writing any slide. When a code example
calculates or displays something, show the result so a beginning student does not
have to infer unseen behavior. Label internal variable snapshots as a **Value Trace**;
reserve terminal frames for output the program actually emits. When two block-level
`Code` components are stacked, give the first a small bottom margin such as
`class="mb-2"` so their frames do not touch.

## Voice

**Read this before writing or revising any activity page, deck, callout,
practice quiz or reflection question, in any course.** These rules match the
new site's (v4) `docs/conventions.md`, so content written now moves over in
summer 2027 without a second rewrite.

Write for 14- and 15-year-olds with no prior programming or hardware
experience:

- **Plain explanations.** Two to four matter-of-fact sentences saying what
  something does and why the task needs it. Explain a technical word in plain
  words the first time it appears.
- **One name per thing.** Pick one word for a concept and repeat it. Don't
  rotate "variable", "container" and "label" in one explanation.
- **Examples from their world:** phones, games, headphones, school.
- **Concrete failure modes.** "unplugged cable, wrong port, dead board" beats
  "a device may be unavailable".
- **Literal, active verbs.** "Python stops with an error", not "Python
  complains". Code doesn't remember, want or get confused.
- **Matter-of-fact feedback** in callouts and quizzes: say what happens and
  why. No cheerleading ("Great job!") and no scolding.
- **Name a tool only where the step needs it.** In ordinary programming
  tasks, say "your code editor" and "run your program", and skip editor-only
  shortcuts. Where the step depends on one tool (a setup page for the class
  VS Code workspace, Thonny in FoCE unit 2, Unity in Game Design, CAD in Eng
  Design), name it and its menus exactly as they appear.

### Patterns to cut

These read as machine-written. Cut them wherever they appear: headings, slide
bodies, task text, callouts, quiz feedback and reflection questions.

- **Punchline and riddle headings.** "We Are Leaving This Broken", "It Can
  See. It Still Drives Into Things.", "Somebody Else Wrote the Hard Part". A
  heading is a topic ("The OLED Display"), an action ("Wrap the Display Code
  in a Function"), or a plain factual claim ("RAM Is Erased When the Power Goes
  Off", "The Screen Stays Blank Until You Call `show()`").
- **Short dramatic sentence pairs and aphorisms.** "Neither is wrong. One of
  them looks like a form.", "The Final Project will thank you.", "Where you
  were wrong is where the learning is."
- **Decorative "X, not Y".** "Fast, not smart." A contrast that corrects a
  real misconception is fine when it states a fact: "`=` stores a value. It
  does not test whether two values are equal."
- **Forced openings and cliffhangers.** Opening on something the previous
  activity really could not do is good teaching when said plainly ("Your
  rover can't drag a laptop behind it, so this program has to run without
  one."). Don't manufacture a hook for every deck or end every deck on what is
  still unsolved.
- **Rhetorical filler questions.** "So what happens when…?", "Ever wondered
  why…?"
- **Dash- and colon-stacked sentences** where two short sentences or a list
  are clearer.
- **Trailing "-ing" clauses that add no fact.** "…, ensuring your code stays
  clean".
- **Inflated words.** Cut "delve", "crucial", "pivotal", "enhance",
  "foster", "showcase", "underscore", "landscape". Write "use" for
  "utilize"/"leverage", "is"/"has" for "serves as"/"boasts", "to" for "in
  order to". Delete "It is important to note that".
- **Padding:** forced lists of three, fake "from X to Y" scales, decorative
  emojis, `<b>Label:</b>` lead-ins that restate the sentence.
- **The same three-sentence paragraph shape** in every section.

Remove the patterns and keep the explanation: the concrete example and the
full sentence. A clipped, telegraphic page is its own failure. Don't swap plain
words for formal ones either: keep contractions ("don't", "it's") and
everyday verbs ("works out", "decides", "prints") over "evaluates",
"determines", "displays".

### Reveal choreography

Reveal choreography is the same in every course. The pattern, from
`foce/unit-1/1-8`:

1. **Concept slide**: `<section data-auto-animate data-auto-animate-restart>`,
   an `<h2>` naming the idea, and a sentence or two.
2. **Demo slide**: `<section data-auto-animate>` repeating **the same `<h2>`
   word for word**, with the sentence replaced by a `<Code>` block.
3. **The result arrives on click**: the terminal frame or Value Trace under it
   carries `class="fragment"`.

reveal.js morphs the heading in place while the body changes underneath, so
the concept visibly turns into its own demonstration.
`data-auto-animate-restart` on the first slide of each new concept stops the
morph dragging across unrelated ideas.

- **Never show code and its output at the same time.** The output is always a
  fragment. That gap is where the student predicts.
- **Build a snippet up across slides**: same heading, same `<Code>` block, one
  more line or one more `mark` each time.
- **Predict, then reveal.** Ask on one slide, answer on the next.

Many existing decks use only part of this. Add it when you are rebuilding a
deck anyway; a voice pass doesn't restructure a deck that works.

### Two registers

The voice rules are the same everywhere. How much a deck explains depends on
who reads it:

| Course | Deck register | Why |
|---|---|---|
| `foce/`, `game-design/`, `eng-design-fab/` unit 1, `get-the-edge/` | Lean: one sentence, a few bullets, a diagram or code per slide | The instructor narrates live; the page holds the full explanation. |
| `ap-csp/` | Fuller: each idea explained in a plain sentence or two | Students review these decks alone, outside class. |
| `eng-design-fab/` unit 2 | Fuller | Self-teaching (instructor's rule, 2026-11-03): a student must be able to learn the session from the deck and page alone. Every new idea gets a plain explanation, a concrete example and the reason it matters before it is used. |

In a fuller deck, every prediction has its answer on the next click (a fragment or the next slide) and every
callback names what it refers to ("In Activity 1.7…", never "last time").
Split an idea across slides rather than crowd one; never put a paragraph on a
slide in either register. A voice pass on a fuller deck removes the
patterns above and keeps the explanations.

Don't measure voice by counts (uses of "you", number of fragments). An
earlier pass on `ap-csp` pushed both up and the decks still read flat.

### What a voice pass may change

A voice pass edits wording: headings, explanations, slide text, callouts,
quiz explanations, the wording of objectives, and reflection questions. It
never changes code snippets, checkpoint or sample output, or what an
objective or a reflection question asks for.

## Checks before finishing

- Every step, output block and instruction matches what really happens.
- `npm run build` passes.
- Spaces survived next to inline tags. On each changed page in `dist/`, both
  of these find nothing (the first finds a break before a tag, the second a
  break after). Fix a hit with `{" "}` on the side where the line breaks.

  ```sh
  grep -nE "[a-zA-Z,.]<(code|b|i)[ >]" <built page>
  grep -nE "</(code|b|i)>[a-zA-Z]{2,}" <built page>
  ```

- American spelling. On the changed source files this finds nothing except
  Unity's `MonoBehaviour` and official IB MYP criterion titles (`Inquiring and
  Analysing`), which stay as written:

  ```sh
  grep -niE "\b(colour|behaviour|centre|grey|favourite|neighbour|towards|travelling|modelling|labelled|metre)\w*|organis|recognis|analys(ed|ing)" <changed files>
  ```

- Line ranges in code props are `{{ range: "8-13" }}`, never `mark="8-13"` or
  `mark={8-13}`.
- Allman braces in every brace-language example.
- Every `<img>` has alt text saying what it shows.

## Multi-task activities

Each task's code is the *cumulative* program so far. Use Expressive Code's
`ins={{ range: "..." }}` to highlight additions and `mark={{ label, range: "..." }}`
to annotate a line. `collapse={[...]}` can fold unchanged boilerplate.
Optional/bonus tasks appear sometimes, not as a firm rule.

**Cumulative means the whole program, from line 1, every time — never a
fragment of it.** A block that starts mid-program leaves a student unable to
tell whether to append it or start over, and this has been the single biggest
source of confusion reported from a live lecture. Three related rules follow
from it:

- **Give the page a standing note** telling students that every block is the
  whole program and that the `+` lines are what they add. Saying it once per
  activity beats repeating it per task.
- **A task that *replaces* code rather than adding it must say so**, because
  the program gets shorter and `ins` alone cannot express a deletion. State
  the before and after line counts so the student can check themselves.
- **A block that genuinely cannot show the whole program** — because the
  preceding task's code was the student's own to write — stays a fragment, but
  its `title` must say so (`"Add to the end of 1-8-registration"`), and it is
  the only case where a fragment is allowed.

**When one activity spans two programs, title every code block with the file
it belongs to** rather than the activity name. AP CSP `1-9` is the only page
that does this, and the ambiguity is invisible without it.

A labeled mark draws its label over the first line in the range. Start a
labeled range on an intentional blank line immediately before the code, and
include the code lines in the same range. Otherwise, the label can hide the
beginning of the first instruction. If a blank line would make the example or
its reported line numbers misleading, use an unlabeled mark instead.

```csharp
int score = 40;

score = score + 10;
```

```astro
mark={{ label: "right side first", range: "2-3" }}
```

## Code challenges

Follow `templates/code-challenge-template.astro`: Objective → Brief → Before
You Code → Sample Output → Test Cases, difficulty shown as 1–3 green stars,
ending in a "Commence Challenge" slow-flash banner. Homework challenges ask
students to extract requirements from a brief rather than follow a disguised
walkthrough. They submit requirements notes with the program and complete a
short live ownership check. Challenges are filed
inline inside each course's own folder (`src/pages/courses/foce/cc-*.astro`,
etc.) rather than a shared top-level section — some duplication across
courses is accepted as fine.

Code-challenge set pages use `templates/code-challenge-set-template.astro` and
offer a small pool at mixed difficulty. Required build drops specify how many
to complete; unused choices are neither missing work nor extra credit.

Debugging challenges use `templates/debug-challenge-template.astro`. Every
case provides a symptom or expected behavior, then asks students to classify,
diagnose, repair, and test the fault. Do not reduce debugging to spotting a
typo without explaining program behavior.

Pseudocode challenges use `templates/pseudocode-challenge-template.astro` and
the current official exam reference sheet. Include both C# → exam-notation
translation and exam-notation → trace work. Preserve semantic behavior across
language mismatches such as C# integer division; character-for-character
replacement is not translation.

Question sets use `templates/question-set-template.astro`. They are short,
cumulative, timed, and completed without running code. Across the year they
must practice single-select, multi-select, and shared-reading-passage formats.
Never reproduce licensed question-bank or commercial-prep items. Verify exam
format and timing claims against the College Board's current published
course and exam description before publishing.

Optional practice quizzes use `PracticeQuiz.svelte` for immediate-feedback,
ungraded retrieval at the end of an instructional section. Keep them visibly
separate from required cumulative question sets: quizzes are untimed, allow
retries, explain each answer, and report only a local first-try score. Question
banks live in `public/json/`, use original course material, and cover only ideas
already taught in that section.

## Foundation and enrichment activities

Foundation activities and enrichment activities are both optional, but they
serve opposite needs and must stay visibly distinct.

- **Foundation activities** provide more practice with required ideas before or
  beside a core activity. Use the `fb-` prefix and
  `templates/foundation-activity-template.astro`. Later required work may rely
  on the core idea, but never on completion of the Foundation page.
- **Enrichment activities** explore language or library features beyond the
  required path after students understand the underlying core idea. Use the
  course-defined prefix (`cx-` for C# Extras) and
  `templates/enrichment-activity-template.astro`. No later required page may
  assume students completed one or adopt its alternate syntax without teaching
  it again.

Enrichment pages follow Launch → Explore → Checkpoint → Reflection → Finish.
They compare the optional feature with familiar core syntax, include a small
runnable experiment, carry no gradebook row by default, and end without a
submission. On an index page, label them **Enrichment** rather than **Optional**
so they cannot be mistaken for remedial support.

## Key Terms slides

Always `<div class="text-start"><dl>`, one `<dt>` per term and one `<dd>`
sentence under it, ending in a period — never a `<ul>` of bolded terms with
an em-dash. Terms are capitalized **except** when the term is a code
identifier (`return`, `print`, `nil`), which stay lowercase as written in
code. Copy an existing Key Terms slide rather than writing the markup from
the term list — nothing validates this shape, so a wrong one ships silently.

## Course index pages (`courses/<course>/index.astro`)

Cross-course consistency is deliberate here — eng-design-fab's pattern is
the reference:

- Hero section (back button, centered `<h1>` + course icon SVG), then
  `<h3>Course Content</h3>`.
- **Each Unit is a plain `<h4 class="mt-2">Unit N: Name</h4>` heading sitting
  above and outside its own accordion** — Units are not accordion tabs
  themselves.
- **One separate `<div class="accordion mb-5" id="...">` per Unit**
  (`courseAccordion`, `unit2Accordion`, etc.) — not one shared accordion for
  the whole course.
- **Accordion tabs are phase/project groupings within a Unit** — a level of
  hierarchy below the Unit, above individual activities.
- **`<h6 class="text-sn-theme mt-2">` (first) / `mt-3` (subsequent) sub-headers
  inside an accordion-body** optionally break a tab's flat activity list into
  named topic clusters, only when that tab's content genuinely has distinct
  phases. A tab that's one continuous arc (a capstone project's sessions)
  skips this.
- **`flush-collapseN` IDs number sequentially across the whole page**, not
  restarting per accordion — Bootstrap requires page-unique IDs.

Apply this to any course index page, including ones not yet built this way,
rather than re-deriving a shape per course.

## A note on `_archives`

Later units in the archived content (e.g. Java module 5, AP CSP's
Create-PT-prep unit) shed animation, fragments, and even the `Presentation`
component itself in favor of terser reference pages — that reads as
time-pressure simplification near a school year's end, not a deliberate
style shift. Default to the polished early/mid-course conventions above, not
the late-course drifted-simplified versions, unless asked for something
lighter. `_archives` itself is otherwise off-limits — see `AGENTS.md`.
