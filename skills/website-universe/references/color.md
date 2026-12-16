# Color: the Coolors-style method

Coolors (coolors.co) is a palette generator: you lock the colors you like, generate the rest, and share a 5-color palette as a URL of hex codes. Use the same *method* even when you cannot open the site, and give the user a Coolors link so they can open, tweak and re-export the palette.

## 1. Pick a 5-color seed

A good seed has roles, not just five pretty colors:

| Slot | Role | Guidance |
|---|---|---|
| 1 | **Ink** | Darkest neutral for text. Not pure black — tint it toward the brand hue (e.g. `#1b1f24`, `#221a16`). |
| 2 | **Paper** | Lightest neutral for background. Not pure white unless the brand is clinical (e.g. `#faf7f2`, `#f4f6f8`). |
| 3 | **Primary** | The brand/action color. Used on buttons, links, active states. |
| 4 | **Accent** | Optional second color for highlights, illustration, a section background. Use sparingly. |
| 5 | **Support** | A mid neutral or a soft tint that bridges the others (borders, subtle fills, tags). |

Ways to choose (Coolors' generation modes, done by hand):

- **Start from the subject**: sample colors from the client's world — product, packaging, landscape, uniform, a photo the user supplied. This is the best anti-slop source.
- **Monochromatic**: one hue, many lightnesses. Calm, elegant; add one accent.
- **Analogous**: neighbors on the wheel (±30°). Harmonious, low drama.
- **Complementary**: opposite hues (180°). Energetic; let one dominate (~90/10).
- **Split-complementary**: base + the two neighbors of its complement. Lively but easier to balance.
- **Triadic**: three hues 120° apart. Playful; keep two of them muted.
- **From a locked brand color**: keep it as slot 3 and build neutrals tinted toward it, then an accent from the complementary or analogous range.

Proportion rule **60 / 30 / 10**: about 60% neutral background, 30% secondary surfaces and text, 10% primary/accent. Slop often comes from 50/50 fights between two saturated colors.

Avoid the default: indigo/violet primary on near-black with a pink accent. If the brief does not specifically call for it, pick a different hue family.

**Coolors link**: `https://coolors.co/<hex>-<hex>-<hex>-<hex>-<hex>` (lowercase, no `#`). Example: `https://coolors.co/1b1f24-faf7f2-c2410c-0f766e-d6cfc2`. Include it in your reply so the user can open and adjust it. `scripts/palette.mjs` prints it.

## 2. Expand the seed into a system

Five colors cannot build a UI. Generate:

- **Neutral scale** (50–950, ~10 steps) tinted toward ink/paper hue.
- **Primary scale** (50–950). 500–600 is the base; 700 for hover/pressed and for text on light backgrounds; 50–100 for tinted backgrounds.
- **Accent scale** if used.
- **Semantic colors**: success (green), warning (amber), danger (red), info (blue) — each with a strong shade (icons, borders, text) and a soft tint (background). Shift their hue/saturation slightly so they belong to the palette.

```bash
node scripts/palette.mjs --ink 1b1f24 --paper faf7f2 --primary c2410c --accent 0f766e
```

prints CSS custom properties for all scales, contrast ratios for the common pairings, and the Coolors URL. It picks text steps that pass contrast, derives a tinted `--surface`, and emits `--support` if you pass one. Add `--dark` only if you are shipping a dark theme. Review the output — adjust by eye if a step looks muddy, and delete steps you will not use (a one-page site needs perhaps a third of them); generated scales are a starting point.

Hand-tuning rules (Refactoring UI):
- As lightness moves away from the middle, increase saturation so tints and shades do not look washed out.
- To make a lighter shade feel vivid, rotate hue toward the nearest bright hue (yellow 60°, cyan 180°, magenta 300°); to darken richly, rotate toward the nearest dark hue (red 0°, green 120°, blue 240°). Keep rotation under ~20–30°.
- Define shades once in tokens. No ad-hoc `opacity` or `lighten()` in components.

## 3. Semantic tokens

Components reference roles, never raw scale steps. This is what makes theming and dark mode possible.

```css
:root {
  --bg: var(--neutral-50);
  --surface: #fdfbf8;             /* a touch lighter than the paper, same tint (palette.mjs computes it) */
  --surface-2: var(--neutral-100);
  --border: var(--neutral-200);
  --text: var(--neutral-900);
  --text-muted: var(--neutral-600);
  --text-subtle: var(--neutral-500);
  --primary: var(--primary-600);
  --primary-hover: var(--primary-700);
  --on-primary: #fff;             /* text on the primary fill; white is right here when it passes 4.5:1 */
  --focus: var(--primary-500);
  --success: var(--success-600);  --success-bg: var(--success-50);
  --warning: var(--warning-600);  --warning-bg: var(--warning-50);
  --danger:  var(--danger-600);   --danger-bg:  var(--danger-50);
}
```

## 4. Contrast (non-negotiable)

- Body text ≥ **4.5:1**; large text (≥ 24px, or ≥ 18.66px bold) ≥ **3:1**; UI component boundaries, icons and focus rings ≥ **3:1**.
- Check: text on bg, muted text on bg, on-primary on primary, primary as link text on bg, semantic text on its tint.
- If the brand color fails as text or as a button background, keep the brand hue but use a darker step for text/links and buttons; show the true brand color in larger non-text areas.
- Light, bright brand colors (yellow, lime, sky, peach) cannot carry white text. `palette.mjs` then picks a much darker step for `--primary`, which may no longer look like the brand. The better fix is usually to keep the bright color as the button fill and put **dark text on it** (`--on-primary: var(--neutral-900)`), using the dark step only for links and text.
- On colored backgrounds do not use gray text or reduced opacity; pick a tinted color with the same hue as the background.

## 5. Using color with purpose (Practical UI)

- **Primary color = interactive.** Buttons, links, selected states, focus. Avoid it on headings or decorative text, or people cannot tell what is clickable.
- **One primary action per view** gets the solid primary fill.
- **Status never by color alone** — add an icon and text.
- **Two brand colors?** Choose the one with better contrast for interactive elements; use the other for decoration/illustration.
- Large solid areas of color (color blocking) create more identity than gradients.

## 6. Dark mode

Optional. Ship a dark theme when the user asks or the site type expects one (docs, developer tools, dashboards, media), and only if you look at it; an untested dark theme is worse than none. If you ship light only, set `color-scheme: light` on `:root` so form controls stay consistent. When you do build it, make it a second set of semantic tokens, not an inversion.

- Background: dark neutral (lightness ~8–14%), tinted, not `#000`. Text: off-white (~90–95%), not `#fff`.
- Elevation = lighter surface (each level +3–5% lightness), because shadows barely show.
- Desaturate and lighten primary and semantic colors (use the 300–400 steps) so they do not vibrate; re-check contrast.
- Borders become more important; use low-contrast light borders.
- Respect `prefers-color-scheme`, and if you add a toggle, persist it and avoid a flash on load.

```css
@media (prefers-color-scheme: dark) {
  :root {
    --bg: var(--neutral-950); --surface: var(--neutral-900); --surface-2: var(--neutral-800);
    --border: var(--neutral-800); --text: var(--neutral-50); --text-muted: var(--neutral-400);
    --primary: var(--primary-400); --primary-hover: var(--primary-300); --on-primary: var(--neutral-950);
  }
}
```

## 7. Starting points by mood (change them — these are prompts, not presets)

| Mood | Ink | Paper | Primary | Accent |
|---|---|---|---|---|
| Earthy / craft | `2b2118` | `f6f0e6` | `b4532a` | `3f6b4f` |
| Editorial / print | `141414` | `f7f5ef` | `d7261e` | `1f3a8a` |
| Calm finance | `0f1f2e` | `f5f7f8` | `0b6e4f` | `c79a2b` |
| Fresh / health | `16302b` | `f3faf6` | `0f8a6c` | `ff8552` |
| Playful / consumer | `1d1a39` | `fff8ec` | `ff5a36` | `2ec4b6` |
| Technical / dev tool | `10151c` | `eef1f4` | `1463ff` | `e3b505` |
| Luxury / hospitality | `1c1917` | `f5efe6` | `7a5c2e` | `3b2f4a` |
| Civic / trustworthy | `12263a` | `f8f9fb` | `1b5fa7` | `d94f30` |
