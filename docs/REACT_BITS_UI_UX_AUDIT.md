# React Bits UI/UX Audit — CraneHireDESK

**Date:** 8 December 2026  
**Catalogue snapshot:** [reactbits.dev](https://reactbits.dev) — 221 published components across five categories  
**Product:** CraneHireDESK, a fictional crane-hire operations desk built with React 18, Vite 6, TypeScript 5.7 and plain CSS  
**Scope:** every published catalogue entry, assessed against the existing product, its workflows, and the premium Apple-inspired visual direction

---

## 1. Method

1. Enumerated the live catalogue from `https://reactbits.dev/sitemap.xml` and cross-checked every entry against `https://reactbits.dev/r/registry.json`.
2. Recorded each component's published purpose, category, dependency set, variants and installation format (`npx shadcn@latest add @react-bits/{Name}-TS-CSS`).
3. Inspected the highest-risk candidates at source level (WebGL, pointer effects, React 19 peers, motion/physics dependencies) before deciding.
4. Scored candidates against four gates:
   - **Task value** — does it help someone review an enquiry, quote work, send a simulated message, complete a follow-up, or read the schedule?
   - **Performance** — does it add a runtime, a continuous render loop, or a large dependency to a lightweight CRUD app?
   - **Accessibility** — can it keep keyboard operation, visible focus, readable contrast, screen-reader semantics and reduced-motion behaviour?
   - **Visual fit** — does it support calm, flat, information-first industrial software rather than decorative spectacle?
5. Chose the smallest viable set: one near-official installation, six in-house adaptations of interaction patterns, one reimplemented pattern, and exclusion for everything else.

The app has no Tailwind or shadcn, so catalogue source cannot be pasted unchanged without bringing a new styling system with it. Each selected item was either copied and trimmed by hand or rebuilt on the existing primitives.

---

## 2. Decision Summary

| Decision | Count | Components |
|---|---:|---|
| Installed (adapted source) | 1 | GradualBlur |
| Adapted (pattern rebuilt, no new runtime dependency) | 6 | AnimatedList, CountUp, Counter, SpringCheck, Stepper, SwipeToast |
| Reimplemented pattern (source not installed) | 1 | WarmTooltip |
| Excluded | 213 | Everything else |
| **Total** | **221** | |

**New runtime dependencies added: none.** The production dependency list remains React 18.3.1 and React DOM 18.3.1.

### What was added to the product

- **GradualBlur** — a four-layer, dependency-free edge fade at the bottom of the enquiry register scroll area, with `autoHide` so it disappears at the end of the list.
- **AnimatedNumber** — a CountUp/Counter rebuild without `motion`, used for the four Overview KPIs. The animated value is `aria-hidden`; the final formatted value is exposed in an `.sr-only` span from the first render, and reduced-motion users see the final value immediately.
- **StepFlow** — a Stepper rebuild used by the three-step enquiry form: real buttons for visited steps, `aria-current="step"` on the current step, and no icon or motion package.
- **Toast** — a SwipeToast rebuild: pointer drag to dismiss, a thin remaining-time fuse that pauses on hover and focus, an explicit dismiss button, and `role="status"`/`role="alert"` depending on tone.
- **CompletionButton** — a SpringCheck rebuild for follow-ups: a short spring fill, a drawn tick, a disabled finishing state and a changed accessible label.
- **Staggered list** — the AnimatedList reveal pattern implemented as a CSS `--i` delay plus focusable rows in the Overview attention queue and register.
- **Tooltip** — the WarmTooltip warm-delay pattern rebuilt without React 19 or `motion`; available as a reusable component.

### Design guardrails applied

- No WebGL, no continuous canvas, no background particle system, no custom cursor.
- Motion is short (≤620 ms), runs once, and is disabled under `prefers-reduced-motion: reduce`.
- Colour remains restrained: warm paper, graphite ink, field green, oxide for attention. No glow, neon, chrome or heavy glass.
- Every interactive element is a native button, link, input or the existing accessible combobox. No swipe-only or hover-only action is required to complete a workflow.
- Charts, badges and status all carry text; colour is never the only signal.

---

## 3. Evaluation Key

| Field | Meaning |
|---|---|
| **Component** | Published React Bits name, linked to its catalogue page. |
| **Purpose** | The catalogue's own description of what the component does. |
| **Application use** | The specific CraneHireDESK surface it could serve, or the reason there is no surface. |
| **UX benefit** | The user-facing gain if adopted well. |
| **Performance cost** | Runtime, render-loop and dependency cost at the scale of this app. |
| **Accessibility** | The keyboard, screen-reader, contrast or motion obligations it creates. |
| **Decision** | Installed, Adapted, Reimplemented or Excluded. |
| **Reason** | The deciding trade-off. |

---

## 4. Text Animations (33)

Text effects were assessed mainly for the public enquiry form and any future marketing page. The desk itself depends on instant, stable labels; animated type is therefore excluded from operational screens.

| Component | Purpose | Application use | UX benefit | Performance cost | Accessibility | Decision | Reason |
|---|---|---|---|---|---|---|---|

| [TechText](https://reactbits.dev/text-animations/tech-text) | Letters become dashed vector paths under the pointer. | Public landing wordmark only. | Brand character on a marketing surface. | Per-letter SVG path work on every pointer move. | Pointer-only effect with no keyboard or screen-reader equivalent. | Excluded | Decorative pointer trick with no operational surface. |
| [TextLoop](https://reactbits.dev/text-animations/text-loop) | Seamless text marquee flowing along curved SVG paths. | Marketing ticker or footer. | Motion-led emphasis. | gsap plus a continuous marquee. | Constant motion needs a reduced-motion path; duplicated text can be announced twice. | Excluded | Continuous movement distracts from records and adds gsap. |
| [MaskedHeading](https://reactbits.dev/text-animations/masked-heading) | Headline with a drifting mesh or image fill, revealed word by word. | Enquiry form hero. | Rich first impression. | gsap plus an animated background fill. | Delayed reveal and low-contrast fills can hurt readability. | Excluded | Gradient and mesh treatment conflicts with the flat paper identity. |
| [ParticleText](https://reactbits.dev/text-animations/particle-text) | Text assembles from drifting particles. | Landing hero. | Dramatic entrance. | Canvas particle field with per-frame updates. | Text is not stable or immediately readable; motion sensitivity. | Excluded | Canvas spectacle with no task value. |
| [SplitFlapText](https://reactbits.dev/text-animations/split-flap-text) | Mechanical split-flap board clacking through phrases. | Quote reference or hero. | Novel status display. | Many DOM tiles and timed animation. | Repeated motion and noise; poor screen-reader output. | Excluded | Too noisy for data that should be read instantly. |
| [WarpText](https://reactbits.dev/text-animations/warp-text) | WebGL warp that bends text around the pointer. | Hero headline. | High-impact brand moment. | ogl/WebGL render loop. | Pointer-only; motion sensitivity; no semantic fallback. | Excluded | WebGL is explicitly out of scope for this app. |
| [StrokeText](https://reactbits.dev/text-animations/stroke-text) | Outlined letterforms draw themselves on, then fill. | Marketing headline. | Elegant reveal. | gsap SVG stroke animation. | Delays reading; needs reduced-motion handling. | Excluded | A one-off reveal delays content the user came to read. |
| [DepthText](https://reactbits.dev/text-animations/depth-text) | Layered extruded type with pointer parallax. | Hero. | Depth and brand tone. | Layered transforms on pointer move. | Pointer-dependent with no semantic gain. | Excluded | Perspective type is decorative and hard to keep crisp. |
| [FoldText](https://reactbits.dev/text-animations/fold-text) | Lines unfold like creased paper. | Marketing intro. | Tactile paper metaphor. | gsap; one transform sequence. | Delayed line reveal; motion sensitivity. | Excluded | Attractive but no desk use; the paper metaphor is already in the surface styling. |
| [EchoText](https://reactbits.dev/text-animations/echo-text) | Ghosted copies settle into one word. | Hero. | Strong entrance. | DOM duplication and timed transforms. | Duplicate text can be announced twice. | Excluded | Decorative and risks duplicate screen-reader output. |
| [SplitText](https://reactbits.dev/text-animations/split-text) | Splits text into characters or words for staggered entrance. | Form intro heading. | Soft stagger. | gsap and @gsap/react. | Split nodes can break screen-reader word order; delay. | Excluded | Animated headings add no task value; a plain heading is more robust. |
| [BlurText](https://reactbits.dev/text-animations/blur-text) | Text starts blurred, then resolves. | Hero or section heading. | Soft-focus reveal. | motion dependency plus filter animation. | Blur delays legibility; motion dependency. | Excluded | Motion plus filter cost for a one-off effect. |
| [CircularText](https://reactbits.dev/text-animations/circular-text) | Characters laid around a circle, with optional rotation. | Seal or badge. | Distinctive stamp. | motion; rotating text. | Curved reading order is poor for screen readers; rotation. | Excluded | Hard to read and unnecessary beside the crane mark. |
| [TextType](https://reactbits.dev/text-animations/text-type) | Typewriter effect with a blinking caret. | Empty-state or hero. | Playful guidance. | gsap; timed DOM updates. | Caret motion and changing text annoy screen readers; the message arrives too slowly. | Excluded | Typewriter delays information and harms screen-reader flow. |
| [Shuffle](https://reactbits.dev/text-animations/shuffle) | Characters shuffle before settling. | Quote status or hero. | Emphasis on change. | gsap plus per-character updates. | Unstable text; motion sensitivity. | Excluded | Status text must be stable and immediately readable. |
| [ShinyText](https://reactbits.dev/text-animations/shiny-text) | A sheen sweeps across text. | Premium wordmark. | Subtle polish. | Continuous CSS background animation. | Continuous shine; needs reduced-motion handling. | Excluded | A continuous sheen reads as gloss; the brief calls for flat surfaces. |
| [TextPressure](https://reactbits.dev/text-animations/text-pressure) | Characters scale and warp with pointer pressure. | Hero. | Interactive brand moment. | Per-pointer frame updates. | Pointer-only; unstable letterforms. | Excluded | Pointer spectacle that degrades legibility. |
| [CurvedLoop](https://reactbits.dev/text-animations/curved-loop) | Looping text along a draggable curve. | Marketing marquee. | Distinctive loop. | Continuous path animation plus drag. | Drag-only and constant motion. | Excluded | Marquee motion and drag interaction are wrong for a desk. |
| [FuzzyText](https://reactbits.dev/text-animations/fuzzy-text) | Vibrating fuzzy text on hover. | Playful label. | Attention. | Hover-driven per-frame jitter. | Vibration is a motion-sensitivity problem. | Excluded | Vibration reads as error and is inaccessible. |
| [GradientText](https://reactbits.dev/text-animations/gradient-text) | Living gradient sweep, mesh or conic fan inside text. | Hero or KPI heading. | Colour emphasis. | Animated gradient with continuous paint. | Contrast shifts and motion. | Excluded | Gradients are excluded by the visual brief. |
| [FallingText](https://reactbits.dev/text-animations/falling-text) | Text breaks into physics-driven pieces you can drag and throw. | Empty state. | Playful interaction. | matter-js physics world. | Drag-only destruction of content; motion. | Excluded | Physics dependency and destructive play with no task value. |
| [TextCursor](https://reactbits.dev/text-animations/text-cursor) | Stamped text or emoji trail behind the cursor. | None. | Novelty. | Per-pointer DOM spawning. | Pointer-only; visual clutter. | Excluded | Custom cursor effect with no product meaning. |
| [DecryptedText](https://reactbits.dev/text-animations/decrypted-text) | Random glyphs resolve into real text. | Loading or reveal. | Technical flourish. | motion; timed text churn. | Nonsense text announced; delay. | Excluded | Fake decoding adds latency and screen-reader noise. |
| [TrueFocus](https://reactbits.dev/text-animations/true-focus) | Blur and clarity move across words in order. | Hero tagline. | Guided reading. | motion; filter animation. | Deliberately blurs text; motion. | Excluded | Blurring content is hostile to low-vision users. |
| [ScrollFloat](https://reactbits.dev/text-animations/scroll-float) | Text floats or parallaxes on scroll. | Marketing sections. | Depth on scroll. | gsap scroll listener. | Scroll-linked motion can trigger vestibular symptoms. | Excluded | Scroll-linked motion has no place in a record screen. |
| [ScrollReveal](https://reactbits.dev/text-animations/scroll-reveal) | Text unblurs and reveals on scroll. | Marketing sections. | Soft reveal. | gsap scroll listener. | Content hidden until scroll; motion. | Excluded | Delays content and adds gsap. |
| [ASCIIText](https://reactbits.dev/text-animations/ascii-text) | Waving ASCII text that tilts, scrambles and ripples. | Landing hero. | Retro character. | Canvas glyph grid with pointer updates. | Unreadable at small sizes; motion. | Excluded | Novelty type that fails legibility. |
| [ScrambledText](https://reactbits.dev/text-animations/scrambled-text) | Text distorts based on cursor position. | Hero. | Interactive headline. | Per-pointer distortion. | Pointer-only; distorted reading. | Excluded | Distortion harms readability with no task value. |
| [RotatingText](https://reactbits.dev/text-animations/rotating-text) | Cycles phrases with 3D rotate or flip transitions. | Tagline rotator. | Several messages in one slot. | motion dependency; timed swaps. | Changing text steals focus; motion. | Excluded | Rotating messages distract and need a dependency. |
| [GlitchText](https://reactbits.dev/text-animations/glitch-text) | RGB split and distortion glitch. | Error state. | Strong error signal. | Timed jitter. | Glitch effects are motion-heavy and suggest system failure. | Excluded | An error should be explained clearly, not simulated with glitch. |
| [ScrollVelocity](https://reactbits.dev/text-animations/scroll-velocity) | Marquee speed and distortion follow scroll velocity. | Marketing. | Kinetic type. | motion plus a scroll listener; continuous. | Unpredictable motion; needs reduced-motion handling. | Excluded | Scroll-driven spectacle. |
| [VariableProximity](https://reactbits.dev/text-animations/variable-proximity) | Letter styling changes continuously with pointer distance. | Hero. | Playful emphasis. | Per-letter pointer updates. | Pointer-only; unstable letterforms. | Excluded | Pointer-dependent styling with no operational use. |
| [CountUp](https://reactbits.dev/text-animations/count-up) | Animated number counter with formatting and decimals. | Overview KPI values. | Values settle in under 620 ms and draw the eye to change. | One requestAnimationFrame per counter, four at once, no dependency. | Animated digits are aria-hidden; the final value is in screen-reader-only text; reduced motion shows the final value immediately. | Adapted | Rebuilt as AnimatedNumber for KPIs; motion dependency removed and the negative-zero flash fixed. |

## 5. Animations (39)

This category mixes scroll reveals, cursor effects and decorative WebGL. Only GradualBlur survived: it is small, dependency-free, and solves a real scroll affordance in the register.

| Component | Purpose | Application use | UX benefit | Performance cost | Accessibility | Decision | Reason |
|---|---|---|---|---|---|---|---|

| [NeonLogo](https://reactbits.dev/animations/neon-logo) | Logo becomes a neon heat map that melts under the cursor. | Brand mark. | Bold identity. | Per-pointer heat simulation. | Neon glow and pointer-only interaction. | Excluded | Glow and chrome conflict with the flat industrial identity. |
| [CrystalizedBall](https://reactbits.dev/animations/crystalized-ball) | Glass ball with an electric rim and glowing dust that follows the cursor. | Hero object. | Premium 3D focal point. | ogl WebGL render loop. | Motion and GPU cost; no semantic content. | Excluded | WebGL dependency and continuous rendering. |
| [ElectricLogo](https://reactbits.dev/animations/electric-logo) | Logo traced by living lightning with arcs off its edges. | Brand mark. | High energy. | ogl WebGL render loop. | Flashing arcs; motion sensitivity. | Excluded | WebGL and flicker risk. |
| [DitherVeil](https://reactbits.dev/animations/dither-veil) | Dithered photo the cursor burns through to full colour. | Case-study imagery. | Reveal interaction. | ogl shader loop. | Pointer-only reveal hides content. | Excluded | WebGL and hover-gated content. |
| [GlowCursor](https://reactbits.dev/animations/glow-cursor) | Light pours from the cursor and cools as it fades. | None. | Atmosphere. | Pointer spawning plus a fade loop. | Pointer-only; distraction. | Excluded | Custom cursor glow is decorative. |
| [ScrollExpand](https://reactbits.dev/animations/scroll-expand) | Rounded media frame grows to full bleed on scroll. | Marketing story. | Cinematic scroll. | Scroll-linked layout transforms. | Scroll-hijack feel; motion. | Excluded | Scroll-driven layout change distracts from records. |
| [RippleDistortion](https://reactbits.dev/animations/ripple-distortion) | Pointer-driven water displacement warps content. | Hero image. | Tactile response. | ogl shader loop. | Pointer-only distortion; motion. | Excluded | WebGL distortion with no task value. |
| [ElasticMesh](https://reactbits.dev/animations/elastic-mesh) | Text or logo becomes puffy jelly you can press and stretch. | Brand mark. | Playful tactility. | Per-pointer mesh deformation. | Pointer-only; unstable shape. | Excluded | Novelty deformation. |
| [SwarmCursor](https://reactbits.dev/animations/swarm-cursor) | Liquid particle swarm follows the cursor and pours around buttons. | None. | Atmosphere. | Canvas particle loop. | Pointer-only; motion. | Excluded | Custom cursor spectacle. |
| [HalftoneReveal](https://reactbits.dev/animations/halftone-reveal) | Halftone image resolves into the real photo under the cursor. | Gallery. | Print-inspired reveal. | Canvas image processing plus pointer tracking. | Hover-gated content. | Excluded | Hover reveal hides the image. |
| [PixelSwap](https://reactbits.dev/animations/pixel-swap) | New content builds pixel by pixel from where the cursor enters. | Route transitions. | Distinctive swap. | Per-pixel timed DOM updates. | Delays content; motion. | Excluded | Route changes must be immediate. |
| [CursorGrid](https://reactbits.dev/animations/cursor-grid) | Grid cells light up and fade behind the cursor. | Background. | Tech atmosphere. | Pointer grid updates. | Pointer-only; visual noise. | Excluded | Custom cursor grid is decorative. |
| [AnimatedContent](https://reactbits.dev/animations/animated-content) | Scroll reveal with slides, blur, tilts and staggered children. | Section wrapper. | Polished entrance. | gsap plus per-element observers. | Delays content; motion; gsap. | Excluded | Records should not animate in on scroll. |
| [FadeContent](https://reactbits.dev/animations/fade-content) | Content fades in on scroll, plain or through grain and mist. | Section wrapper. | Soft entrance. | gsap plus observers. | Content hidden until scroll. | Excluded | Delaying records is a defect, not a delight. |
| [ElectricBorder](https://reactbits.dev/animations/electric-border) | Crackling strands of current wrap an element. | Primary button. | Strong emphasis. | Animated border simulation. | Flashing and motion. | Excluded | Decorative current around an action adds noise. |
| [OrbitImages](https://reactbits.dev/animations/orbit-images) | Images orbit along a configurable SVG path. | Hero gallery. | Dynamic cluster. | Continuous path animation. | Constant motion with no pause control. | Excluded | Continuous orbit with no record purpose. |
| [PixelTransition](https://reactbits.dev/animations/pixel-transition) | Retro pixel dissolve swaps card content. | Card or modal. | Retro swap. | Many pixel tiles and timers. | Delays content; motion. | Excluded | Content swaps should be instant. |
| [GlareHover](https://reactbits.dev/animations/glare-hover) | Glossy light streak sweeps with cursor direction. | Cards and buttons. | Premium sheen. | Pointer-tracked gradient. | Hover-only polish; contrast shifts. | Excluded | Gloss contradicts flat, calm surfaces. |
| [LogoLoop](https://reactbits.dev/animations/logo-loop) | Continuous logo marquee with hover pause. | Partner logos. | Shows breadth. | Continuous CSS transform loop. | Motion; needs a pause control. | Excluded | No partner wall in the desk, and marquee motion distracts. |
| [TargetCursor](https://reactbits.dev/animations/target-cursor) | Reticle cursor whose brackets snap around targets. | None. | Sci-fi feel. | Pointer tracking and React 19 DOM. | Replaces the familiar cursor; React 19 peer. | Excluded | React 19 dependency and a custom cursor. |
| [LaserFlow](https://reactbits.dev/animations/laser-flow) | Beam of light pours over content and its corners. | Hero. | Dramatic accent. | Light animation with continuous paint. | Flashing and motion; contrast. | Excluded | Light spectacle conflicts with calm surfaces. |
| [GhostCursor](https://reactbits.dev/animations/ghost-cursor) | Ghost of glowing smoke follows the cursor. | None. | Atmosphere. | Pointer trail loop. | Pointer-only; motion. | Excluded | Decorative cursor smoke. |
| [GradualBlur](https://reactbits.dev/animations/gradual-blur) | Progressive edge blur with an optional fade that hides at scroll ends. | Bottom edge of the enquiry register scroll area. | Signals more rows below without a hard divider, and disappears at the end of the list. | Four static blur layers; no JS loop, no dependency. | Decorative and aria-hidden; pointer-events none; no motion. | Installed | Small, dependency-free, and solves a real scroll affordance; kept in production. |
| [ClickSpark](https://reactbits.dev/animations/click-spark) | Bursts of sparks at every click. | Buttons. | Tactile feedback. | Canvas burst per click. | Extra motion with no semantic gain. | Excluded | Button state and the toast already confirm actions. |
| [Magnet](https://reactbits.dev/animations/magnet) | Elements ease toward the cursor and settle back. | Primary actions. | Playful pull. | Pointer spring per element. | Moving targets are harder to click; focus position mismatches. | Excluded | Moving targets harm precision. |
| [Strands](https://reactbits.dev/animations/strands) | Spectral strands twist inside a frosted glass orb. | Hero object. | Premium focal point. | Shader or canvas loop. | Motion; no content. | Excluded | Decorative GPU object. |
| [StickerPeel](https://reactbits.dev/animations/sticker-peel) | Die-cut sticker you can peel, drag and throw. | None. | Novelty. | Pointer physics plus shadow work. | Drag-only interaction. | Excluded | Gesture toy with no desk use. |
| [PixelTrail](https://reactbits.dev/animations/pixel-trail) | Glossy pixels melt into a goo trail behind the cursor. | None. | Playful texture. | Pointer trail canvas. | Pointer-only; motion. | Excluded | Custom cursor effect. |
| [Cubes](https://reactbits.dev/animations/cubes) | 3D cubes turn toward the cursor, spin and ripple on click. | Background. | Depth. | Per-cube transform updates. | Pointer-only; motion. | Excluded | Decorative 3D grid. |
| [MetallicPaint](https://reactbits.dev/animations/metallic-paint) | Liquid chrome flows over a logo or text. | Brand mark. | Luxury finish. | Shader animation. | Motion; contrast. | Excluded | Chrome is outside the visual direction. |
| [Noise](https://reactbits.dev/animations/noise) | Film-grain overlay for photos and pages. | Page texture. | Paper realism. | Full-page overlay; grain animation if enabled. | Can reduce text contrast; motion. | Excluded | Paper tone already comes from surface colour; the overlay adds contrast risk. |
| [ShapeBlur](https://reactbits.dev/animations/shape-blur) | Logo drifts out of focus under the pointer. | Brand mark. | Camera-lens feel. | Pointer-driven filters. | Blurring content; pointer-only. | Excluded | Blur reduces legibility. |
| [Crosshair](https://reactbits.dev/animations/crosshair) | Crosshair cursor with coordinates that measures targets. | None. | Precision feel. | Pointer tracking. | Replaces the cursor; measurements are visual only. | Excluded | Custom cursor with no measurement task. |
| [ImageTrail](https://reactbits.dev/animations/image-trail) | Cursor-based image trail with several variants. | Gallery. | Dynamic browsing. | gsap plus many images. | Pointer-only; motion. | Excluded | Hover-gated gallery effect. |
| [Ribbons](https://reactbits.dev/animations/ribbons) | Springy ribbons trail the cursor. | None. | Playful motion. | Pointer spring loop. | Pointer-only; motion. | Excluded | Decorative cursor ribbons. |
| [SplashCursor](https://reactbits.dev/animations/splash-cursor) | Fluid simulation trails the cursor and splashes on click. | None. | Playful. | Fluid simulation every frame. | Pointer-only; heavy motion. | Excluded | Heavy simulation with no task value. |
| [MetaBalls](https://reactbits.dev/animations/meta-balls) | Liquid metaballs merge and react to a cursor blob. | Loading state. | Organic loader. | Shader or canvas loop. | Motion; no progress semantics. | Excluded | A loader should state progress in text. |
| [BlobCursor](https://reactbits.dev/animations/blob-cursor) | Liquid metal blob cursor with droplets. | None. | Novelty. | three WebGL loop. | Pointer-only; hides the native cursor. | Excluded | three dependency and cursor replacement. |
| [StarBorder](https://reactbits.dev/animations/star-border) | Twinkling star travels the outline of a button or card. | Primary button. | Eye-catching. | Continuous outline animation. | Constant motion; contrast. | Excluded | Continuous decorative light. |

## 6. Components (48)

The largest interaction category. Most entries are galleries, navigation shells, cards or form controls that already have a simpler, accessible equivalent in the app.

| Component | Purpose | Application use | UX benefit | Performance cost | Accessibility | Decision | Reason |
|---|---|---|---|---|---|---|---|

| [HoloCard](https://reactbits.dev/components/holo-card) | Trading card with holographic foil that sparkles as it tilts. | Enquiry card. | Showpiece. | Pointer tilt plus foil layers. | Hover-only shine; contrast. | Excluded | Collectible treatment is wrong for operational records. |
| [CircularCarousel](https://reactbits.dev/components/circular-carousel) | 3D ring of images with drag, momentum and snapping. | Fleet gallery. | Immersive browsing. | 3D transforms plus momentum physics. | Drag-heavy; off-screen items. | Excluded | Gallery pattern with no fleet imagery. |
| [FlexCarousel](https://reactbits.dev/components/flex-carousel) | Infinite image row flowing through liquid glass edges. | Fleet gallery. | Smooth browsing. | ogl shader plus continuous scroll. | Motion; hidden overflow. | Excluded | WebGL edge effect. |
| [InfiniteSpiral](https://reactbits.dev/components/infinite-spiral) | Endlessly looping 3D helix of images. | Gallery. | Novel browsing. | Continuous 3D loop. | Motion; no clear order. | Excluded | Endless motion with no endpoint. |
| [DepthCarousel](https://reactbits.dev/components/depth-carousel) | Cards recede on a 3D rail with drag, keyboard and autoplay. | Quote cards. | Depth. | gsap 3D transforms. | Keyboard exists but focus order is complex. | Excluded | Overbuilt for a small quote list. |
| [MorphSlider](https://reactbits.dev/components/morph-slider) | WebGL slider that melts between images. | Before and after images. | Dramatic comparison. | ogl plus gsap. | Pointer or drag; motion. | Excluded | No image comparison task. |
| [DriftWall](https://reactbits.dev/components/drift-wall) | Endless perspective wall of tiles drifting past. | Background. | Depth. | Continuous transform loop. | Motion; focus confusion. | Excluded | Decorative endless motion. |
| [AccordionGallery](https://reactbits.dev/components/accordion-gallery) | Panels expand on hover or focus with parallax imagery. | Fleet gallery. | Space-efficient images. | gsap plus layout animation. | Hover emphasis; complex focus order. | Excluded | No gallery surface and parallax motion. |
| [SpecularButton](https://reactbits.dev/components/specular-button) | Glass button whose edge catches light that glides toward the cursor. | Primary action. | Premium tactility. | Pointer-light calculation; no dependency. | Hover-only highlight; glass contrast risk. | Excluded | Glass and cursor glide conflict with flat surfaces; the native button is clearer. |
| [OptionWheel](https://reactbits.dev/components/option-wheel) | Curved picker spun with scroll, drag or arrow keys. | Status or time picker. | Tactile selection. | Transform loop plus gesture handling. | Non-standard selection; keyboard exists but is unfamiliar. | Excluded | Slower and less predictable than the existing SelectMenu. |
| [CurvedInput](https://reactbits.dev/components/curved-input) | Arc-bent input with a curved caret and submit button. | Search. | Distinctive. | Curved text layout. | Caret and readability problems; non-standard. | Excluded | Curved text harms reading and typing. |
| [LineSidebar](https://reactbits.dev/components/line-sidebar) | Navigation list with a cursor-proximity highlight. | Main sidebar. | Subtle responsiveness. | Pointer tracking per item. | Highlight depends on pointer; active state already exists. | Excluded | Duplicates nav state and adds pointer-dependent emphasis. |
| [AnimatedList](https://reactbits.dev/components/animated-list) | Rows spring into view, with gliding selection and arrow keys. | Overview attention queue and enquiry register. | Rows settle with a short stagger, keeping scan rhythm without blocking clicks. | CSS transform and opacity with `--i` delays; hugeicons and motion removed. | Mobile rows are buttons and desktop rows keep their keyboard-operable Open record action; the row click is only a shortcut; under 400 ms; reduced motion disables the stagger. | Adapted | Adopted the reveal pattern only; no dependency and no glide selection. |
| [ScrollStack](https://reactbits.dev/components/scroll-stack) | Cards pin and stack as you scroll. | Enquiry detail sections. | Layered reading. | Scroll-linked pinning. | Scroll hijack; breaks reading and focus order. | Excluded | Scroll pinning conflicts with normal document flow. |
| [BubbleMenu](https://reactbits.dev/components/bubble-menu) | Circular expanding menu with staggered items. | Row actions. | Compact actions. | gsap plus radial layout. | Radial menus are hard to scan; focus order. | Excluded | Row actions are clearer as visible buttons. |
| [MagicBento](https://reactbits.dev/components/magic-bento) | Bento grid with cursor edge light and a click wave. | Overview. | Dashboard energy. | Pointer lighting plus hugeicons dependencies. | Hover emphasis; dependency weight. | Excluded | The dashboard already uses a calm grid; extra light and dependencies are unjustified. |
| [CircularGallery](https://reactbits.dev/components/circular-gallery) | Curved image gallery you can drag, scroll or tab through. | Fleet gallery. | Immersive. | 3D transforms plus drag. | Drag-heavy; complex focus order. | Excluded | No gallery content and drag interaction. |
| [ReflectiveCard](https://reactbits.dev/components/reflective-card) | Metal ID card that reflects a camera or looping video. | Customer card. | Premium identity. | Camera or video plus a reflection shader; hugeicons. | Camera permission; motion. | Excluded | Camera dependency and privacy cost. |
| [CardNav](https://reactbits.dev/components/card-nav) | Navigation bar that springs open into cards of links. | Top navigation. | Rich navigation. | Layout animation; hugeicons. | Disclosure complexity; focus order. | Excluded | Seven destinations fit the sidebar; no card nav needed. |
| [Stack](https://reactbits.dev/components/stack) | Draggable pile of cards you can flick and click through. | Enquiries. | Tactile triage. | motion plus drag physics. | Drag sorting is inaccessible. | Excluded | Drag-only triage with a motion dependency. |
| [FluidGlass](https://reactbits.dev/components/fluid-glass) | 3D glass object refracts a headline and follows the cursor. | Hero. | Apple-style glass. | 3D refraction loop. | Contrast and motion. | Excluded | Heavy glassmorphism is explicitly out of scope. |
| [PillNav](https://reactbits.dev/components/pill-nav) | Pill navigation with a rising fill and rolling labels. | Mobile tabs. | Playful active state. | CSS transforms on change. | Rolling labels can confuse; active state already exists. | Excluded | The current tab bar is clearer and scrollable. |
| [TiltedCard](https://reactbits.dev/components/tilted-card) | Card tilts to the cursor with glare and floating layers. | Enquiry summary. | Depth. | Pointer transforms. | Hover-only; motion. | Excluded | Records should stay still. |
| [Masonry](https://reactbits.dev/components/masonry) | Masonry gallery that springs into place and opens a lightbox. | Fleet gallery. | Dense images. | react-dom 19 plus hugeicons. | Lightbox focus management; React 19 peer. | Excluded | Wrong content type and a React 19 dependency. |
| [GlassSurface](https://reactbits.dev/components/glass-surface) | Liquid glass panel that bends what is behind it. | Panels and modals. | Premium depth. | Backdrop refraction. | Contrast risk; GPU cost. | Excluded | Glassmorphism is excluded by the brief. |
| [DomeGallery](https://reactbits.dev/components/dome-gallery) | Immersive 3D dome gallery of images. | Fleet gallery. | Immersive. | @use-gesture plus 3D transforms. | Gesture-first; motion. | Excluded | Gesture-heavy gallery with no content. |
| [ChromaGrid](https://reactbits.dev/components/chroma-grid) | Grayscale photo cards regain colour under a spotlight. | Fleet cards. | Focus effect. | Pointer spotlight. | Colour-only emphasis; contrast. | Excluded | Colour-dependent hover effect. |
| [Folder](https://reactbits.dev/components/folder) | Folder opens its flap with pages you can pick. | Documents. | Familiar metaphor. | 3D flap animation. | Animated disclosure; focus order. | Excluded | A document list is simpler and accessible. |
| [StaggeredMenu](https://reactbits.dev/components/staggered-menu) | Menu items stagger in on open. | Mobile menu. | Polished open. | gsap timeline. | Delayed items; motion. | Excluded | A menu should open instantly. |
| [ModelViewer](https://reactbits.dev/components/model-viewer) | Product-style 3D model viewer. | Crane model. | Show the plant. | three, @react-three/fiber and drei. | Canvas-only content; heavy. | Excluded | No 3D assets and three dependencies. |
| [Lanyard](https://reactbits.dev/components/lanyard) | Swinging 3D badge on a stretchy woven band. | Staff badge. | Playful identity. | three physics loop. | Drag-only; motion. | Excluded | three dependency and novelty. |
| [ProfileCard](https://reactbits.dev/components/profile-card) | Framed profile card with holographic foil. | Customer profile. | Rich identity. | Pointer tilt plus hugeicons. | Hover shine; contrast. | Excluded | Holographic treatment is decorative. |
| [Dock](https://reactbits.dev/components/dock) | macOS-style dock with magnification and menus. | App switcher. | Familiar on Mac. | Pointer magnification; React 19. | Moving targets; React 19 peer. | Excluded | Sidebar navigation is clearer and cross-platform. |
| [GooeyNav](https://reactbits.dev/components/gooey-nav) | Active pill breaks into goo and flows to the chosen item. | Top navigation. | Playful active state. | SVG filter goo animation. | Motion; the filter can blur text. | Excluded | Goo filter harms legibility. |
| [PixelCard](https://reactbits.dev/components/pixel-card) | Card fills with twinkling pixels on hover. | Enquiry card. | Attention. | Per-pixel DOM updates. | Hover-only; motion. | Excluded | Decorative pixel noise on records. |
| [Carousel](https://reactbits.dev/components/carousel) | Swipeable cards with five transitions and autoplay. | Testimonials. | Compact stories. | Autoplay plus transitions; hugeicons. | Autoplay needs a pause control; swipe. | Excluded | No testimonial carousel in the desk. |
| [SpotlightCard](https://reactbits.dev/components/spotlight-card) | Soft spotlight follows the pointer across cards. | KPI cards. | Focus. | Pointer lighting. | Hover-only; contrast. | Excluded | KPI cards must read without hover. |
| [BorderGlow](https://reactbits.dev/components/border-glow) | Mesh-gradient border follows cursor direction. | Primary button. | Standout action. | Animated border gradient. | Glow and contrast; motion. | Excluded | Glow and gradients are outside the brief. |
| [FlyingPosters](https://reactbits.dev/components/flying-posters) | 3D posters twist and flip with scroll or drag. | Marketing. | Kinetic. | 3D transforms plus scroll. | Scroll and drag; motion. | Excluded | No poster content and scroll hijack. |
| [CardSwap](https://reactbits.dev/components/card-swap) | 3D card stack sends the front card to the back on a timer. | Feature cards. | Rotating highlights. | 3D transforms plus timer; hugeicons. | Auto-changing content; motion. | Excluded | Auto-rotation steals attention. |
| [GlassIcons](https://reactbits.dev/components/glass-icons) | Liquid glass icons that bend colour behind them. | Sidebar icons. | Premium icon treatment. | Refraction effects. | Contrast and legibility. | Excluded | Glass icons reduce clarity at small sizes. |
| [DecayCard](https://reactbits.dev/components/decay-card) | Image card tears and melts as the pointer moves. | Gallery. | Dramatic. | Per-pointer distortion. | Hover-only destruction; motion. | Excluded | Destructive visual metaphor on records. |
| [FlowingMenu](https://reactbits.dev/components/flowing-menu) | Full-height menu with a liquid band and marquee previews. | Main navigation. | Immersive. | Liquid animation; hugeicons. | Hover marquee; focus order. | Excluded | Overbuilt navigation for seven routes. |
| [ElasticSlider](https://reactbits.dev/components/elastic-slider) | Slider grows and stretches past either end. | Budget filter. | Tactile range. | Pointer spring; hugeicons. | Non-standard slider; keyboard needs work. | Excluded | No range filtering task; native inputs suffice. |
| [Counter](https://reactbits.dev/components/counter) | Odometer-style digits roll to each new value. | Overview KPI values. | The direction of change is legible as digits roll. | One requestAnimationFrame; no dependency. | Animated digits aria-hidden; final value in screen-reader-only text; reduced motion shows it instantly. | Adapted | Second AnimatedNumber variant, used where a value changes by several units. |
| [InfiniteMenu](https://reactbits.dev/components/infinite-menu) | Draggable sphere of image tiles. | Fleet selector. | Novel browsing. | 3D sphere plus drag. | Drag-only; no clear order. | Excluded | Sphere navigation is unpredictable. |
| [Stepper](https://reactbits.dev/components/stepper) | Multi-step flow with a gliding step indicator. | Three-step enquiry form. | Progress is visible and visited steps are reachable. | CSS transitions; hugeicons removed. | Ordered list, `aria-current="step"`, real buttons for visited steps. | Adapted | Fits the existing three-step flow; rebuilt without the icon dependency. |
| [BounceCards](https://reactbits.dev/components/bounce-cards) | Fan of photo cards that bounce in and spread on hover. | Fleet cards. | Playful reveal. | Spring transforms. | Hover spread; motion. | Excluded | No photo-card surface and bounce distracts. |

## 7. Micro-interactions (34)

Micro-interactions were judged on whether they make a desk action clearer. Confirmation, toast and completion patterns were adapted; novel gestures were not.

| Component | Purpose | Application use | UX benefit | Performance cost | Accessibility | Decision | Reason |
|---|---|---|---|---|---|---|---|

| [Shredder](https://reactbits.dev/micro/shredder) | List with a paper shredder that cuts dragged rows into strips. | Delete enquiry. | Satisfying destructive action. | react-dom 19 plus per-strip animation. | Drag-only destructive action. | Excluded | Destructive actions need explicit confirmation, not a shredder. |
| [PaperCrumple](https://reactbits.dev/micro/paper-crumple) | Image crumples into a 3D sheet while held and dragged. | Archive. | Tactile archive. | three 3D. | Hold and drag only; motion. | Excluded | three dependency and gesture-only interaction. |
| [TearTicket](https://reactbits.dev/micro/tear-ticket) | Perforated ticket stub tears off fibre by fibre. | Quote acceptance. | Physical metaphor. | motion plus fibre simulation. | Drag-only; motion. | Excluded | Acceptance should be a labelled button with a confirmation step. |
| [FlipCard](https://reactbits.dev/micro/flip-card) | Two-faced card flips in 3D on click, drag or flick. | Enquiry detail. | Reveals secondary information. | motion 3D flip. | One face is hidden; focus order. | Excluded | A hidden back face adds a motion dependency. |
| [BranchedMenu](https://reactbits.dev/micro/branched-menu) | Collapsible tree with traced branch lines. | Settings or navigation. | Shows hierarchy. | SVG path animation; hugeicons. | Complex disclosure; focus order. | Excluded | No deep hierarchy to justify it. |
| [FolderFloat](https://reactbits.dev/micro/folder-float) | Notes spring out of a folder into a floating cloud. | Documents. | Playful reveal. | matter-js physics. | Hover or press only; motion. | Excluded | Physics dependency for a plain file list. |
| [RefineFrame](https://reactbits.dev/micro/refine-frame) | Media frame steps an image through generation stages. | Image preview. | Shows processing. | Stage transitions; hugeicons. | Automatic progress without text. | Excluded | No image-generation workflow. |
| [ThoughtLine](https://reactbits.dev/micro/thought-line) | Reasoning trace with a live clock that folds into one line. | Activity log. | Compact history. | motion plus hugeicons. | Animated folding; focus. | Excluded | The activity log is already a simple list. |
| [VoicePill](https://reactbits.dev/micro/voice-pill) | Mic button swells into an equalizer and timer while recording. | Note dictation. | Clear recording state. | Audio capture plus animation; hugeicons. | Microphone permission; motion. | Excluded | No speech capture in the demo. |
| [SloshGauge](https://reactbits.dev/micro/slosh-gauge) | Tank gauge with liquid that chases the value and splashes. | Pipeline gauge. | Playful data display. | Liquid animation. | Motion; the value still needs text. | Excluded | Pipeline bars are clearer and immediate. |
| [PromptBar](https://reactbits.dev/micro/prompt-bar) | Chat composer with sources, commands, model picker and attachments. | Assistant input. | Powerful composer. | motion plus hugeicons. | Complex combobox with many states. | Excluded | No assistant feature. |
| [SwipeToast](https://reactbits.dev/micro/swipe-toast) | Toast swipes down to dismiss and burns a thin fuse. | Save, send and status toasts. | Dismiss by drag or button, with visible remaining time that pauses. | CSS transform plus one interval; motion and hugeicons removed. | `role="status"` or `alert`, explicit dismiss button, timer pauses on hover and focus, no swipe-only path. | Adapted | Kept the fuse and drag affordance, rebuilt accessibly. |
| [SlingButton](https://reactbits.dev/micro/sling-button) | Send button you pull back and release like a slingshot. | Send quote or message. | Satisfying send. | motion spring plus drag. | Drag-only primary action; undiscoverable. | Excluded | The primary action must stay a visible, keyboard-operable button. |
| [BellToggle](https://reactbits.dev/micro/bell-toggle) | Toggle rings a bell, crossfades the label and unfurls. | Notification setting. | Clear on and off. | motion plus hugeicons. | Motion; still needs switch semantics. | Excluded | No notification settings in scope. |
| [CallChip](https://reactbits.dev/micro/call-chip) | Tool-call chip fills as a timer ticks and ends green or red. | Activity status. | Live progress. | Timer plus colour animation; hugeicons. | Colour-dependent outcome. | Excluded | Status already uses text badges. |
| [StatusMark](https://reactbits.dev/micro/status-mark) | Glyph morphs from idle ring to progress arc to check. | Job status. | Compact progress. | motion SVG morph. | Icon-only without a label. | Excluded | Text status is clearer and already present. |
| [GlideSelect](https://reactbits.dev/micro/glide-select) | Select chip whose highlight glides between rows. | Status or assignee select. | Smooth selection. | hugeicons plus popover positioning. | Would replace tested combobox semantics. | Excluded | The existing SelectMenu is accessible and proven; cosmetic glide is not worth the regression risk. |
| [SwipeRow](https://reactbits.dev/micro/swipe-row) | Row swipes open to actions and deletes on a full swipe. | Enquiry rows. | Quick actions. | motion plus hugeicons. | Hidden actions, destructive gesture, keyboard gaps. | Excluded | Actions must stay visible and keyboard reachable; accidental delete risk. |
| [JellyRadio](https://reactbits.dev/micro/jelly-radio) | Radio chips swell and push their neighbours outward. | Priority filter. | Tactile choice. | motion. | Moving targets; non-standard. | Excluded | Native radios and tabs are clearer. |
| [CometDial](https://reactbits.dev/micro/comet-dial) | Tick-ring dial flicked by angle with a comet trail. | Time picker. | Tactile dial. | motion plus angle drag. | Dial gestures; keyboard support. | Excluded | No dial input; the form uses selects. |
| [WakeSlider](https://reactbits.dev/micro/wake-slider) | Thumbless bar slider with a wake behind the handle. | Budget range. | Clean range input. | motion plus pointer tracking. | Non-standard slider; drag. | Excluded | No range input in the product. |
| [CodeSlots](https://reactbits.dev/micro/code-slots) | One-time code digits spring into slots with paste and autofill. | Authentication. | Clear code entry. | motion plus hugeicons. | Multiple inputs; autofill. | Excluded | The demo has no authentication. |
| [DodgeField](https://reactbits.dev/micro/dodge-field) | Children dodge the pointer until it relents. | None. | Playful. | motion plus per-pointer movement. | Actively avoids the cursor; unusable. | Excluded | An interface that dodges input is hostile. |
| [LatticeLoader](https://reactbits.dev/micro/lattice-loader) | Lattice cells brighten in a wave beside a stopwatch. | Loading. | Branded loader. | CSS wave loop. | No progress semantics; motion. | Excluded | A text loading state is sufficient. |
| [ScrubField](https://reactbits.dev/micro/scrub-field) | Number chip you drag to scrub, with click to type. | Rate or quantity. | Fast numeric adjustment. | motion plus drag. | Drag-first; click-to-type fallback helps. | Excluded | No high-frequency numeric scrubbing. |
| [FuseButton](https://reactbits.dev/micro/fuse-button) | Done button carries Undo on a burning fuse. | Status change undo. | Time-boxed undo. | Timer plus fuse animation; hugeicons. | Expiring affordance; time pressure. | Excluded | Undo should be explicit, not expire on a decorative fuse. |
| [WarmTooltip](https://reactbits.dev/micro/warm-tooltip) | First tooltip waits, then siblings open instantly while warm. | Icon-only controls. | Less flicker across adjacent controls; labels on demand. | Tiny local component; no motion or React 19. | Focus and hover, Escape dismiss, `role="tooltip"`, `aria-describedby`. | Reimplemented | The pattern is useful; the source needs React 19, so it was rebuilt in-house. |
| [SlideCommit](https://reactbits.dev/micro/slide-commit) | Slide-to-confirm handle spins while running, then becomes done. | Send quote or convert job. | Deliberate commit. | motion plus hugeicons. | Slide gesture excludes keyboard and switch users. | Excluded | A confirm dialog already provides deliberate, accessible commitment. |
| [RubberSegment](https://reactbits.dev/micro/rubber-segment) | Segmented control with a rubber thumb that stretches. | Enquiry tabs. | Tactile switch. | motion. | Moving target; keyboard is workable. | Excluded | Tabs are already simple and immediate. |
| [PulseHeart](https://reactbits.dev/micro/pulse-heart) | Like button contracts, flips colour and pulses the count. | None. | Delight. | motion plus icon dependency. | Colour and motion. | Excluded | No like action. |
| [SpringCheck](https://reactbits.dev/micro/spring-check) | Checkbox row springs, draws a tick and strikes the label. | Follow-up completion. | A short spring and drawn tick confirm completion without a modal. | CSS keyframes; motion removed. | Native button whose accessible label changes to Completed; disabled while finishing; reduced motion commits instantly. | Adapted | Clear completion feedback for a frequent desk action. |
| [PeekRating](https://reactbits.dev/micro/peek-rating) | Stars lift toward the pointer and commit with a pop. | Customer rating. | Playful rating. | Pointer wave plus hugeicons. | Pointer-led; rating semantics. | Excluded | No rating workflow. |
| [HoldButton](https://reactbits.dev/micro/hold-button) | Hold-to-confirm button with a rising liquid fill. | Delete or cancel. | Prevents accidental action. | Hold timer plus fill; no dependency. | Keyboard and switch users cannot hold; timing. | Excluded | Confirm dialogs are accessible and equally deliberate. |
| [SquishSwitch](https://reactbits.dev/micro/squish-switch) | Switch thumb stretches and squashes when flicked. | Settings toggle. | Tactile on and off. | motion. | Motion; still needs switch semantics. | Excluded | Few settings; a native checkbox or switch is enough. |

## 8. Backgrounds (67)

Backgrounds are the clearest exclusion group. A full-viewport render loop has no place behind operational records, and the brief explicitly rules out decorative gradients, glow and continuous animation.

| Component | Purpose | Application use | UX benefit | Performance cost | Accessibility | Decision | Reason |
|---|---|---|---|---|---|---|---|

| [Heatwave](https://reactbits.dev/backgrounds/heatwave) | Arcs of heat rise from a point and react to the cursor. | Full-viewport background. | Warm atmosphere. | Continuous render loop with pointer interaction. | Motion sensitivity; must sit behind text. | Excluded | Rising heat behind records adds motion and GPU cost with no task value. |
| [LineSpiral](https://reactbits.dev/backgrounds/line-spiral) | Glowing lines spiral down an endless 3D tunnel. | Full-viewport background. | Depth and energy. | Continuous 3D render loop. | Motion; contrast. | Excluded | Endless tunnel motion competes with the interface. |
| [NeonGlyphs](https://reactbits.dev/backgrounds/neon-glyphs) | Deep field of glowing neon glyphs in a 3D plane. | Full-viewport background. | Futuristic mood. | Continuous GPU field. | Motion; text-like noise confuses scanning. | Excluded | Glowing glyphs compete with real labels. |
| [HoloMosaic](https://reactbits.dev/backgrounds/holo-mosaic) | Holographic tiles split light into sweeping colour. | Full-viewport background. | Rich colour. | Continuous tile animation with glitter. | Motion; contrast. | Excluded | Holographic motion and glitter are decorative. |
| [GradientASCII](https://reactbits.dev/backgrounds/gradient-ascii) | Soft gradient glows drawn in ASCII characters that scramble. | Marketing background. | Retro texture. | Character-grid animation on pointer. | Low contrast; motion. | Excluded | Decorative gradient and scramble reduce contrast. |
| [FluxLines](https://reactbits.dev/backgrounds/flux-lines) | Glowing flux lines trace a churning magnetic fluid. | Full-viewport background. | Magnetic energy. | Continuous render loop. | Motion; pointer-only response. | Excluded | Cursor-magnet field is spectacle, not information. |
| [PatternWaves](https://reactbits.dev/backgrounds/pattern-waves) | Lit halftone surface moves like draped silk. | Full-viewport background. | Tactile texture. | ogl shader loop. | Motion; contrast behind text. | Excluded | A moving silk surface sits behind every record without helping read it. |
| [MicroSlats](https://reactbits.dev/backgrounds/micro-slats) | Wall of tiny slats becomes a rolling sea in perspective. | Full-viewport background. | Depth. | ogl shader loop. | Motion; visual noise. | Excluded | Perspective motion adds noise behind dense tables. |
| [ShapeWaves](https://reactbits.dev/backgrounds/shape-waves) | Field of shapes brightens and grows along rolling waves. | Full-viewport background. | Playful geometry. | vgpu dependency and continuous loop. | Motion; contrast. | Excluded | vgpu dependency and rolling motion. |
| [AeroShards](https://reactbits.dev/backgrounds/aero-shards) | Silk ribbons of glass shards stream through layered depth. | Full-viewport background. | Cinematic depth. | vgpu dependency and continuous loop. | Motion; contrast. | Excluded | vgpu dependency and streaming glass shards. |
| [GhostFibers](https://reactbits.dev/backgrounds/ghost-fibers) | Glowing fibres twist and drift through soft depth. | Full-viewport background. | Atmospheric depth. | Continuous render loop. | Motion; contrast. | Excluded | Fibre drift adds depth but no task value. |
| [CRTWarp](https://reactbits.dev/backgrounds/crt-warp) | Blocky plasma on a curved CRT with scanlines and power-on. | Marketing background. | Retro character. | Continuous CRT simulation. | Flicker risk; motion. | Excluded | CRT nostalgia and scanlines are not product language. |
| [MoltenMetal](https://reactbits.dev/backgrounds/molten-metal) | Caustic filaments heat up under the cursor and flare on click. | Full-viewport background. | Industrial energy. | Continuous shader loop. | Motion; pointer-only. | Excluded | Caustic metal and click flares are decorative. |
| [GradientWaves](https://reactbits.dev/backgrounds/gradient-waves) | Satin waves roll in from a hazy horizon. | Full-viewport background. | Calm movement. | Continuous render loop. | Motion; contrast. | Excluded | Gradient waves conflict with flat surfaces. |
| [WebThreads](https://reactbits.dev/backgrounds/web-threads) | Glowing threads weave through pinch points and light up. | Full-viewport background. | Network motif. | Continuous render loop with pointer response. | Motion; pointer-only. | Excluded | Glowing threads are pointer-reactive spectacle. |
| [Topography](https://reactbits.dev/backgrounds/topography) | 3D contour landscape rises under the cursor. | Full-viewport background. | Tactile terrain. | Continuous 3D render loop. | Motion; pointer-only. | Excluded | A contour landscape rising under the cursor is decorative. |
| [LightTunnel](https://reactbits.dev/backgrounds/light-tunnel) | Fibre-optic tunnel with comets racing into depth. | Full-viewport background. | Speed and depth. | Continuous 3D loop. | Motion; photosensitivity. | Excluded | Fibre tunnel and comets are continuous motion. |
| [SlicedWaves](https://reactbits.dev/backgrounds/sliced-waves) | Waves of colour sliced into glowing bars in depth. | Full-viewport background. | Dimensional colour. | Continuous render loop. | Motion; contrast. | Excluded | Sliced light bars add depth but no information. |
| [AcidSquares](https://reactbits.dev/backgrounds/acid-squares) | Rolling field of glossy squares ripples under two lights. | Full-viewport background. | Playful colour. | Continuous render loop. | Motion; contrast. | Excluded | Glossy rolling squares are continuous motion. |
| [Scanner](https://reactbits.dev/backgrounds/scanner) | Interference lines swept by a scan beam with a CRT finish. | Full-viewport background. | Technical mood. | Continuous scan loop. | Flicker risk; motion. | Excluded | A scan beam implies system activity that is not real. |
| [Ferrofluid](https://reactbits.dev/backgrounds/ferrofluid) | Magnetic fluid spikes roll in and rise under the cursor. | Full-viewport background. | Organic depth. | Continuous render loop. | Motion; contrast. | Excluded | Magnetic fluid reacting to the cursor is decorative. |
| [Lightfall](https://reactbits.dev/backgrounds/lightfall) | Streaks of light fall through a tunnel and warp on hold. | Full-viewport background. | Cinematic motion. | Continuous render loop. | Motion; hold interaction. | Excluded | Falling light and hold-to-warp are spectacle. |
| [LiquidEther](https://reactbits.dev/backgrounds/liquid-ether) | Glowing liquid swirls under the cursor, coloured by speed. | Full-viewport background. | Fluidity. | Continuous shader loop. | Motion; pointer-only. | Excluded | Glowing liquid swirls under the cursor. |
| [Prism](https://reactbits.dev/backgrounds/prism) | Rotating prism of spectral light with configurable motion. | Full-viewport background. | Spectral colour. | Continuous render loop. | Motion; contrast. | Excluded | A rotating prism is continuous decorative colour. |
| [DarkVeil](https://reactbits.dev/backgrounds/dark-veil) | Silky veil of light drifts in the dark and bends to the cursor. | Full-viewport background. | Calm depth. | Continuous render loop. | Motion; contrast. | Excluded | A drifting veil is decorative and reduces text contrast. |
| [LightPillar](https://reactbits.dev/backgrounds/light-pillar) | Swirling pillar of light ignites and leans toward the cursor. | Full-viewport background. | Dramatic focal point. | Continuous render loop. | Motion; brightness. | Excluded | A pillar igniting on load is a marketing gesture. |
| [Antigravity](https://reactbits.dev/backgrounds/antigravity) | Particles lift into a ring around the cursor and burst on click. | Full-viewport background. | Playful physics. | Continuous particle loop. | Motion; pointer-only. | Excluded | A particle ring following the cursor is decorative. |
| [Silk](https://reactbits.dev/backgrounds/silk) | Satin folds turn toward the cursor and ripple on click. | Full-viewport background. | Soft luxury. | Continuous shader loop. | Motion; contrast. | Excluded | Satin folds reacting to the cursor carry no information. |
| [FloatingLines](https://reactbits.dev/backgrounds/floating-lines) | Fine glowing lines drift, part around the cursor and curl on click. | Full-viewport background. | Light movement. | Continuous render loop. | Motion; pointer-only. | Excluded | Ribbons parting around the cursor are decorative. |
| [SideRays](https://reactbits.dev/backgrounds/side-rays) | Shafts of light fan in from an edge and shimmer slowly. | Full-viewport background. | Cinematic light. | Continuous render loop. | Motion; contrast. | Excluded | Shafts of light shimmer continuously behind content. |
| [LightRays](https://reactbits.dev/backgrounds/light-rays) | Volumetric rays from any edge, steered by the cursor. | Full-viewport background. | Depth and atmosphere. | Continuous render loop. | Motion; contrast. | Excluded | Volumetric rays steered by the cursor are decorative. |
| [PixelBlast](https://reactbits.dev/backgrounds/pixel-blast) | Dithered pixel clouds drift and light up under the cursor. | Full-viewport background. | Retro texture. | Continuous particle loop. | Motion; contrast. | Excluded | Pixel clouds and ripples are decorative. |
| [ColorBends](https://reactbits.dev/backgrounds/color-bends) | Vibrant colour bends with smooth flowing animation. | Full-viewport background. | Rich colour. | three WebGL loop. | Motion; contrast. | Excluded | three dependency and flowing colour. |
| [LineWaves](https://reactbits.dev/backgrounds/line-waves) | Fine lines flow in silky waves under a drifting band of light. | Full-viewport background. | Calm movement. | Continuous render loop. | Motion; contrast. | Excluded | Silky line waves are continuous motion. |
| [Radar](https://reactbits.dev/backgrounds/radar) | Radar scope with a phosphor sweep and moving contacts. | Full-viewport background. | Operations motif. | Continuous sweep loop. | Motion; implies live monitoring. | Excluded | A radar sweep implies monitoring that does not exist. |
| [SoftAurora](https://reactbits.dev/backgrounds/soft-aurora) | Soft aurora shader with Perlin noise and gradient palettes. | Full-viewport background. | Calm colour. | Continuous GPU shader. | Motion; contrast. | Excluded | Aurora noise is continuous GPU work for atmosphere. |
| [MagicRings](https://reactbits.dev/backgrounds/magic-rings) | Glowing rings pulse outward and swell toward the cursor. | Full-viewport background. | Rhythmic focus. | Continuous render loop. | Motion; contrast. | Excluded | Pulsing rings react to the cursor with no task value. |
| [Aurora](https://reactbits.dev/backgrounds/aurora) | Soft aurora flows across the top of the page. | Full-viewport background. | Calm gradient. | Continuous render loop. | Motion; low contrast. | Excluded | Aurora drift is decorative and lowers contrast. |
| [Plasma](https://reactbits.dev/backgrounds/plasma) | Folds of satin light twist through the dark and follow the cursor. | Full-viewport background. | Rich movement. | Continuous shader loop. | Motion; contrast. | Excluded | Satin plasma folds move continuously. |
| [PlasmaWave](https://reactbits.dev/backgrounds/plasma-wave) | Two ribbons of plasma curl through each other. | Full-viewport background. | Energy. | Continuous shader loop. | Motion; contrast. | Excluded | Twin plasma ribbons are pure spectacle. |
| [Particles](https://reactbits.dev/backgrounds/particles) | Drifting 3D particle field with constellation lines. | Full-viewport background. | Depth. | Continuous particle loop. | Motion; contrast. | Excluded | A 3D particle field with constellation lines is decorative. |
| [GradientBlinds](https://reactbits.dev/backgrounds/gradient-blinds) | Satin gradient blinds lit by a spotlight that follows the cursor. | Full-viewport background. | Soft light. | Continuous render loop. | Motion; contrast. | Excluded | Gradient blinds and spotlight conflict with the flat identity. |
| [Grainient](https://reactbits.dev/backgrounds/grainient) | Flowing grainy gradients you can stir with the cursor. | Full-viewport background. | Texture and colour. | Continuous shader loop. | Motion; contrast. | Excluded | A grainy gradient is a decorative gradient. |
| [GridScan](https://reactbits.dev/backgrounds/grid-scan) | 3D grid room swept by a light that follows the view. | Full-viewport background. | Spatial depth. | Continuous 3D loop. | Motion; contrast. | Excluded | A scanning grid room is continuous motion. |
| [Beams](https://reactbits.dev/backgrounds/beams) | Glossy ribbons ripple in the dark and catch the light. | Full-viewport background. | Luxurious depth. | Continuous shader loop. | Motion; contrast. | Excluded | Glossy ribbons ripple continuously behind content. |
| [PixelSnow](https://reactbits.dev/backgrounds/pixel-snow) | Pixel-art snowflakes drift in layers and react to the cursor. | Full-viewport background. | Seasonal charm. | Continuous particle loop. | Motion; contrast. | Excluded | Falling snow is seasonal decoration. |
| [Lightning](https://reactbits.dev/backgrounds/lightning) | Branching lightning bends toward the cursor and strikes on click. | Full-viewport background. | Dramatic energy. | Continuous render loop. | Flashing risk; motion. | Excluded | Lightning flashes and click strikes risk photosensitivity. |
| [PrismaticBurst](https://reactbits.dev/backgrounds/prismatic-burst) | Burst of prismatic rays leans toward the cursor and pulses on click. | Full-viewport background. | Spectacle. | Continuous shader loop. | Motion; contrast. | Excluded | Prismatic rays and click waves are decorative. |
| [Galaxy](https://reactbits.dev/backgrounds/galaxy) | Endless flight through a starfield with warp jumps. | Full-viewport background. | Immersive depth. | Continuous 3D particle loop. | Motion; photosensitivity. | Excluded | Starfield warp is continuous flight with no endpoint. |
| [Dither](https://reactbits.dev/backgrounds/dither) | Retro dithered waves with cursor trails. | Full-viewport background. | Retro texture. | Continuous render loop. | Motion; contrast. | Excluded | Dithered waves and cursor trails are decorative. |
| [FaultyTerminal](https://reactbits.dev/backgrounds/faulty-terminal) | Flickering CRT terminal of glowing glyphs with glitches. | Full-viewport background. | Hacker mood. | Continuous render loop. | Flicker risk; reads as failure. | Excluded | A flickering CRT implies failure and risks flicker. |
| [RippleGrid](https://reactbits.dev/backgrounds/ripple-grid) | Crisp grid ripples like water and lights up as waves pass. | Full-viewport background. | Technical texture. | Continuous render loop. | Motion; contrast. | Excluded | A water grid ripples continuously behind records. |
| [DotField](https://reactbits.dev/backgrounds/dot-field) | Gradient dot field seen through a lens that follows the cursor. | Full-viewport background. | Depth. | Continuous render loop. | Motion; pointer-only. | Excluded | A lens dot field following the cursor is decorative. |
| [DotGrid](https://reactbits.dev/backgrounds/dot-grid) | Springy dot grid the cursor flicks and drags like jelly. | Full-viewport background. | Playful texture. | Continuous physics loop. | Motion; pointer-only. | Excluded | A springy dot grid invites play, not work. |
| [Threads](https://reactbits.dev/backgrounds/threads) | Flowing threads fray and part around the cursor. | Full-viewport background. | Movement. | Continuous render loop. | Motion; contrast. | Excluded | Threads parting around the cursor carry no information. |
| [Hyperspeed](https://reactbits.dev/backgrounds/hyperspeed) | Night highway of light trails that warps into hyperspace on hold. | Full-viewport background. | Speed. | three WebGL loop. | Motion; photosensitivity. | Excluded | three dependency and warp-speed motion. |
| [Iridescence](https://reactbits.dev/backgrounds/iridescence) | Liquid iridescent surface with folds you can stir. | Full-viewport background. | Rich colour. | Continuous shader loop. | Motion; contrast. | Excluded | Iridescent liquid reacting to the cursor is decorative. |
| [Waves](https://reactbits.dev/backgrounds/waves) | Dense flowing lines sway like silk and bend around the cursor. | Full-viewport background. | Calm movement. | Continuous render loop. | Motion; contrast. | Excluded | Dense silk waves are constant motion. |
| [MagnetLines](https://reactbits.dev/backgrounds/magnet-lines) | Magnetic lines swing toward the cursor and spin on click. | Full-viewport background. | Playful physics. | Continuous render loop. | Motion; pointer-only. | Excluded | Magnetic lines swinging and spinning are decoration. |
| [GridDistortion](https://reactbits.dev/backgrounds/grid-distortion) | Image background breaks into blocks under the cursor. | Full-viewport background. | Tactile image. | Continuous distortion loop. | Motion; pointer-only. | Excluded | An image grid distorting under the cursor is decorative. |
| [Ballpit](https://reactbits.dev/backgrounds/ballpit) | Soft-lit pit of physics balls you can shove and throw. | Full-viewport background. | Playful. | Continuous physics simulation. | Motion; pointer-only. | Excluded | A ball pit is a toy, not a background for records. |
| [Orb](https://reactbits.dev/backgrounds/orb) | Glowing orb breathes, trails light and reaches toward the cursor. | Full-viewport background. | Focal glow. | Continuous render loop. | Motion; contrast. | Excluded | A breathing glowing orb is decorative. |
| [LetterGlitch](https://reactbits.dev/backgrounds/letter-glitch) | Field of letters flickers, scrambles and glitches. | Full-viewport background. | Digital texture. | Continuous character animation. | Motion; text-like noise. | Excluded | Glitching letters compete with real text and flicker. |
| [GridMotion](https://reactbits.dev/backgrounds/grid-motion) | Tilted wall of drifting tiles slides with the pointer. | Full-viewport background. | Spatial depth. | Continuous transform loop. | Motion; pointer-only. | Excluded | A drifting tile wall is decorative. |
| [ShapeGrid](https://reactbits.dev/backgrounds/shape-grid) | Drifting grid of shapes with perspective and rainbow trails. | Full-viewport background. | Colour and depth. | Continuous render loop. | Motion; colour noise. | Excluded | Shape grid with rainbow trails is decorative. |
| [LiquidChrome](https://reactbits.dev/backgrounds/liquid-chrome) | Soft ribbons of liquid chrome swirl and catch the light. | Full-viewport background. | Metallic luxury. | Continuous shader loop. | Motion; contrast. | Excluded | Liquid chrome ribbons swirl continuously. |
| [Balatro](https://reactbits.dev/backgrounds/balatro) | Swirling paint shader with cursor stirring and whirlpools. | Full-viewport background. | Playful colour. | Continuous shader loop. | Motion; contrast. | Excluded | The paint shader swirls and reacts to clicks with no task value. |

## 9. Cross-Cutting Findings

### 9.1 What the catalogue is good at

- **Interaction craft.** The strongest entries are small, legible state changes: SpringCheck, SwipeToast, Stepper, AnimatedList, WarmTooltip. They show how to make routine actions feel considered without changing the task.
- **Progressive edge treatment.** GradualBlur is a genuinely useful product pattern, not a demo trick. It is the only visual effect kept in production.
- **Clear cataloguing.** Every entry is available in JS/TS and CSS/Tailwind variants, with explicit dependency metadata. That made dependency-risk screening reliable.

### 9.2 What does not fit an operations desk

- **Pointer-led spectacle.** Cursor trails, magnetic buttons, hover distortion and WebGL text assume a marketing page with a passive visitor. The desk user is reading, comparing and typing; removing or replacing the pointer is a cost, not a benefit.
- **Continuous rendering.** Backgrounds and WebGL components run a render loop even when nothing changes. For a tab left open all day, that is battery and thermal cost with no task value.
- **Hidden gestures.** Swipe-only rows, hold-to-confirm, sling-to-send and shredder metaphors hide actions behind gestures that keyboard and screen-reader users cannot discover.
- **Second design system.** Many components assume Tailwind, shadcn tokens, `motion`, `@hugeicons` or React 19. Installing them would add dependencies faster than it would add value.
- **Motion as default.** Several components animate content into view on scroll. In a record system, delaying the content is a defect: the user came to read it.

### 9.3 Applied design rules that follow from the audit

1. Prefer native semantics; use a custom component only where the platform control is insufficient.
2. Keep motion under 300 ms for state feedback and under 700 ms for one-off number settling.
3. Never rely on hover, drag or colour alone for an action or status.
4. Treat every simulated email, quote decision and job conversion as an explicit, labelled action with a confirmation step.
5. Keep the surface still: one accent, one attention colour, fine rules, no ambient animation.
6. Add a dependency only when the same interaction cannot be built in fewer than roughly 150 lines of local code.

---

## 10. Catalogue Provenance

- Sitemap: `https://reactbits.dev/sitemap.xml` — 221 component URLs across `text-animations`, `animations`, `components`, `backgrounds` and `micro`.
- Registry: `https://reactbits.dev/r/registry.json` — descriptions, dependency lists, file paths and install variants.
- Component pages: every linked page in this document returned HTTP 200 at audit time.
- Per-component manifests: `https://reactbits.dev/r/{Name}-TS-CSS.json` were used for dependency and variant confirmation.

The audit covers the published catalogue as of 8 December 2026. The registry also contains a large, separately published sound-effect family (`Sound*`); those entries are not part of the five visual UI categories or the 221-component sitemap and are therefore outside this audit.
