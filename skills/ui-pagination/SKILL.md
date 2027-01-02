---
name: ui-pagination
description: Accessible pagination - page numbers with previous and next links for a list split over several pages. Use for search results or an archive. Not for breadcrumbs or tabs.
license: MIT
---

# Pagination

Numbered links, with previous and next, that move through one list split over several
pages.

## When to use

- Search results, a blog archive or a catalogue with too many items for one page.
- "Split this list up", "show twenty at a time with links to the rest".

## When not to use

- Showing where a page sits in the site. That is `ui-breadcrumbs`.
- Switching between views already on the page. That is `ui-tabs`.
- A button that adds more items to the same page. That is `ui-button`.
- A list that fits on one page. Render no pagination at all.

## Clarify when needed

Use any component description the user provides to infer the current page, the number
of pages and the address of each. If the description, missing props or requirements
leave the address pattern or the page size unknown, ask for it. Which numbers to
leave out of a long range is the project's choice: proceed with the first, the last
and the current page's neighbours, and say so.

## Build it

1. Read `references/ui-pagination.md` for the markup, styles and accessibility
   contract.
2. Copy the Structure block. Keep the `<nav>`, the `<ol>` and the `data-part` names.
3. Leave out the previous link on the first page and the next link on the last. Render
   nothing when there is one page.
4. Copy the Styles block as-is. It needs no custom properties to be defined - every
   value has a literal fallback. Override `--auk-pagination-*` to theme it.
5. In a component-based project, follow `ui-compose`: props from the contract table,
   split only on structure, compose sibling auk components, render alone.
6. Open `references/demo.html` in a browser to check the result behaves the same.

## Non-negotiable

- Every control is a real link with an `href`, so it works without script and opens in
  a new tab.
- Exactly one `aria-current="page"`, and it is shown by more than color.
- No `aria-label` on a link. What a person sees is what they say to a voice control.
- At an end the previous or next link is absent, not a dead or dimmed link.
