# Components, states and tools

## Contents
1. States every component needs · 2. Component inventory · 3. Rethinking conventional components · 4. Tools and libraries · 5. Baseline CSS

## 1. States every component needs

A component is finished when all of its applicable states are designed. Missing states are the most common gap between a mockup and a product.

| State | Applies to | Notes |
|---|---|---|
| Default | all | |
| Hover | interactive (pointer) | subtle; inside `@media (hover: hover)` |
| Focus-visible | interactive | 2px ring, 3:1 contrast, never removed |
| Active / pressed | interactive | physical response (checkpoint 1) |
| Selected / current | nav, tabs, options, rows | not by color alone; `aria-current` / `aria-selected` |
| Disabled | controls | explain why when not obvious (tooltip/hint) |
| Loading / pending | buttons, containers, images | checkpoint 2, 10 |
| Empty | lists, tables, search, dashboards | explain + primary action; first-run vs no-results differ |
| Error | fields, containers, pages | checkpoint 5, 6 |
| Success | fields, forms, actions | checkpoint 4 |
| Overflow | text, lists | long names, many items: truncate with title, wrap, or scroll deliberately |
| Read-only / skeleton | forms, content | |

Test every template with extremes: no data, one item, 1,000 items, a 60-character name, a missing image, a slow network.

## 2. Component inventory

**Navigation**: header/navbar · mega menu · sidebar (collapsible) · bottom tab bar (mobile) · breadcrumbs · tabs · pagination · stepper · command palette (⌘K) · table of contents · footer · skip link · back link.

**Actions**: button (primary / secondary / tertiary / destructive; sizes; icon-left/right; loading) · icon button (with `aria-label`) · button group · split button · dropdown menu · floating action button · link.

**Inputs**: text field · textarea (auto-grow) · select / combobox (searchable) · checkbox · radio / selectable cards · switch · slider / range · date and date-range picker · time picker · file upload (drag-drop, progress, preview) · OTP/PIN · search with suggestions · tag input · rating · quantity stepper · color swatch picker · rich text.

**Feedback**: toast · inline alert / banner · dialog (modal) · confirmation dialog · drawer / sheet · popover · tooltip · progress bar / ring · spinner · skeleton · empty state · error state · badge / status chip · notification dot.

**Data display**: card · list / list item · table (sort, filter, select, paginate, sticky header, responsive strategy) · KPI/stat tile · chart · timeline / activity feed · avatar (+ group) · tag · accordion · description list · calendar · kanban · tree · code block (copy) · map.

**Marketing**: hero · logo strip · feature section (several layouts) · product demo / screenshot frame · comparison table · pricing (toggle, tiers, calculator) · testimonial / case study · stats (real only) · FAQ · CTA band · newsletter signup · team · timeline · gallery / carousel · marquee · video with poster.

**Commerce**: product card · gallery/zoom · variant selector · price block · cart drawer · line item · promo code · checkout stepper · order summary · order status tracker · review list.

Atomic structure (Brad Frost): build atoms (button, input, icon, badge) → molecules (field = label + input + hint + error; search bar) → organisms (header, product grid, data table with toolbar) → templates → pages. Tokens sit beneath atoms.

## 3. Rethinking conventional components

Pick one per project and design it specifically for the content (Refactoring UI: a dropdown is "just a floating box — you can do anything with it").

- **Dropdown / menu** → sections with headings, icons and descriptions, two columns, a featured item, keyboard hints.
- **Radio group** → selectable cards with illustration, price and description.
- **Table** → combine related columns (name + email), add avatars, status chips, inline sparklines, row-expand for detail; on mobile, cards.
- **Pricing** → usage slider that reprices, a comparison matrix that highlights the differences only, "which plan?" helper.
- **Feature list** → annotated real screenshot, interactive tabs that swap the visual, a before/after slider.
- **Testimonials** → one large quote with a real photo and a concrete result; a case-study card with a metric.
- **FAQ** → searchable, grouped, or answered inline next to the relevant section instead of a bottom accordion.
- **Empty state** → a guided first step, sample data, or a template gallery.
- **Navigation** → index-style full-screen menu, numbered sections, a dock; keep labels plain.
- **Footer** → a designed ending: big wordmark, a final CTA, local time/status, a colophon.
- **404** → on-brand, helpful, with search and top links.
- **Form** → conversational single-question steps for long onboarding; inline editing for settings.

## 4. Tools and libraries

Check the repo first and use what is there. Versions move fast: confirm the current API with the package's docs or README (`npm view <pkg> readme`) before relying on memory.

**Frameworks**
- Plain HTML/CSS/JS — single pages, artifacts, small sites. No build step.
- **Astro** — content and marketing sites; ships zero JS by default; islands for interactive parts.
- **Next.js** (App Router) / **Vite + React** — apps, dashboards, anything with auth and data.
- SvelteKit, Nuxt, Remix/React Router — equally fine when the team uses them.

**Styling**
- **Tailwind CSS v4** — tokens via `@theme` in CSS; `npm i tailwindcss @tailwindcss/vite`. Define your own theme; default Tailwind colors and `rounded-xl shadow-lg` everywhere is a slop tell.
- Plain CSS with custom properties, nesting, `@layer`, container queries — fully capable now.
- CSS Modules / vanilla-extract for component scoping.

**Accessible primitives (bring behavior, you bring the look)**
- **Radix UI** primitives; **shadcn/ui** (copy-in components built on Radix/Base UI — restyle radius, colors, type; do not ship the default look) ; **React Aria Components**; **Base UI**; **Ark UI** (multi-framework); **Headless UI**.
- Native first: `<dialog>`, `popover` attribute, `<details>`, `<progress>`, `<input type=date>`, form validation.

**Icons** — Hugeicons: `@hugeicons/react` + `@hugeicons/core-free-icons` (see `icons.md`).

**Motion** — `motion`, `gsap`, `lenis` (see `motion.md`). Component collections with animated pieces to study and adapt: Magic UI, Aceternity UI, React Bits, Motion Primitives, Origin UI. Adapt to your tokens; pasting several of them unmodified is how sites end up looking the same.

**Forms and validation** — `react-hook-form` + `zod` + `@hookform/resolvers`; TanStack Form; Conform (server actions); native Constraint Validation API for plain HTML.

**Data and async** — `@tanstack/react-query` (loading/error/success states, retries, optimistic updates); SWR; `@tanstack/react-table` for tables; `@tanstack/react-virtual` for long lists.

**Feedback** — `sonner` (toasts); `vaul` (mobile drawer); `nprogress` or the framework's route progress; `cmdk` (command palette).

**Media** — `embla-carousel` (carousel); PhotoSwipe / `yet-another-react-lightbox`; `<video>` with poster; MapLibre GL for maps.

**Charts** — follow the `dataviz` skill if available; Recharts, visx, Observable Plot, ECharts, or D3.

**3D / canvas** — `three`, `@react-three/fiber` + `@react-three/drei`, OGL (light WebGL), Spline (designed scenes), Rive/Lottie (vector animation).

**Fonts** — Fontsource packages (`@fontsource-variable/<name>`), `next/font`, or self-hosted WOFF2.

**Color** — Coolors (palette exploration, share URL), `scripts/palette.mjs`; OKLCH pickers; a contrast checker.

**Quality** — Playwright (screenshots, flows), axe-core (accessibility), Lighthouse (performance), `scripts/audit.mjs`.

## 5. Baseline CSS

A small reset that prevents common defects:

```css
*, *::before, *::after { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; scroll-behavior: smooth; }
body { margin: 0; min-height: 100dvh; font-family: var(--font-text); font-size: var(--text-base); line-height: 1.6; color: var(--text); background: var(--bg); -webkit-font-smoothing: antialiased; }
img, picture, video, canvas, svg { display: block; max-width: 100%; }
img, video { height: auto; }
input, button, textarea, select { font: inherit; color: inherit; }
button { cursor: pointer; }
h1, h2, h3, h4 { line-height: 1.1; text-wrap: balance; margin: 0; }
p { text-wrap: pretty; margin: 0; }
a { color: inherit; }
:focus-visible { outline: 2px solid var(--focus); outline-offset: 3px; }
::selection { background: var(--primary); color: var(--on-primary); }
[hidden] { display: none !important; } /* otherwise any display: rule silently overrides the hidden attribute */
html { scroll-padding-top: var(--header-h, 5rem); } /* anchors and focused fields are not hidden under a sticky header */
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.container { width: min(100% - 2rem, 72rem); margin-inline: auto; }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
```
