---
name: skynest-author-deck
description: >-
  Drafts or revises the reveal.js slide deck inside a Skynest v3
  (skynest-nexus) activity page's <Presentation>. Use when creating or editing
  slides in src/pages/courses/. Do not use for the rest of the activity page
  (use skynest-author-activity) or for a voice-only audit (use
  skynest-review-de-ai).
---

# Author a Skynest v3 Deck

Read the page the deck sits in, then the `Presentation.astro` and Voice sections of `docs/authoring-conventions.md`. For Game Design, also read Decks in `docs/game-design-conventions.md`. Skip `_archives/` and `ap-csp-js/` entirely.

## Pick the register from the course

- **Lean** (`foce/`, `game-design/`, `eng-design-fab/` unit 1, `get-the-edge/`): the instructor narrates. One short sentence, two to four bullets, a diagram or a code block per slide.
- **Fuller** (`ap-csp/`, `eng-design-fab/` unit 2): students read it alone. Explain each idea in a plain sentence or two, answer every prediction on the next click, and name what a callback refers to ("In Activity 1.7…", never "last time").

Neither register puts a paragraph on a slide. Split the idea across slides instead.

## Choreography

1. Concept: `<section data-auto-animate data-auto-animate-restart>`, an `<h2>`, one or two sentences. `restart` begins each new idea.
2. Demo: `<section data-auto-animate>` with the same `<h2>` word for word, the sentence replaced by `<Code code={X} />`.
3. Result: output or a `Value Trace` with `class="fragment"`. Never show code and its output together; the gap is where students predict.

Build a snippet up across consecutive slides, one more line or `mark` each time.

## Slide rules

- A heading is a topic ("The OLED Display"), an action ("Wrap the Display Code in a Function"), or a plain claim ("The Screen Stays Blank Until You Call `show()`").
- Start on the topic and end when the demonstration is done. A real limitation from the previous activity is a fine opening, stated plainly.
- Keep concrete failure modes ("unplugged cable, wrong port, dead board").
- Outside Game Design, keep the template's title, Objectives and Key Terms slides. Game Design decks have none of these.

Then run "Checks before finishing" in `docs/authoring-conventions.md`.
