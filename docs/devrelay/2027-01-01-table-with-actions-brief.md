---
status: approved
created: 2027-01-01
updated: 2027-01-02
repo: shawn-sandy/auk
due: 2027-02-15
issue: https://github.com/shawn-sandy/auk/issues/93
priority: Medium
difficulty: Medium
artifact: bd780a6b-7569-4c42-8cae-557dcf0aabdb
published: 32cd6460e31c
---

# Implementation brief: Table with row actions

**View:** [published page](https://claude.ai/artifact/QPzaz2VGMTKcy7zZUD2Cv6)

**Issue:** [#93](https://github.com/shawn-sandy/auk/issues/93)

**Goal:** Give agents an accessible table whose rows can be acted on, built from Auk's small components, so projects stop writing one by hand.

**In short:**

- **In:** a status label, a table for simple facts or for rows with actions, and the row actions themselves: buttons, a "More" popover and a delete confirmation.
- **Out for now:** sorting, row selection and editing inside cells.
- **How:** plain HTML with no script of its own. It reuses Auk's button, popover, dialog, alert and pagination.
- **When:** release 1.1, after the form components. Due Monday, February 15, 2027.
- **Decision:** approved by Shawn on January 2, 2027. Starting the build, and each merge, still needs its own yes.

**Scope:** Three pull requests, in this order, each following `/new-component`. The details of each part follow the approval line.

- **`ui-badge`:** a short status label.
- **`ui-table`:** the table, with its narrow-screen, empty and loading behavior.
- **Row actions in `ui-table`:** the button group, the "More" popover and the delete confirmation.

**Constraints:**

- HTML first: if something needs more than HTML can do, it is left out. No ARIA grid and no `init` function.
- Auk is public. Examples use made-up people and `example.com` addresses.
- Nothing from this brief merges until 1.0.0 is released. Names freeze at 1.0, the release candidate is due January 11, 2027, and new skills are allowed in 1.1.
- The four pull requests for #81 (86 to 89) and the focus ring fix (92) are merged, so build from a `main` that has them. The forms work edits the same shared files, so tables and forms are never built at the same time.
- Focus rings follow pull request 92: 4px wide, and at least 3:1 on a light page and on a dark page. This covers the table wrapper and every row action.
- Every recommendation here stands, as approved.

**Developer handoff:**

Before merging:

- [ ] In Safari with VoiceOver, open the table demo at full and phone width. It is announced as a table with its headers, each button names its row, and a delete's result is spoken.
- [ ] OK the names and options listed in each pull request.
- [ ] Say whether to run the evaluation sweep for the two skills. It costs model calls, and a component counts as done only with a recorded result.

**Acceptance criteria:** Each is a browser test unless it says otherwise, and covers that part's full test list below.

- [ ] `ui-badge` passes its test list: words present, readable contrast, no live region (1.4.1, 1.4.3).
- [ ] `ui-table` is exposed as a named table with column headers when filled, empty, loading and failed, and with a row header on every data row. Every table element keeps its native `display` at 1280 and 320 pixels (1.3.1).
- [ ] At 320 pixels the page does not scroll sideways, the arrow keys scroll the table, and Tab reaches every action with its focus ring in view. The wrapper and every row action draw the 4px ring at 3:1 or better on a light page and on a dark page (1.4.10, 1.4.11, 2.1.1, 2.4.7, 2.4.11).
- [ ] Every action, including those inside "More", works by keyboard and has a unique name that starts with its visible text and includes its row, even when two rows share a name (2.1.1, 2.5.3, 2.5.8, 4.1.2).
- [ ] Delete passes its test list: the dialog names the chosen row, only that row goes, and focus and the announcement are right after success, failure, cancel and a slow reply (2.4.3, 4.1.3).
- [ ] Reuse: a test loads the button's styles from `ui-button`'s reference, changes one value there, and sees every row action change together with a standalone button. `ui-table`'s own styles contain no button rules.

**Verification:** Use a sample project that already has Auk's button, popover, dialog and alert. Ask an agent with Auk installed for a people table with a status, four actions and delete.

1. Confirm it reused the project's components instead of writing new ones.
2. Open the page at 320 pixels and use only the keyboard: open "More", cancel one delete, then delete every row and read the empty message.
3. Ask again in an empty project. It writes plain buttons and says so.

**Delivery:** Three pull requests. Each passes `npm run check`, has three evaluation scenarios per new skill, rebuilds the generated files and lists every name it adds. Each merge needs Shawn's own yes.

**Approval:** Approved by Shawn on 2027-01-02, with the due date moved to February 15, 2027. Nothing merges before 1.0.0 is released, and the build needs its own go-ahead.

**Details, part by part.** Everything above is the decision; the rest is for whoever builds it.

**Which parts are needed**

- **Button, popover, dialog, alert:** Reuse. Auk ships them.
- **Page numbers:** Reuse `ui-pagination`. Auk ships it, merged for #81.
- **Status label:** New component, `ui-badge`. Cards and lists need it too.
- **Table:** New component, `ui-table`. Auk has none.
- **Action group, empty, loading and failed states:** Parts of `ui-table`. They mean nothing outside a table.
- **Checkbox, select and other controls:** Forms brief. One brief each, as Shawn decided.

Two hand-built tables in Foundations, a public project, show the need: people with actions, and opening hours. Neither has a caption, and removing a person has no confirmation.

**Part 1: `ui-badge`**

- **Purpose:** Shows a row's or item's status in a word or two, such as "Active" or "Invited".
- **Element:** `<span class="auk-badge">` holding plain text.
- **Options:** `data-variant`: `info`, `success`, `warning` or `error`, the same names as `ui-alert`. Neutral when absent.
- **States:** None. It is not clickable. A label that does something is a button or a link.
- **Custom properties:** `--auk-badge-` with `color`, `bg`, `border-color`, `border-width`, `radius`, `padding-block`, `padding-inline`, `font-size`, `font-weight`; each variant adds its own `color`, `bg` and `border-color`.
- **Reuses:** The same theme roles as `ui-alert`, so both match a brand.
- **Accessibility:** The words carry the meaning, never color alone. Never `role="status"`, which would announce it.
- **Tests:** Each variant's words are in the accessibility tree; contrast is at least 4.5:1; no live region; the border still shows in forced colors; long text wraps at 320 pixels.

**Part 2: `ui-table`**

- **Purpose:** Shows facts or records that are compared across rows and columns. Not for page layout or a plain list.
- **Element:** `<div class="auk-table">` around a native `table`, `caption`, `thead` and `tbody`, with `th scope="col"` and `th scope="row"`.
- **Options:** On the wrapper: `id`, `role="region"`, `aria-labelledby` pointing at the caption, and `tabindex="0"`. Used together, or not at all.
- **Parts:** `data-part`: `actions`, `empty`, `loading`, `failed`.
- **Custom properties:** `--auk-table-` with `color`, `bg`, `border-color`, `border-width`, `cell-padding-block`, `cell-padding-inline`, `header-color`, `header-bg`, `header-font-weight`, `caption-font-size`, `caption-font-weight`, `actions-gap`, `focus-color`, `focus-width`, `focus-offset`, `focus-shadow-color`.
- **Script:** None.

**Simple facts table,** such as opening hours: caption, headers and text. If it always fits at 320 pixels, leave out the four wrapper attributes, so there is no needless Tab stop. When a heading introduces the table, put that heading inside the caption rather than saying it twice.

**Table with actions:** always has the four wrapper attributes, even when it fits, because focus goes to the wrapper after a delete.

**Narrow screens:** text wraps first, then the wrapper scrolls sideways. The page never does. Rows are not turned into cards. Never change the CSS `display` of a table element; lay out buttons in a `div` inside the cell. Some browsers have dropped a table's meaning when its `display` changes. Chromium, tested on January 1, 2027, keeps it, so an accessibility-tree test in Chromium cannot catch the mistake. The test reads the styles instead.

**Focus ring:** the same one `ui-button` has on `main`, a dark 4px ring inside a white 4px one. One of the two always shows, whatever the page color.

- **Wrapper:** draws both rings itself. One ring in the text color is not enough: the table can have its own background, so a white table with black text on a black page would get a black ring on black.
- **Buttons in a row:** the rings come from `ui-button`, and `ui-table` adds no ring rule for them.
- **Links in a row:** `ui-button` does not style links, so `ui-table` draws the same two rings on a link in the actions cell.
- **Inside "More" and the dialog:** `ui-popover` and `ui-dialog` already draw the 4px ring on their own background.
- **Room:** the wrapper scrolls, so it cuts off anything past its edge. Leave at least 8px around each button for both rings.
- **Test:** add the wrapper, a row button, a row link, "More", an action inside "More" and the dialog's buttons to `tests/e2e/focus-rings.spec.ts`. It measures 3:1 on every side on a light page, on a dark page and in forced colors. Add one case: a white table on a dark page.

**Empty, loading and failed states**

- **Empty:** Headers stay. One full-width cell says "No people yet", with an add button if there is one. After a filter, it says nothing matched. Announced: read as part of the table.
- **First load:** The same cell says "Loading people". Announced: `ui-alert`, polite.
- **Reload:** Old rows stay until the new ones arrive. Announced: `ui-alert`, polite.
- **Failed load:** The same cell says what failed, with a "Try again" button. Old rows stay if there are any. Announced: `ui-alert`, error.

**Pagination:** in, by reuse. `ui-pagination` goes after the wrapper, never inside it, with its own label such as "People pages". It appears only when there is more than one page. Deleting the last row of a later page leads to the page before; that is the project's job, and the reference says so.

**Tests:** the second and third acceptance criteria, the simple table without a Tab stop, the focus ring tests above, and no accessibility violations found by axe in any state.

**Part 3: row actions**

**Buttons.** The last column has a visible "Actions" header. Each action is a `ui-button`; one that opens another page is a link.

- **Name:** the visible word, then the row: `aria-label="Edit Sam Lee"`. When two rows share a name, add what tells them apart: "Edit Sam Lee, sam@example.com". The row's own header shows the same detail.
- **How many:** up to three stay visible. With four or more, show the most used one, "More" and Delete.
- **Size:** `ui-button` already meets the target size.

**"More".** A `ui-popover` per row, titled "More actions for Sam Lee", holding ordinary buttons or links. It is not an ARIA menu, which would need arrow-key script. The project runs `initPopover` for each one, and again for rows added later.

**Delete stays outside "More".** In a Chromium test, opening the dialog from inside a popover closed the popover, and cancelling left keyboard focus nowhere.

**Delete confirmation.** One `ui-dialog` serves the whole table. The wiring belongs to the project; the demo shows a working copy and the reference explains it.

1. Pressing Delete remembers that row by its id and puts its name in the title: "Delete Sam Lee?" Focus starts on "Keep".
2. Confirming marks the button `aria-disabled="true"`, and the dialog stays open until the reply. The attribute alone blocks nothing: as `ui-button` requires, the click handler calls `event.preventDefault()` and returns while it is set, so only one request is sent. Clear it when the reply arrives, because the next delete uses the same button.
3. **Success:** remove the row, then close. Focus goes to the wrapper through `data-dialog-fallback`. The other order lost focus in the same test.
4. **Failure:** close and keep the row. Focus returns to its Delete button.
5. **Cancelled or closed:** focus returns to the Delete button. If the reply still removes the row later, move focus to the wrapper only if it was in that row.
6. Write the result to `ui-alert` after the dialog closes. While it is open, the page behind it is silent.

**Tests for delete and "More"**

- **Delete the second of three rows:** The dialog names it, and only it is removed.
- **Two rows with the same name:** The right one is removed.
- **Cancel, Escape and a press outside:** Nothing is removed; focus is back on that Delete button.
- **Confirm pressed twice:** One request is sent.
- **Server refuses:** The row stays and the error is announced.
- **Dialog closed during a slow reply:** Focus is not lost when the row goes.
- **Last row deleted:** The empty message shows and focus is on the wrapper.
- **"More" opened and closed with Escape:** `aria-expanded` is right and focus is back on "More", also in a row added later.

**Sorting and selection**

- **Sorting:** Out. It needs script or a page reload. Later: a `ui-button` in the header and `aria-sort` on that header.
- **Row selection:** Out. It needs the forms brief's checkbox, and script for "select all" and a count. Later: its own brief, once that checkbox has merged.
- **Edit in a cell:** Out. It needs form controls. Later: after the forms brief.
- **Sticky headers or columns:** Out. They can hide the focused control on a small screen. Later: only if a project asks.

Each can be added later as a minor release without breaking existing tables.

**Build order**

1. **Pull requests for #81, and the focus ring fix.** Done: 86 to 89 and 92 are merged.
2. **Form components.** Needs first: their own brief approved.
3. **`ui-badge`.** Needs first: 1.0.0 released.
4. **`ui-table`.** Needs first: `ui-badge` for its demo. `ui-pagination`, for its page numbers, is merged.
5. **Row actions.** Needs first: `ui-table`.
6. **Row selection, later.** Needs first: the forms checkbox and `ui-table`.

**Forms go first** because row selection waits on their checkbox, and the people table in Foundations already has a form control in every row. This first version needs nothing from forms. If the forms brief has no pull request open one week after 1.0.0 is released, the table goes first.

**About the date:** February 15 works only if 1.0.0 is out by January 25 and the form components move on time. That leaves three weeks for the rest of forms and then the three table pull requests. Older briefs also name February 8 for 1.0.0; that would leave one week, which is not enough.

- **If 1.0.0 slips:** the table date moves first, by the same number of days. Nothing merges early to save it.
- **If forms have not started:** forms move first. With no forms pull request open one week after 1.0.0 (February 1, if it ships on January 25), the table goes ahead of them and keeps its date.
- **If forms have started but run late:** the table date moves, because the two are never built at the same time.

**Risks**

- **The wrong row is deleted:** The dialog names the row, the id is remembered, and a test checks both.
- **Tests pass in Chromium while Safari loses the table:** The style check, and the VoiceOver task before merging.
- **Demos hide broken reuse, because each holds a hand-copied button style:** The reuse test reads `ui-button`'s own reference instead.
- **An agent picks another skill, or none (#70, #72):** Distinctive words come first in each description, and evaluations cover a near miss: a plain list for `ui-table`, an alert for `ui-badge`.
- **The table grows into a data grid:** The out list above. Anything new needs its own approval.

**Also out of scope:** any change to Foundations, resizing or reordering columns, export, and very long lists that load while scrolling.
