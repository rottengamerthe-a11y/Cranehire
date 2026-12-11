# UI library research

**Project:** CraneHireDESK  
**Date:** 10 December 2026  
**Scope:** application-wide UI/UX review of a React 18 + Vite + TypeScript operations desk, with selective adoption of real Uiverse, Shuffle, Magic UI, Aceternity UI and HeroUI source.

## 1. Research method

The repository was audited before any library was added:

- stack and build: React 18.3.1, Vite 6.4.6, TypeScript 5.7 strict, plain CSS, no Tailwind, no component library, no test runner;
- routes and pages: Overview, Enquiries, New enquiry, Communications, Quotations, Follow-ups, Jobs, plus record and document detail views;
- shared UI: `src/components/ui.tsx`, `src/components/Icon.tsx`, `src/components/StepFlow.tsx`, `src/styles.css`;
- data and behaviour: `src/domain.ts` (seed models, statuses, totals, persistence) and `src/WorkflowViews.tsx`;
- visual intent: `DESIGN.md` and `PRODUCT.md`;
- existing UI work: `docs/REACT_BITS_UI_UX_AUDIT.md` and `docs/REACT_BITS_IMPLEMENTATION_REPORT.md`.

Evaluation criteria, in order:

1. **Fit** — solves a real problem in navigation, registers, records or review flows.
2. **Compatibility** — works with React 18, TypeScript strict, plain CSS and the existing business logic.
3. **Source access** — the implementation can be obtained as real source, not recreated from a screenshot.
4. **Licence** — permits use in a commercial end product without forcing a framework migration.
5. **Restraint** — no decorative animation, WebGL/canvas loops, heavy glass effects or duplicate functionality.
6. **Accessibility** — keyboard operation, visible focus, reduced motion, screen-reader semantics and touch targets.

The existing product language was treated as fixed: a warm-paper “field ledger”, IBM Plex-style editorial type in spirit (the current build uses system text faces), graphite ink, field green, oxide warnings, fine rules and flat surfaces. Library components had to bend to that system, not the reverse.

## 2. Candidate matrix

| Library | Component / source | Real source obtained | Licence | Dependency impact | Verdict |
| --- | --- | --- | --- | --- | --- |
| Magic UI | [NumberTicker](https://magicui.design/docs/components/number-ticker) ([registry](https://magicui.design/r/number-ticker.json)) | Yes, registry JSON | MIT | `motion` only | **Adopted** for KPI values and the live quotation total |
| Magic UI | [BlurFade](https://magicui.design/docs/components/blur-fade) ([registry](https://magicui.design/r/blur-fade.json)) | Yes, registry JSON | MIT | `motion` only | **Adopted** for page transitions |
| Aceternity UI | [Animated Tooltip](https://ui.aceternity.com/components/animated-tooltip) | Yes, published component source | Aceternity site terms | `motion` only | **Adopted** for KPI definitions |
| Aceternity UI | [Tabs](https://ui.aceternity.com/components/tabs) | Yes, published component source | Aceternity site terms | `motion` only | **Adopted** for enquiry status filtering |
| Uiverse | [Apple-style switch](https://uiverse.io/guilhermeyohan/great-snake-42) | Yes, published CSS | MIT | None (CSS only) | **Adopted** for completed follow-ups |
| HeroUI | [HeroUI v2 / v3](https://www.heroui.com/) | Install and compatibility docs | MIT | Tailwind v4 + Framer Motion, or React 19 | **Rejected** |
| Shuffle | [Shuffle](https://shuffle.dev/) component catalogue | Marketing preview only; production code behind an account/editor | Shuffle terms | N/A | **Rejected for code**, retained as visual benchmark |
| Aceternity UI | Spotlight, Background Beams, Meteors, Wavy Background, Sparkles, 3D Card, Infinite Moving Cards, Lamp | Published source | Aceternity site terms | `motion` / canvas / heavy decoration | **Rejected** |
| Magic UI | Marquee, Orbiting Circles, Particles, Animated Grid, Globe, Dock | Published source | MIT | Extra effects, extra dependencies | **Rejected** |
| React Bits | `AnimatedNumber` (previous implementation) | Local source | Existing project code | None | **Retired** in favour of NumberTicker |

## 3. What was adopted, and why

### 3.1 Magic UI NumberTicker

**Problem:** KPI figures and the quotation total changed without any visual acknowledgement, and the quotation editor’s total was easy to miss while editing line items.

**Why this component:** it is small, dependency-light, respects `prefers-reduced-motion` through Motion, and produces a restrained count rather than a decorative effect.

**Adaptations:**

- removed the Tailwind `cn` helper and all utility classes;
- added en-GB number formatting via `Intl.NumberFormat`;
- added `animateOnView` so the quotation total animates on value change rather than requiring a scroll intersection;
- kept a plain-text fallback for reduced-motion users;
- exposed an `aria-hidden` animated value plus a static screen-reader value at each KPI.

**Where it is used:** Overview KPI strip (`Open enquiries`, `Awaiting decision`, `Follow-ups due`, `Active jobs`) and the quotation editor total.

### 3.2 Magic UI BlurFade

**Problem:** page changes were abrupt, but a full page transition would add latency to an operations tool.

**Why this component:** a 6 px rise, 2 px blur and 0.28 s fade is enough to signal a new workspace without delaying reading.

**Adaptations:**

- removed Tailwind helpers;
- reduced-motion users receive the final state immediately;
- the wrapper is a plain block element, so it does not alter the existing grid or page shell;
- transition is keyed by page and selected record, so tab changes do not re-animate the whole shell.

**Where it is used:** the main page stage in `src/App.tsx`.

### 3.3 Aceternity Animated Tooltip

**Problem:** KPI labels are compact and their definitions were previously hidden in metadata or documentation.

**Why this component:** the spring/scale reveal is recognisably Aceternity, but the component is small enough to make keyboard-safe.

**Adaptations:**

- the original avatar-group/pointer-tilt behaviour was removed;
- the trigger can be any element and opens on pointer enter, focus and keyboard focus;
- Escape closes it;
- the tooltip has `role="tooltip"` and is linked with `aria-describedby`;
- it is positioned within the viewport at desktop and phone widths;
- reduced-motion removes the spring and keeps a simple opacity change.

**Where it is used:** the four KPI definitions on Overview.

### 3.4 Aceternity Tabs

**Problem:** the enquiry register had a status filter but no at-a-glance distribution, and the filter controls were visually heavy.

**Why this component:** the shared-layout pill is a clear, calm way to show the active status group while keeping counts visible.

**Adaptations:**

- the original reorders tabs and fades whole panels; this version never reorders options;
- it is a controlled filter rail driven by React state;
- buttons use `aria-pressed` rather than tab-panel semantics, because the control filters one register rather than switching panels;
- the rail scrolls horizontally on narrow screens and is wrapped in `role="group"` with a label;
- reduced motion removes the shared-layout transition.

**Where it is used:** Enquiries status filters (`All`, `New`, `In review`, `Quoted`, `Closed`), where `Closed` groups Completed and Declined enquiries.

### 3.5 Uiverse Apple-style switch

**Problem:** completed follow-ups were hidden behind a native `<details>` element that did not read as a filter and was easy to miss.

**Why this component:** the switch is pure CSS, tiny and visually calm; it gives the completed group a clear on/off control.

**Adaptations:**

- native checkbox semantics with `role="switch"`;
- a visible `:focus-visible` ring on the track;
- the upstream green was replaced with the project’s field green;
- reduced-motion-safe transitions;
- an optional description is wired with `aria-describedby`.

**Where it is used:** Follow-ups “Show completed” toggle.

## 4. Rejected components and libraries

### 4.1 HeroUI — rejected on compatibility

HeroUI v3 is documented as built for **React 19 and Tailwind v4**. HeroUI v2 requires **Tailwind CSS v4** and **Framer Motion 11.9+** (with React 18 support). This project is React 18.3.1 with hand-written CSS and no Tailwind. Adoption would require:

- a React 18 → 19 migration;
- adding Tailwind v4 alongside the existing CSS system;
- adding HeroUI’s provider, theme layer and Framer Motion;
- reworking existing components to avoid two competing styling systems.

That is a framework migration disguised as a component choice, and it would risk the existing workflows and bundle budget. **Rejected.**

### 4.2 Shuffle — rejected on source access

Shuffle’s public catalogue is a marketing preview. Production code is gated behind a free account and the “Open in Tailwind Editor” flow. The published previews are useful as a visual benchmark for spacing and hierarchy, but they are not actual source that can be audited and adapted. Copying screenshots or reconstructed markup would violate the brief’s requirement for genuine library implementations. **Rejected for code; retained as a benchmark only.**

### 4.3 Aceternity decorative components

Spotlight, Background Beams, Meteors, Wavy Background, Sparkles, 3D Card, Lamp and Infinite Moving Cards were reviewed and rejected. They are visually strong but:

- add atmosphere rather than operational clarity;
- compete with dense registers and record detail;
- often rely on canvas, large gradients or continuous animation;
- increase bundle size and motion-sensitivity risk.

### 4.4 Magic UI atmospheric components

Marquee, Orbiting Circles, Particles, Animated Grid, Globe and Dock were rejected for the same reasons. The app needs calm transitions and legible data, not ambient motion. NumberTicker and BlurFade were the only Magic UI components that survived the “does this help the work?” test.

### 4.5 React Bits AnimatedNumber

The previous `AnimatedNumber` component was retired after NumberTicker replaced it. Keeping both would duplicate functionality and add a second animation idiom. No remaining references to `AnimatedNumber` exist in `src/`.

## 5. Dependency decision

Only one runtime dependency was added:

```json
"motion": "^12.43.0"
```

Rationale:

- NumberTicker, BlurFade, AnimatedTooltip and Tabs all use Motion’s React entry point, so one package serves four adopted components;
- Motion provides `useReducedMotion`, `useInView`, `useSpring` and `useMotionValue`, avoiding hand-written animation loops;
- no Tailwind, no Radix, no Headless UI, no icon package and no second styling system were added;
- the existing `Icon.tsx` and `ui.tsx` primitives remain the base layer.

Licence: MIT.

## 6. Licence and attribution notes

- **Magic UI:** MIT. Registry source may be used and adapted; the adapted files retain a header linking to the original documentation and registry.
- **Uiverse switch:** MIT, Copyright 2026 guilhermeyohan (Guilherme Yohan). The adapted file retains the source URL and copyright note.
- **Motion:** MIT.
- **Aceternity UI:** free components may be used in personal and commercial end products, but the source may not be redistributed as a competing component library or template. The adapted tooltip and tabs are embedded in this application, not published as a component pack. If this repository is ever distributed as a template or UI kit, the Aceternity terms should be reviewed again before publication.
- **HeroUI:** MIT, but not adopted.
- **Shuffle:** no code used.

## 7. Selection rules going forward

1. Prefer a native HTML element or an existing project primitive before adding a library component.
2. Adopt a component only when it improves a named workflow, not when it merely looks current.
3. Require real, auditable source and a licence compatible with the product.
4. Keep one animation dependency and one styling system.
5. Adapt the component to the design tokens; do not import a second visual language.
6. Every animated state must have a reduced-motion and no-JavaScript-legible equivalent.
7. Reject anything that adds continuous motion, canvas loops, heavy blur or duplicate controls.

## 8. Research sources

- Magic UI NumberTicker: <https://magicui.design/docs/components/number-ticker> and <https://magicui.design/r/number-ticker.json>
- Magic UI BlurFade: <https://magicui.design/docs/components/blur-fade> and <https://magicui.design/r/blur-fade.json>
- Aceternity Animated Tooltip: <https://ui.aceternity.com/components/animated-tooltip>
- Aceternity Tabs: <https://ui.aceternity.com/components/tabs>
- Aceternity licence: <https://ui.aceternity.com/licence>
- Uiverse Apple switch: <https://uiverse.io/guilhermeyohan/great-snake-42>
- HeroUI: <https://www.heroui.com/>
- Shuffle: <https://shuffle.dev/>
