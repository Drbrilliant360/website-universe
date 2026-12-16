#!/usr/bin/env node
// Expand seed colors into UI scales (OKLCH-based), print CSS variables,
// contrast ratios and a Coolors URL.
//
// Usage:
//   node palette.mjs --ink 1b1f24 --paper faf7f2 --primary c2410c [--accent 0f766e] [--support d6cfc2]
//   node palette.mjs --primary c2410c            (neutrals are derived from the primary hue)
//   add --dark to also emit a prefers-color-scheme: dark token block (opt-in: only ship a dark theme you have tested)
//   add --json for machine-readable output

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, arr) => {
    if (a.startsWith("--")) acc.push([a.slice(2), arr[i + 1] && !arr[i + 1].startsWith("--") ? arr[i + 1] : true]);
    return acc;
  }, [])
);

if (!args.primary || args.help) {
  console.log("Usage: node palette.mjs --primary <hex> [--ink <hex>] [--paper <hex>] [--accent <hex>] [--support <hex>] [--dark] [--json]");
  process.exit(args.help ? 0 : 1);
}

// ---------- color math ----------
const clean = h => {
  let s = String(h).replace("#", "").toLowerCase();
  if (s.length === 3) s = [...s].map(c => c + c).join("");
  if (!/^[0-9a-f]{6}$/.test(s)) { console.error(`Invalid hex: ${h}`); process.exit(1); }
  return s;
};
const hexToRgb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const toLin = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGam = c => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function rgbToOklch([r, g, b]) {
  [r, g, b] = [r, g, b].map(toLin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(a, bb), ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360];
}
function oklchToLinRgb([L, C, H]) {
  const a = C * Math.cos((H * Math.PI) / 180), b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
const inGamut = rgb => rgb.every(c => c >= -0.0005 && c <= 1.0005);
function oklchToHex([L, C, H]) {
  let lo = 0, hi = C, rgb = oklchToLinRgb([L, C, H]);
  if (!inGamut(rgb)) {
    for (let i = 0; i < 24; i++) { // reduce chroma until it fits sRGB
      const mid = (lo + hi) / 2;
      if (inGamut(oklchToLinRgb([L, mid, H]))) lo = mid; else hi = mid;
    }
    rgb = oklchToLinRgb([L, lo, H]);
  }
  return "#" + rgb.map(c => Math.round(Math.min(1, Math.max(0, toGam(Math.min(1, Math.max(0, c))))) * 255).toString(16).padStart(2, "0")).join("");
}
const lum = hex => { const [r, g, b] = hexToRgb(clean(hex)).map(toLin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// ---------- scale generation ----------
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const LIGHT = [0.975, 0.945, 0.89, 0.82, 0.73, 0.64, 0.55, 0.47, 0.39, 0.31, 0.23];

function scale(hex, { chromaMax = null, anchor = true } = {}) {
  const [L0, C0, H] = rgbToOklch(hexToRgb(clean(hex)));
  const C = chromaMax == null ? C0 : Math.min(C0, chromaMax);
  // step whose lightness is nearest the seed keeps the exact seed color
  let nearest = 0;
  LIGHT.forEach((l, i) => { if (Math.abs(l - L0) < Math.abs(LIGHT[nearest] - L0)) nearest = i; });
  const out = {};
  STEPS.forEach((s, i) => {
    const L = LIGHT[i];
    // chroma peaks mid-scale and tapers toward the ends so tints/shades are not neon or muddy
    const taper = 1 - Math.abs(L - 0.6) ** 1.6 * 1.9;
    out[s] = anchor && i === nearest ? "#" + clean(hex) : oklchToHex([L, Math.max(0, C * Math.max(0.12, taper)), H]);
  });
  return out;
}

function neutralScale(inkHex, paperHex, primaryHex) {
  // Light steps take their tint from the paper color, dark steps from the ink color
  // (blended in OKLab), so a warm paper and a cool ink do not clash mid-scale.
  const lab = hex => { const [L, C, H] = rgbToOklch(hexToRgb(clean(hex))); const c = Math.min(Math.max(C, 0.006), 0.03); return [c * Math.cos((H * Math.PI) / 180), c * Math.sin((H * Math.PI) / 180)]; };
  const fallback = () => { const H = rgbToOklch(hexToRgb(clean(primaryHex)))[2]; return [0.012 * Math.cos((H * Math.PI) / 180), 0.012 * Math.sin((H * Math.PI) / 180)]; };
  const light = paperHex ? lab(paperHex) : inkHex ? lab(inkHex) : fallback();
  const dark = inkHex ? lab(inkHex) : paperHex ? lab(paperHex) : fallback();
  const NL = [0.985, 0.962, 0.92, 0.87, 0.71, 0.54, 0.45, 0.37, 0.28, 0.21, 0.15];
  const out = {};
  STEPS.forEach((s, i) => {
    const t = i / (STEPS.length - 1);
    const a = light[0] + (dark[0] - light[0]) * t, b = light[1] + (dark[1] - light[1]) * t;
    out[s] = oklchToHex([NL[i], Math.hypot(a, b), ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360]);
  });
  if (paperHex) out[50] = "#" + clean(paperHex);
  if (inkHex) out[900] = "#" + clean(inkHex);
  // keep the scale monotonic around the pinned seeds (a dark-ish paper or light-ish ink would otherwise invert steps)
  const Lof = hex => rgbToOklch(hexToRgb(clean(hex)));
  const [pL, pC, pH] = Lof(out[50]), [iL] = Lof(out[900]);
  for (let i = 1; i <= 3; i++) { const [L, C, H] = Lof(out[STEPS[i]]); const maxL = pL - i * 0.018; if (L > maxL) out[STEPS[i]] = oklchToHex([maxL, C, H]); }
  if (Lof(out[950])[0] >= iL) out[950] = oklchToHex([Math.max(0.08, iL - 0.06), Lof(out[900])[1], Lof(out[900])[2]]);
  if (Lof(out[800])[0] <= iL) out[800] = oklchToHex([iL + 0.06, Lof(out[900])[1], Lof(out[900])[2]]);
  out.surface = oklchToHex([Math.min(0.995, pL + 0.02), pC * 0.5, pH]); // a touch lighter than paper, same tint — not pure white
  return out;
}

function semantic(hue, primaryHue) {
  // nudge semantic hues slightly toward the primary so they feel related
  const d = ((primaryHue - hue + 540) % 360) - 180;
  const H = (hue + Math.max(-8, Math.min(8, d * 0.1)) + 360) % 360;
  return { 50: oklchToHex([0.965, 0.03, H]), 100: oklchToHex([0.93, 0.06, H]), 500: oklchToHex([0.64, 0.17, H]), 600: oklchToHex([0.54, 0.16, H]), 700: oklchToHex([0.45, 0.14, H]) };
}

const primaryHue = rgbToOklch(hexToRgb(clean(args.primary)))[2];
const palette = {
  neutral: neutralScale(args.ink !== true && args.ink, args.paper !== true && args.paper, args.primary),
  primary: scale(args.primary),
  ...(args.accent && args.accent !== true ? { accent: scale(args.accent) } : {}),
  success: semantic(150, primaryHue),
  warning: semantic(75, primaryHue),
  danger: semantic(27, primaryHue),
  info: semantic(245, primaryHue),
};

// pick the primary step usable as a button background with white text and as link text on paper
const surface = palette.neutral.surface; delete palette.neutral.surface;
const paper = palette.neutral[50], ink = palette.neutral[900];
const textStep = (min, from) => STEPS.slice(STEPS.indexOf(from)).find(s => contrast(palette.neutral[s], paper) >= min) ?? 900;
const subtleStep = textStep(4.5, 500), mutedStep = Math.max(textStep(7, 600), subtleStep === 500 ? 600 : STEPS[STEPS.indexOf(subtleStep) + 1]);
if (args.support && args.support !== true) palette.support = { base: "#" + clean(args.support) };
const btnStep = STEPS.find(s => contrast(palette.primary[s], "#ffffff") >= 4.5) ?? 700;
const linkStep = STEPS.find(s => contrast(palette.primary[s], paper) >= 4.5) ?? 700;
const hoverStep = STEPS[Math.min(STEPS.indexOf(btnStep) + 1, STEPS.length - 1)];

const seedList = [args.ink, args.paper, args.primary, args.accent, args.support].filter(v => v && v !== true).map(clean);
while (seedList.length < 5) {
  const filler = [ink, paper, palette.primary[100], palette.neutral[300], palette.primary[800]].map(clean).find(c => !seedList.includes(c));
  seedList.push(filler);
}
const coolors = `https://coolors.co/${seedList.slice(0, 5).join("-")}`;

const checks = [
  ["text on bg", ink, paper, 4.5],
  [`muted text (neutral-${mutedStep}) on bg`, palette.neutral[mutedStep], paper, 4.5],
  [`subtle text (neutral-${subtleStep}) on bg`, palette.neutral[subtleStep], paper, 4.5],
  [`white on primary-${btnStep} (button)`, "#ffffff", palette.primary[btnStep], 4.5],
  [`primary-${linkStep} as link on bg`, palette.primary[linkStep], paper, 4.5],
  ["seed primary on bg", "#" + clean(args.primary), paper, 3],
  [`form-control border (neutral-${subtleStep}) on bg (UI, 3:1)`, palette.neutral[subtleStep], paper, 3],
  ["danger-600 on danger-50", palette.danger[600], palette.danger[50], 4.5],
  ["success-700 on success-50", palette.success[700], palette.success[50], 4.5],
  ["dark: neutral-50 on neutral-950", palette.neutral[50], palette.neutral[950], 4.5],
  ["dark: primary-400 on neutral-950", palette.primary[400], palette.neutral[950], 4.5],
].map(([name, fg, bg, min]) => { const r = contrast(fg, bg); return { name, fg, bg, ratio: +r.toFixed(2), min, pass: r >= min }; });

if (args.json) {
  console.log(JSON.stringify({ palette, roles: { btnStep, hoverStep, linkStep }, contrast: checks, coolors }, null, 2));
  process.exit(0);
}

let css = ":root {\n";
for (const [name, sc] of Object.entries(palette)) {
  for (const [step, hex] of Object.entries(sc)) css += step === 'base' ? `  --${name}: ${hex}; /* tags, subtle fills, decorative borders */\n` : `  --${name}-${step}: ${hex};\n`;
  css += "\n";
}
css += `  /* semantic roles — components use these, not the raw steps */
  --bg: var(--neutral-50);
  --surface: ${surface};
  --surface-2: var(--neutral-100);
  --border: var(--neutral-200);
  --border-strong: var(--neutral-300);
  --text: var(--neutral-900);
  --text-muted: var(--neutral-${mutedStep});
  --text-subtle: var(--neutral-${subtleStep});
  --primary: var(--primary-${btnStep});
  --primary-hover: var(--primary-${hoverStep});
  --on-primary: #ffffff;
  --link: var(--primary-${linkStep});
  --focus: var(--primary-500);
  --success: var(--success-600); --success-bg: var(--success-50);
  --warning: var(--warning-600); --warning-bg: var(--warning-50);
  --danger: var(--danger-600);   --danger-bg: var(--danger-50);
  --info: var(--info-600);       --info-bg: var(--info-50);
}`;
const darkCss = `@media (prefers-color-scheme: dark) {
  :root {
    --bg: var(--neutral-950);
    --surface: var(--neutral-900);
    --surface-2: var(--neutral-800);
    --border: var(--neutral-800);
    --border-strong: var(--neutral-700);
    --text: var(--neutral-50);
    --text-muted: var(--neutral-400);
    --text-subtle: var(--neutral-500);
    --primary: var(--primary-400);
    --primary-hover: var(--primary-300);
    --on-primary: var(--neutral-950);
    --link: var(--primary-300);
  }
}`;
if (args.dark) css += "\n\n" + darkCss;


console.log(css);
console.log("\n/* Contrast report (WCAG 2.x)");
for (const c of checks) console.log(`   ${c.pass ? "PASS" : "FAIL"}  ${c.ratio.toFixed(2).padStart(5)}:1 (min ${c.min})  ${c.name}  [${c.fg} on ${c.bg}]`);
if (!args.dark) console.log("   (dark-mode rows are informational; add --dark to emit the dark token block — only ship it if you test it)");
console.log("   Delete scale steps you do not use — a one-page site needs far fewer than a product UI.");
console.log("   Fix any FAIL by moving to a darker/lighter step — do not ship failing text contrast.");
console.log(`\n   Coolors: ${coolors}\n*/`);
