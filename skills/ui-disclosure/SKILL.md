---
name: ui-disclosure
description: Accessible disclosure - questions and answers that open and close, built on native details and summary. Use for an FAQ or expandable section. Not for tabs or popovers.
license: MIT
---

# Disclosure

One line a reader picks to show or hide the content under it: a question and its
answer, or a section kept out of the way until it is wanted.

## When to use

- A list of questions and answers on a page.
- Optional detail that most readers skip: "shipping details", "show the full terms".
- Any show and hide that must work before, or without, a script.

## When not to use

- Switching between views of the same area, one at a time. That is `ui-tabs`.
- Content that floats over the page beside its button. That is `ui-popover`.
- A step the reader must finish before continuing. That is `ui-dialog`.
- A light and dark switch or any other button that stays pressed. A disclosure only
  shows and hides its own content.

## Clarify when needed

Use any component description the user provides to infer the questions, whether one
starts open, and any themed values. If the description, missing props or
requirements leave it unclear whether the content should open in place or float over
the page, ask before building. If the request maps cleanly onto the contract,
proceed and state any assumptions.

## Build it

1. Read `references/ui-disclosure.md` for the markup, styles and accessibility
   contract.
2. Copy the Structure block. Keep `<details>`, `<summary>` and the `data-part` names.
3. Copy the Styles block as-is. It needs no custom properties to be defined - every
   value has a literal fallback. Override `--auk-disclosure-*` to theme it.
4. In a component-based project, follow `ui-compose`: props from the contract table,
   split only on structure, compose sibling auk components, render alone.
5. Open `references/demo.html` in a browser to check the result behaves the same.

## Non-negotiable

- `<details>` with a `<summary>` as its first child. No scripted button and no ARIA
  in place of them: the browser already opens, closes and reports the state.
- No heading inside `<summary>`. Some browsers drop a heading's role there. A heading
  for the whole group goes above the first disclosure.
- The open and closed marker stays visible. Never remove it without putting another
  visible sign of the state in its place.
- The summary keeps a visible focus ring.
- `open` is a boolean attribute. `open="false"` still opens it, so leave it off.
