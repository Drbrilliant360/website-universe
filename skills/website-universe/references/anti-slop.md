# Anti-slop: tells to avoid, moves that create identity

"AI slop" is the visual average of the internet. A page reads as slop when every decision could have been made without knowing anything about the business. The test for any choice: **would this still fit if I swapped in a different company?** If yes, it is filler.

## The tells (avoid unless the brief truly calls for them)

**Color**
- Purple→blue or pink→purple gradients on dark backgrounds; gradient text on the headline.
- Pure black `#000` / pure white `#fff` with a single saturated accent and nothing else.
- Neon glow blobs / blurred orbs floating behind the hero.
- Gray text on colored backgrounds; low-contrast "elegant" gray body text.

**Typography**
- Inter / system-ui for everything with no display face and no personality.
- Every heading centered, same weight, same size steps.
- ALL-CAPS tiny tracked "eyebrow" label above every single heading.

**Layout**
- Navbar → centered hero with two buttons → logo cloud → three identical icon cards → alternating image/text → testimonials grid → pricing (3 cards, middle "Popular") → FAQ accordion → CTA band → 4-column footer. In that order. Every time.
- Everything in rounded cards with a 1px border and soft shadow; cards inside cards.
- Bento grids used because they are fashionable, not because the content has that shape.
- Identical vertical padding and identical centered container on every section.

**Imagery and icons**
- Emoji as feature icons (🚀 ✨ 🔒). Mixed icon families. Icons in tinted rounded squares on every card.
- Abstract 3D blobs, generic stock "team laughing at laptop", fake dashboard screenshot made of gray bars.
- Glassmorphism everywhere.

**Copy**
- "Elevate", "Unlock", "Seamless", "Supercharge", "Revolutionize", "Next-generation", "All-in-one platform".
- Headlines that describe nothing ("Build better, faster"). Fake stats ("10k+ users", "99.9%") and fake testimonials from "Sarah J., CEO".
- "Lorem ipsum", "Feature One / Feature Two".

**Motion**
- Every section fades up 20px on scroll with the same timing.
- Hover = scale(1.05) + bigger shadow on every card.
- Infinite floating/pulsing decorations; animated gradient backgrounds that do nothing.

**Behavior** (slop is also functional)
- Buttons that do nothing on click, forms with no validation, links to `#`.
- No loading, empty or error states; desktop-only layout.

## Moves that create identity

Pick a few. One strong, consistent idea beats many weak ones.

### 1. Derive the concept from the subject
List 10 physical or cultural artifacts from the client's world (tools, documents, packaging, signage, uniforms, maps, receipts, instruments). Borrow structure, texture or vocabulary from one.
- Bakery → paper order tickets, hand-chalked boards, a proofing timeline.
- Fintech for traders → ticker tape, ledger ruling, monospaced numerals.
- Law firm → case-file tabs, numbered clauses, margins with annotations.
- Music festival → gig posters, wristbands, set-time grids.
- Agritech → seed packets, soil strata, almanac tables.

### 2. Let type do the work
- A display face with real character (see `typography.md`) at confident sizes; `clamp()` for fluid scaling.
- Extreme contrast: very large display vs small, quiet body. Or one size, many weights.
- Left-aligned asymmetric headlines, hanging punctuation, a huge numeral, text that wraps an image, vertical labels, a mono face for data.

### 3. A palette with an opinion
- Off-white/paper or deep tinted neutrals instead of pure white/black. Tint your grays toward the brand hue.
- An unexpected primary for the category (a bank in terracotta, a dev tool in cream and forest green).
- Color blocking: whole sections in a solid brand color instead of gradients.
- See `color.md` for the Coolors-style method.

### 4. Break the template layout
- Asymmetric grids (7/5, 8/4), overlapping elements, content bleeding off an edge.
- A hero that *is the product*: a working demo, a real search box, a live price, an interactive configurator.
- Sticky/pinned storytelling, horizontal scroll for a gallery, a split screen, an index/table layout instead of cards.
- Change density on purpose: one sparse section, one dense data-rich section.

### 5. Real imagery or none
- Real product UI, real photos (ask the user), custom SVG illustration, diagrams, maps, data.
- If no imagery exists: go typographic, or draw simple geometric/illustrative SVG tied to the concept. Do not fill the gap with blobs.
- Give images a treatment (duotone, grain, crop shape, frame) used consistently.

### 6. Texture and detail
- Subtle noise/grain, paper texture, ruled lines, dotted grids, hand-drawn underlines, stamps, registration marks, borders with character.
- Custom `::selection`, focus rings in brand color, a custom scrollbar, a favicon, a designed 404.

### 7. One signature interaction
Choose one and make it excellent (recipes in `motion.md`):
- Cursor-aware element (magnetic button, spotlight, image follows cursor in a list).
- Scroll-told story (pinned section, progress-driven illustration).
- A playful control (draggable, toggle that changes the whole theme, a slider that reprices).
- Text choreography (split-line reveal on the hero only).
- Shared-element page transitions.

### 8. Copy with a voice
- Say the specific thing: "Invoices your accountant won't email you about." beats "Streamline your invoicing."
- Use numbers only if real; otherwise omit. Use the customer's words.
- Microcopy with care: empty states, errors, button labels, confirmations.

## The swap test (run before building and before shipping)

1. Replace the logo and company name with a competitor's. Does anything feel wrong? If nothing does, add specificity.
2. Squint at a screenshot. Can you tell what is most important? If not, fix hierarchy.
3. Remove every decorative element. Did the page lose meaning or only noise? Put back only what carried meaning.
4. Describe the site in one sentence to someone who has not seen it. If the sentence is "a clean modern landing page", go back to Phase 2.

## Restraint is not slop

Unique does not mean loud. A calm, typographic, fast site with one precise idea is distinctive. Dashboards and tools especially should be quiet: identity there comes from considered density, great tables, numerals, keyboard flow and tiny details — not from hero animations.
