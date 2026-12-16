---
name: skynest-author-deck
description: >-
  Drafts or revises the reveal.js slide deck inside a Skynest v3
  (skynest-nexus) activity page's <Presentation>, with concept-to-demo morph
  choreography and the course's deck register. Use when creating or editing
  slides in src/pages/courses/. Do not use for the rest of the activity page
  (use skynest-author-activity) or for a voice-only audit (use
  skynest-review-de-ai).
---

# Author a Skynest v3 Deck

Draft or revise the `<Presentation>` deck in a v3 `.astro` page. This is the v3 adaptation of v4's skill of the same name.

**Never touch `src/pages/courses/_archives/` or the legacy `src/pages/courses/ap-csp-js/`**, and never use either as a style reference.

## Workflow

1. **Read the sources.** The page the deck sits in, then the `Presentation.astro` and Voice sections of `docs/authoring-conventions.md`. For Game Design, also the Decks section of `docs/game-design-conventions.md`.
2. **Pick the register from the course** (Voice → Two registers):
   - **Lean** (`foce/`, `game-design/`, `eng-design-fab/` unit 1, `get-the-edge/`): the instructor narrates. One short sentence, two to four bullets, a diagram or a code block per slide. The page holds the full explanation.
   - **Fuller** (`ap-csp/`, `eng-design-fab/` unit 2): students read the deck alone. Explain each idea in a plain sentence or two, reveal the answer to every prediction on the next click (a fragment or the next slide), and name what any callback refers to ("In Activity 1.7…", never "last time"). Split an idea across slides rather than crowding one.
   - Never a paragraph on a slide in either register.
3. **Build the choreography.**
   - Concept slide: `<section data-auto-animate data-auto-animate-restart>`, an `<h2>`, one or two sentences.
   - Demo slide: `<section data-auto-animate>` with the same `<h2>` word for word, the sentence replaced by `<Code code={X} />`.
   - Output or a `Value Trace` under the code carries `class="fragment"`. Never show code and its output at once.
   - Build a snippet up across consecutive slides, one more line or `mark` each time.
   - `data-auto-animate-restart` on the first slide of each new idea.
4. **Keep the course's frame slides.** Outside Game Design, keep the title, Objectives and Key Terms slides the template has (`<div class="text-start"><dl>` for Key Terms). Game Design decks have none of these.
5. **Verify:** `npm run build`, then the inline-tag scans of the built page in `dist/` (`grep -nE "[a-zA-Z,.]<(code|b|i)[ >]"` and `grep -nE "</(code|b|i)>[a-zA-Z]{2,}"`) come back empty.

## Slide voice

- **Headings:** a topic ("The OLED Display"), an action ("Wrap the Display Code in a Function"), or a plain factual claim ("The Screen Stays Blank Until You Call `show()`"). No punchlines or riddles ("Somebody Else Wrote the Hard Part", "We Are Leaving This Broken").
- **Opening:** start on the topic. Opening on something the previous activity really could not do is fine when stated plainly; don't manufacture a hook.
- **Closing:** end when the demonstration is done. No cliffhangers.
- **Cut** short dramatic sentence pairs, decorative "X, not Y", rhetorical questions, inflated words and dash-stacked sentences. Keep concrete failure modes ("unplugged cable, wrong port, dead board").
- **Mechanics:** code in the `//#region CodeSnippets` block, never inline; `{{ range: "8-13" }}` for line ranges; American spelling (same check as `skynest-author-activity`); Allman braces.
