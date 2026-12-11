---
name: CraneHire Desk
description: A calm, precise operations workspace with a distinct industrial identity.
colors:
  paper: "#fbfaf6"
  ground: "#efede5"
  ink: "#252c27"
  muted: "#646d64"
  rule: "#d6d1c5"
  rule-soft: "#e7e2d8"
  field-green: "#35584c"
  field-green-deep: "#29463d"
  oxide: "#a24c36"
  sidebar: "#e6e2d7"
  sidebar-active: "#d8ded5"
typography:
  display:
    fontFamily: "IBM Plex Serif"
    fontSize: "28px"
    fontWeight: 500
    lineHeight: 1.16
    letterSpacing: "-0.02em"
  title:
    fontFamily: "IBM Plex Sans"
    fontSize: "16px"
    fontWeight: 600
  body:
    fontFamily: "IBM Plex Sans"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "IBM Plex Sans"
    fontSize: "12px"
    fontWeight: 500
  reference:
    fontFamily: "IBM Plex Sans"
    fontSize: "11px"
    fontWeight: 600
rounded:
  subtle: "3px"
  control: "4px"
  panel: "6px"
spacing:
  compact: "8px"
  standard: "14px"
  roomy: "24px"
  page-gutter: "34px"
components:
  button-primary:
    backgroundColor: "{colors.field-green}"
    textColor: "#ffffff"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "36px"
  button-quiet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "36px"
  input-search:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0 10px"
    height: "36px"
  status-label:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "0"
    padding: "0"
  reference-number:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.reference}"
    rounded: "0"
    padding: "0"
---

# CraneHire Desk design system

## Direction

**Creative north star: Field ledger, not AI console.** Use the readable character of IBM Plex, warm paper, graphite ink, and deep field green. Keep CraneHire Desk recognizable through its crane mark, oxide detail, and the disciplined structure of a working operations record.

The interface is an Operate surface. Familiar navigation and controls come first; identity comes through clear editorial type, restrained colors, plain-text references, and task-led compositions. Avoid pill-shaped status badges, oversized uppercase metadata, decorative blur, and ornamental grids.

## Color and materials

- **Warm paper** is the active record and document surface.
- **Limestone** separates the application canvas from focused work.
- **Graphite** carries primary information; **field green** marks actions and current selection.
- **Oxide** is reserved for the crane mark and genuine warnings—not general decoration.
- Status colors carry meaning and always appear with readable labels.
- Keep surfaces mostly flat. Use one fine rule or a tonal shift before adding a container; reserve subtle shadows for transient feedback and the quotation document.

The Drawing Issue Set identity remains in the precise references and ledger-like alignment, translated into a warmer, less badge-driven workspace.

## Type and spacing

Self-host IBM Plex Sans for interface text and IBM Plex Serif for page and customer titles. Keep references in the same sans family rather than dressing them up as code; use tabular numerals for dates, counts, and financial values.

Page titles use a restrained serif voice, section headings stay clear and quiet, and metadata remains readable rather than miniature or widely tracked. Apply a consistent 8px spacing rhythm, with more air above headings than below them.

## Application shell

The desktop shell uses a quiet, light navigation sidebar with sentence-case groups, a modest brand mark, restrained counts, and a single neutral active state. A slim toolbar carries workspace context, demo disclosure, and date. The sidebar must not compete with the working record.

On phones, the sidebar becomes a compact, horizontally scrollable top navigation. Keep the active route visible, controls reachable, and all content free of page-level horizontal overflow. Honor reduced-motion preferences.

## Workspace compositions

- **Overview:** ranked attention queue first; follow-ups, recent activity, and upcoming jobs form a concise secondary column.
- **Enquiries:** searchable, filterable register with next-action cues; selecting a row opens a full-page customer record.
- **Enquiry record:** a technical identity header, editable status, customer and request details, checks, linked records, correspondence, notes, and office activity.
- **Communications:** conversation index, active thread and composer, and linked customer context.
- **Quotations:** quotation register, structured line editor, totals, terms, and a professional live document.
- **Jobs:** dated job register alongside an operational traveller with stage, instructions, agreed value, and linked records.
- **Follow-ups:** overdue, today, upcoming, and completed work queues grouped by due state.
- **Public enquiry:** a focused, accessible form with validation and clear receipt-only language.

Do not force these workspaces into one repeated card or table template. Preserve each composition's task order and adapt it at tablet and phone widths.

## Interaction and components

Use square-edged status labels, plain reference numbers, 4px controls, and 6px work surfaces. Select menus are bespoke, keyboard-operable, and escape clipped panels. Buttons, tabs, filters, and fields have consistent heights, visible focus, and restrained hover feedback. Reduced-motion users receive no entrance animation.

Status labels pair a small square marker with readable text, never a capsule. Enquiry and job references appear as plain text rather than decorative badges. Customer correspondence is readable and calm; simulated delivery is always disclosed. Quotation previews stay document-like, with aligned line totals and explicit demo pricing caveats.

## Product truth

This is a fictional local demo. Enquiry, quotation, correspondence, and customer-decision outcomes are stored in browser-local data; notifications and email delivery are simulated. An enquiry is never a booking, and demo quotation decisions are not verified customer responses. Keep those facts visible wherever a user might otherwise infer a real commitment.
