---
status: draft
created: 2027-01-01
updated: 2027-01-01
repo: shawn-sandy/auk
priority: Medium
difficulty: High
artifact: 9fc99790-1a33-454e-a457-62474948a091
published: 3879c9907a48
---

# Implementation brief: Form components, built one by one

**View:** [published page](https://claude.ai/artifact/LjQtHTXP4kjdBdYyqjTZSx)

**Goal:** Give Auk accessible form parts that agents build once and reuse, each tested alone. Auk has no form skill today, so projects write these by hand, as the [Foundations contact form](https://github.com/shnfoundation/foundations/blob/main/src/features/contact/ContactForm.astro) does.

**In short:** Auk gets seven form components: input, textarea, checkbox, radio, select, a field that wraps any of them, and a fieldset that groups fields. A whole form is a worked example, not an eighth component. All of it is plain HTML and CSS with no script. Nothing here delays 1.0, and the proposed due date is January 29, 2027. **One decision for Shawn: approve this brief as written, or say what to change.**

**Scope:**

- **Five controls:** `ui-textarea`, `ui-input`, `ui-checkbox`, `ui-radio` and `ui-select`. Each is one native element that works alone with a plain `<label>`.
- **`ui-field`:** one label, hint, error and control, tied together.
- **`ui-fieldset`:** a set of fields under one name, with its own hint and error.
- **A form example with an error summary**, shipped inside `ui-field`.

**Constraints:**

**Decisions**

Shawn settled the first three on January 1, 2027. The rest are recommendations, and approving the brief accepts them.

- **Separate components?** Settled: yes, for input, textarea, checkbox, radio and field. Reuse is the focus.
- **One input or many?** Settled: one, changed by its native `type`. The types share one look and one set of states.
- **Script?** Settled: none. What HTML cannot do is skipped. HTML first.
- **Select?** A component. Its element, keys and options differ from an input's.
- **Group?** A component, `ui-fieldset`. A radio set needs a name that no single label can give. Auk has nothing for it: `ui-box` already sends that case to a fieldset.
- **Whole form?** An example, not a skill. It arranges parts and has no states of its own. A skill would compete with every control ([#70](https://github.com/shawn-sandy/auk/issues/70), [#72](https://github.com/shawn-sandy/auk/issues/72)).
- **Error summary?** Part of that example. It is a heading and links, and only makes sense on a whole form.
- **Where does the example live?** `skills/ui-field/references/form-example.md`, linked from the introduction of `docs/recipes.md`. `npx skills add` installs skills, not `docs/`, so an agent could not follow a pointer there.
- **A new project without the controls?** When the request is for a whole form, build the controls it needs first, then the field. For one field on its own, today's rule stands: plain HTML, and say so. **This is a narrow exception** to the rule Shawn approved on December 19, 2026, that a missing component is not built first. Without it, a new project gets a styled field around unstyled controls.

**How the parts fit**

Level 1 is the control, level 2 the field, level 3 the fieldset, and level 4 the form example. Each level uses the one below and repeats none of it.

- **Ties:** the label points at the control with `for`. The control's `aria-describedby` lists the hint, then the error when there is one.
- **Order in the page:** label, hint, error, control, so a phone keyboard or autofill list does not cover the message. For a checkbox or radio the control comes first, its label beside it, with hint and error below.
- **Radio sets:** the options share one `name`. Each is an inline field inside one fieldset with `role="radiogroup"`, and the legend asks the question.
- **Checkbox sets:** each option is an inline field inside a plain fieldset.
- **One look:** textarea, input and select each ship their own styles, because the contract makes every component stand alone. A test holds their shared defaults equal.

**States**

- **Required:** Native `required`, and the word "required" in the visible label or legend. In a radio set it goes on the radios. "Choose at least one" checkbox sets cannot use it, because it would demand every box: the legend says it, and the server checks it.
- **Invalid, found by the browser:** The browser's own check stops the submit, moves to the control and shows its message. The control's look follows `:user-invalid`, so nothing looks wrong before someone has typed.
- **Invalid, found by the server:** `aria-invalid="true"` on the control, a text error in the field, and the typed values kept. The error is left out of the page until it is real. A hidden one would still be read aloud.
- **Invalid set:** The fieldset's `aria-describedby` names the error. `aria-invalid` goes on the fieldset only when it is a `radiogroup`. ARIA supports it there, and not on a plain group or a single radio. In a checkbox set it may go on the boxes.
- **Disabled:** Native `disabled`, on a control or on a whole fieldset. Styles follow `:disabled`, not the attribute, so a control inside a disabled fieldset looks disabled too. This differs from `ui-button`, which uses `aria-disabled` to stay reachable.
- **Read-only:** Native `readonly`, on the textarea and the input types that support it. Checkbox, radio, select and file do not support it, so the value is shown as text instead.

No state is shown by color alone: an invalid control also gets a thicker border, and the error starts with the word "Error".

**The components**

The class, parts, variants, slots and custom properties below are proposed names, frozen once they ship in 1.0 or later. None has an `init` function. Each pull request lists its final set. The WCAG numbers are what its tests must prove; the tests are under Acceptance criteria.

**1. `ui-textarea`**

- **Purpose:** Text that runs over several lines: a message, a comment.
- **Element:** `<textarea class="auk-textarea">`, no parts.
- **Options:** `name`, `id`, `rows`, `required`, `minlength`, `maxlength`, `autocomplete`, `readonly`, `disabled`, `aria-invalid`, `aria-describedby`.
- **States:** Focus, invalid, disabled, read-only.
- **Theming:** `--auk-textarea-` with `color`, `bg`, `border-color`, `border-width`, `radius`, `padding-block`, `padding-inline`, the font set, `focus-*`, `invalid-*`, `disabled-*`, `readonly-bg`.
- **Notes:** It resizes downward only, so it cannot push the page sideways. Growing with the text and character counters are out.
- **WCAG:** 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.4.7, 4.1.2.
- **Reuses:** Nothing. It is the smallest part, and sets the look that input and select match.

**2. `ui-input`**

- **Purpose:** One line of text, a number, a date or a file.
- **Element:** `<input class="auk-input">`, no parts.
- **Options:** `type` (always written out), then the textarea's options without `rows`, plus `inputmode`, `pattern`, `min`, `max`, `step`, `accept` and `multiple` where the type uses them.
- **States:** As textarea.
- **Theming:** As textarea, as `--auk-input-*`, plus `min-size`, and `file-button-*` for the file picker's button.
- **Notes:** The type does the work: there is no `data-variant` that repeats it. Text is at least 16 pixels by default, because iPhones zoom the page on smaller fields.
- **WCAG:** 1.3.5, 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.4.7, 2.5.8, 3.3.1, 3.3.8, 4.1.2.
- **Reuses:** The textarea's defaults, held equal by a test.

Every native input type:

- **`text` (in):** Ordinary keyboard. Codes and card numbers add `inputmode="numeric"`. Autocomplete: by purpose: `name`, `one-time-code`. Browser's check: length, `pattern`.
- **`email` (in):** Email keyboard. Autocomplete: `email`. Browser's check: email format.
- **`tel` (in):** Phone keypad. Autocomplete: `tel`. Browser's check: none, as formats differ by country. Use `pattern`.
- **`url` (in):** URL keyboard. Autocomplete: `url`. Browser's check: a full address, with `https://`.
- **`search` (in):** Search key, and a clear button in some browsers. Autocomplete: usually none. Browser's check: length, `pattern`.
- **`password` (in):** Hidden text. Paste and password managers always work. Autocomplete: `current-password`, `new-password`. Browser's check: length, `pattern`.
- **`number` (in):** Number keypad, arrow keys, step buttons. Amounts only, never codes. Autocomplete: rarely. Browser's check: `min`, `max`, `step`.
- **`date` (in):** The browser's date picker and arrow keys. Autocomplete: `bday` for a birth date. Browser's check: `min`, `max`, `step`.
- **`time`, `datetime-local` (in):** The browser's picker and arrow keys. Autocomplete: none. Browser's check: `min`, `max`, `step`.
- **`file` (in):** The browser's own button. `accept` and `multiple`. Autocomplete: none. Browser's check: `required` only. The choice is lost after a failed submit.
- **`range` (out):** It does not show the chosen number without script. Use `number`.
- **`color` (out):** The picker differs by browser and shows no text value.
- **`month`, `week` (out):** Safari and Firefox on desktop show a plain text box. Use `date`, or two selects.
- **`checkbox`, `radio` (out):** Their own components.
- **`submit`, `reset`, `button`, `image` (out):** `ui-button`.
- **`hidden` (out):** Nothing to see or use. Plain HTML.

Out of the file type: a drop area, a preview and progress. Out of the password type: a show button. All need script.

**3. `ui-checkbox`**

- **Purpose:** One yes or no, or any number of choices from a list.
- **Element:** `<input type="checkbox" class="auk-checkbox">`, no parts.
- **Options:** `name`, `id`, `value`, `checked`, `required`, `disabled`, `aria-invalid`, `aria-describedby`.
- **States:** Checked, focus, invalid, disabled.
- **Theming:** `--auk-checkbox-` with `size`, `accent-color`, `focus-*`, `invalid-*`.
- **Notes:** The browser draws the box, colored with `accent-color`. The box is at least 24 by 24 pixels. Part-checked needs script, and a switch is a different control, so both are out.
- **WCAG:** 1.4.11, 2.1.1, 2.4.7, 2.5.8, 4.1.2.
- **Reuses:** Nothing.

**4. `ui-radio`**

- **Purpose:** One choice from a few, all in view.
- **Element:** `<input type="radio" class="auk-radio">`, no parts.
- **Options:** `name` (required, shared by the set), `id`, `value`, `checked`, `required`, `disabled`, `aria-describedby`.
- **States:** Checked, focus, disabled. Invalid belongs to the set.
- **Theming:** `--auk-radio-` with `size`, `accent-color`, `focus-*`.
- **Notes:** Until `ui-fieldset` ships, the demo wraps the set in a plain `<fieldset>` and `<legend>`.
- **WCAG:** 1.4.11, 2.1.1, 2.4.7, 2.5.8, 4.1.2.
- **Reuses:** The checkbox's size and color defaults, held equal by a test.

**5. `ui-select`**

- **Purpose:** One choice from a closed list too long to show as radios.
- **Element:** `<select class="auk-select">` with native `<option>` and `<optgroup>`, no parts.
- **Options:** `name`, `id`, `required`, `disabled`, `autocomplete`, `aria-invalid`, `aria-describedby`.
- **States:** Focus, invalid, disabled.
- **Theming:** As input, as `--auk-select-*`, without `readonly-bg` and `file-button-*`.
- **Notes:** The browser draws the arrow and the open list. A required select starts on an empty option. `multiple` is out because it is hard to use by keyboard and touch: use a checkbox set.
- **WCAG:** 1.3.5, 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.4.7, 2.5.8, 3.3.1, 4.1.2.
- **Reuses:** The input's defaults, held equal by a test.

**6. `ui-field`**

- **Purpose:** One question: its label, help, error and control.
- **Element:** `<div class="auk-field">`.
- **Parts:** `label` (a `<label>`), `hint`, `error`. The control sits in `data-slot="control"`.
- **Options:** `data-variant`: `stacked` by default, or `inline` for a checkbox or radio. Ids are per instance.
- **States:** With or without a hint, with or without an error.
- **Theming:** `--auk-field-` with `gap`, and color and font for `label`, `hint` and `error`.
- **Notes:** It sets spacing and text only, and has no rule that selects a control.
- **WCAG:** 1.3.1, 1.4.3, 1.4.10, 3.3.1, 3.3.2, 4.1.2.
- **Reuses:** Any one of the five controls.

**7. `ui-fieldset`**

- **Purpose:** Several fields that answer one question or belong together: a radio set, a checkbox set, an address.
- **Element:** `<fieldset class="auk-fieldset">`.
- **Parts:** `legend` (a `<legend>`), `hint`, `error`. The fields sit in `data-slot="fields"`.
- **Options:** `role="radiogroup"` for a radio set, and `aria-invalid` only with it. `aria-describedby`, `disabled`.
- **States:** With or without a hint or error, invalid (radio set), disabled.
- **Theming:** `--auk-fieldset-` with `gap`, `border-*`, `radius`, `padding-*`, and color and font for `legend`, `hint` and `error`.
- **Notes:** It must shrink on narrow screens, which a native fieldset does not do by itself.
- **WCAG:** 1.3.1, 1.4.3, 1.4.10, 3.3.1, 3.3.2, 4.1.2.
- **Reuses:** `ui-field`, and through it the controls.

**8. The form example**

A contact form, from the needs of the Foundations one: name, email, topic, how to reply, message and consent, with `autocomplete` and length limits, and `ui-button` to send. It has two samples, the blank form and the page a server sends back after an error.

The **error summary** tops the returned page: a heading, and one link to each bad control. It uses `ui-box` where the project has it, not `ui-alert`, because an alert must be empty when the page loads. The page title also starts with "Error:", so a screen reader says it first.

The hidden trap field for spam stays the project's own plain HTML.

**Build order**

One pull request each. Each control works without the others; where one is listed as needed, it only sets the look to match.

1. **`ui-textarea`.** Needs: nothing. Release: 1.0 if ready, else 1.1.
2. **`ui-input`.** Needs: textarea, for the matching look. Release: 1.0 if ready, else 1.1.
3. **`ui-checkbox`.** Needs: nothing. Release: 1.1.
4. **`ui-radio`.** Needs: checkbox, for the matching look. Release: 1.1.
5. **`ui-select`.** Needs: input, for the matching look. Release: 1.1.
6. **`ui-field`.** Needs: all five controls. Release: 1.1.
7. **`ui-fieldset`.** Needs: field, checkbox, radio. Release: 1.1.
8. **Form example.** Needs: everything above, `ui-button`, `ui-box`. Release: 1.1.

- **Start:** after pull requests 86 to 89, which edit the same shared files. Recommended: from `main` once they merge. Stacking on 89 is the alternative.
- **1.0:** textarea and input make it only if they merge, with a recorded evaluation, before the January 11, 2027 release candidate. That needs Shawn's yes to an evaluation sweep by January 7. With no answer they go to 1.1, and nothing waits. They are safe to freeze early: their states are native or ARIA attributes, so the field asks them for no new names.
- **The theme switcher ([#77](https://github.com/shawn-sandy/auk/issues/77)) goes first** when both need the same time.
- **Proposed due date:** Friday, January 29, 2027, for all eight pull requests open and green. Merges follow Shawn's yes.

**Triggering**

More skills can make [#70](https://github.com/shawn-sandy/auk/issues/70) and [#72](https://github.com/shawn-sandy/auk/issues/72) worse. Each description opens with its native element and one job, and has "auk" within the first 160 characters, where Codex cuts.

- **`ui-textarea`:** several lines of text. Must not fire for a single line.
- **`ui-input`:** one line of text, a number, date or file. Must not fire for several lines or a list of choices.
- **`ui-checkbox`:** yes or no, or any of a list. Must not fire for exactly one of a list.
- **`ui-radio`:** one of a few, all in view. Must not fire for any of a list or a long list.
- **`ui-select`:** one from a closed list. Must not fire for a menu of actions.
- **`ui-field`:** a label, hint and error around a control, and any request for a whole form. Must not fire for a bare control or an error banner (`ui-alert`).
- **`ui-fieldset`:** one name for a set of fields. Must not fire for a card or panel (`ui-box`).

`ui-field` is the front door for "add a contact form": it names the controls, the fieldset and the example. `ui-alert` and `ui-button` each gain a scenario showing they stay quiet for that request.

**Rules for every pull request**

- `docs/component-spec.md` wins, and `/new-component` is the running order. The exception under Decisions is written into the spec and `ui-compose` in the `ui-field` pull request.
- **Easy to miss in each pull request:** `tests/e2e/overrides.spec.ts` and `tests/unit/eval-discovery.spec.ts` hold hand-written lists, and the first skips a missing component silently. Also update the `ui-compose` and `ui-theme` mapping tables, README, usage guide and changelog. The fieldset's pull request points `ui-box` at it.
- **Demos:** the dialog's demo carries a hand-copied button style, so a change to the button never reaches it. The field and fieldset demos must take the controls' styles from their references through the demo build, or the reuse check proves nothing.
- **Theme:** a control's border maps to the `border` role, never `divider`, and carries a measured 3:1 floor in the token file.
- **Out of scope:** tables, a form skill, `datalist`, multiple select, switches, part-checked boxes, counters, custom pickers, anything with script, server code, the trap field, and any change to Foundations.

**Risks**

- **Seven more skills crowd out the right one:** Separate jobs above, neighbor scenarios, and a stop: if a sweep shows a skill losing an obvious request it won before, no further part merges until that is fixed.
- **A project binds a faint color to the border role, and controls lose their edge:** The 3:1 floor is in the token file for anyone binding roles. Auk cannot test a project's own colors.
- **Tests run Chromium only, and pickers, files and `accent-color` differ elsewhere:** Shawn's Safari check before merging. Nothing relies on a picker's look.
- **The browser's own error bubble disappears and cannot be styled:** The server's text error in the field stays. Lasting messages without a server need script, so they are out.
- **The shared look drifts between textarea, input and select:** The equal-defaults check.
- **A name frozen in 1.0 turns out wrong:** Only textarea and input can reach 1.0, and they have no parts or variants.

**Sources**

- MDN: [input types](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input), [readonly](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/readonly), [number](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/number), [tel](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/tel), [week](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/week) and [`:user-invalid`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:user-invalid).
- [ARIA in HTML](https://www.w3.org/TR/html-aria/): `radiogroup` is allowed on a fieldset. [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/#radiogroup): `aria-invalid` is supported on `radiogroup` and `checkbox`, not on `radio`.
- Auk: [component spec](https://github.com/shawn-sandy/auk/blob/main/docs/component-spec.md), [build with existing components](https://github.com/shawn-sandy/auk/blob/main/docs/devrelay/2026-12-19-build-with-existing-components-brief.md), [Codex overlap](https://github.com/shawn-sandy/auk/blob/main/docs/devrelay/2026-12-19-codex-overlap-brief.md) and [Foundations components](https://github.com/shawn-sandy/auk/blob/main/docs/devrelay/2026-12-29-foundations-components-brief.md).

**Developer handoff:**

Before starting:

- [ ] Approve the due date, and say if the work should stack on pull request 89 rather than wait for `main`.

Before merging:

- [ ] OK the names listed in each pull request.
- [ ] Say whether to run the evaluation sweep, which costs model calls. Without a recorded result a component is not done, so it waits. For 1.0, the answer is needed by January 7.
- [ ] In Safari with VoiceOver, use the field and fieldset demos and the form example: labels, hints, errors and set names are read, and date, file and checkbox look right.

**Acceptance criteria:** Each component's check is a browser test on its demo with JavaScript off. It also finds zero axe violations, a visible focus ring on every control, and no sideways scroll at 320 pixels.

- [ ] **`ui-textarea`:** Enter adds a line, and the border and focus ring measure at least 3:1 in every state but disabled.
- [ ] **`ui-input`, types:** every type marked In keeps its `type` and matches the others in height, border and font, and a paste into the password type works.
- [ ] **`ui-input`, checks:** a badly formed email stops the submit and takes focus, and every personal-data example has the right `autocomplete`.
- [ ] **`ui-checkbox`:** Space and a click on its label both toggle it, and the box measures at least 24 by 24 pixels.
- [ ] **`ui-radio`:** a set is one Tab stop, arrow keys move the choice, only one is ever chosen, and each measures at least 24 by 24 pixels.
- [ ] **`ui-select`:** the keyboard alone changes the choice, and a required select left on its empty option stops the submit.
- [ ] **`ui-field`:** with each of the five controls, the computed name is the label and the computed description is the hint, then the error. With neither, there is no description.
- [ ] **`ui-fieldset`, sets:** a radio set exposes its legend as the name, its error as the description, and its invalid state. A checkbox set exposes name and error with no `aria-invalid` on the fieldset.
- [ ] **`ui-fieldset`, disabled:** disabling it disables every control inside, and each one looks disabled.
- [ ] **Reuse:** changing one value in the shipped `ui-input` styles changes a lone input and the input inside a field inside a fieldset. The test fails if the field or fieldset styles select a control.
- [ ] **One look:** textarea, input and select have equal computed border, radius, padding, font and colors, and so do checkbox and radio for size and accent color.
- [ ] **Form example, blank:** it can be filled in and sent by keyboard alone, and an empty submit is stopped at the first required control.
- [ ] **Form example, returned:** the typed values are kept, each summary link moves focus to its control, each bad control exposes its error, and fixing them lets the form submit.
- [ ] **Triggering:** the evaluation files hold a scenario for each "must not fire for" above and one whole-form request expecting `ui-field`, and a unit test finds "auk" in the first 160 characters of all seven descriptions.
- [ ] **Every pull request:** `npm run check` passes on it alone.

**Verification:** In an empty folder with Auk installed by `npx skills add`, ask an agent for a contact form with a name, email, topic, reply choice, message and consent box. Check that it built the controls first and put each in a field. Serve the page and, by keyboard only, submit it empty, then with a bad email, then correctly. Open the returned error page and follow each summary link. Change one input style and see the name and email fields change together.

**Delivery:** One pull request per part with its test results, each merged only on Shawn's yes. Evaluation sweeps run only if Shawn asks. This brief's own pull request builds nothing.

**Approval:** Awaiting approval. Approving accepts the recommendations under Decisions and the due date, and opens one public GitHub issue for this brief at Medium priority. It does not merge anything.
