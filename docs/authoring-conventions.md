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
- Code snippets are always hoisted into named template-literal consts in a
  `//#region CodeSnippets` frontmatter block and referenced by variable in
  `<Code code={X}>` — **never inlined as raw strings in markup.**

Use fragments to control predictions, explanations, and results, and use
auto-animate for genuine staged changes rather than treating every slide as an
unrelated card. Slides carry prose, not headlines — see **Slide voice** below
before writing any. When a code example
calculates or displays something, show the result so a beginning student does not
have to infer unseen behavior. Label internal variable snapshots as a **Value Trace**;
reserve terminal frames for output the program actually emits. When two block-level
`Code` components are stacked, give the first a small bottom margin such as
`class="mb-2"` so their frames do not touch.

## Slide voice

**Read this before writing or revising any `<Presentation>` deck.**

Decks are expressive rather than neutral-textbook. The markers:

- **Headings assert or instruct; they do not label.** "Every Reading So Far
  Went to a Laptop", "Somebody Else Wrote the Hard Part", "Wrap It Once" — not
  "The OLED Display" or "I²C Basics". The heading is usually the point of the
  slide, sometimes its punchline.
- **Open by naming what the previous activity could not do.** FoCE 2.11 opens
  on `print()` needing a USB cable: *"A robot on wheels cannot drag a laptop
  behind it."* That is the hook — a concrete limitation the student already
  felt.
- **Every claim carries its consequence.** Not "the buffer holds a copy" but
  "the first two lines only change a copy in memory — and forgetting the third
  is the classic way to get a blank screen and no error."
- **Name the failure mode, concretely.** "unplugged cable, wrong port, dead
  board" beats "a device may be unavailable".
- **Write prose, not bullet fragments.** A deck averaging well under ten words
  per `<p>` has usually been compressed into note form.
- **Predict before revealing.** Set up the question on one slide, answer it on
  the next. `data-auto-animate` across the pair keeps the code in place while
  the answer arrives.
- **Close on what is still unsolved**, so the next activity has a reason to
  exist.

### Reveal choreography carries as much as the prose

This is the part a flat deck misses first, and the clearest difference between
these decks and a plain slide dump. The pattern, straight from
`foce/unit-1/1-8`:

1. **Concept slide** — `<section data-auto-animate data-auto-animate-restart>`,
   an `<h2>` naming the idea, and a sentence or two of prose.
2. **Demo slide** — `<section data-auto-animate>` repeating **the same `<h2>`
   verbatim**, with the prose replaced by a `<Code>` block.
3. **The result arrives on click** — the terminal frame or Value Trace under it
   carries `class="fragment"`.

The repeated heading is what makes it work: reveal.js morphs the title in place
while the body changes underneath, so the concept visibly turns into its own
demonstration. `data-auto-animate-restart` on the first slide of each new
concept stops the morph dragging across unrelated ideas.

Two rules that follow from it:

- **Never show code and its output at the same time.** The output is always a
  fragment. That gap is where the student predicts, and it costs one attribute.
- **Build a snippet up across slides** rather than presenting it finished —
  same heading, same `<Code>` block, one more line or one more `mark` each
  time.

A deck can be well written and still fall flat if every slide is an unrelated
finished card. Choreography is not decoration here; it is most of what makes
these decks work without a narrator.

### Two registers, on purpose

| Course | Prose | Choreography | Why |
|---|---|---|---|
| `foce/` | Lean | Full | The instructor narrates live and does not read from the slides, so the deck carries beats and reveals, not explanation. |
| `ap-csp*/` | Fuller | Full | Students review these decks alone, outside class, so each slide has to explain itself too. |
| `eng-design-fab/` unit 2 | Fuller | Full | **Self-teaching** (instructor's rule, 2026-11-03): a student must be able to learn the session from the deck and the page alone. Every new idea gets a plain explanation, a concrete example, and the reason it matters before it is used. Every task opens with what it does and why, before its steps. More substance, not more text per slide: split an idea across slides rather than crowd one. |

The choreography is the same in both. The prose is not, and that is the
intended difference — FoCE is expressive **without overtalking** because a
teacher supplies what the slides leave out.

Because AP CSP decks are read without a teacher present, every prediction needs
its answer revealed on the following slide and every callback has to name what
it refers to ("In Activity 1.7…", never "last time"). FoCE needs neither and
should not grow them.

**Do not expand, revoice, or otherwise "bring FoCE into line."** Its decks are
deliberately leaner than AP CSP's and are not a defect to fix. The tension
between the two registers is known and unresolved; the instructor owns that
call, and no agent should settle it by editing FoCE.

### AP CSP (C#) is deliberately over-explained for its first run

2026–27 is the first time this version of the course is taught, and the
instructor has asked for **more explanation rather than less** while that is
true. Err toward the extra sentence in an AP CSP deck.

Trimming happens on the second run, once it is clear from teaching it which
explanations students never needed. **That is a deliberate later pass and the
instructor's call — do not pre-emptively tighten these decks, and do not treat
their length as a defect against FoCE's.**

### Do not use counts as the target

An earlier pass on `ap-csp` treated second-person density and fragment
count as the measure of voice and pushed both well above FoCE's own numbers —
FoCE's median deck uses `you`/`your` about four times and four fragments.
Reveal machinery is not voice: those decks had plenty of both while still
reading flat. Counts diagnose a suspected problem; they never define the goal.

### Revoicing edits prose only

Never let a voice pass change code snippets, checkpoint values, reflection
questions, or objectives — reflection text is mirrored into the answer key and
assignment sheet and is validated by `check-reflections.py`. Rewrite the
narration around them, not them.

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
format and timing claims against `course-docs/reference/` before publishing.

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
lighter. `_archives` itself is otherwise off-limits — see `CLAUDE.md`.
