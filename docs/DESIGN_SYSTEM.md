# CraneHireDESK design system

**Version:** 2.0  
**Last updated:** 10 December 2026  
**Source of truth:** `src/styles.css`, `src/components/ui.tsx`, `src/components/Icon.tsx` and `DESIGN.md`.

## 1. Direction

**Field ledger, not AI console.**

CraneHireDESK is a fictional crane-hire operations desk. It should feel like a well-kept working record: warm paper, graphite ink, a deep field green for action, oxide for genuine warning, and fine rules instead of boxes inside boxes. The interface is calm, precise and editorial. It is not a dashboard demo, a glass panel or an animated landing page.

Design principles:

1. **Work first.** Navigation, registers, records and decisions lead. Decoration does not.
2. **Quiet surfaces.** Prefer a rule or a tonal shift before a container; reserve shadow for transient layers and the quotation document.
3. **Readable density.** Office software can be dense, but text must remain scannable and touch targets must remain usable.
4. **One accent, earned.** Field green indicates action and current selection. Oxide is reserved for warnings, cancellation and the crane mark.
5. **Motion with a job.** Motion confirms a state change or softens a page transition. It never loops, floats or delays reading.
6. **Truth in the interface.** Demo data, simulated delivery and “an enquiry is never a booking” must remain visible wherever a user could infer a real commitment.

## 2. Colour tokens

All tokens are defined once in `:root` in `src/styles.css`.

| Token | Value | Role |
| --- | --- | --- |
| `--paper` | `#fbfaf6` | Primary record and document surface |
| `--paper-raised` | `#fffef9` | Raised controls and menu surfaces |
| `--ground` | `#efede5` | Application canvas / tonal separation |
| `--canvas` | `#f4f2ec` | Outer page canvas |
| `--ink` | `#252c27` | Primary text |
| `--ink-soft` | `#3d453e` | Secondary text and strong labels |
| `--muted` | `#646d64` | Metadata and supporting copy |
| `--muted-2` | `#687067` | Quiet icons and tertiary detail |
| `--rule` | `#d6d1c5` | Standard border and divider |
| `--rule-soft` | `#e7e2d8` | Subtle internal divider |
| `--green` | `#35584c` | Primary action, current selection |
| `--green-deep` | `#29463d` | Active text on soft green |
| `--green-soft` | `#e3eae2` | Positive / selected wash |
| `--green-wash` | `#f0f4ef` | Hover wash |
| `--oxide` | `#a24c36` | Warning, cancellation, crane mark |
| `--oxide-soft` | `#f4e6e0` | Warning wash |
| `--amber` | `#8f611f` | Pending / attention |
| `--amber-soft` | `#f6eeda` | Pending wash |
| `--blue` | `#3f617d` | Informational and sent states |

Rules:

- Do not introduce a new hue for a status. Use the semantic tokens and pair colour with a readable label and a small marker.
- Do not use oxide as general decoration.
- Do not rely on colour alone. Every status has text.
- Surfaces stay flat by default. A border or background shift comes before a shadow.

## 3. Typography

| Role | Family | Size / weight | Use |
| --- | --- | --- | --- |
| Display | `--font-display` (Iowan Old Style / Palatino / Georgia) | 28–34 px, 500 | Page and customer titles only |
| Section title | `--font-sans` | 15–16 px, 600 | Panel and record section headings |
| Body | `--font-sans` | 13 px, 400, 1.5 line-height | Records, registers, forms |
| Label | `--font-sans` | 11.5–12 px, 560–600 | Field labels, controls, status |
| Reference | `--font-sans` | 10.5–11 px, 600, tabular | Enquiry, quote and job references |
| Micro | `--font-sans` | 9.5–10.5 px, 500–600 | Timestamps, counts, helper text |

Rules:

- Use tabular numerals for money, counts, dates and references.
- References are plain text, not decorative badges.
- Avoid wide letter-spacing and oversized uppercase metadata.
- Keep line length comfortable in record prose; do not stretch a paragraph across the full canvas.
- The serif is for titles, not body copy or controls.

## 4. Spacing, radius and elevation

### Spacing

The working rhythm is based on 4 px, with an 8 px preferred step:

| Token / use | Value |
| --- | --- |
| Tight inline gap | 4 px |
| Compact stack | 8 px |
| Standard stack | 12–14 px |
| Section separation | 20–24 px |
| Page gutter | `clamp(20px, 3.4vw, 48px)` |
| Roomy section | 28–34 px |

More space goes above a heading than below it. Dense registers may use 8–10 px row padding; record prose and forms use 14–20 px.

### Radius

| Token | Value | Use |
| --- | --- | --- |
| `--radius-control` | 6 px | Inputs, buttons, selects |
| `--radius-panel` | 10 px | Panels, registers, KPI strip |
| `--radius-raised` | 14 px | Menus, dialogs, floating layers |
| Pill | 999 px | Only the status filter rail and switch track |

Status labels are square-edged and marker-led, not capsules.

### Elevation

| Token | Value | Use |
| --- | --- | --- |
| `--shadow-sm` | `0 1px 2px rgba(37,44,39,.05)` | Subtle control lift |
| `--shadow-md` | `0 24px 60px -32px rgba(37,44,39,.38)` | Dialog and raised document |

Rules:

- Default surfaces have no shadow.
- A shadow must indicate a transient layer or a document preview.
- Never stack multiple shadows to create “depth”.

## 5. Layout and shell

### Desktop

- Light navigation sidebar with a modest brand mark, sentence-case groups and restrained counts.
- One neutral active state for the current route.
- A slim workspace bar carries context, demo disclosure and date.
- Main work area uses the page gutter and a readable maximum width; registers may run wider than prose.
- Overview uses a ranked attention queue first and a secondary column for follow-ups, activity and upcoming jobs.

### Tablet

- Sidebar collapses before content becomes cramped.
- Multi-column record and workspace layouts reduce to one primary column plus a context column, then to a single column.
- Register tables keep their columns but allow horizontal scrolling where necessary; controls do not stretch vertically.
- Breakpoints in use: 1180, 1080, 980, 840, 760, 560 and 420 px.

### Phone

- The sidebar becomes a compact, horizontally scrollable top navigation or a bottom tab bar depending on the page shell; the active route must remain visible.
- One-column KPI strip; each KPI remains readable without truncating its label.
- Status filter rails scroll horizontally with hidden scrollbars but remain keyboard reachable.
- Job progress rail and record tabs may scroll; they must not clip their labels.
- No page-level horizontal overflow. Tables and document previews scroll inside their own container.
- Interactive targets are at least 40–44 px where the layout allows.

## 6. Components

### Buttons

| Variant | Appearance | Use |
| --- | --- | --- |
| Primary | Field green fill, white text, 6 px radius, 36–40 px height | The single next action in a region |
| Quiet | Paper fill, rule border, ink text | Secondary actions |
| Ghost / text | Transparent, muted text | Inline “Open”, “Edit”, “Remove” |
| Danger | Oxide text or soft oxide wash | Cancel / destructive with confirmation |

Rules:

- One primary action per region.
- Do not use a primary button for navigation when a link or quiet button will do.
- Hover is a tonal shift, not a lift.
- `:focus-visible` uses a 2 px field-green ring with offset.
- Disabled controls remain legible and explain why where possible.

### Fields and selects

- 36–40 px height, 6 px radius, paper surface, 1 px rule.
- Labels sit above the field and remain visible; placeholders are examples, not labels.
- Required fields use a visible `*` plus programmatic `required` / `aria-required`.
- Errors are text below the field, linked with `aria-describedby`, and focus moves to the first invalid field on submit.
- Custom selects are keyboard operable, expose `role="combobox"`, `aria-expanded` and options, and close on Escape.
- Search fields have a visible icon and a real label or accessible name.

### Registers and tables

- Header row is quiet, not a heavy coloured band.
- Rows use a fine rule, generous vertical rhythm and a clear hover wash.
- Reference, customer, service, date and status align consistently.
- The row’s primary action is a real button; its accessible name includes the visible “Open record” text so voice control works.
- Empty states explain what was filtered and how to clear it.
- Search and filters sit in one toolbar; “Clear” resets all filters, not just the last one.

### Status labels

- Small square marker + readable text.
- No capsule, no all-caps shouting.
- Semantic families:
  - **New / Under Review / pending** — amber.
  - **Quoted / Sent / informational** — blue.
  - **Completed / Accepted** — field green.
  - **Declined / Rejected / Cancelled** — oxide.
  - **Draft / neutral** — muted ink on rule-soft.
- Job status labels use the same family logic and always appear with the job stage rail.

### Record header

- Reference and receipt date are plain text.
- Customer name is the display title.
- Current status is an editable, clearly labelled control.
- Primary record actions are grouped once: open conversation, create quotation, request work.
- “An enquiry is never a booking” remains visible in the record.

### KPI strip

- Four equal cells at desktop, stacked at phone width.
- Each cell: label with an optional definition tooltip, large tabular value, one short qualifier.
- Animated values are `aria-hidden`; a static screen-reader value carries the real number.
- Tooltips open on hover and focus, close on Escape and stay inside the viewport.

### Quote editor and document

- Editor is a working surface: service description, line items, quantity, unit price, additional charges, validity, terms and internal notes.
- Totals recalculate live and use tabular numerals.
- The document preview is paper-like and print-friendly, with explicit “fictional demo pricing” language.
- “Record demo decision” is a disclosure, not a primary action; acceptance and rejection are explicitly demo statuses.
- Job conversion is a separate, confirmed action available only for an accepted quotation.

### Follow-ups

- Tasks are grouped by due state: overdue, today, upcoming, completed.
- Each task shows the linked enquiry, action, due date and completion control.
- Completed tasks are hidden by default and revealed by the Apple-style switch.
- Search filters across task text and linked customer/reference.
- Completed tasks remain visually quieter but readable.

### Jobs

- Job register on the left, job traveller on the right at desktop.
- The traveller shows status, date, location, service, agreed value, instructions and linked documents.
- A Booked → In Progress → Completed rail makes the stage obvious.
- Cancelled jobs show a dedicated oxide note rather than pretending to be a normal stage.
- Status changes update the linked enquiry timeline; the UI says so.

### Communications

- Conversation index, active thread and composer.
- Outgoing messages are labelled “simulated” and “not delivered by email”.
- Template selection inserts text; it does not send automatically.
- Customer replies are clearly demo content.
- The linked record action is always available from the thread.

### Enquiry form

- Three steps: details, requirements, review.
- Progress is visible and announced; the current step uses `aria-current="step"`.
- “Back” and “Continue” are always in the same place.
- Review restates contact and request details before sending.
- Sending creates an enquiry only, never a booking.
- Empty submit focuses the first invalid field and shows an error summary.

## 7. Motion

| Interaction | Motion | Reduced motion |
| --- | --- | --- |
| Page change | BlurFade: 6 px rise, 2 px blur, 0.28 s ease-out | Final state immediately |
| KPI value | NumberTicker spring count-up | Final value immediately |
| Quote total | NumberTicker on value change | Final value immediately |
| Status filter | Shared-layout pill spring | Static active pill |
| Tooltip | Spring opacity / y / scale | Simple opacity |
| Completed tasks | CSS opacity/colour transition | No transition |
| Switch | 160–180 ms track and thumb transition | No transition |

Rules:

- No infinite loops, parallax, floating objects, particles, canvas backgrounds or WebGL.
- Duration stays between 120 and 400 ms for interface feedback.
- Motion must never be required to understand state.
- Every animation respects `prefers-reduced-motion: reduce`.
- Do not animate table rows; opacity or transform artefacts harm legibility.

## 8. Accessibility contract

- **Keyboard:** every control reachable in a logical order; Escape closes menus, tooltips and dialogs; focus returns to the trigger after a dialog closes.
- **Focus:** visible 2 px field-green ring with offset on all interactive elements; never remove outline without a replacement.
- **Names:** icon-only controls have accessible names; visible button text is included in the accessible name; form fields have labels.
- **Semantics:** real buttons, links, tables, lists and headings; `aria-pressed` for filters, `aria-current` for navigation and steps, `role="switch"` for toggles, `role="tooltip"` with `aria-describedby`.
- **Live feedback:** toasts and validation summaries use a status/alert role; they do not steal focus.
- **Colour:** contrast targets WCAG AA; status is never colour-only.
- **Motion:** reduced-motion users receive no entrance animation and no spring transitions.
- **Touch:** controls are comfortably tappable; no hover-only action is essential.
- **Zoom:** layouts remain usable at 200% and at 320 px width.
- **Truth:** demo and simulated states are disclosed in text, not only in colour or iconography.

## 9. Content style

- Sentence case for navigation, headings, buttons and labels.
- Plain English, active voice, short sentences.
- References are written exactly as stored (`CH-2601-…`, `QT-26-…`, `JB-26-…`).
- Dates use `en-GB` formatting (`18 Dec 2026`); money uses `£` and two decimals.
- Avoid “seamless”, “revolutionary”, “AI-powered” and other demo language.
- Say what an action does and what it does not do:
  - “Sending this form submits an enquiry only.”
  - “Quotation marked Sent. Simulated only; no email was delivered.”
  - “A job exists only after explicit quotation conversion.”
- Empty states are specific: “No quotations match this search” with a clear next step.

## 10. Implementation notes

- Tokens live in `:root`; component CSS follows the existing section order in `src/styles.css`.
- Shared primitives stay in `src/components/ui.tsx`; library-specific adaptations live under `src/components/magicui`, `src/components/aceternity` and `src/components/uiverse`.
- No Tailwind, CSS-in-JS or second theme layer.
- `motion` is the only animation dependency.
- Status and business rules remain in `src/domain.ts`; the design system must not duplicate or reinterpret them.
- New components must include a reduced-motion path, a focus state and a static fallback before they are considered complete.

## 11. Known deviations from `DESIGN.md`

`DESIGN.md` records the original intent (3/4/6 px radii, IBM Plex families). The implemented system has evolved to 6/10/14 px radii and system text faces with a serif display face, matching the current shell and improving legibility on Windows. Colour, spacing rhythm, flat surfaces and editorial intent remain aligned. If the project later self-hosts IBM Plex, only the font tokens need to change.
