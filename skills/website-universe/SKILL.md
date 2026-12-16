---
name: website-universe
description: Design and build distinctive, production-quality websites and web apps of any type (landing page, SaaS, dashboard/admin, e-commerce, portfolio, agency, blog, docs, fintech, restaurant/local business, event, nonprofit, education, booking, mobile web app) without generic "AI slop". Use this skill whenever the user asks to create, design, redesign, restyle, polish or improve a website, page, UI, component, dashboard, store, form or app screen, or asks for animations, hover or scroll effects, color palettes, typography, icons, or to make something look better, unique, modern or premium — even if they do not mention design. It identifies the nature of the site, picks fitting components, motion and tools, applies principles from Refactoring UI, Practical UI, Don't Make Me Think and other UI/UX books, uses Hugeicons and a Coolors-style palette method, and ends with a mandatory 10-point UX quality gate (feedback, loading, progress, success, errors, validation, consistency, responsive, navigation, duplicate actions).
---

# Website Universe

Build websites that look like a designer with a point of view made them, and behave like an engineer who cares finished them.

Generic output ("AI slop") is not a styling problem, it is a *decision* problem: when nobody decides who the site is for and what it should feel like, every choice falls back to the statistical average — purple gradient, centered hero, three icon cards, Inter, fade-up on everything. This skill forces the decisions to happen first, then gives the craft to carry them out, then verifies the result behaves properly.

Work through the six phases in order. Phases 1–2 are cheap and are where uniqueness comes from; do not skip them even for a "quick" page.

## Phase 1 — Identify the nature of the site

Before any code, write down (briefly, in your reply or a comment at the top of your plan):

1. **Type** — which archetype(s) from `references/site-types.md` this is. Many projects are hybrids (e.g. SaaS marketing site + dashboard); name each part.
2. **Audience and their state of mind** — who arrives, from where, in what mood, on what device. A farmer checking prices on a cheap Android phone and a CFO comparing vendors on a 27" monitor need different sites.
3. **The one job** — the single action the page must make easy (buy, book, sign up, read, find a number, complete a task). Everything else is secondary and must look secondary.
4. **Content reality** — what real content exists (copy, photos, data, logo, brand colors). Design around real or realistic content; never around lorem ipsum.
5. **Constraints** — existing framework/design system in the repo, performance limits, languages, accessibility needs, and delivery limits such as "one self-contained file" or "no external requests" (these change how fonts and icons are loaded — see the offline section of `references/typography.md` before choosing type).

If the project already has a stack or design system, respect it: read the code first and extend what is there rather than importing a new universe.

If type or audience is truly ambiguous and it changes the build, ask one short question; otherwise state your assumption and proceed.

Then read the matching section of `references/site-types.md`. It lists, per type: what users need, the required pages and components, the signature interactions worth investing in, the recommended stack, and which checkpoints carry the most risk.

**What to read.** The references are long; do not read them all. For every build read: the matching section(s) of `site-types.md`, all of `anti-slop.md`, and `checkpoints.md` (skim the whole file once *before* building, because loading, error and pending states are far cheaper to build in than to retrofit). Read `color.md`, `typography.md` and `icons.md` when you reach those decisions in Phase 3. Open `motion.md` and `components.md` for the specific recipe or component you need. `design-principles.md` and `inspiration.md` are for judgment calls, reviews and reference hunting.

## Phase 2 — Commit to a design direction

Write a 6-line **design brief** before building. This is the anti-slop step.

```
Concept:    one sentence, a metaphor or attitude ("a field notebook", "trading terminal calm", "Sunday print magazine")
Tone:       3 adjectives, and 1 thing it is NOT
Type:       display face + text face (+ mono if useful), and why
Color:      neutral family + 1 primary + (optional) 1 accent, from a Coolors-style 5-color seed
Layout:     how the page breaks the template — the composition idea, and the one conventional component you will rethink
Signature:  the ONE memorable thing (an interaction, a layout idea, a typographic move, an illustration style)
```

Rules for the brief:

- The concept must come from the *subject matter*, not from web trends. A site for a coffee roaster can borrow from packaging labels and roast charts; a logistics dashboard from departure boards.
- Pick **one** signature element and spend your effort budget there. Ten effects is noise; one well-made idea is identity.
- Run the brief against `references/anti-slop.md`. If your brief describes the default (dark hero, purple/blue gradient, glass cards, Inter, emoji icons), change it until it would not fit a different company.

Read `references/anti-slop.md` now — it lists the tells to avoid and the moves that create distinctiveness.

## Phase 3 — Build the system (tokens first)

Define design tokens as CSS custom properties (or the project's theme config) *before* writing components. Systems are what make a site consistent; consistency is checkpoint 7.

- **Color** — follow `references/color.md`: choose a 5-color seed the way Coolors does, expand it into a neutral scale (8–10 shades) + primary scale + semantic colors (success, warning, danger, info), check contrast, reserve the brand color for interactive elements. Use `scripts/palette.mjs` to generate scales and contrast reports, then delete the steps you do not use. Dark mode is optional: ship it only if the user wants it or the type expects it (docs, dev tools, dashboards), and only if you test it; otherwise declare `color-scheme: light`.
- **Typography** — follow `references/typography.md`: a modular scale with few sizes, line-height that tightens as size grows, 45–75 character measure, a display face with character.
- **Spacing and sizing** — one scale (4, 8, 12, 16, 24, 32, 48, 64, 96, 128). Start with too much white space and remove.
- **Depth** — a small elevation set (2–5 shadows) used with meaning; radius set (pick a personality: sharp, soft or pill — not all three).
- **Motion** — duration and easing tokens (see `references/motion.md`).
- **Icons** — Hugeicons only, one stroke width, per `references/icons.md`. Never emoji as UI icons, never mix icon families.

The reasoning behind all of this is in `references/design-principles.md` (hierarchy, emphasis by de-emphasis, spacing, color, depth, usability, psychology). Read it when making a judgment call or when something "looks off" and you cannot say why.

## Phase 4 — Compose pages and components

1. **Structure before style.** Lay out content in grayscale hierarchy first: what is primary, secondary, tertiary on each screen? Hierarchy comes from size, weight *and* color/contrast — not from making everything bigger.
2. **Pick components for the site type** from `references/components.md` (it also maps each component to a recommended library and lists every state it must have). A component is not done until its hover, focus-visible, active, disabled, loading, empty and error states exist.
3. **Vary the rhythm.** Do not stack identical centered sections. Alternate density, alignment, column counts and background treatment; let one section break the grid.
4. **Rethink one conventional component** for this site (Refactoring UI: "who says a dropdown must be a boring list of links?"). A pricing table can be a slider; a feature list can be an annotated screenshot; a testimonial can be a full-bleed quote.
5. **Write real copy.** Specific headlines with a verb and a benefit. Button labels that say what happens ("Create invoice", not "Submit"). No "Elevate your workflow", no "Seamless", no "Unlock the power of".
6. **Be honest about invented content.** When the user has not supplied facts (address, phone, hours, prices, team names, statistics, testimonials), realistic placeholders are better than lorem ipsum — but keep a list of every fact you invented and give it to the user in your final reply so nothing fictional goes live. Never invent testimonials, awards, client logos or statistics for a real business.

Tool choice (details and install lines in `references/components.md`):

| Need | Default choice |
|---|---|
| Content/marketing site | Astro, or plain HTML/CSS when a single file is asked for |
| App, dashboard, auth, data | Next.js or Vite + React (or the repo's framework) |
| Styling | Tailwind CSS v4 with tokens as CSS variables, or plain CSS |
| Accessible primitives | Radix UI / shadcn/ui / React Aria — restyled, never left at defaults |
| Icons | Hugeicons (`@hugeicons/react` + `@hugeicons/core-free-icons`) |
| Animation | CSS first; Motion (`motion`) for React; GSAP + ScrollTrigger for timelines; Lenis for smooth scroll |
| 3D / WebGL | Three.js / React Three Fiber — only if it *is* the signature |
| Forms | React Hook Form + Zod, or native constraint validation |
| Toasts / async | Sonner; TanStack Query for server state |
| Charts | Follow the `dataviz` skill if available |

For anything touching modern HTML/CSS/JS features (dialogs, popovers, view transitions, scroll-driven animation, container queries, anchor positioning), consult the `modern-web-guidance` skill if it is available — native platform features often replace a library.

## Phase 5 — Motion and interaction

Read `references/motion.md`. It contains tested recipes (hover, press, magnetic buttons, text reveals, scroll-driven effects, parallax, marquees, page/view transitions, cursor effects, number counters, skeleton shimmer, staggered lists) with the principles for using them.

The short version:

- Motion must do a job: give **feedback**, show **continuity** (where did that come from / go to), direct **attention**, or express **brand**. If it does none, delete it.
- Choose a motion *personality* that matches the brief (snappy and precise, soft and springy, slow and cinematic) and use the same durations/easings everywhere.
- Micro-interactions 120–200ms; component transitions 200–400ms; hero/cinematic moments up to ~1s. Animate `transform` and `opacity` only.
- Every interactive element needs hover (pointer devices), focus-visible and active states. Hover effects are bonus, never the only way to reach content — touch devices have no hover.
- Always honor `prefers-reduced-motion`.
- Do not fade-up every section on scroll. Choreograph one or two moments; let the rest be still.

## Phase 6 — The 10-point quality gate (mandatory)

A beautiful site that double-charges a card or silently fails a form is a bad site. Before calling the work done, verify every checkpoint. `references/checkpoints.md` has the implementation pattern, code and the test for each one — read it before building any interactive flow, not only at the end.

| # | Checkpoint | Pass condition |
|---|---|---|
| 1 | **Immediate button feedback** | Every button/link reacts visibly within ~100ms of press (active state, ripple, press scale, state change) |
| 2 | **Loading states** | Every fetch shows a skeleton, spinner or indicator; no blank areas or frozen UI |
| 3 | **Progress indicators** | Long tasks, uploads, downloads and multi-step flows show a bar, percentage or step indicator |
| 4 | **Success confirmation** | Completed actions (save, submit, delete) produce a clear message or toast |
| 5 | **Error handling** | Failures show a human message: what went wrong and how to fix or retry; nothing fails silently |
| 6 | **Form validation** | Inputs validated before submit; bad/missing fields highlighted with specific correction text, tied to the field |
| 7 | **Consistent design** | Colors, type, spacing, buttons, icons and layouts come from the tokens on every page |
| 8 | **Responsive design** | Works at 360, 768, 1024 and 1440px; no horizontal scroll; touch targets ≥ 44px |
| 9 | **Clear navigation** | Menus, page titles, back paths and key actions are obvious; the current location is marked |
| 10 | **Prevent duplicate actions** | Submit buttons disable/lock while pending; critical or destructive actions ask for confirmation |

How to verify:

1. Run the static audit: `node <skill-dir>/scripts/audit.mjs <path-to-site-or-src>`. It flags slop tells and missing checkpoint evidence from the source text. Treat its output as leads, not a verdict.
2. Where a browser is available, run `node <skill-dir>/scripts/verify.mjs <url-or-file> --out shots`. It checks horizontal overflow, touch-target size, press and focus feedback and console errors at 360/768/1024/1440px and saves screenshots. Then *look at the screenshots* — most real defects (cramped cards, overlapping text, a nav that wraps) are only visible to the eye.
3. Exercise every flow yourself (script it with Playwright or do it by hand): submit forms empty and with bad data, submit valid data, double-click submit, force a failure, and watch a slow response. `checkpoints.md` explains how to make these testable when there is no backend yet.
4. Fix what fails, then include a short **checkpoint report** in your final reply: the 10 items with pass / not applicable (and why) / known gap, what you could not verify, and the list of invented content. Be honest — a static brochure page has no uploads, so checkpoint 3 may be "n/a"; say so rather than inventing a fake progress bar.

A checkpoint that does not apply is fine. A checkpoint that applies and is unverified is not done.

## Reference map

| File | Read when |
|---|---|
| `references/site-types.md` | Phase 1 — always, for the matching type(s) |
| `references/anti-slop.md` | Phase 2 — always |
| `references/design-principles.md` | Judgment calls; reviewing or improving an existing design |
| `references/color.md` | Choosing or fixing a palette, dark mode |
| `references/typography.md` | Choosing fonts, type scale |
| `references/components.md` | Choosing components, states and libraries |
| `references/motion.md` | Any animation, hover or scroll effect |
| `references/icons.md` | Any icon |
| `references/checkpoints.md` | Any interactive flow; the final gate |
| `references/inspiration.md` | Looking for references by site type; when the user wants "like the Awwwards sites" |

Scripts (run with Node 18+):

- `scripts/palette.mjs` — expand seed colors into scales, print CSS variables, contrast ratios and a Coolors URL.
- `scripts/hugeicon.mjs` — output inline SVG for Hugeicons in plain-HTML projects; search icon names.
- `scripts/audit.mjs` — static scan for slop tells and the 10 checkpoints.
- `scripts/verify.mjs` — browser checks (needs Playwright): overflow, touch targets, press/focus feedback, console errors, screenshots at four widths.

## When improving an existing site

Do not restyle blindly. First audit: run `scripts/audit.mjs` and `scripts/verify.mjs`, look at the screenshots, and list the top problems ranked by user impact (broken flows and missing states first, hierarchy second, polish last). Keep the existing brand, stack and tokens unless the user wants a new direction. Then apply the same phases, scoped to what is being changed.
