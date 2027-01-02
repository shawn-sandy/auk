---
status: draft
created: 2027-01-01
updated: 2027-01-02
repo: shawn-sandy/auk
priority: Medium
difficulty: High
artifact: 9fc99790-1a33-454e-a457-62474948a091
published: 19dc76f8b787
---

# Implementation brief: Form components, built one by one

**View:** [published page](https://claude.ai/artifact/LjQtHTXP4kjdBdYyqjTZSx)

**Goal:** Give Auk accessible form parts that agents build once and reuse, each tested alone. Auk has no form skill today, so projects write these by hand, as the [Foundations contact form](https://github.com/shnfoundation/foundations/blob/main/src/features/contact/ContactForm.astro) does.

**In short:** Auk gets seven form components: input, textarea, checkbox, radio, select, a field that wraps any of them, and a fieldset that groups fields. A whole form is a worked example, not an eighth component. All of it is plain HTML and CSS with no script. They reach people in two sets that are each complete, after 1.0 ships. The proposed due date is January 29, 2027. **Shawn decides: the three open questions below, then approve this brief or say what to change.**

**Scope:**

- **Five controls:** `ui-textarea`, `ui-input`, `ui-checkbox`, `ui-radio` and `ui-select`. Each is one native element that works alone with a plain `<label>`.
- **`ui-field`:** one label, hint, error and control, tied together.
- **`ui-fieldset`:** a set of fields under one name, with its own hint and error.
- **A form example with an error summary**, shipped inside `ui-field`.

**Constraints:** What the build must follow: the open questions, the decisions, how each part works, the order, the rules for every pull request and the risks.

**Open questions for Shawn**

1. **Should 1.0 include any form parts?** Recommended: no. Gather the work on a side branch, and merge nothing to `main` until 1.0.0 is released. Anything on `main` when 1.0 is cut is frozen with it, and the field would not yet have tested the names. It also matches the table brief, which merges nothing before 1.0.0. The cost: people wait a few weeks longer.
2. **May an agent build missing form controls first when someone asks for a whole form?** Recommended: yes, within the limits under The one exception. This bends the rule you approved on December 19, 2026, that a missing component is not built first. If no, a new project gets a styled field around plain browser controls, and the agent says so.
3. **Will you pay for evaluation runs as a gate on each set?** Recommended: yes. One sweep of today's skills before the first set, as the baseline, then one before each set merges. Today's 45 scenarios on three models are 135 runs, and each set adds more. If no, the sets can still merge, but nobody will know whether seven more skills made [#70](https://github.com/shawn-sandy/auk/issues/70) and [#72](https://github.com/shawn-sandy/auk/issues/72) worse.

**Decisions**

Shawn settled the first three on January 1, 2027. The rest are recommendations, and approving the brief accepts them.

- **Separate components?** Settled: yes, for input, textarea, checkbox, radio and field. Reuse is the focus.
- **One input or many?** Settled: one, changed by its native `type`. The types share one look and one set of states.
- **Script?** Settled: none. What HTML cannot do is skipped.
- **Select?** A component. Its element, keys and options differ from an input's.
- **Group?** A component, `ui-fieldset`. A radio set needs a name that no single label can give. Auk has nothing for it: `ui-box` already sends that case to a fieldset.
- **Whole form?** An example, not a skill. It arranges parts and has no states of its own. A skill would compete with every control.
- **Error summary?** Part of that example. It is a heading and links, and only makes sense on a whole form.
- **Where does the example live?** `skills/ui-field/references/form-example.md`, linked from the introduction of `docs/recipes.md`. `npx skills add` installs skills, not `docs/`, so an agent could not follow a pointer there.

**The one exception** (question 2)

- **When:** the request is for a form with two or more fields, and the project has no form controls of its own, from Auk or anyone else. A project with its own inputs keeps them, and the field wraps those.
- **What it builds:** only the controls that form needs, then the field, and the fieldset if there is a radio or checkbox set. Nothing else: a missing `ui-button` or `ui-box` stays plain HTML, as today.
- **It says so:** the agent lists what it will build before it starts, and again in its reply.
- **One field on its own,** or a control whose skill is not installed: today's rule stands. Plain HTML, and say so.

**How the parts fit**

Level 1 is the control, level 2 the field, level 3 the fieldset, and level 4 the form example. Each level uses the one below and repeats none of it.

- **Ties:** the label points at the control with `for`. The control's `aria-describedby` lists the hint, then the error when there is one.
- **Order in the page:** label, hint, error, control, so a phone keyboard or autofill list does not cover the message. For a checkbox or radio the control comes first, its label beside it, with hint and error below.
- **Radio sets:** the options share one `name`. Each is an inline field inside one fieldset with `role="radiogroup"`, and the legend asks the question.
- **Checkbox sets:** each option is an inline field inside a plain fieldset.
- **One look:** textarea, input and select each ship their own styles, because the contract makes every component stand alone. A test holds their shared defaults equal.

**States**

- **Required:** Native `required`, and the word "required" in the visible label or legend. In a radio set it goes on the radios. "Choose at least one" checkbox sets cannot use it, because it would demand every box: the legend says it, and the server checks it.
- **Invalid, found by the browser:** The browser's own check stops the submit, moves to the first bad control and shows its message. The control's look follows `:user-invalid`, so nothing looks wrong before someone has typed or tried to send. An empty submit marks every bad control but explains only the first, and that message soon disappears. So each rule must already be readable: "required" in the label, and any format or limit in the hint.
- **Invalid, found by the server:** `aria-invalid="true"` on the control, a text error in the field, and the typed values kept. The error is left out of the page until it is real. A hidden one would still be read aloud. With no script, the error and the invalid state stay until the next submit, even after the value is fixed. So the error describes what was sent, not what is there now.
- **How the two work together:** they never fight, because the browser does not read `aria-invalid`: a returned page can be sent again at once. The server only ever sees what the browser let through, so the error summary appears for things like `name@example`, which a browser accepts as an email, or a message sent too often. It is not for empty fields. With the browser's check off or missing, the same page handles everything.
- **What the server sends back:** typed values, escaped. Never a password, and never a file choice. The example says this beside the code, because a copied form without it is unsafe.
- **Invalid set:** The fieldset's `aria-describedby` names the error. `aria-invalid` goes on the fieldset only when it is a `radiogroup`. ARIA supports it there, and not on a plain group or a single radio. In a checkbox set it may go on the boxes.
- **Disabled:** Native `disabled`, on a control or on a whole fieldset. Styles follow `:disabled`, not the attribute, so a control inside a disabled fieldset looks disabled too. This differs from `ui-button`, which uses `aria-disabled` to stay reachable.
- **Read-only:** Native `readonly`, on the textarea and the input types that support it. Checkbox, radio, select and file do not support it, so the value is shown as text instead.

No state is shown by color alone: an invalid control also gets a thicker border, and a server error starts with the word "Error".

**On light and dark pages**

- **Focus rings** follow the rule merged in pull request 92: 4 pixels thick, and at least 3:1 on a light page, a dark page and in forced colors. Textarea, input and select have their own background, so they use the button's two rings, one dark and one light, with a `focus-shadow-color` property. Checkbox and radio use one ring in the page's text color.
- **Text** in the field and fieldset (label, legend, hint and error) takes the page's text color by default. Auk's red error text measures 6.47:1 on white but only 2.90:1 on the dark test page, so red is a choice for the project, not the default.
- **Control borders** must reach 3:1 on both pages. The gray that the secondary button uses does: 4.83:1 and 3.88:1.

**The components**

The class, parts, variants, slots and custom properties below are proposed names. Treat them as fixed once merged: people get them then, not at the release. None has an `init` function. Each pull request lists its final set. The WCAG numbers are what its tests must prove; the tests are under Acceptance criteria.

**`ui-textarea`**

- **Purpose:** Text that runs over several lines: a message, a comment.
- **Element:** `<textarea class="auk-textarea">`, no parts.
- **Options:** `name`, `id`, `rows`, `required`, `minlength`, `maxlength`, `autocomplete`, `readonly`, `disabled`, `aria-invalid`, `aria-describedby`.
- **States:** Focus, invalid, disabled, read-only.
- **Theming:** `--auk-textarea-` with `color`, `bg`, `border-color`, `border-width`, `radius`, `padding-block`, `padding-inline`, the font set, `focus-*`, `invalid-*`, `disabled-*`, `readonly-bg`.
- **Notes:** It resizes downward only, so it cannot push the page sideways. Growing with the text and character counters are out.
- **WCAG:** 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.4.7, 4.1.2.
- **Reuses:** Nothing. It is the smallest part, and sets the look that input and select match.

**`ui-input`**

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
- **`url` (in):** URL keyboard. Autocomplete: `url`. Browser's check: a full address with its scheme, such as `https://` or `http://`.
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

**`ui-checkbox`**

- **Purpose:** One yes or no, or any number of choices from a list.
- **Element:** `<input type="checkbox" class="auk-checkbox">`, no parts.
- **Options:** `name`, `id`, `value`, `checked`, `required`, `disabled`, `aria-invalid`, `aria-describedby`.
- **States:** Checked, focus, invalid, disabled.
- **Theming:** `--auk-checkbox-` with `size`, `accent-color`, `focus-*`, `invalid-*`.
- **Notes:** The browser draws the box, colored with `accent-color`. The box is at least 24 by 24 pixels. Part-checked needs script, and a switch is a different control, so both are out.
- **WCAG:** 1.4.11, 2.1.1, 2.4.7, 2.5.8, 4.1.2.
- **Reuses:** Nothing.

**`ui-radio`**

- **Purpose:** One choice from a few, all in view.
- **Element:** `<input type="radio" class="auk-radio">`, no parts.
- **Options:** `name` (required, shared by the set), `id`, `value`, `checked`, `required`, `disabled`, `aria-describedby`.
- **States:** Checked, focus, disabled. Invalid belongs to the set.
- **Theming:** `--auk-radio-` with `size`, `accent-color`, `focus-*`.
- **Notes:** Its demo wraps the set in a plain `<fieldset>` and `<legend>`, as it is built before `ui-fieldset`.
- **WCAG:** 1.4.11, 2.1.1, 2.4.7, 2.5.8, 4.1.2.
- **Reuses:** The checkbox's size and color defaults, held equal by a test.

**`ui-select`**

- **Purpose:** One choice from a closed list too long to show as radios.
- **Element:** `<select class="auk-select">` with native `<option>` and `<optgroup>`, no parts.
- **Options:** `name`, `id`, `required`, `disabled`, `autocomplete`, `aria-invalid`, `aria-describedby`.
- **States:** Focus, invalid, disabled.
- **Theming:** As input, as `--auk-select-*`, without `readonly-bg` and `file-button-*`.
- **Notes:** The browser draws the arrow and the open list. A required select starts on an empty option. `multiple` is out because it is hard to use by keyboard and touch: use a checkbox set.
- **WCAG:** 1.3.5, 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.4.7, 2.5.8, 3.3.1, 4.1.2.
- **Reuses:** The input's defaults, held equal by a test.

**`ui-field`**

- **Purpose:** One question: its label, help, error and control.
- **Element:** `<div class="auk-field">`.
- **Parts:** `label` (a `<label>`), `hint`, `error`. The control sits in `data-slot="control"`.
- **Options:** `data-variant`: `stacked` by default, or `inline` for a checkbox or radio. Ids are per instance.
- **States:** With or without a hint, with or without an error.
- **Theming:** `--auk-field-` with `gap`, and color and font for `label`, `hint` and `error`.
- **Notes:** It sets spacing and text only, and has no rule that selects a control.
- **WCAG:** 1.3.1, 1.4.3, 1.4.10, 3.3.1, 3.3.2, 4.1.2.
- **Reuses:** Any one of the five controls.

**`ui-fieldset`**

- **Purpose:** Several fields that answer one question or belong together: a radio set, a checkbox set, an address.
- **Element:** `<fieldset class="auk-fieldset">`.
- **Parts:** `legend` (a `<legend>`), `hint`, `error`. The fields sit in `data-slot="fields"`.
- **Options:** `role="radiogroup"` for a radio set, and `aria-invalid` only with it. `aria-describedby`, `disabled`.
- **States:** With or without a hint or error, invalid (radio set), disabled.
- **Theming:** `--auk-fieldset-` with `gap`, `border-*`, `radius`, `padding-*`, and color and font for `legend`, `hint` and `error`.
- **Notes:** It must shrink on narrow screens, which a native fieldset does not do by itself.
- **WCAG:** 1.3.1, 1.4.3, 1.4.10, 3.3.1, 3.3.2, 4.1.2.
- **Reuses:** `ui-field`, and through it the controls.

**The form example**

A contact form in two samples: the blank form, and the page a server sends back after an error. Set 1 covers what the Foundations form needs: name, email and message, with `autocomplete`, length limits, and `ui-button` to send. Set 2 adds a topic, how to reply, and consent.

The **error summary** tops the returned page: a heading, and one link to each bad control. For a radio or checkbox set, the link goes to the first option, because a link to the fieldset itself moves focus nowhere. It uses `ui-box` where the project has it, not `ui-alert`, because an alert must be empty when the page loads. The page title also starts with "Error:", so a screen reader says it first.

The hidden trap field for spam stays the project's own plain HTML.

**Build order**

One pull request each, into the set's own branch. Each set then merges to `main` as one, so nobody gets half of it.

**Set 1: a text form, for 1.1**

1. **`ui-textarea`.** Needs: nothing.
2. **`ui-input`.** Needs: textarea, for the matching look.
3. **`ui-field`.** Needs: textarea and input. Includes the demo build change below.
4. **Form example**, with name, email and message. Needs: the three above. Uses `ui-button` and `ui-box` where the project has them.

**Set 2: choices, for the release after**

1. **`ui-checkbox`.** Needs: field, which gains its `inline` variant here.
2. **`ui-radio`.** Needs: checkbox, for the matching look.
3. **`ui-select`.** Needs: input, for the matching look.
4. **`ui-fieldset`.** Needs: field, checkbox and radio. Extends the form example.

- **Why two sets:** the plugin installs from `main`. This account's copy picked up new skills with the version still at 0.1.0, and `npx skills add` was recorded installing a `main` commit. So a version number does not decide when people get a part; the merge does. Five controls merged one by one, with no field, would leave people with inputs and no pattern for labels or errors.
- **Why field comes third:** it is not the next smallest, but it makes the first set useful and tests the reuse early.
- **Start:** pull requests 86 to 89 and 92 are merged, so work can start from `main` once this brief is approved and Shawn gives the build its own go-ahead.
- **Releases:** each set gets its version number and changelog entry when it merges, so the version and the contents match.
- **Order with other work:** the theme switcher ([#77](https://github.com/shawn-sandy/auk/issues/77)) goes first when both need the same time. Forms and tables are never built at the same time, as the table brief says. It waits for forms, unless no forms pull request is open one week after 1.0.0.
- **Proposed due date:** Friday, January 29, 2027, for all eight pull requests open and green. Merging to `main` waits for 1.0.0, planned for January 25, and for Shawn's yes. If 1.0.0 slips, only the merges move.

**Triggering**

More skills can make [#70](https://github.com/shawn-sandy/auk/issues/70) and [#72](https://github.com/shawn-sandy/auk/issues/72) worse, and this takes Auk from 13 to 20. Codex gives all skills one shared budget, and cut Auk's descriptions to about 160 characters when there were nine. With 20 the cut may fall earlier. So each new description is at most 160 characters, with "auk", the native element and the one job in the first 100.

- **`ui-textarea`:** several lines of text. Must not fire for a single line.
- **`ui-input`:** a bare single-line control, number, date or file. Must not fire for several lines, a list of choices, or a field with a label and error.
- **`ui-checkbox`:** yes or no, or any of a list. Must not fire for exactly one of a list.
- **`ui-radio`:** one of a few, all in view. Must not fire for any of a list or a long list.
- **`ui-select`:** one from a closed list. Must not fire for a menu of actions.
- **`ui-field`:** a labelled field, such as "add an email field", and any request for a whole form. Must not fire for a bare control or an error banner (`ui-alert`).
- **`ui-fieldset`:** one name for a set of fields. Must not fire for a card or panel (`ui-box`).

`ui-field` is the front door for "add a contact form": it names the controls, the fieldset and the example, and only ones already merged. A control may still load after it; that is the plan working. `ui-button` and `ui-alert` each gain a scenario showing they stay quiet for that request. `ui-alert` also lists "a form has errors" among its uses today, so set 1 narrows that to errors that appear after the page has loaded.

An evaluation shows which skill fired, not what was built: it stops after eight turns and passes if the right skill is called at all. Only the walk under Verification proves that the controls were built, so each set does it once.

**Rules for every pull request**

- `docs/component-spec.md` wins, and `/new-component` is the running order. If question 2 is a yes, the `ui-field` pull request writes the exception into the spec, `ui-compose` and `CLAUDE.md`, which all state the old rule.
- **Easy to miss in each pull request:** `tests/e2e/overrides.spec.ts`, `tests/e2e/focus-rings.spec.ts` and `tests/unit/eval-discovery.spec.ts` hold hand-written lists, and the first two skip a missing component silently. Also update the `ui-compose` and `ui-theme` mapping tables, README, usage guide and changelog. The fieldset's pull request points `ui-box` at it.
- **Demos:** the dialog's demo carries a hand-copied button style, so a change to the button never reaches it. The field and fieldset demos must take the controls' styles from their references, or the reuse check proves nothing. The demo build cannot do that today, since it fills in only a component's own styles. Extending it is part of the `ui-field` pull request, with a failure proof like the other gates.
- **Form example:** its tests read the samples from `form-example.md` itself, as the recipes test does, so the shipped text is what gets tested.
- **Theme:** a control's border maps to the `border` role, never `divider`, and carries a measured 3:1 floor in the token file. `ui-theme` today may bind that role to "the most frequent low-contrast grey" and never reads floors, so the `ui-textarea` pull request adds a rule: a border color below 3:1 is not bound without saying so.
- **Out of scope:** tables, a form skill, `datalist`, multiple select, switches, part-checked boxes, counters, custom pickers, anything with script, server code, the trap field, and any change to Foundations.

**Risks**

- **Seven more skills crowd out the right one:** Separate jobs, quiet scenarios, and the sweeps in question 3. If a sweep shows a skill losing an obvious request that it won in the baseline, the set does not merge until that is fixed. One run per scenario is an observation, not a rate, so a loss is run again before anyone acts on it.
- **Without sweeps, nobody would see it:** Five of today's skills have at least one scenario with no recorded result. A no to question 3 accepts this risk.
- **The exception builds more than someone wanted:** Its limits above, and the list shown before it starts.
- **A project binds a faint color to the border role, and controls lose their edge:** The new `ui-theme` rule. Auk cannot test a project's own colors.
- **A project built a control earlier, and a new one no longer matches:** Updating a skill does not change code already written. The equal-look test covers Auk only, so a changed default is listed in the changelog.
- **Tests run Chromium only, and pickers, files and `accent-color` differ elsewhere:** Shawn's Safari check before each set merges. Nothing relies on a picker's look.
- **The browser's own error message disappears and cannot be styled:** The rule stays readable in the label and hint. Lasting messages for browser-found errors need script, so they are out.
- **The set branches drift from `main`:** They are updated from `main` after each merge there, and each set's final pull request runs every check again.

**Sources**

- MDN: [input types](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input), [readonly](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/readonly), [number](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/number), [tel](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/tel), [week](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/week) and [`:user-invalid`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:user-invalid).
- [ARIA in HTML](https://www.w3.org/TR/html-aria/): `radiogroup` is allowed on a fieldset. [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/#radiogroup): `aria-invalid` is supported on `radiogroup` and `checkbox`, not on `radio`.
- Auk: [component spec](https://github.com/shawn-sandy/auk/blob/main/docs/component-spec.md), [build with existing components](https://github.com/shawn-sandy/auk/blob/main/docs/devrelay/2026-12-19-build-with-existing-components-brief.md), [Codex overlap](https://github.com/shawn-sandy/auk/blob/main/docs/devrelay/2026-12-19-codex-overlap-brief.md), [Foundations components](https://github.com/shawn-sandy/auk/blob/main/docs/devrelay/2026-12-29-foundations-components-brief.md) and the [table brief](https://github.com/shawn-sandy/auk/pull/90).

**Developer handoff:**

Before starting:

- [ ] Answer the three open questions, and confirm the due date.

Before merging:

- [ ] OK the names listed in each pull request.
- [ ] Before each set merges, in Safari with VoiceOver, use its demos and the form example on a light and a dark page: labels, hints, errors and set names are read, and date, file and checkbox look right.

After merge:

- [ ] Publish the release for each set.

**Acceptance criteria:** Each component's check is a browser test on its demo with JavaScript off. It also finds zero axe violations and no sideways scroll at 320 pixels.

- [ ] **Focus rings:** every control has a row in `focus-rings.spec.ts`, and its ring is set to 4 pixels. On a light page, a dark page and in forced colors, at least 3 of those pixels measure 3:1 or more on every side, which is the test's allowance for blurred edges.
- [ ] **Light and dark:** on both pages, text in the field and fieldset measures at least 4.5:1, and the borders of textarea, input and select at least 3:1 in every state but disabled.
- [ ] **`ui-textarea`:** Enter adds a line, and it resizes downward only.
- [ ] **`ui-input`, types:** every type marked In keeps its `type` and matches the others in height, border and font, and a paste into the password type works.
- [ ] **`ui-input`, checks:** a badly formed email stops the submit and takes focus, and every personal-data example has the right `autocomplete`.
- [ ] **`ui-checkbox`:** Space and a click on its label both toggle it, and the box measures at least 24 by 24 pixels.
- [ ] **`ui-radio`:** a set is one Tab stop, arrow keys move the choice, only one is ever chosen, and each measures at least 24 by 24 pixels.
- [ ] **`ui-select`:** the keyboard alone changes the choice, and a required select left on its empty option stops the submit.
- [ ] **`ui-field`:** with each of the five controls, the computed name is the label and the computed description is the hint, then the error. With neither, there is no description. Textarea and input are tested in set 1, and each later control when it is added.
- [ ] **`ui-fieldset`, sets:** a radio set exposes its legend as the name, its error as the description, and its invalid state. A checkbox set exposes name and error with no `aria-invalid` on the fieldset.
- [ ] **`ui-fieldset`, disabled:** disabling it disables every control inside, and each one looks disabled.
- [ ] **Reuse:** changing one value in the shipped `ui-input` styles changes a lone input and the input inside a field inside a fieldset. The test fails if the field or fieldset styles select a control.
- [ ] **One look:** textarea, input and select have equal computed border, radius, padding, font and colors, and so do checkbox and radio for size and accent color.
- [ ] **Form example, blank:** it can be filled in and sent by keyboard alone, and an empty submit is stopped at the first required control.
- [ ] **Form example, returned:** a test server rejects `name@example`, which the browser let through. The page that comes back keeps all three typed values, and its email exposes the error and the invalid state.
- [ ] **Form example, summary:** each link moves focus to its control, or to the first option of a set, and the returned form can be fixed and sent.
- [ ] **Form example, safe:** a value holding HTML comes back as text, and the example states that passwords and files are never sent back.
- [ ] **Triggering:** the evaluation files hold a scenario for each "must not fire for" above and one whole-form request expecting `ui-field`, and a unit test holds all seven descriptions to 160 characters, with "auk" in the first 100.
- [ ] **Every pull request:** `npm run check` passes on it alone, and again on each set's final pull request to `main`.

**Verification:** Once per set, in an empty folder with that set's branch installed, ask an agent for a contact form (set 1: name, email, message; set 2 adds topic, reply choice and consent). Check that it listed and built the controls first, and put each in a field. Serve the page on a light and a dark page and, by keyboard only, submit it empty, then with `name@example`, then correctly. On the returned page, follow each summary link. Change one input style and see every input change. Then repeat in a project that has its own inputs, and check that it kept them.

**Delivery:** Eight pull requests into two set branches, then one per set into `main`, each merged only on Shawn's yes. Evaluation sweeps run only if Shawn says yes to question 3. This brief's own pull request builds nothing.

**Approval:** Awaiting approval. Approving accepts the recommendations under Open questions and Decisions, unless Shawn answers one differently, and the due date. It also opens one public GitHub issue for this brief, at Medium priority. It merges nothing and does not start the build.
