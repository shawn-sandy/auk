# Breadcrumbs reference

Breadcrumbs are links from the top of a site down to the current page, in order. They
are a named landmark holding an ordered list, and the browser does the rest: there is
no script and nothing to keep in step.

## Contract

| Field | Value |
| --- | --- |
| Element | `<nav>` root; `<ol>` list; `<li>` item; `<a>` link; `<span>` current |
| Role | implicit `navigation` root; implicit `list` list; implicit `listitem` item; implicit `link` link; `generic` current |
| Props | root: `aria-label` — string — required; link: `href` — string — required; current: `aria-current` — `"page"` — required |
| Slots | `none` |
| Variants | `none` |
| Behaviour | `none` |
| WCAG | 1.3.1 Info and Relationships; 1.4.10 Reflow; 2.4.7 Focus Visible; 4.1.2 Name, Role, Value |

## Structure

One item per level, the top first. The last item is the current page: plain text, not
a link, because a link to the page a reader is already on goes nowhere. It carries
`aria-current="page"`, and nothing else in the trail does.

Write the label in the page's language. `Breadcrumb` is enough: a screen reader adds
the word for navigation itself.

```html
<nav class="auk-breadcrumbs" aria-label="Breadcrumb">
  <ol data-part="list">
    <li data-part="item"><a data-part="link" href="#home">Home</a></li>
    <li data-part="item"><a data-part="link" href="#guides">Guides</a></li>
    <li data-part="item"><span data-part="current" aria-current="page">Planting a hedge</span></li>
  </ol>
</nav>
```

## Styles

Qualifiers: parts `list`, `item`, `link`, `current`, `separator`; variants none; states `focus`.

The separator is an empty box with one slanted border, so there is no character for a
screen reader to read. A slash in the markup, or as generated text, is announced
between every item in some browsers.

The text and link colours are inherited, so the trail suits a light or a dark page
before anyone themes it. A project's own link colour,
written outside any layer, wins over the inherited one, which is usually what it
wants. The links keep their underline, because without it only colour would separate a
link from the current page.

A long trail wraps onto more lines, and a long name breaks inside itself, so a narrow
screen never scrolls sideways.

The block declares the `auk` cascade layer, so a rule written outside any layer wins
over it whatever its order or specificity. A project's own reset and base rules must
therefore sit in a layer declared before `auk`, for example `@layer reset, auk;`, with
`auk` ahead of the project's utility layers; an unlayered reset outranks the component
and strips its padding. Set a `--auk-breadcrumbs-*` property on `:root` for every
instance, on an ancestor for one region, or on the element itself for one instance.

```css
@layer auk {
  .auk-breadcrumbs {
    font-size: var(--auk-breadcrumbs-font-size, 0.9375rem);
    color: var(--auk-breadcrumbs-color, inherit);
  }

  .auk-breadcrumbs > [data-part="list"] {
    display: flex;
    flex-wrap: wrap;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .auk-breadcrumbs [data-part="item"] {
    display: flex;
    align-items: center;
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }

  .auk-breadcrumbs [data-part="item"] + [data-part="item"]::before {
    content: "";
    flex: none;
    block-size: var(--auk-breadcrumbs-separator-block-size, 0.75rem);
    margin-inline: var(--auk-breadcrumbs-separator-margin-inline, 0.625rem);
    border-inline-end: var(--auk-breadcrumbs-separator-width, 2px) solid var(--auk-breadcrumbs-separator-color, #6b7280);
    transform: rotate(15deg);
  }

  .auk-breadcrumbs [data-part="link"] {
    padding-block: var(--auk-breadcrumbs-link-padding-block, 0.25rem);
    color: var(--auk-breadcrumbs-link-color, inherit);
    text-decoration-line: underline;
  }

  .auk-breadcrumbs [data-part="link"]:focus-visible {
    outline: var(--auk-breadcrumbs-focus-width, 4px) solid var(--auk-breadcrumbs-focus-color, currentColor);
    outline-offset: var(--auk-breadcrumbs-focus-offset, 2px);
  }

  .auk-breadcrumbs [data-part="current"] {
    font-weight: var(--auk-breadcrumbs-current-font-weight, 600);
  }
}
```

## Behaviour

No JavaScript.

## Accessibility

**Keyboard**

| Key | Result |
| --- | --- |
| `Tab` | Moves through the links in order. The current page is text, so it is skipped. |
| `Enter` on a link | Follows it. |

**ARIA**

- `aria-label` names the landmark, so a list of landmarks tells it from the main menu.
- `aria-current="page"` on the last item marks where the reader is.

No role is added. The `<nav>` and the `<ol>` already carry theirs, and the list keeps
its meaning inside a `<nav>` although its markers are removed.

**Focus management**

The component never moves focus.

**WCAG 2.2 AA criteria claimed**

- **1.3.1 Info and Relationships** — the trail is an ordered list in a named landmark,
  and the separators are absent from it, asserted against the accessibility tree.
- **1.4.10 Reflow** — a long trail with a long unbroken name causes no sideways scroll
  at 320 CSS pixels, asserted by measuring the page.
- **2.4.7 Focus Visible** — a link draws an outline on keyboard focus, asserted by
  tabbing to it and reading the computed outline.
- **4.1.2 Name, Role, Value** — the landmark has a name, asserted by finding it through its
  role, and exactly one item, the last, carries `aria-current="page"`, asserted in the
  markup.

## Demo

`./demo.html` opens from disk with no server and no build step. It shows a short trail
and a long one, whose last name has no spaces to break at.

Look for: the slanted separators, the focus ring when tabbing, and the long trail
wrapping instead of scrolling when the window is narrow.
