# Typography

Type is the cheapest, strongest lever for identity. A page set in a characterful display face with a disciplined scale already does not look generated.

## Choosing faces

Use **one display face + one text face** (optionally a mono for data/code). The display face carries the personality from the brief; the text face must be highly readable with several weights.

All of the following are free on Google Fonts / Fontsource (self-host via `@fontsource/*` or `@fontsource-variable/*` for performance and privacy). Vary your picks between projects — do not reuse the same pair every time, and avoid defaulting to Inter, Roboto, Poppins or Montserrat.

| Personality | Display options | Text options |
|---|---|---|
| Editorial, literary | Fraunces, Playfair Display, Newsreader, Instrument Serif, DM Serif Display, Cormorant | Source Serif 4, Literata, Newsreader, IBM Plex Sans |
| Modern geometric | Space Grotesk, Sora, Outfit, Urbanist, Unbounded | DM Sans, Manrope, Plus Jakarta Sans |
| Humanist, friendly | Bricolage Grotesque, Familjen Grotesk, Hanken Grotesk, Figtree | Figtree, Nunito Sans, Public Sans, Atkinson Hyperlegible |
| Technical, precise | JetBrains Mono, IBM Plex Mono, Space Mono, Geist Mono (as display) | IBM Plex Sans, Geist, Inter Tight |
| Bold, poster | Anton, Archivo Black, Bebas Neue, Big Shoulders Display, Syne | Archivo, Work Sans, Barlow |
| Elegant, luxury | Cormorant Garamond, Bodoni Moda, Italiana, Marcellus | Jost, Lato, Mulish |
| Warm, craft | Young Serif, Gloock, Abril Fatface, Recoleta-like (Fraunces soft) | Karla, Lora, Rubik |
| Quirky, playful | Rubik (heavy), Baloo 2, Fredoka, Chewy, Gochi Hand (accents only) | Nunito, Quicksand |

Pairing rules:
- Contrast, not conflict: serif display + sans text, or heavy display + light text. Two similar sans faces look like a mistake.
- A single variable family used with extreme weight/size contrast is a valid and fast choice.
- Check the language coverage the project needs (e.g. Swahili, Arabic, accented Latin) before committing.

## Scale

Hand-picked scale, few sizes (rem at 16px base):

```css
:root {
  --text-xs: 0.75rem;   /* 12 captions, badges */
  --text-sm: 0.875rem;  /* 14 secondary UI */
  --text-base: 1rem;    /* 16 body minimum */
  --text-lg: 1.125rem;  /* 18 lead */
  --text-xl: 1.25rem;
  --text-2xl: 1.5rem;
  --text-3xl: 1.875rem;
  --text-4xl: 2.25rem;
  --text-5xl: 3rem;
  --text-display: clamp(2.75rem, 1.5rem + 6vw, 6.5rem); /* fluid hero */
}
```

- Marketing sites: big jumps (16 → 20 → 36 → 72+). Apps: small range (12–24) and rely on weight/color.
- Fluid type with `clamp(min, preferred, max)` for display sizes; body stays fixed.

## Setting text

- **Line-height**: body 1.5–1.7; headings 1.0–1.2; the larger the text the tighter.
- **Measure**: `max-width: 65ch` for prose (45–75 characters).
- **Letter-spacing**: display sizes `-0.01em` to `-0.04em`; all-caps labels `+0.05em` to `+0.1em`; never track lowercase body text.
- **Weights**: two for UI (400/500 and 600/700). Avoid weights under 400 at body size.
- **Alignment**: left for anything over three lines; center short statements only; right-align numbers in tables.
- **Numbers**: `font-variant-numeric: tabular-nums` in tables, prices, timers, stats; `lining-nums` for UI.
- **Wrapping**: `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs; avoid one-word last lines in headlines.
- **Hierarchy via color**: primary, muted and subtle text colors (see `color.md`), not three more sizes.
- **OpenType**: enable what the font offers when it suits (`font-feature-settings: "ss01"`, real small caps, old-style figures in prose, ligatures).

## Loading

```css
@font-face {
  font-family: "Fraunces";
  src: url("/fonts/fraunces-var.woff2") format("woff2");
  font-weight: 100 900;
  font-display: swap;
}
```

- Self-host WOFF2, subset if possible, `preload` the one or two fonts used above the fold.
- Define a fallback stack with similar metrics (`size-adjust`, `ascent-override`) to limit layout shift.
- With Google Fonts links, add `preconnect` and `display=swap`.

### Single-file or offline delivery (no CDN, no external requests)

Decide this in Phase 1, because it changes the type choice. In order of preference:

1. **Embed the font.** Fontsource packages on npm contain the WOFF2 files, so a real display face is available even when Google Fonts is not. Install, base64-encode the Latin subset and inline it:
   ```bash
   npm install @fontsource-variable/fraunces        # or @fontsource/<name> for static fonts
   ls node_modules/@fontsource-variable/fraunces/files/ | grep latin
   base64 -w0 node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2 > fraunces.b64
   ```
   ```css
   @font-face { font-family: "Fraunces"; src: url(data:font/woff2;base64,PASTE) format("woff2"); font-weight: 100 900; font-display: swap; }
   ```
   A Latin-subset variable font is roughly 30–80 KB. Embed one display face (two files at most) and use a system stack for body text.
2. **A system stack with character**, chosen on purpose: `"Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif` (bookish), `ui-rounded, "SF Pro Rounded", "Hiragino Maru Gothic ProN", Quicksand, system-ui` (friendly), `"Avenir Next", Avenir, "Gill Sans", "Trebuchet MS", sans-serif` (humanist), `ui-monospace, "SF Mono", "Cascadia Mono", Menlo, Consolas, monospace` (technical). These render differently per platform — say so in your report, and lean on size, weight, italics and spacing for the identity.

## Expressive moves (pick at most one or two)

- Oversized headline that crops off the viewport edge.
- Mixed-face headline: one italic serif word inside a sans sentence.
- Outline/stroke text (`-webkit-text-stroke`) for a secondary word.
- Huge numerals as section markers (01, 02…) or stats.
- Vertical text labels (`writing-mode: vertical-rl`) on wide screens.
- Variable-font animation on hover (`font-variation-settings` weight/width).
- Text masked with an image or video (`background-clip: text`) — with a solid fallback color.
- Drop cap and pull quotes for editorial pages.
