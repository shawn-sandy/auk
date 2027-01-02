# Pagination reference

Pagination is a named landmark with a previous link, an ordered list of page numbers
and a next link. Each is a plain link to a real address, so there is no script.

## Contract

| Field | Value |
| --- | --- |
| Element | `<nav>` root; `<a>` previous; `<ol>` list; `<a>` link; `<li>` gap; `<a>` next |
| Role | implicit `navigation` root; implicit `link` previous; implicit `list` list; implicit `link` link; implicit `listitem` gap; implicit `link` next |
| Props | root: `aria-label` — string — required; previous: `href` — string — required; previous: `rel` — `"prev"` — required; link: `href` — string — required; link: `aria-current` — `"page"` — absent; next: `href` — string — required; next: `rel` — `"next"` — required |
| Slots | `none` |
| Variants | `none` |
| Behaviour | `none` |
| WCAG | 1.4.1 Use of Color; 2.4.7 Focus Visible; 2.5.3 Label in Name; 2.5.8 Target Size (Minimum); 4.1.2 Name, Role, Value |

## Structure

The first page has no previous link and the last has no next link. They are left out
rather than dimmed: a link that goes nowhere is one more stop for a keyboard. A list
that fits on one page gets no pagination at all.

Which numbers to skip is the project's decision. Each run of skipped numbers is one
`data-part="gap"` item, and it is text, not a link.

The label names what is being paged, in the page's language. Two on one page, above
and below a list, each need their own label.

```html
<!-- In the middle of a long range. -->
<nav class="auk-pagination" aria-label="Result pages">
  <a data-part="previous" href="?page=5" rel="prev">Previous</a>
  <ol data-part="list">
    <li><a data-part="link" href="?page=1">1</a></li>
    <li data-part="gap">&#8230;</li>
    <li><a data-part="link" href="?page=5">5</a></li>
    <li><a data-part="link" href="?page=6" aria-current="page">6</a></li>
    <li><a data-part="link" href="?page=7">7</a></li>
    <li data-part="gap">&#8230;</li>
    <li><a data-part="link" href="?page=20">20</a></li>
  </ol>
  <a data-part="next" href="?page=7" rel="next">Next</a>
</nav>

<!-- On the first page there is no previous link. -->
<nav class="auk-pagination" aria-label="Article pages">
  <ol data-part="list">
    <li><a data-part="link" href="?page=1" aria-current="page">1</a></li>
    <li><a data-part="link" href="?page=2">2</a></li>
    <li><a data-part="link" href="?page=3">3</a></li>
  </ol>
  <a data-part="next" href="?page=2" rel="next">Next</a>
</nav>
```

## Styles

Qualifiers: parts `previous`, `list`, `link`, `gap`, `next`; variants none; states `current`, `focus`.

The current page has a border, a heavier weight and no underline; every other link is
underlined. That is three differences besides colour, and the underline and the border
both survive a high-contrast setting that replaces every colour.

The text and link colours are inherited, so the numbers suit a light or a dark page
before anyone themes them. A project's own link colour,
written outside any layer, wins over the inherited one, which is usually what it wants.

The row wraps when it runs out of width, so a narrow screen never scrolls sideways.

The block declares the `auk` cascade layer, so a rule written outside any layer wins
over it whatever its order or specificity. A project's own reset and base rules must
therefore sit in a layer declared before `auk`, for example `@layer reset, auk;`, with
`auk` ahead of the project's utility layers; an unlayered reset outranks the component
and strips its padding. Set a `--auk-pagination-*` property on `:root` for every
instance, on an ancestor for one region, or on the element itself for one instance.

```css
@layer auk {
  .auk-pagination,
  .auk-pagination > [data-part="list"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--auk-pagination-gap, 0.25rem);
  }

  .auk-pagination {
    color: var(--auk-pagination-color, inherit);
  }

  .auk-pagination > [data-part="list"] {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .auk-pagination a {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    min-inline-size: var(--auk-pagination-min-size, max(44px, 2.75rem));
    min-block-size: var(--auk-pagination-min-size, max(44px, 2.75rem));
    padding-inline: var(--auk-pagination-padding-inline, 0.5rem);
    border-radius: var(--auk-pagination-radius, 0.375rem);
    color: var(--auk-pagination-link-color, inherit);
    text-decoration-line: underline;
  }

  .auk-pagination a[aria-current="page"] {
    border: var(--auk-pagination-current-border-width, 2px) solid var(--auk-pagination-current-border-color, currentColor);
    font-weight: var(--auk-pagination-current-font-weight, 700);
    text-decoration-line: none;
  }

  .auk-pagination a:focus-visible {
    outline: var(--auk-pagination-focus-width, 4px) solid var(--auk-pagination-focus-color, currentColor);
    outline-offset: var(--auk-pagination-focus-offset, -2px);
  }

  .auk-pagination [data-part="gap"] {
    padding-inline: var(--auk-pagination-gap-padding-inline, 0.25rem);
  }
}
```

## Behaviour

No JavaScript.

A project that loads the next page in place still needs these addresses on the links,
so each page can be opened, shared and reached when the script fails.

## Accessibility

**Keyboard**

| Key | Result |
| --- | --- |
| `Tab` | Moves through the links in order. Gaps are text, so they are skipped. |
| `Enter` on a link | Opens that page. |

**ARIA**

- `aria-label` names the landmark, so a reader knows what the numbers belong to.
- `aria-current="page"` marks the page being shown.

The links carry no `aria-label`. The landmark already says what the numbers are, and
a name that differs from the visible text breaks voice control.

`rel="prev"` and `rel="next"` describe the links to software. They add nothing to what
a screen reader says.

**Focus management**

The component never moves focus.

**WCAG 2.2 AA criteria claimed**

- **1.4.1 Use of Color** — the current page differs by border, weight and underline,
  asserted from computed styles against a link that is not current.
- **2.4.7 Focus Visible** — a link draws an outline on keyboard focus, asserted by
  tabbing to it and reading the computed outline.
- **2.5.3 Label in Name** — each link's accessible name is its visible text, asserted
  for every link in the demo.
- **2.5.8 Target Size (Minimum)** — every link is at least 24 by 24 CSS pixels,
  asserted from its box, at the default root font size and a smaller one.
- **4.1.2 Name, Role, Value** — the landmark has a name and exactly one link is exposed
  as the current page, asserted against the accessibility tree.

## Demo

`./demo.html` opens from disk with no server and no build step. It shows a first page,
a page in the middle of a long range, and a last page.

Look for: the missing previous and next links at the ends, the gaps between distant
numbers, and the border and weight on the current page.
