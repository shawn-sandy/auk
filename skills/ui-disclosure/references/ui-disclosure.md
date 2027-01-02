# Disclosure reference

A disclosure is one line that shows and hides the content under it. The native
`<details>` element does all of it: it opens and closes with a click, `Enter` or
`Space`, reports whether it is open, and works with no script. This component adds
spacing, a divider and a focus ring, and nothing else.

A list of questions and answers is several disclosures one after another. Each opens
on its own, so opening one never moves a reader away from another they were reading.

## Contract

| Field | Value |
| --- | --- |
| Element | `<details>` root; `<summary>` summary; `<div>` body |
| Role | implicit `group` root; implicit `button` summary; `generic` body |
| Props | root: `open` — boolean attribute — absent |
| Slots | `none` |
| Variants | `none` |
| Behaviour | `none` |
| WCAG | 2.1.1 Keyboard; 2.4.7 Focus Visible; 4.1.2 Name, Role, Value |

## Structure

The summary is the question and the body is the answer. Keep the question as plain
text: some browsers treat a summary as a button and drop the role of anything inside
it, so a heading there may stop being a heading. When the group needs a heading, put
one above it.

```html
<h2>Common questions</h2>

<!-- Closed, the usual start. -->
<details class="auk-disclosure">
  <summary data-part="summary">Can I change my order?</summary>
  <div data-part="body">
    <p>Yes, until it ships. Open the order from your account and pick Change.</p>
  </div>
</details>

<!-- Open from the start. -->
<details class="auk-disclosure" open>
  <summary data-part="summary">How long does delivery take?</summary>
  <div data-part="body">
    <p>Two to four working days for most addresses.</p>
  </div>
</details>
```

## Styles

Qualifiers: parts `summary`, `body`; variants none; states `focus`.

The summary keeps its default `display`, because that is what draws the marker that
shows whether it is open. The component sets no text colour and no font family,
so both come from the page around it. It does set the weight of the summary.

The part selectors match direct children only, so a component placed inside an answer
keeps its own spacing.

The block declares the `auk` cascade layer, so a rule written outside any layer wins
over it whatever its order or specificity. A project's own reset and base rules must
therefore sit in a layer declared before `auk`, for example `@layer reset, auk;`, with
`auk` ahead of the project's utility layers; an unlayered reset outranks the component
and strips its padding. Set a `--auk-disclosure-*` property on `:root` for every
instance, on an ancestor for one region, or on the element itself for one instance.

```css
@layer auk {
  .auk-disclosure {
    border-block-end: var(--auk-disclosure-divider-width, 1px) solid var(--auk-disclosure-divider-color, #e5e7eb);
  }

  .auk-disclosure > [data-part="summary"] {
    padding-block: var(--auk-disclosure-padding, 1rem);
    font-weight: var(--auk-disclosure-summary-font-weight, 600);
    cursor: pointer;
  }

  .auk-disclosure > [data-part="summary"]:focus-visible {
    outline: var(--auk-disclosure-focus-width, 4px) solid var(--auk-disclosure-focus-color, currentColor);
    outline-offset: var(--auk-disclosure-focus-offset, 2px);
  }

  .auk-disclosure > [data-part="body"] {
    padding-block-end: var(--auk-disclosure-padding, 1rem);
  }
}
```

## Behaviour

No JavaScript.

The browser owns the state in the `open` attribute. A page that needs to know when it
changes listens for the native `toggle` event on the `<details>` element.

## Accessibility

**Keyboard**

| Key | Result |
| --- | --- |
| `Tab` | Moves through the summaries in page order, entering an open answer's links and controls on the way. |
| `Enter` / `Space` on a summary | Opens or closes it. Focus stays on the summary. |

**ARIA**

None, deliberately. The browser exposes the summary as a control with its open or
closed state, and adding `role` or `aria-expanded` would repeat or contradict it.
The exact role of a summary differs between browsers.

**Focus management**

The component never moves focus. Opening and closing leave it on the summary.

**WCAG 2.2 AA criteria claimed**

- **2.1.1 Keyboard** — the summary is in the tab order and `Enter` and `Space` both
  open and close it, asserted with JavaScript switched off.
- **2.4.7 Focus Visible** — the summary draws an outline on keyboard focus, asserted
  by tabbing to it and reading the computed outline style and width. It takes the text
  colour, so it stands out on a dark page as well as a light one.
- **4.1.2 Name, Role, Value** — the question is the summary's accessible name and the
  browser exposes whether it is expanded, asserted against the accessibility tree.

## Demo

`./demo.html` opens from disk with no server and no build step. It shows a heading and
three questions, one of them open.

Look for: the marker turning as a question opens, the focus ring when tabbing, and
everything working the same with JavaScript switched off.
