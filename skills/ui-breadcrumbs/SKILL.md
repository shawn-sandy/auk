---
name: ui-breadcrumbs
description: Accessible breadcrumbs - a trail of links from the home page down to the current page. Use to show where a page sits in a site. Not for the main menu, tabs or page numbers.
license: MIT
---

# Breadcrumbs

A short row of links that shows where the current page sits in a site, from the top
down to the page itself.

## When to use

- A page two or more levels below the home page: a guide in a section, a product in a
  category.
- Visitors arrive from search and need a way up: "show people where they are", "let
  them get back to the category".

## When not to use

- The site's main menu. That is a plain `nav` with a list of links.
- Switching between views of one page. That is `ui-tabs`.
- Moving through a long list split over several pages. That is `ui-pagination`.
- Steps in a form or a checkout. Breadcrumbs show a place in the site, not progress.

## Clarify when needed

Use any component description the user provides to infer the trail, the current page's
name and the landmark's label. If the description, missing props or requirements
leave the parent pages or their addresses unknown, ask for them rather than inventing
links. If the
request maps cleanly onto the contract, proceed and state any assumptions.

## Build it

1. Read `references/ui-breadcrumbs.md` for the markup, styles and accessibility
   contract.
2. Copy the Structure block. Keep the `<nav>`, the `<ol>` and the `data-part` names.
3. Copy the Styles block as-is. It needs no custom properties to be defined - every
   value has a literal fallback. Override `--auk-breadcrumbs-*` to theme it.
4. In a component-based project, follow `ui-compose`: props from the contract table,
   split only on structure, compose sibling auk components, render alone.
5. Open `references/demo.html` in a browser to check the result behaves the same.

## Non-negotiable

- A `<nav>` with an `aria-label`. A page usually has more than one `nav`, and the
  label is what tells them apart.
- Exactly one `aria-current="page"`, on the last item.
- The separators are drawn by the stylesheet. Never type a slash or an arrow into the
  markup, where a screen reader reads it out.
- The links stay underlined, or differ from the current page by something other than
  color.
- No script. Every step above the current page is a real link with an `href`. The
  current page is text, not a link.
