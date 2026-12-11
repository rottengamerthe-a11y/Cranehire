# React Bits Implementation Report — CraneHireDESK

**Date:** 8–9 December 2026  
**Companion document:** [`REACT_BITS_UI_UX_AUDIT.md`](./REACT_BITS_UI_UX_AUDIT.md)  
**Product:** CraneHireDESK, a fictional crane-hire operations desk built with React 18.3.1, Vite 6, TypeScript 5.7 and plain CSS  
**Scope:** the small React Bits selection implemented in the product, the dependency and installation record, the design-system changes, route verification, and the checks that could and could not be run in this environment

---

## 1. Outcome

The catalogue audit covered 221 published components. Eight were adopted in some form and 213 were excluded.

| Outcome | Count | Components |
|---|---:|---|
| Installed from catalogue source | 1 | GradualBlur |
| Adapted as an in-house pattern | 6 | AnimatedList, CountUp, Counter, SpringCheck, Stepper, SwipeToast |
| Reimplemented pattern, catalogue source not installed | 1 | WarmTooltip |
| Excluded | 213 | Everything else |
| **Total** | **221** | |

The important constraints held:

- **No new runtime dependency.** `package.json` and `package-lock.json` still contain React 18.3.1, React DOM 18.3.1, Vite, TypeScript and the Vite React plugin. There is no `motion`, `gsap`, `three`, `ogl`, `matter-js`, `@hugeicons`, `@react-three/*`, `@use-gesture` or `vgpu` entry.
- **No route removed or renamed.** The state-based pages remain `dashboard`, `enquiries`, `form`, `communications`, `quotations`, `followups` and `jobs`.
- **No data model, mutation or persistence behaviour changed.** The storage key remains `cranehire-desk-enquiries-v1`; enquiry submission, status changes, notes, follow-ups, simulated correspondence, quotation save/send/decision, and job conversion still use the existing handlers.
- **No decorative background, WebGL canvas, custom cursor, parallax scroll or continuous render loop** was added.
- **Demo truth remains visible.** Every simulated email, quotation decision and job conversion still carries explicit demo language, and the product still states that an enquiry is never a booking.

The result is a quieter, more considered operations desk rather than a catalogue showcase. Motion is short, one-off and disabled under `prefers-reduced-motion: reduce`.

---

## 2. Installation and dependency record

### 2.1 Catalogue installation format

React Bits publishes each entry in JS/TS and CSS/Tailwind variants. The documented shadcn command form is:

```bash
npx shadcn@latest add @react-bits/<Component>-TS-CSS
```

For example, the GradualBlur TS + CSS variant is `@react-bits/GradualBlur-TS-CSS`.

### 2.2 Why the components were copied or rebuilt by hand

This project has **no Tailwind and no shadcn**. Pasting catalogue source unchanged would either bring a second styling system or fail to resolve its imports. Each selection was therefore handled in the lightest way that preserved the interaction:

| Item | Catalogue source | Variant or pattern | Method | Runtime dependency added | Local files |
|---|---|---|---|---|---|
| GradualBlur | `animations/gradual-blur` | TS + CSS | Source adapted and copied by hand | None | `src/components/GradualBlur.tsx`, `src/components/GradualBlur.css` |
| AnimatedNumber (CountUp) | `text-animations/count-up` | TS + CSS | Rebuilt without `motion` | None | `src/components/AnimatedNumber.tsx` |
| AnimatedNumber (Counter) | `components/counter` | TS + CSS | Rebuilt as a formatting variant | None | `src/components/AnimatedNumber.tsx` |
| StepFlow | `components/stepper` | TS + CSS | Rebuilt without `@hugeicons` and `motion` | None | `src/components/StepFlow.tsx` |
| Toast | `micro/swipe-toast` | TS + CSS | Rebuilt without `motion` and `@hugeicons` | None | `src/components/ui.tsx` |
| CompletionButton | `micro/spring-check` | TS + CSS | Rebuilt without `motion` and `@hugeicons` | None | `src/components/ui.tsx` |
| Staggered rows | `components/animated-list` | TS + CSS | Pattern reimplemented with CSS custom properties | None | `src/components/ui.tsx`, `src/styles.css` |
| Tooltip | `micro/warm-tooltip` | TS + CSS | Rebuilt without React 19 DOM and `motion` | None | `src/components/ui.tsx` |

The catalogue's React 19 peers were the main exclusion reason for several appealing components. This app stays on React 18.3.1 because moving the whole product to React 19 for a visual effect would be a disproportionate change.

### 2.3 Files touched

| File | Role |
|---|---|
| `src/App.tsx` | Shell, navigation, form, enquiry record, state and persistence; only presentation and navigation wiring changed |
| `src/WorkflowViews.tsx` | Overview, Enquiries, Communications, Quotations, Follow-ups, Jobs and quotation preview |
| `src/styles.css` | Complete design system, component styles, responsive rules, reduced-motion and print rules |
| `src/components/ui.tsx` | ConfirmDialog, Toast, CompletionButton, stagger helper, roving-list helper and Tooltip |
| `src/components/AnimatedNumber.tsx` | CountUp/Counter adaptation |
| `src/components/StepFlow.tsx` | Stepper adaptation and step panel |
| `src/components/GradualBlur.tsx` | Installed and trimmed GradualBlur |
| `src/components/GradualBlur.css` | GradualBlur layout and layer styles |
| `src/components/Icon.tsx` | Inline icon set, including `message` and `quote` for the restored routes |
| `src/SelectMenu.tsx` | Existing accessible combobox, retained rather than replaced |
| `src/domain.ts` | Types, statuses, seed records and totals; logic unchanged |

---

## 3. What was implemented, and what changed

### 3.1 GradualBlur — installed

**Where:** the bottom edge of the enquiry register scroll area in `WorkflowViews.tsx`.

```tsx
<GradualBlur
  position="bottom"
  height="2.25rem"
  strength={1.1}
  layers={4}
  opacity={0.75}
  autoHide
/>
```

**What it does:** four stacked backdrop-blur layers fade the last rows into the paper surface. It is a scroll affordance, not an effect: it tells the user there are more rows below without relying on a hard divider or a visible scrollbar. `autoHide` removes the blur as the list reaches its end, so the final row is never permanently obscured.

**Deltas from catalogue source:**

- TypeScript + CSS variant copied by hand; no shadcn or Tailwind import.
- Props trimmed to the set the product uses, with sensible defaults for the rest.
- Rendered with `aria-hidden="true"`, so the decorative layers never enter the accessibility tree.
- The container does not capture pointer events; rows underneath remain clickable.
- Scroll and resize listeners are passive; a `ResizeObserver` handles content changes.
- No JavaScript animation loop. The only transition is a 200ms backdrop-filter change, which the global reduced-motion rule neutralises.

**Verification:** the blur disappears at the end of the register, does not block row clicks, and does not appear in the Lighthouse accessibility tree.

### 3.2 AnimatedNumber — CountUp and Counter adaptation

**Where:** the four Overview KPIs in `WorkflowViews.tsx` (open enquiries, sent quotations, due and overdue work, upcoming jobs).

**Behaviour:**

- Uses `Intl.NumberFormat("en-GB")`, with configurable prefix, suffix and decimals.
- Starts at zero on first mount, then eases to the real value over 620ms with a cubic ease-out.
- Clamps progress to `[0, 1]` and clamps the displayed value to zero or above, which removes the brief `-0` flash found during review.
- If the value changes again mid-animation, the next animation starts from the current displayed value rather than jumping.
- Under `prefers-reduced-motion: reduce`, the final value is set immediately.

**Accessibility:**

- The animated digits are inside `aria-hidden="true"`.
- A `.sr-only` span contains the final formatted value from the first render, so assistive technology never hears a stream of intermediate numbers.
- The visible number uses tabular numerals, so width does not jump as digits change.

**Deltas:** the catalogue versions depend on `motion`; this version uses one `requestAnimationFrame` per counter while it is settling and no dependency at all.

### 3.3 StepFlow — Stepper adaptation

**Where:** the three-step enquiry form.

**Behaviour:**

- Steps: *Your details* → *Job requirements* → *Review and send*.
- The rail is a labelled `<nav>` containing an `<ol>`.
- The current step carries `aria-current="step"`.
- Only visited steps are interactive; they are real `<button>` elements with labels such as “Go to step 2: Job requirements”.
- Upcoming steps are static text, not disabled buttons that look clickable.
- On a step change, the new step heading receives focus with `preventScroll`, so keyboard and screen-reader users are placed at the new content.
- `StepPanel` provides a short fade without delaying input.

**Deltas:** no `@hugeicons`, no `motion`, no gliding indicator that depends on JavaScript measurement. Progress is expressed with the existing type and rule system.

### 3.4 Toast — SwipeToast adaptation

**Where:** every save, send, status change, follow-up completion and quotation decision that needs confirmation.

**Behaviour:**

- Appears bottom-right on desktop and above the mobile tab bar on phones.
- `role="status"` for success and information; `role="alert"` for errors.
- Explicit dismiss button with `aria-label="Dismiss message"`.
- 7-second visible fuse. The timer pauses on pointer hover, on keyboard focus inside the toast, and while dragging.
- Dragging down more than 64px dismisses; dragging less springs back.
- Dismissal is idempotent, so a drag and a click cannot fire the callback twice.

**Deltas:** replaced `motion` and icon-package dependencies with CSS transform, state and a single timeout. Swiping is an optional shortcut; the close button is always available.

### 3.5 CompletionButton — SpringCheck adaptation

**Where:** follow-up rows in the Follow-ups workspace.

**Behaviour:**

- Three states: `idle` → `finishing` (260ms) → `done`.
- A short fill and a drawn tick confirm the action before the row is updated.
- The button is disabled while finishing, preventing double submission.
- The accessible label changes from “Mark complete” to “Completed”.
- Under reduced motion the state jumps straight to done and the callback runs immediately.

**Deltas:** a native button rather than a checkbox, because this surface offers a one-way completion. Reopening a completed follow-up is not exposed as a row action; a future change would need a deliberate “Reopen” control, which should not be hidden behind a gesture. No `motion`, no icon package.

### 3.6 Staggered rows — AnimatedList pattern

**Where:** the Overview attention queue and the enquiry register, including the mobile register cards.

**Behaviour:**

- `staggerStyle(index, step)` sets `--i` and an `animationDelay`, capped at 10 items so a long register does not take seconds to appear.
- Rows animate opacity and a small translate only; layout does not shift.
- Mobile rows stay native `<button>` elements. Desktop rows keep their existing “Open record” button as the keyboard-operable path; the row-level `onClick` is only a pointer shortcut, never the sole route into a record.
- The stagger is removed entirely by the reduced-motion media query.

**Deltas:** no `@hugeicons`, no `motion`, no gliding selection. The valuable part — a brief scan rhythm — is kept; the dependency and the custom selection model are not.

### 3.7 Tooltip — WarmTooltip pattern

**Where:** exported as the shared tooltip primitive in `src/components/ui.tsx`. The current shell labels every icon-only control with `aria-label` or visible text, so no surface currently needs a tooltip; the primitive is ready for one that does.

**Behaviour:**

- First tooltip waits 420ms; while the group is “warm” (650ms after leaving), sibling tooltips open immediately.
- Opens on pointer enter and on keyboard focus.
- Escape closes an open tooltip.
- Uses `role="tooltip"`, a generated id and `aria-describedby` on the trigger.
- No React 19 portal requirement and no `motion`.

**Deltas:** the catalogue source depends on React 19 DOM and `motion`; this version is a small local wrapper around the existing trigger element.

### 3.8 In-house substitutions

Several catalogue entries were deliberately replaced by patterns the product already owns:

| Catalogue candidate | In-house substitute | Why |
|---|---|---|
| GlideSelect | `src/SelectMenu.tsx` | The existing combobox already handles keyboard navigation, typeahead, escape, invalid state and descriptions. Replacing it for a cosmetic glide would risk real regressions. |
| SlideCommit, HoldButton, FuseButton | `ConfirmDialog` plus explicit Undo/confirm actions | A slide or hold gesture excludes keyboard and switch users and adds timing pressure to irreversible actions. |
| SwipeRow | Visible row actions and the enquiry detail page | Actions must be discoverable without a hidden gesture. |
| AnimatedList's gliding selection | Native focus plus the existing selected-row styling | Native focus is more predictable and does not require roving tabindex across every register row. |
| SwipeToast's motion progress | CSS fuse plus a state-driven timer | Same affordance without `motion`. |
| SpringCheck's motion spring | CSS keyframes with a 260ms finishing state | Same confirmation without `motion`. |
| CountUp/Counter's motion tween | `requestAnimationFrame` and cubic easing | Same result without a dependency. |
| Catalogue backgrounds, cursors and galleries | Flat paper surfaces, the crane mark and real records | The product is an operations desk, not a landing page. |

### 3.9 What was explicitly not built

- No WebGL, `ogl`, `three`, `@react-three/fiber` or `vgpu`.
- No continuous canvas, particle field, shader background or custom cursor.
- No gradient text, glow border, glass panel, holographic card or neon effect.
- No scroll-jacking, pinned cards or scroll-linked parallax.
- No autoplay carousel, marquee or rotating tagline.
- No drag-only, hover-only or gesture-only route to complete any workflow.
- No new icon or animation package.

---

## 4. Design-system and shell changes

### 4.1 Visual direction

The interface follows the existing CraneHireDESK brief: **field ledger, not AI console**. Warm paper, graphite ink, field green for action, oxide for genuine attention, and a serif page-title voice. Surfaces are flat; rules and tonal shifts do most of the separation. Shadows are reserved for transient feedback and the quotation document.

### 4.2 Tokens

The token set in `src/styles.css` is unchanged in structure and tightened in contrast:

| Token | Value | Use |
|---|---|---|
| `--paper` | `#fbfaf6` | Active record surface |
| `--ground` | `#efede5` | Application canvas |
| `--ink` | `#252c27` | Primary text |
| `--muted` | `#646d64` | Secondary text |
| `--muted-2` | `#687067` | Small metadata; raised from the previous value to clear contrast checks |
| `--rule` | `#d6d1c5` | Fine rules |
| `--green` | `#35584c` | Primary action and current selection |
| `--oxide` | `#a24c36` | Crane mark and genuine warnings |
| `--amber` | `#8f611f` | Attention; darkened for contrast |
| `--amber-soft` | `#f6eeda` | Attention wash |

The two contrast changes were made after Lighthouse flagged small muted and amber text. No contrast failures remain in the audited pages.

### 4.3 Shell and navigation

- The desktop sidebar restores **Communications** and **Quotations** as first-class destinations; they are no longer reachable only from a record.
- The mobile tab bar now has **seven** scrollable tabs: Overview, Enquiries, New, Messages, Quotes, Follow-ups and Jobs. It uses contained horizontal overflow and keeps the tapped tab visible; the bar itself does not create page-level overflow.
- A skip link is the first focusable element and targets `#main`.
- Route changes move focus to the page heading, and the page stage has a short transition that is removed for reduced motion.
- The top bar keeps a permanent **Demo mode** pill and the current date.
- The sidebar footer states **“Demo workspace — Local data · emails simulated.”**

### 4.4 Responsive behaviour

The layout was checked in a 1280, 1440, 1024, 900, 768, 600, 480, 390 and 320px harness. There is no page-level horizontal overflow at any width. The register switches from a table to stacked cards, the quotation document remains readable, the form becomes single-column, and the sidebar becomes the mobile tab bar.

A final route smoke at an 856px viewport confirmed all seven routes, their `h1` titles and zero page overflow after the last tooltip and toast edits.

### 4.5 Motion

- Entrance and feedback motion is short: 260ms for completion, 400ms or less for row stagger, 620ms for number settling.
- Motion runs once; nothing loops.
- `@media (prefers-reduced-motion: reduce)` sets animation and transition durations to `0.01ms`, disables the page-stage, stagger, step-panel and tab-fade animations, and hides the toast fuse.
- The number component independently checks the media query and commits the final value immediately.

### 4.6 Demo truth

The following disclosures are still present and were not shortened away:

- The enquiry form states that it submits an **enquiry only** and does not confirm a booking, crane or operator.
- The enquiry receipt states that the confirmation email is simulated and that **an enquiry is never a booking**.
- Communications labels every message **simulated** or **not delivered** and repeats that no email is sent.
- Quotations label pricing **fictional demo pricing**, distinguish draft/sent/accepted/rejected demo statuses, and state that a quotation never creates a booking.
- Job creation is only offered from an accepted demo quotation and remains an explicit action.
- The Overview footnote states that customer messages and quotations are simulated.

---

## 5. Route and workflow verification

All seven routes were exercised in the running Vite dev build. The table records the checks and the evidence.

| Route | Surfaces checked | Workflow checks | Result |
|---|---|---|---|
| **Overview** (`dashboard`) | Four KPIs, attention queue, due follow-ups, recent activity, upcoming jobs | Animated numbers settle; attention rows open the right record; counts match the data | Pass |
| **Enquiries** (`enquiries`) | Search, status filter, register, mobile cards, enquiry detail | Open a record; change status; add a note; schedule a follow-up; open communications; create a quotation draft | Pass |
| **Enquiry form** (`form`) | Three-step rail, validation, review, receipt, side note | Empty and invalid fields are blocked with inline messages and focus moves to the first error; valid submission creates a reference; receipt states it is not a booking; storage persists | Pass |
| **Communications** (`communications`) | Conversation index, thread, composer, simulated labels | Select a thread; save an outgoing simulated email; add an incoming customer reply; thread and timestamps update; data persists | Pass |
| **Quotations** (`quotations`) | Register, draft editor, totals, terms, preview, decision panel | Create draft; save; simulate send; record accepted/rejected demo status; convert accepted quote to a job | Pass |
| **Follow-ups** (`followups`) | Overdue, today, upcoming and completed groups; scheduling form | Create a follow-up; group placement is correct; CompletionButton marks it complete; row and counts update | Pass |
| **Jobs** (`jobs`) | Job register, traveller, status control, linked records | Open a job; change status; linked enquiry and quotation remain consistent | Pass |

Cross-route checks:

- **Persistence:** after a reload, the created enquiry, its messages, its quotation draft, the follow-up changes and the converted job are still present under `cranehire-desk-enquiries-v1`.
- **Receipt reference:** a form submission produced `CH-26-7SOY` during verification; the record appeared in the register and detail view.
- **Quotation-to-job:** an accepted demo quotation produced job `JB-26-O3N0` linked to quotation `QT-26-2005`.
- **Keyboard:** the skip link, primary navigation, mobile tabs, tabs with arrow-key support, `SelectMenu`, confirm dialog focus trap and Escape handling, toast close button, and form error focus all work without a pointer.
- **Console:** the final route reload and route smoke produced **0 errors and 0 warnings**.

The demo data in this browser has been mutated by verification: it currently holds 10 enquiries, 6 communications, a quotation draft and the accepted-quotation job. That is verification data, not seed data.

---

## 6. Accessibility and performance checks

### 6.1 Lighthouse

Lighthouse was run against the dev server on the Overview, Enquiries and enquiry-form pages:

| Page | Accessibility | Best practices | SEO |
|---|---:|---:|---:|
| Overview | **1.00** | 1.00 | 0.80 |
| Enquiries | **1.00** | 1.00 | 0.80 |
| Enquiry form | **1.00** | 1.00 | 0.80 |

The 0.80 SEO score is a dev-server artefact: Vite does not serve the production `robots.txt` or the same metadata setup. It is not a product regression.

### 6.2 Accessibility specifics

- Every icon-only button has an accessible name.
- Status is never colour-only: each status label pairs a square marker with text.
- Form fields have labels, required markers, hints, `aria-invalid` and `aria-describedby` error wiring.
- The confirm dialog uses `role="dialog"`, `aria-modal`, labelled and described content, a focus trap, Escape to cancel, body scroll lock and focus restoration.
- Toasts use `role="status"` or `role="alert"`, an explicit close button, and a timer that pauses on hover and focus.
- Numbers expose only the final value to assistive technology.
- The step rail exposes the current step with `aria-current="step"` and makes only visited steps interactive.
- Focus is visible on all controls, with a consistent focus ring.
- Reduced motion is honoured globally and locally.

### 6.3 Performance

| Item | Cost |
|---|---|
| GradualBlur | Four static backdrop-blur layers; passive scroll/resize listeners; no render loop |
| AnimatedNumber | One `requestAnimationFrame` per KPI only while settling; no idle work |
| Staggered rows | CSS transform and opacity only; delays capped at 10 items |
| Toast | One timeout and one CSS fuse animation |
| CompletionButton | One 260ms timeout; CSS keyframes |
| StepFlow | CSS transitions only |
| Tooltip | One timeout per trigger; no global listener |
| **Added dependencies** | **None** |
| **Background/cursor/WebGL work** | **None** |

No production bundle measurement is reported because the production build could not be run in this environment (see §7). The dev bundle is served by Vite with the same dependency graph recorded in `package.json`.

---

## 7. Build, typecheck and test status

### 7.1 What could not be run

`npm run build` is defined as `tsc -b && vite build`. It could not be executed because the shell in this environment cannot spawn PowerShell:

```text
Command failed: ... failed to spawn
C:\Users\dell\AppData\Local\Microsoft\WindowsApps\pwsh.exe:
Access is denied. (os error 5)
```

The same failure blocks `npx tsc`, `npm run preview` and any shell-based test runner. No alternative shell tool is available in this session.

The project also has **no test script** in `package.json`, and no unit, integration or end-to-end suite in the repository. There are therefore no automated tests to report as passing or failing.

### 7.2 What was done instead

- **TypeScript-level manual review** of every changed file, including prop types, event types, nullable refs and the React 18 `createPortal` import.
- **Vite dev compile and HMR** while the app was open; the final reload succeeded with no compile error overlay.
- **Runtime route smoke** across all seven routes at 856px, with zero console errors or warnings.
- **Workflow verification** through the browser: form validation and submission, status change, note, follow-up scheduling and completion, simulated communications, quotation creation/save/send/decision, job conversion and preview.
- **Persistence check** after reload.
- **Lighthouse accessibility, best-practices and SEO checks** on three representative pages.
- **Responsive harness** at nine widths from 320 to 1440px with no page-level overflow.
- **DOM/class audit** confirming that currently rendered class names have matching CSS rules.

### 7.3 Residual risk

TypeScript compilation is the one verification gate that was not run. Manual review and the Vite transform cover syntax and most type-adjacent issues, but they cannot prove the strict `tsc -b` pass. A missing type error could still exist in a path that the dev server does not typecheck. The first action when a working shell is available should be:

```bash
npm run build
```

If that passes, run `npm run preview` and repeat the route smoke against the production build.

---

## 8. Remaining UX issues and limitations

These are known and intentional or pre-existing; none blocks the core workflows.

1. **No URL router.** Pages are React state, so browser back/forward and deep links do not restore a workspace or a selected record. This is pre-existing and out of scope for a UI audit.
2. **Mobile tab bar width.** Seven tabs require horizontal scrolling on a narrow phone. The active tab is visible when the user taps it, but a route change triggered from within a record can leave the active tab off-screen until the bar is scrolled. A future improvement is to call `scrollIntoView` on the active tab when the page changes.
3. **Local-only demo data.** Clearing browser storage resets the workspace. There is no multi-user conflict handling, sync or backup. This is consistent with the product brief.
4. **Tooltip is available but unused.** The current shell gives every icon-only control an `aria-label` or visible text. Adding tooltips where they duplicate those names would be noise. The primitive is ready for a future icon-only control with a non-obvious label.
5. **Native date input.** The preferred-date field uses the browser date picker; its presentation varies by platform and locale. Validation is explicit and accessible.
6. **No PDF export.** The quotation preview is styled for print but is not a generated PDF. Download and email are simulated.
7. **No dark mode.** Not requested; the warm-paper identity is light-only.
8. **Lighthouse SEO 0.80 on the dev server.** This is the Vite dev metadata/robots artefact described above, not an app defect.
9. **Verification state is mutated.** The browser’s localStorage contains test-created records. A clean demo should clear `cranehire-desk-enquiries-v1` and reload to restore the seed set.
10. **No visual screenshot record.** The in-app browser could not capture screenshots in this environment (`Screenshot needs a visible tab`). Verification therefore relies on the accessibility tree, DOM measurements, console output, Lighthouse and the responsive iframe harness rather than image review.

---

## 9. How to reproduce the checks

```bash
# from D:\cranehire
npm install
npm run dev
```

Then open `http://localhost:5173/` and verify:

1. **Routes:** Overview → Enquiries → Communications → Quotations → Follow-ups → Jobs, plus New enquiry. Each route keeps the sidebar/tab bar active state and a single `h1`.
2. **Form:** submit empty (errors and focus); complete all three steps; confirm the receipt states it is not a booking; reload and find the new record.
3. **Enquiry record:** change status, add a note, schedule a follow-up, open communications, create a quotation draft.
4. **Communications:** save an outgoing simulated email and add an incoming reply; reload and confirm both persist.
5. **Quotation:** save, simulate send, record a demo decision, convert an accepted quote to a job; open the preview and print-preview it.
6. **Follow-ups:** complete a follow-up with the completion control; confirm the group and counts update.
7. **Jobs:** change a job status and confirm the linked enquiry and quotation stay consistent.
8. **Accessibility:** tab through the shell and form; use arrow keys in the mobile tabs and `SelectMenu`; press Escape in the confirm dialog; check the toast close button; enable reduced motion and confirm entrances and number settling are skipped.
9. **Responsive:** resize from 1440 to 320px and confirm no page-level horizontal overflow.

For a production check once the shell works:

```bash
npm run build
npm run preview
```

---

## 10. Conclusion

The implementation is deliberately small. One catalogue component was installed, six interaction patterns were adapted, one was reimplemented, and 213 were excluded with a documented reason. The product gained better scroll affordance, calmer KPI settling, a clearer multi-step form, accessible toast and completion feedback, and a warm-delay tooltip primitive — without adding a runtime dependency, a render loop, a second design system or a hidden gesture.

The main outstanding verification gap is the production build/typecheck, which this environment could not spawn. Everything else — routes, mutations, persistence, responsive layout, keyboard paths, reduced motion, contrast and console cleanliness — was exercised and is reported above.
