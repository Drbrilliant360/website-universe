# Site types

Find the archetype(s), read that section, and adapt. Each entry gives: what visitors need → pages → components → signature interactions worth the effort → stack → which checkpoints carry the most risk.

## Contents
1. Landing page / product launch
2. SaaS marketing site
3. Dashboard / admin / internal tool
4. E-commerce store
5. Portfolio / personal site
6. Agency / studio site
7. Blog / editorial / magazine
8. Documentation / knowledge base
9. Fintech / banking / payments
10. Restaurant / hospitality / local business
11. Event / conference
12. Nonprofit / NGO / public sector
13. Education / course platform
14. Booking / marketplace
15. Mobile-first web app / PWA
16. Corporate / company site
17. Real estate / listings
18. Health / wellness
19. Community / social

---

## 1. Landing page / product launch
**Need**: understand the offer in 5 seconds, trust it, act. One goal, one CTA repeated.
**Pages**: one page (+ thank-you/confirmation state, legal).
**Components**: hero with specific headline + proof, product visual or live demo, benefit sections (varied layouts), real social proof, objection-handling FAQ, pricing or waitlist form, sticky CTA on mobile.
**Signature**: hero that demonstrates the product (interactive demo, live input → output), scroll-told "how it works", one choreographed headline reveal.
**Stack**: Astro or single-file HTML/CSS; CSS + small JS or GSAP.
**Risk checkpoints**: 6 (signup form), 4 (confirmation), 10 (double submit), 8.
**Avoid**: the standard section order from `anti-slop.md`; more than one competing CTA.

## 2. SaaS marketing site
**Need**: what it does, for whom, how it differs, what it costs, can I trust it, how do I start.
**Pages**: home, product/features, pricing, customers, about, blog/changelog, docs link, login/signup, contact/demo.
**Components**: nav with clear "Sign in" vs primary CTA, feature explanations with *real product UI*, comparison table, pricing with monthly/annual toggle and plan comparison, customer stories, integration grid, changelog, demo-request form.
**Signature**: annotated real UI, interactive pricing calculator, product tour tabs that swap screenshots, mega-menu designed as a real layout.
**Stack**: Astro or Next.js, Tailwind v4, Motion.
**Risk checkpoints**: 9 (large nav), 6/10 (demo and signup forms), 7 (many pages).

## 3. Dashboard / admin / internal tool
**Need**: see status at a glance, find a record, complete repetitive tasks fast and safely. Users are here daily — efficiency over delight.
**Pages**: overview, list/table views, detail view, create/edit forms, settings, auth, empty/first-run.
**Components**: app shell (sidebar or top nav, breadcrumbs, page title + primary action), KPI tiles, charts, data table (sort, filter, search, pagination, bulk select, row actions, column visibility), filters bar, command palette (⌘K), forms, dialogs, drawers, toasts, tabs, date-range picker, role badges, activity log.
**Signature**: excellent tables and numerals (tabular figures), keyboard shortcuts, optimistic updates with undo, density toggle, thoughtful empty states. Identity is in precision, not decoration.
**Stack**: React (Next.js/Vite) + TanStack Query + TanStack Table, shadcn/Radix restyled, React Hook Form + Zod, Sonner; charts via the `dataviz` skill or Recharts/visx.
**Risk checkpoints**: all ten; especially 2 (skeleton tables), 5, 10 (destructive row actions, bulk delete), 3 (imports/exports), 9 (deep hierarchy).
**Avoid**: marketing-style hero spacing, card-wrapping every element, decorative animation, charts without labels.

## 4. E-commerce store
**Need**: find a product, judge it (photos, price, variants, reviews, delivery), buy with zero doubt.
**Pages**: home, category/listing, search results, product detail, cart, checkout (shipping → payment → review), order confirmation, account/orders, policies.
**Components**: product card (image, name, price, quick-add), filters/facets + sort, gallery with zoom, variant selector (swatches, sizes with out-of-stock state), quantity stepper, add-to-cart with cart drawer, price/discount display, stock/delivery estimate, reviews, cart line items, promo code, checkout stepper, address/payment forms, order summary.
**Signature**: image hover swap, add-to-cart fly/drawer feedback, shared-element transition from card to product page, sticky buy bar on mobile.
**Stack**: Next.js/Astro + a commerce backend (Shopify Storefront, Medusa, etc.); Embla for carousels; Vaul for mobile drawers.
**Risk checkpoints**: 10 (pay button!), 1 (add-to-cart), 3 (checkout steps), 5 (payment failure, out of stock), 6 (address/card validation), 4 (order confirmation).

## 5. Portfolio / personal site
**Need**: who is this, are they good, how do I contact them. The site itself is a work sample.
**Pages**: home/index of work, case study, about, contact (+ CV, writing).
**Components**: project index (list or grid), case study layout (context → process → result, big media), about with a real photo/voice, contact link or form.
**Signature**: this is where bold is welcome — list with cursor-following preview, strong typographic home, page transitions, unusual navigation, a playful easter egg.
**Stack**: Astro/Next.js, GSAP or Motion, Lenis; view transitions.
**Risk checkpoints**: 8, 9 (creative nav must still be usable), 1.
**Avoid**: skill-percentage bars, "Hi, I'm X 👋" hero with typing animation, a grid of tech-logo badges.

## 6. Agency / studio site
**Need**: taste, proof (cases, clients), services, how to start a project.
**Pages**: home, work, case study, services, studio/about, careers, contact.
**Components**: showreel/hero statement, selected work, client list, services, process, team, awards, project-enquiry form (budget, timeline).
**Signature**: cinematic scroll, video, WebGL image effects, marquee, large type, custom cursor — Awwwards territory; keep it fast and accessible.
**Stack**: Astro/Next.js + GSAP ScrollTrigger + Lenis (+ Three.js/OGL if WebGL is the idea).
**Risk checkpoints**: 8 (heavy effects on mobile), 2 (media loading/preloader with real progress), 6 (enquiry form).

## 7. Blog / editorial / magazine
**Need**: find something worth reading, then read comfortably.
**Pages**: home/front page, article, category/tag, author, search, newsletter.
**Components**: article list with hierarchy (lead story, secondary, list), article template (65ch measure, great type, pull quotes, figures with captions, footnotes), table of contents, reading progress, related posts, newsletter signup, share.
**Signature**: typography *is* the design: drop caps, grids borrowed from print, art-directed feature pages, reading-progress bar.
**Stack**: Astro + MDX/content collections; minimal JS.
**Risk checkpoints**: 8 (reading on phones), 9, 6/4 (newsletter).

## 8. Documentation / knowledge base
**Need**: find the answer fast, copy code, know where they are.
**Pages**: landing, guide pages, API reference, search, changelog.
**Components**: three-pane layout (sidebar nav, content, on-this-page), search (⌘K), code blocks with copy + language tabs, callouts, versioning, prev/next, breadcrumbs, feedback ("was this helpful?"), dark mode.
**Signature**: instant search, copy button feedback, runnable examples.
**Stack**: Astro Starlight, Docusaurus, Nextra, or Fumadocs — customize the theme.
**Risk checkpoints**: 9 (the whole product), 1 (copy feedback), 8, 7.

## 9. Fintech / banking / payments
**Need**: trust, clarity about money, safety from mistakes.
**Pages**: marketing site + app: accounts overview, transactions, transfer/pay flow, cards, statements, settings/security, onboarding/KYC.
**Components**: balance display, transaction list (grouped by day, clear +/−), amount input with currency formatting, recipient picker, review-and-confirm step, receipt, OTP/PIN input, limits and fees disclosure, status chips, charts.
**Signature**: calm, exact numerals (tabular, proper currency formatting and localisation), reassuring confirmation and receipt moments, a satisfying but restrained success animation.
**Stack**: React/Next.js, React Hook Form + Zod, number formatting via `Intl.NumberFormat`.
**Risk checkpoints**: 10 above all (idempotent submits, confirm before sending money), 5, 4 (receipt), 6 (amount/account validation), 3 (multi-step), 2.
**Avoid**: playful copy near money, ambiguous states ("processing…" forever), color as the only +/− signal.

## 10. Restaurant / hospitality / local business
**Need**: hours, location, menu/prices/services, book or call — usually on a phone, often on the move.
**Pages**: home, menu/services, about/story, gallery, book/contact, (order online).
**Components**: above-the-fold essentials (open now?, address, phone, book button), menu with sections and dietary tags as real text (not a PDF), reservation form/widget, map, gallery, reviews, opening hours table.
**Signature**: atmosphere through photography, type and texture borrowed from the venue (menu design, signage); sticky "Book" / "Call" bar on mobile.
**Watch out**: "Open now" must be computed in the *business's* timezone, not the visitor's (`new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Dar_es_Salaam", weekday: "long", hour: "numeric", minute: "numeric", hour12: false })`), with the full hours table as the static fallback. A sticky bottom bar needs matching `padding-bottom` on the page plus `env(safe-area-inset-bottom)`, and should hide while the form's own submit button is on screen so it never covers it. A short nav (3–4 links) does not need a hamburger — let it wrap or shrink, and test at 360px.
**Stack**: Astro or single-file HTML; minimal JS.
**Risk checkpoints**: 8 (mobile first), 9, 6/4/10 (reservation form).

## 11. Event / conference
**Need**: what, when, where, who is speaking, how much, register.
**Pages**: home, schedule, speakers, venue/travel, tickets, sponsors, FAQ, code of conduct.
**Components**: date/place lockup, countdown (only if real), schedule with tracks/filters and timezone handling, speaker cards + detail, ticket tiers, venue map, sponsor tiers, registration form.
**Signature**: poster-like identity, bold color blocking, animated typographic lockup, schedule that works brilliantly on a phone on the day.
**Stack**: Astro; Motion/GSAP for the identity moment.
**Risk checkpoints**: 10/6/4 (ticket purchase), 8, 9.

## 12. Nonprofit / NGO / public sector
**Need**: understand the mission, trust the organisation, donate/volunteer/get help. Broad audience, low bandwidth, assistive tech.
**Pages**: home, mission/impact, programs, stories, get involved, donate, reports, contact.
**Components**: clear mission statement, impact numbers (real, sourced), stories with real photography, donation form (amount presets, one-off/monthly), volunteer form, transparency/reports, language switcher.
**Signature**: human stories and honest data visualisation; warmth without clichés.
**Stack**: Astro or lightweight CMS; performance budget strict; accessibility WCAG AA minimum.
**Risk checkpoints**: 10/5/4 (donation), 8 (low-end devices), 9, accessibility throughout.

## 13. Education / course platform
**Need**: find a course, know what they will learn, enroll, then learn without friction and see progress.
**Pages**: catalog, course page, lesson player, dashboard/my learning, quiz, certificate, pricing.
**Components**: course card, curriculum outline with progress, video/lesson player with next/prev, notes, quizzes with feedback, progress rings/bars, streaks, certificates.
**Signature**: progress and mastery made visible; satisfying completion moments.
**Stack**: Next.js; Motion for progress animations.
**Risk checkpoints**: 3 (progress everywhere), 2 (video/content loading), 4, 6 (quiz feedback).

## 14. Booking / marketplace
**Need**: search with criteria, compare options, trust the provider, book/pay.
**Pages**: search/home, results (list + map), listing detail, booking flow, confirmation, account, host/provider side.
**Components**: search bar with date/guest/location pickers, filters, result card, map sync, availability calendar, price breakdown, reviews, booking stepper, messaging.
**Signature**: fast filtering with skeletons, list↔map hover sync, clear price breakdown.
**Stack**: Next.js + TanStack Query; map library (MapLibre).
**Risk checkpoints**: 2, 10 (double booking), 5 (availability changed), 3, 6.

## 15. Mobile-first web app / PWA
**Need**: app-like speed and conventions in a browser.
**Components**: bottom tab bar, top app bar with back, sheets/drawers, pull-to-refresh, swipe actions, large touch targets, offline/poor-network states, install prompt.
**Signature**: native-feeling transitions (view transitions, spring sheets), haptic-like press feedback.
**Stack**: React + Vaul + Motion, or framework of the repo; service worker.
**Risk checkpoints**: 1 (touch feedback, no hover), 2 and 5 (flaky networks), 8, 9 (back behaviour).

## 16. Corporate / company site
**Need**: what the company does, credibility, contact, careers, investors/press.
**Pages**: home, products/services, industries, about, leadership, news, careers, contact.
**Components**: structured nav, service overviews, case studies, leadership bios, news list, job listings, office locations, contact routing form.
**Signature**: confidence through restraint — strong typography, real photography, one considered motion language.
**Risk checkpoints**: 9, 7, 8.

## 17. Real estate / listings
**Need**: search by location/price/features, judge from photos and facts, contact an agent.
**Components**: search + filters, map + list, listing card, gallery/lightbox, key-facts table, floor plan, mortgage calculator, enquiry/viewing form, saved listings.
**Signature**: photography-led layout, smooth gallery, map/list sync.
**Risk checkpoints**: 2, 6/4/10 (enquiry), 8.

## 18. Health / wellness
**Need**: reassurance, clear information, book or get help; users may be anxious.
**Components**: service/condition pages in plain language, practitioner profiles, appointment booking, intake forms, secure-message cues, emergency info.
**Signature**: calm palette, generous spacing, humane microcopy. No alarm-red except for real alerts.
**Risk checkpoints**: 6 (sensitive forms), 5 (gentle errors), 10, accessibility.

## 19. Community / social
**Need**: see what is new, contribute, feel recognised.
**Components**: feed, post composer, comments/threads, reactions, profiles, notifications, moderation/report, search.
**Signature**: optimistic posting, lively but light reactions, good empty and first-post states.
**Risk checkpoints**: 1, 2 (infinite feed), 5 (failed post keeps the draft), 10 (double post).

---

## Hybrid and unknown types
Split the project into surfaces (marketing vs app vs content) and apply the matching section to each, sharing one token system. If nothing fits, answer the Phase 1 questions carefully and assemble components from `components.md` around "the one job".
