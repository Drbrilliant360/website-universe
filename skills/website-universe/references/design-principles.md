# Design principles

Working principles distilled from the canon of UI/UX books. They are paraphrased guidance, grouped by the decision you are making. Source shorthand: **RUI** Refactoring UI (Wathan & Schoger) · **PUI** Practical UI (Dannaway) · **DMMT** Don't Make Me Think (Krug) · **DOET** The Design of Everyday Things (Norman) · **100T** 100 Things Every Designer Needs to Know About People (Weinschenk) · **UPD** Universal Principles of Design (Lidwell et al.) · **AD** Atomic Design (Frost) · **EUX** The Elements of User Experience (Garrett) · **LUX** Lean UX (Gothelf) · **HK** Hooked (Eyal) · **MDD** Making Design Decisions (Geoco) · **UC** Understanding Comics (McCloud) · **DM** UI Professional's Design Manual (Kuleszo).

## Contents
1. Process · 2. Hierarchy · 3. Layout and spacing · 4. Text · 5. Color · 6. Depth · 7. Images and icons · 8. Finishing touches · 9. Usability · 10. Psychology · 11. Components and systems · 12. Mobile · 13. Ethics

## 1. Process

- **Start with a feature, not a layout** (RUI). Design the actual thing the user came for (the search form, the booking widget), then the shell around it. Do not begin with the navbar.
- **Low fidelity first** (RUI). Sketch structure in grayscale with few details — the "thick Sharpie" trick — so you cannot obsess over shadows before the layout works. Color and polish come after hierarchy holds in gray.
- **Design in cycles, be a pessimist** (RUI). Build the simplest version that works; don't design features you may not ship.
- **Choose a personality** (RUI). Font (serif = classic/elegant, rounded sans = playful, neutral sans = plain), color (blue safe, gold luxurious, pink fun), border radius (none = serious, large = playful), and language together set the tone. Decide it; don't let defaults decide.
- **Limit your choices with systems** (RUI). Predefine scales for type, spacing, color, shadow, radius, and pick from them. Deciding from a constrained set is faster and more consistent than picking arbitrary values.
- **Five planes** (EUX): strategy → scope → structure → skeleton → surface. Visual problems are often really strategy or structure problems. Fix the lowest broken plane first.
- **Decide fast, with defaults** (MDD). For most UI decisions an established pattern exists; use it unless you have a reason. Spend deliberate time only on the decisions that differentiate the product.
- **Outcomes over output** (LUX). State the user behavior the design should produce; a page is successful when that happens, not when it looks finished.
- **Guidelines are a foundation, not a cage** (PUI). Rules give a reliable base to experiment on.

## 2. Hierarchy

- **Not everything can be important** (RUI). Interfaces feel chaotic when everything competes. Decide primary / secondary / tertiary for each screen.
- **Size is not everything** (RUI). Use weight and color before size. Two or three text colors (dark for primary, gray for secondary, lighter gray for tertiary) and two weights (normal, semibold/bold) do most of the work.
- **Emphasize by de-emphasizing** (RUI). If the main element does not stand out, mute its competitors instead of making it louder — soften inactive nav items, remove a sidebar background. (McCloud's "amplification through simplification": strip to essentials and the essentials get louder.)
- **Labels are a last resort** (RUI). `12 left in stock` beats `In stock: 12`. When labels are needed, de-emphasize them and emphasize the value.
- **Separate visual hierarchy from document hierarchy** (RUI). An `h1` page title in an app can be small; pick tags for semantics, sizes for design.
- **Balance weight and contrast** (RUI). Heavy icons next to text look loud — lower their contrast. Thin 1px borders too subtle — make them 2px rather than darker.
- **Semantics are secondary** (RUI). Button hierarchy follows importance: one solid primary action per view, outline/low-contrast secondary, link-styled tertiary. Destructive is not automatically red-and-big — if it is not the primary action, make it quiet and confirm later (PUI).
- **The squint test**: blur the screen; the most important element should still be obvious.

## 3. Layout and spacing

- **Start with too much white space, then remove** (RUI). Dense is a deliberate choice (dashboards), not a default.
- **Use a spacing scale** where adjacent values differ by at least ~25% (4, 8, 12, 16, 24, 32, 48, 64, 96, 128…).
- **You do not have to fill the screen** (RUI). Give elements the width they need; a 600px form on a 1400px screen is fine. Design mobile-size first and widen only when it helps.
- **Grids are overrated** (RUI). Not everything should be fluid percentages. Sidebars want fixed widths; content flexes. Use `max-width` rather than column fractions when an element has a natural size.
- **Relative sizing does not scale** (RUI). Large elements should shrink faster than small ones on mobile; do not tie everything to one multiplier.
- **Avoid ambiguous spacing** (RUI / Gestalt proximity). Space between groups must be clearly larger than space within a group — a label sits closer to its own input than to the previous field.
- **Alignment and repetition** (UPD). Align to few strong lines; repeat treatments for the same kind of thing. Break alignment only deliberately.
- **Fewer borders** (RUI). Separate with spacing, a background shade, or a shadow before reaching for a border.

## 4. Text

- **Establish a type scale** by hand, not a rigid ratio (e.g. 12, 14, 16, 18, 20, 24, 30, 36, 48, 60, 72). Use px/rem, not em, so sizes do not compound.
- **Good fonts**: prefer families with 5+ weights; for UI text choose faces with taller x-height; trust popular, well-made faces — you probably do not have years to train your eye (RUI). Then add *one* characterful display face.
- **Line length 45–75 characters** (`max-width: 65ch` for prose).
- **Line-height is proportional**: small text ~1.5–1.7, large headings 1–1.2; wider lines need more leading.
- **Baseline-align** mixed font sizes on one row, do not center them.
- **Not every link needs a color** (RUI). In link-heavy UIs, emphasize with weight or darker color and show underline/color on hover; in prose, links must be distinguishable without relying on color alone (PUI).
- **Align with readability in mind**: left-align anything longer than 2–3 lines; right-align numeric columns; hyphenate justified text. Center only short blocks.
- **Letter-spacing**: tighten large headlines slightly, widen all-caps text.
- **Body text ≥ 16px** on the web, contrast ≥ 4.5:1 (PUI).

## 5. Color

Detail and method in `color.md`. Core rules:

- **You need more colors than you think** (RUI). Five hex codes is not a palette. You need 8–10 grays, 5–10 shades of each primary/accent, plus semantic colors.
- **Define shades up front**; do not generate them with `lighten()` on the fly.
- **Use HSL/OKLCH**, and as lightness moves away from 50%, raise saturation to keep colors from looking washed out. Rotate hue toward yellow/cyan to lighten, toward blue/red/magenta to darken, for richer shades.
- **Grays need not be gray**: tint them cool (blue) or warm (yellow/orange) to match the personality.
- **Accessible does not mean ugly**: on colored backgrounds flip the contrast (dark text on a light tint) instead of white-on-saturated; hand-pick tinted text for colored panels rather than using gray or opacity.
- **Do not rely on color alone** (RUI, PUI): pair status colors with icons, text or shape.
- **Brand color = interactive** (PUI). Apply it to buttons, links and active states so people learn what is clickable; avoid it on non-interactive text and decoration. If the brand color lacks contrast, use a darker variant for text/links.
- **Dark mode is not inversion** (PUI): desaturate colors, use dark grays not pure black, express elevation with lighter surfaces, re-check contrast.

## 6. Depth

- **Emulate a light source** from above: raised elements have a lighter top edge and a shadow below; inset elements (wells, inputs) the reverse.
- **Shadows convey elevation**: small tight shadows for slightly raised items (buttons), large soft ones for things near the user (modals, dropdowns). Define ~5 and use them systematically; a pressed button loses its shadow.
- **Two-part shadows**: a large soft one for direct light plus a tight dark one for ambient occlusion.
- **Flat designs can have depth**: lighter = closer, darker = farther; solid offset shadows; overlapping elements to create layers.

## 7. Images and icons

- **Use good photos** (RUI) — hire, use the client's, or quality stock; placeholders designed around are never replaced well.
- **Text over images needs consistent contrast**: overlay, lower image contrast, colorize, or add a soft text shadow.
- **Everything has an intended size**: do not scale 16px icons to 64px (they look chunky) or shrink screenshots until unreadable — redraw simplified versions, or crop to a detail.
- **Beware user-uploaded content**: fixed aspect containers with `object-fit: cover`, and a subtle inner shadow/ring so pale images do not bleed into the background.
- **Icons**: one family, consistent stroke; pair with labels except for universally known symbols (PUI). See `icons.md`.

## 8. Finishing touches

- **Supercharge the defaults** (RUI): custom bullets (icons), styled quotes, custom checkboxes and radios in brand color, nicer link underlines.
- **Accent borders**: a colored top or side border on a card, alert or page adds life cheaply.
- **Decorate backgrounds**: alternate section color, subtle patterns, a simple shape or illustration.
- **Do not overlook empty states** (RUI): they are a user's first impression of a feature — illustrate, explain, and give the primary action. Hide irrelevant filters and tabs until there is content.
- **Think outside the box** (RUI): dropdowns can have sections, icons and columns; tables can combine columns and include images; radio buttons can be selectable cards.

## 9. Usability

- **Don't make me think** (DMMT). Each page should be self-evident: what is this, where am I, what can I do. Eliminate question marks.
- **People scan, satisfice and muddle through** (DMMT). Design billboards: clear visual hierarchy, conventions, defined areas, obvious clickables, minimal noise.
- **Omit needless words** (DMMT). Cut happy-talk and instructions; halve the copy, then halve again.
- **Navigation answers** (DMMT "trunk test"): site ID, page name, sections, local options, "you are here" indicator, search. Mark the current location; page name matches the link clicked.
- **Affordances and signifiers** (DOET): things that can be acted on must look like it. Buttons look pressable; links look like links; draggable things have handles.
- **Feedback** (DOET): every action gets an immediate, visible result. → checkpoints 1–5.
- **Mapping and conceptual models** (DOET): controls sit near and resemble what they affect; the UI matches the user's mental model, not the database schema.
- **Constraints and forcing functions** (DOET): make errors impossible where you can (disable invalid options, input masks, date pickers); blame the design, not the user.
- **Errors**: design for slips (undo, confirmation on destructive actions) and mistakes (clear explanations). Prefer undo over "are you sure?" for reversible actions. → checkpoints 5, 6, 10.
- **Reduce interaction cost** (PUI): count clicks, scrolls, typing, reading and waiting for the main task and remove steps — expose common options instead of hiding them in dropdowns, use sensible defaults, keep related actions close (Fitts's law).
- **Recognition over recall**; **progressive disclosure** for advanced options (UPD).
- **Hick's law**: more choices, slower decisions — group, prioritize, recommend one.
- **Friction on purpose** (PUI): slow people down before destructive or expensive actions — less prominent, further away, confirmation — and do not paint a destructive secondary action bright red, which draws clicks.
- **Forms** (PUI): one column, labels above fields, mark optional (or required) consistently, input width hints at expected length, helpful hint text under the label, never placeholder-as-label, errors next to the field with how to fix.
- **Accessibility is baseline** (PUI): 4.5:1 text contrast, 3:1 for UI components, 44–48px targets, visible focus, keyboard operable, semantic HTML, alt text.
- **Test cheaply and early** (Krug, Rocket Surgery): watching three people try the main task finds most serious problems.

## 10. Psychology

- **People read in an F/Z pattern and notice faces, motion and contrast** (100T). Put the key message top-left / first screen; do not make peripheral motion compete with reading.
- **Working memory is ~4 chunks** (100T). Group information; do not make users remember across screens.
- **People want more choices than they can process** (100T). Offer few, well-differentiated options with a default.
- **Progressive disclosure**: show what is needed now; a little at a time is fine if each click is easy.
- **People are motivated by progress and mastery** (100T). Show steps, completion and small wins. → checkpoint 3.
- **Uncertainty is stressful**: tell people what is happening and how long it will take. A response within 100ms feels instant, 1s keeps flow, 10s needs a progress indicator.
- **Aesthetic–usability effect** (UPD): attractive designs are perceived as easier to use and are forgiven more — polish earns trust but does not replace function.
- **Von Restorff**: the different item is remembered — make one thing different (the CTA), not five.
- **Serial position, peak–end**: people remember first, last and the emotional peak. Invest in the hero, the success moment and the ending.
- **Social proof and stories** persuade — but only real ones.
- **Hook model** (HK): trigger → action → variable reward → investment. Use to make useful products habitual (make the action easier, reward clearly). Do not use it to manipulate.

## 11. Components and systems

- **Atomic design** (AD): atoms (button, input, icon, label) → molecules (search field) → organisms (header, product card grid) → templates → pages. Build and name components at these levels; test templates with real content including extremes (long names, empty lists, 1 item, 1,000 items).
- A component is a set of **states**, not a picture: default, hover, focus, active, disabled, loading, empty, error, success. See `components.md`.
- **Consistency beats novelty inside a product**: the same thing looks and behaves the same everywhere. → checkpoint 7.

## 12. Mobile (DM)

- Follow platform conventions: bottom tab bar for 3–5 primary destinations, top bar with title and back, sheets for secondary flows; on the web, mobile nav should be thumb-reachable.
- Touch targets ≥ 44pt (iOS) / 48dp (Android), with spacing between them.
- Primary actions in the thumb zone (bottom); destructive actions away from it.
- Respect safe areas (`env(safe-area-inset-*)`), use correct `inputmode`/`autocomplete` so the right keyboard appears, avoid hover-only affordances.
- Theory then practice: for each screen type (onboarding, profile, settings, lists, detail), learn the convention first, then customize.

## 13. Ethics

No dark patterns: no fake urgency or scarcity, no confirm-shaming, no hidden costs, no pre-ticked consent, no making cancellation harder than signup. Trust is a design asset.
