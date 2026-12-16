# Icons: Hugeicons

Use Hugeicons (hugeicons.com) as the single icon family. The free set is 6,000+ icons in the **Stroke Rounded** style on a 24×24 grid, free for personal and commercial use. Pro (paid licence) adds other styles (solid, duotone, twotone, bulk, sharp); only use Pro packages if the user says they have a licence.

One family and one stroke width across the whole site is part of checkpoint 7 (consistency). Never use emoji as UI icons, and do not mix in Lucide/Heroicons/Font Awesome alongside.

## React

```bash
npm install @hugeicons/react @hugeicons/core-free-icons
```
```jsx
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";

<HugeiconsIcon icon={Search01Icon} size={20} color="currentColor" strokeWidth={1.5} />
```

Props: `icon` (required), `size` (default 24), `color` (default `currentColor`), `strokeWidth`, `className`, plus `altIcon` + `showAlt` to swap between two icons (e.g. menu ↔ close, play ↔ pause).

Other frameworks use the same pattern with `@hugeicons/vue`, `@hugeicons/svelte`, `@hugeicons/angular`, `@hugeicons/react-native` and the same `@hugeicons/core-free-icons` data package. The old `hugeicons-react` package is deprecated — do not install it.

## Plain HTML (no framework)

Inline SVG is best (styleable with `currentColor`, no network request). Generate it with the bundled script, which reads icon data from `@hugeicons/core-free-icons`:

```bash
# one-time, in any working folder
npm install @hugeicons/core-free-icons

node <skill-dir>/scripts/hugeicon.mjs search cart            # find names
node <skill-dir>/scripts/hugeicon.mjs ShoppingCart01Icon     # print inline <svg>
node <skill-dir>/scripts/hugeicon.mjs Search01Icon Menu01Icon Cancel01Icon --sprite > icons.svg   # <symbol> sprite
```

Search ranks whole-word matches first and accepts `arrow-right` or `ArrowRight`. Output carries `data-icons="hugeicons"` so the audit can see where the icons came from. `--stroke 2` overrides the stroke width of every path (useful for 16px icons); `--size` sets the width/height attributes of single icons.

Use a sprite when an icon repeats. Paste the sprite once at the top of `<body>` and reference symbols by id:
```html
<svg class="icon" aria-hidden="true"><use href="#Search01Icon"/></svg>
```
```css
.icon { width: 1.25em; height: 1.25em; flex: none; }   /* scales with the text it sits beside */
.icon-lg { width: 1.5rem; height: 1.5rem; }
```
Size sprite icons with CSS classes like these rather than width/height attributes, so one rule controls every icon.

**When you need imagery, not icons.** Icons are not illustration. If there are no photos and a section needs a visual, draw a simple SVG tied to the concept (a product silhouette, a diagram, a map, a pattern from the brand's world) with your palette tokens, or let typography carry the section. Do not enlarge 24px icons to fill the space.

If the npm registry is unreachable, say so and ask; do not silently fall back to emoji or hand-drawn approximations labelled as Hugeicons.

## Naming

Names are PascalCase + `Icon`, often with a numbered variant: `Search01Icon`, `ArrowRight01Icon`, `Menu01Icon`, `Cancel01Icon` (close), `Tick02Icon` (check), `CheckmarkCircle02Icon`, `Alert02Icon`, `InformationCircleIcon`, `Delete02Icon`, `Edit02Icon`, `Loading03Icon`, `ShoppingCart01Icon`, `UserIcon`, `Settings01Icon`, `Home01Icon`, `Calendar03Icon`, `Mail01Icon`, `Call02Icon`, `Location01Icon`, `Download01Icon`, `Upload01Icon`, `FilterIcon`, `ViewIcon`/`ViewOffIcon` (show/hide password). Names change between versions — always confirm with `hugeicon.mjs search <word>` or the package exports instead of guessing.

## Usage rules

- **Sizes**: 16 (dense UI, inline with 14px text), 20 (buttons, inputs, nav), 24 (default), 32+ only for feature/empty-state illustration. Icons are drawn for ~24px; at 48px+ thin strokes look weak — lower the visual weight elsewhere, raise `strokeWidth` slightly, or use an illustration instead.
- **Stroke**: 1.5 default. For 16px icons 1.75–2 can read better. Pick one value per size and keep it.
- **Color**: inherit `currentColor`. Icons beside text often look heavier than the text — soften with the muted text color.
- **Labels**: pair icons with text labels. Icon-only buttons are acceptable only for universal symbols (search, close, menu, play) and must have `aria-label` and a tooltip.
- **Accessibility**: decorative icons get `aria-hidden="true"`; meaningful standalone icons get `role="img"` + `aria-label`.
- **Touch target**: the icon may be 20px but the button around it must be ≥ 44×44px.
- **Alignment**: `display: inline-flex; align-items: center; gap: 0.5em` on the parent; do not nudge with margins.
- **Status**: icon + color + text together (check for success, alert for error) so meaning does not depend on color.
- **Restraint**: not every heading or card needs an icon. Icons in tinted rounded squares above every feature card is a slop tell — use numbers, illustrations, real screenshots or nothing.
- **Animation**: rotate `Loading03Icon` for spinners; swap icons with a quick scale/opacity transition for toggles (copy → tick).
