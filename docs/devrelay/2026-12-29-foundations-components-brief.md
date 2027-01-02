---
status: in-progress
created: 2026-12-29
updated: 2027-01-01
repo: shawn-sandy/auk
priority: Medium
difficulty: Medium
branch: feat/foundations-parts
issue: https://github.com/shawn-sandy/auk/issues/81
artifact: 26260db4-e268-4ede-a844-a9afd3ea8a7a
published: 1a6f57133a2a
---

# Implementation brief: Components Foundations had to build by hand

**View:** [published page](https://claude.ai/artifact/5iDzKgSSf3zjXaE3UQjxXK)

**Issue:** [#81](https://github.com/shawn-sandy/auk/issues/81)

**Goal:** Add the parts the Foundations website template built by hand, so agents get them accessible from Auk and Foundations can later drop its own copies.

**Scope:** Build in this order. Each new skill follows `/new-component`.

- **`ui-disclosure`: questions and answers.** Native `<details>` and `<summary>`, no script. Without JavaScript it works as is. The question is plain text in the summary, not a heading, because some browsers drop a heading's role there.
- **`ui-breadcrumbs` and `ui-pagination`.** Plain links, no script. Breadcrumbs is a named `nav` with an ordered list, `aria-current="page"` on the last item, and separators that are not read aloud. Pagination is a named `nav`, `aria-current="page"`, `rel="prev"` and `rel="next"`, previous and next left out at the ends, nothing at all for one page, and a gap item for long ranges. Which numbers to skip is the project's job.
- **`ui-theme-toggle`: the light and dark button.** A native button with a fixed label and `aria-pressed`. It follows the device until pressed, then sets `data-theme` on the root element and remembers it. It uses `ui-button` where the project has it.
- **One recipes page, `docs/recipes.md`.** "On this page", tags, site header with menu, footer, hero, post list and one click-to-load video. Built from Auk parts and plain HTML.

**Constraints:**

- `docs/component-spec.md` wins. Each skill ships its reference, demo, React projection, browser tests, evaluations, and theme mapping rows, with generated files rebuilt.
- Component CSS may not query the device's color setting, so the theme button's icon follows `aria-pressed`, which its script sets.
- The theme button without JavaScript is hidden, and the page follows the device. A short script in `<head>` restores the saved choice before the first paint. A stored value other than `light` or `dark` is ignored, and blocked storage keeps the choice for that page only.
- The project supplies the dark colors. The button never invents them.
- "Theme button" is not the theme switcher (#77), which is a preview page. `ui-theme-toggle` and `ui-theme` both mention dark mode, so each needs an evaluation showing it does not fire for the other.
- Codex cuts descriptions to about 160 characters (#72), so each new one puts its distinctive words first.
- **Timing:** work can start once this brief is approved, one pull request per part in the order above. A part merged with all its checks passing before the January 11, 2027 release candidate ships in 1.0; anything later ships in 1.1. No part delays 1.0. The theme switcher (#77) goes first when both need the same time.
- **Frozen at 1.0:** class names, `data-` attributes, custom properties, `init` functions and their options. Proposed names are `auk-disclosure`, `auk-breadcrumbs`, `auk-pagination`, `auk-theme-toggle` and `initThemeToggle(root, { storageKey: 'theme' })`, returning a teardown. The `<head>` script reads the same key.
- **The switcher's page:** it is built from component code, so it picks up parts merged before its first build. After that, each part's pull request rebuilds it. The theme button writes to the whole document, so on that page it must not take over the page's own theme or the side-by-side view; settle that, and any option it needs, before the button merges. **Settled 2027-01-01:** `initThemeToggle` takes a second option, `target`, the element that receives `data-theme` (the root element by default), and `storageKey: null` saves and reads nothing. The switcher passes each preview as `target` with no storage, so a press changes only that side. The component sheet already does this, with a test.
- **Skill counts:** the first pull request changes "All nine skills ship as stable in 1.0" in `docs/component-spec.md` to name no number. Each one updates the skill list in `tests/unit/eval-discovery.spec.ts`, which otherwise fails, the README and usage guide, and `CHANGELOG.md`, and adds its component to `tests/e2e/overrides.spec.ts`, which would otherwise skip it silently.
- A page built from the component code picks new parts up when rebuilt: the component sheet does today. #79 is unaffected.
- Open pull request #80 changes two files in `docs/devrelay/`. Leave them alone.
- **Out of scope:** opening hours, contact details, pictures, and any change to Foundations.

**Foundations swap (later, separate work):** copy the new styles and script into `src/core/ui/auk/`, replace the markup in its breadcrumbs, page numbers, theme button and question files, pass its own words in as labels, keep the storage key `theme` so visitors' choices survive, and run `npm run test:ui`.

**Developer handoff:**

Before merging:

- [ ] In Safari with VoiceOver, open the four demos and the tags recipe: lists are announced as lists, a question says whether it is open, and the theme button says whether it is on. The repository's browser tests run Chromium only.
- [ ] OK the names and options listed in each pull request, before it merges.
- [ ] Say whether to run the evaluation sweep for the new skills; it costs model calls. The contract counts a component as done only with a recorded result, so without one a part waits for 1.1.

**Acceptance criteria:**

- [x] `ui-disclosure`: with JavaScript off, a browser test opens and closes a question with Enter and with Space, sees the open state exposed, and finds zero axe violations (2.1.1, 2.4.7, 4.1.2).
- [x] `ui-breadcrumbs`: a browser test finds the named landmark, exactly one `aria-current="page"`, separators absent from the accessibility tree, and no sideways scroll at 320 pixels (1.3.1, 1.4.10, 4.1.2).
- [x] `ui-pagination`: a browser test finds every link at least 24 by 24 pixels, each name matching its visible text, the current page marked by more than color, and no previous link on page one (1.4.1, 2.5.3, 2.5.8).
- [x] `ui-theme-toggle`: a browser test shows the button following an emulated device change, then a press surviving a reload with `data-theme` set before first paint, the label unchanged, two buttons staying in step, no error with storage blocked, and the button hidden with JavaScript off (2.1.1, 2.5.8, 4.1.2).
- [x] `docs/recipes.md` covers all seven recipes, and each HTML sample passes axe and works with JavaScript off, shown by a test that reads the samples from the page. No video request goes to YouTube before a press.
- [ ] Each pull request passes `npm run check` on its own, with its three evaluation scenarios and a rebuilt component sheet, and lists every name and option 1.0 would freeze.
  Blocked: no pull request exists yet, because the build stops before committing. Each part was checked on its own, added in order to a clean copy of `main`, and passed every gate, with its scenarios and a rebuilt component sheet. Still to do: open the pull requests and list the names and options in each.

**Verification:** Ask an agent with Auk installed to add a questions section, breadcrumbs, page numbers and a light and dark button to a plain HTML page. Open it from disk, use it with the keyboard only, switch the theme, reload, and turn JavaScript off.

**Ran:** 2027-01-01, with a separate agent and a copy of these skills, on a one-file HTML page that already had dark colors. It added all four parts from `ui-disclosure`, `ui-breadcrumbs`, `ui-pagination` and `ui-theme-toggle`. Opened from disk in Chromium, driven by script with the keyboard only: every control took focus with a visible ring, each question opened with Enter and closed with Space, and the button switched the theme with both keys. Dark survived a reload, the page did not scroll sideways at 320 pixels, and axe found nothing in either theme. With JavaScript off the button was gone, the page followed a dark device, and the links and questions still worked. Seen on the way: the question's focus ring has a fixed dark default, nearly invisible on a dark page; the agent noticed and set it from the page's colors. The unclear wording it reported in the new skills is fixed. Not covered: Safari and VoiceOver, and whether the skills fire unprompted, because the agent was told where to find them.

**Delivery:** One pull request per new skill in the order above (breadcrumbs and pagination separately), then one for the recipes, each with test results. Merging and releasing each need your OK. Evaluation sweeps run only if you ask.

**Approval:** Approved by Shawn on 2026-12-29, relayed by the control room, with work to start as soon as possible. Each merge needs its own yes.

**Changes to the list of six:**

- "On this page" and tags become recipes, not skills. Each is a list of links with no states, keys or script, and an agent is likely to write it correctly without help. This is a judgement, not a measured result: the contract's rule is that an evaluation a model passes with no skill is too easy.
- No existing skill can take any of the six. `ui-button` leaves toggle behaviour out of its contract, `ui-theme` is a workflow that binds colors, and `ui-box` does not arrange siblings.
- Recipes get no skill of their own. Another skill adds to the triggering problems in #70 and #72. The cost: an agent reads the page only when pointed to it. `ui-video-feed` stays for feeds and is not changed.

## Sources

- [APG breadcrumb](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/) and [APG button](https://www.w3.org/WAI/ARIA/apg/patterns/button/): a toggle's label must not change with its state.
- [MDN summary](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/summary): the role varies by browser.
- [MDN list-style](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/list-style): Safari drops list meaning for unstyled lists outside `nav`, so the tags recipe adds `role="list"`.
- [GOV.UK pagination](https://design-system.service.gov.uk/components/pagination/) and [WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html).
