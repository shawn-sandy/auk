# Theme toggle reference

A theme toggle is a native button that turns the dark theme on and off. Until someone
presses it the page follows the device. A press sets `data-theme` on the root element
and saves the choice, and a short script in `<head>` restores it on the next visit.

The project supplies the dark colours. This component decides which theme is on and
says so; it paints nothing but its own button.

## Contract

| Field | Value |
| --- | --- |
| Element | `<button>` root; `<svg>` sun; `<svg>` moon |
| Role | implicit `button` root; `presentation` sun; `presentation` moon |
| Props | root: `aria-pressed` — `"true"` or `"false"` — `"false"`; root: `aria-label` — string — absent, required when there is no visible label; root: `hidden` — boolean attribute — present |
| Slots | `none` |
| Variants | `none` |
| Behaviour | `initThemeToggle(root, { storageKey: 'theme', target: document.documentElement })` — shows the button, keeps `aria-pressed` in step with the theme, and on a press sets `data-theme` on `target` and saves it under `storageKey`; returns a teardown |
| WCAG | 2.1.1 Keyboard; 2.4.7 Focus Visible; 2.5.8 Target Size (Minimum); 4.1.2 Name, Role, Value |

## Structure

The label is the name of the theme the button turns on, and it is the same in both
states. It is either visible text or an `aria-label`, never both. Write it in the
page's language.

`hidden` stays in the markup. The module removes it, so without JavaScript there is no
dead button and the page follows the device. The module also maintains `aria-pressed`.

The button is an auk button. In a project without one, drop the `auk-button` class and
its two `data-` attributes, as the last example does, and this component draws a plain
button itself.

```html
<!-- Icon only: the label is an attribute. -->
<button class="auk-theme-toggle auk-button" type="button" data-variant="secondary" data-icon-only
        aria-label="Dark theme" aria-pressed="false" hidden>
  <svg data-part="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4"></circle>
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path>
  </svg>
  <svg data-part="moon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"></path>
  </svg>
</button>

<!-- In a project without the auk button, with a visible label. -->
<button class="auk-theme-toggle" type="button" aria-pressed="false" hidden>
  <svg data-part="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4"></circle>
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path>
  </svg>
  <svg data-part="moon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"></path>
  </svg>
  Dark theme
</button>
```

## Styles

Qualifiers: parts `sun`, `moon`, `icon`; variants none; states `pressed`, `focus`.

The icon follows `aria-pressed`: a sun while the light theme is on, a moon while the
dark one is. There is one source of truth, so the picture cannot disagree with what is
announced.

The `:not(.auk-button)` rules draw the button only where the project has no auk button.
With one, its size, colours and focus ring come from that component.

`[hidden]` is restated, and marked important, because any rule that gives a button a
`display` would otherwise show it before the script has run.

The page's own dark colours live in the project's stylesheet, in two places that hold
the same values: one for the device setting, one for the saved choice.

    :root { color-scheme: light; --page: #ffffff; }
    @media (prefers-color-scheme: dark) {
      :root:not([data-theme="light"]) { color-scheme: dark; --page: #111827; }
    }
    :root[data-theme="dark"] { color-scheme: dark; --page: #111827; }

The block declares the `auk` cascade layer, so a rule written outside any layer wins
over it whatever its order or specificity. A project's own reset and base rules must
therefore sit in a layer declared before `auk`, for example `@layer reset, auk;`, with
`auk` ahead of the project's utility layers; an unlayered reset outranks the component
and strips its padding. Set a `--auk-theme-toggle-*` property on `:root` for every
instance, on an ancestor for one region, or on the element itself for one instance.

```css
@layer auk {
  .auk-theme-toggle[hidden] {
    display: none !important;
  }

  .auk-theme-toggle:not(.auk-button) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--auk-theme-toggle-gap, 0.5rem);
    min-inline-size: var(--auk-theme-toggle-min-size, max(44px, 2.75rem));
    min-block-size: var(--auk-theme-toggle-min-size, max(44px, 2.75rem));
    padding-inline: var(--auk-theme-toggle-padding-inline, 0.625rem);
    border: var(--auk-theme-toggle-border-width, 1px) solid var(--auk-theme-toggle-border-color, currentColor);
    border-radius: var(--auk-theme-toggle-radius, 0.375rem);
    font: inherit;
    color: var(--auk-theme-toggle-color, inherit);
    background-color: var(--auk-theme-toggle-bg, transparent);
    cursor: pointer;
  }

  .auk-theme-toggle:not(.auk-button):focus-visible {
    outline: var(--auk-theme-toggle-focus-width, 4px) solid var(--auk-theme-toggle-focus-color, currentColor);
    outline-offset: var(--auk-theme-toggle-focus-offset, 2px);
  }

  .auk-theme-toggle > [data-part="sun"],
  .auk-theme-toggle > [data-part="moon"] {
    flex: none;
    inline-size: var(--auk-theme-toggle-icon-size, 1.375rem);
    block-size: var(--auk-theme-toggle-icon-size, 1.375rem);
  }

  .auk-theme-toggle[aria-pressed="true"] > [data-part="sun"],
  .auk-theme-toggle:not([aria-pressed="true"]) > [data-part="moon"] {
    display: none;
  }
}
```

## Behaviour

Two pieces of script share one storage key. This line goes in `<head>`, before any
stylesheet or `<style>`. It runs before the first paint, so a saved choice never
flashes the other theme:

    <script>try{const t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch{}</script>

The module runs the button. The theme lives in one place, `data-theme` on the target,
and every button watches that attribute. Two buttons on a page therefore stay in step,
and so does a button when the page sets the attribute itself. With no `data-theme`, or
a value other than `light` or `dark`, the device decides, and the button follows when
the device changes.

Saving is best effort. Where storage is blocked or full, the choice holds until the
page is closed and nothing throws.

`target` is the element that receives `data-theme`. Leave it alone on an ordinary
page. A page that previews a theme in one region passes that region, so a press never
changes the page around it, with `storageKey: null` so the preview saves nothing and
reads nothing:
`initThemeToggle(button, { target: preview, storageKey: null })`.

The teardown stops listening and hides the button again, because it no longer works.
It leaves the theme as it is.

```js
/**
 * Wire a light and dark button.
 *
 * @param {HTMLButtonElement} root - the button
 * @param {object} [options]
 * @param {string | null} [options.storageKey] - where the choice is saved; the script in
 *   the page head reads the same key. `null` saves and reads nothing. Default `theme`.
 * @param {HTMLElement} [options.target] - the element that receives `data-theme`.
 *   Default the document's root element.
 * @returns {() => void} teardown that removes every listener this added
 */
export function initThemeToggle(root, { storageKey = 'theme', target = document.documentElement } = {}) {
  if (!root) throw new Error('initThemeToggle needs a button');

  const device = window.matchMedia('(prefers-color-scheme: dark)');
  const valid = (theme) => theme === 'light' || theme === 'dark';

  function isDark() {
    const theme = target.getAttribute('data-theme');
    return valid(theme) ? theme === 'dark' : device.matches;
  }

  function sync() {
    root.setAttribute('aria-pressed', String(isDark()));
  }

  function onClick() {
    const theme = isDark() ? 'light' : 'dark';
    target.setAttribute('data-theme', theme);
    sync();
    if (storageKey === null) return;
    try {
      window.localStorage.setItem(storageKey, theme);
    } catch {
      // Storage is blocked or full, so the choice lasts for this page only.
    }
  }

  // The script in the page head has normally done this already. Repeating it keeps the
  // choice, one flash late, on a page that left the script out.
  if (storageKey !== null && !valid(target.getAttribute('data-theme'))) {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (valid(saved)) target.setAttribute('data-theme', saved);
    } catch {
      // Storage is blocked, so there is no saved choice to restore.
    }
  }

  // One watcher per button, on the attribute rather than on the other buttons: whoever
  // changes the theme, every button hears about it.
  const observer = new MutationObserver(sync);
  observer.observe(target, { attributes: true, attributeFilter: ['data-theme'] });
  device.addEventListener('change', sync);
  root.addEventListener('click', onClick);
  sync();
  root.hidden = false;

  return function teardown() {
    observer.disconnect();
    device.removeEventListener('change', sync);
    root.removeEventListener('click', onClick);
    root.hidden = true;
  };
}
```

## Accessibility

**Keyboard**

| Key | Result |
| --- | --- |
| `Tab` | Moves focus to the button. |
| `Enter` / `Space` | Switches the theme. Focus stays on the button. |

**ARIA**

- `aria-pressed` says whether the dark theme is on, including when the device turned it
  on.
- `aria-label` names an icon-only button. Both icons are `aria-hidden="true"`.

The label never changes. A button that reads "Light theme, pressed" while the dark
theme is on says two things that contradict each other.

**Focus management**

The component never moves focus.

**WCAG 2.2 AA criteria claimed**

- **2.1.1 Keyboard** — the button is in the tab order and `Enter` and `Space` both
  switch the theme, asserted by reading `data-theme` after each.
- **2.4.7 Focus Visible** — the button draws an outline on keyboard focus in both
  themes, asserted by tabbing to it and reading the computed outline.
- **2.5.8 Target Size (Minimum)** — the button is at least 24 by 24 CSS pixels with
  and without the auk button, asserted from its box.
- **4.1.2 Name, Role, Value** — the name is the same in both states and the pressed
  state is exposed, asserted against the accessibility tree.

## Demo

`./demo.html` opens from disk with no server and no build step. It shows a plain
button with a visible label, an icon-only auk button, and a third that changes only a
preview box.

Look for: the page following the device before any press, the first two buttons staying
in step, the choice surviving a reload without a flash, the preview leaving the page
alone, and no button at all with JavaScript switched off.
