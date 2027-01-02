# Changelog

All notable changes to auk are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project follows
[semantic versioning](https://semver.org/) from 1.0.0 under the
[stability contract](docs/component-spec.md#10-stability-contract). Before 1.0.0, a
minor release may still change the public surface.

## Unreleased

### Added

- `ui-disclosure`, a component skill for questions and answers that open and close, on
  native `<details>` and `<summary>` with no script.
- `ui-breadcrumbs`, a component skill for a trail of links down to the current page, in
  a named landmark, with separators that are never read aloud and no script.
- `ui-pagination`, a component skill for page numbers with previous and next, as plain
  links with no script.
- `ui-theme-toggle`, a component skill for a light and dark button that follows the
  device until pressed, then remembers the choice.
- `docs/recipes.md`, seven website parts built from auk components and plain HTML: "On
  this page", tags, a site header with a menu, a footer, a hero, a post list and a
  click-to-load video.

### Changed

- Focus rings are easier to see, above all on dark pages, where the button, disclosure
  and tabs rings all but vanished. These shipped defaults changed:
  - Every ring is 4px wide instead of 3px (`--auk-<component>-focus-width`).
  - `--auk-disclosure-focus-color` and `--auk-tabs-focus-color` are `currentColor`
    instead of `#111827`, so the ring follows the text.
  - `--auk-dialog-focus-offset` and `--auk-popover-focus-offset` no longer move the ring
    of an auk button, which keeps its own offset.
  - `--auk-pagination-focus-offset` is `-2px` instead of `2px`, so the wider ring stays
    off the next page number.
  - `--auk-button-focus-offset` is `0px` instead of `2px`, which leaves room for a
    second ring without reaching a neighbouring button.
- The button has a second, white focus ring around its dark one, so one of the two
  stands out on any page. Its colour is the new property
  `--auk-button-focus-shadow-color`, bound to `--auk-role-on-primary`.
- Components build with the auk components the project already has. A skill that
  contains another auk component names it and reuses it; without it, the build writes
  plain HTML and says so, and it flags any existing component it left out. This
  replaces the compose skill's rule of building a missing sibling first.
- `ui-dialog` and `ui-popover`: the header close is an icon-only auk button carrying
  `data-part="close"`. The `auk-dialog-close` class and the close's colour, border,
  radius and font properties are removed; theme the close through `--auk-button-*`.
  `--auk-dialog-close-size` and `--auk-popover-close-size` now size only a close written
  as a plain button, in a project without the auk button.
- `ui-button`, `ui-dialog` and `ui-popover`: the minimum target size falls back to
  `max(44px, 2.75rem)`, so it stays at 44 by 44 pixels when the root font is below
  16px. Dialog and popover now claim 2.5.8 Target Size (Minimum) for their close.

### Fixed

- `ui-dialog`: the React example's `title` prop no longer clashes with the native
  `title` attribute's type.
- The Claude plugin manifest no longer carries a `$schema` key, which plugin sync
  reported as an unrecognized field.

## 0.1.0 - 2026-12-19

### Changed

- Renamed the plugin, marketplace and repository from `agent-ui-skills` 0.4.0 to
  `auk`, and reset the version to 0.1.0. Skills now load as `auk:ui-button` and so on;
  the README explains how to move an existing install (#48).
- The `@claude` workflow now runs only for repository owners, members and
  collaborators (#54).

### Added

- `ui-video-feed`, a workflow skill that builds a latest-videos section with a modal
  player, with YouTube as its first platform reference (#47).

### Fixed

- `ui-video-feed`: one-click play with fullscreen, late covers and a trimmed
  description (#50).
- `ui-dialog`: the dialog stays open on drag release, openers are delegated, and page
  scroll is locked while it is open (#52).
- `ui-tabs`: follows the reading direction in right-to-left layouts and ignores
  nested tab sets (#51).
- `ui-button`: unavailable submits are blocked and pointer feedback is restored (#53).

## 0.x under the name agent-ui-skills

Before the rename, the project shipped as `agent-ui-skills`, from 0.2.0 to 0.4.0.
`docs/evaluations.md` and `docs/vendor-support.md` record runs made against 0.2.0 on
2026-09-02 and against 0.4.0 on 2026-09-04. Those releases have no changelog entries
of their own.
