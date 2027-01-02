---
name: ui-theme-toggle
description: Accessible light and dark mode button - follows the device until pressed, then remembers the choice. Use for a dark mode switch. Not for choosing brand colors; that is ui-theme.
license: MIT
---

# Theme toggle

One button that turns the dark theme on and off for the whole page, and remembers the
choice.

## When to use

- A dark mode switch in a header or a settings page.
- "Let people pick light or dark", "the site is too bright at night".

## When not to use

- Binding components to a brand, or to a project's dark tokens. That is `ui-theme`.
- Choosing between more than two themes, or offering "follow my device" as a choice. A
  pressed button has two states; use a group of radio buttons.
- Any other button that stays pressed, such as mute or bold.
- A project with no dark colors. Ask for them first: this button never invents them.

## Clarify when needed

Use any component description the user provides to infer where the button goes, its
label and whether the label is visible. If the description, missing props or
requirements leave the dark colors unknown, ask for them before building. If the
project already stores a theme choice, keep its storage key. If the request maps
cleanly onto the contract, proceed and state any assumptions.

## Build it

1. Read `references/ui-theme-toggle.md` for the markup, styles, module and
   accessibility contract.
2. Copy the Structure block, and keep `hidden` on the button: the module removes it.
3. Put the one-line script from the Behaviour section in `<head>`, before any
   stylesheet or `<style>`. Without it a saved choice flashes the wrong theme on every
   load.
4. Copy the Behaviour module and call `initThemeToggle(button)` once per button. In a
   page with its script inline, remove the word `export`. If the storage key is not
   `theme`, change it in both places.
5. Check that the project's dark colors apply under `data-theme="dark"`, and under a
   dark device setting unless `data-theme="light"` is set. The Styles section has the
   shape.
6. The button is `ui-button` where the project has the auk button: keep both classes.
   Where it does not, drop `auk-button`, `data-variant` and `data-icon-only`, and say
   so.
7. Copy the Styles block as-is. Override `--auk-theme-toggle-*` to theme it.
8. In a component-based project, follow `ui-compose`: props from the contract table,
   split only on structure, compose sibling auk components, render alone.
9. Open `references/demo.html` and check the behaviours listed there.

## Non-negotiable

- The label names the dark theme and never changes. `aria-pressed` carries the state;
  changing both says the opposite of what is true.
- A native `<button>`, hidden until the script runs. A visible button that does
  nothing is worse than none.
- Until someone presses it, the page follows the device.
- Only `light` and `dark` are accepted from storage, and blocked storage is not an
  error.
