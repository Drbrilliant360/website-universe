#!/usr/bin/env node
// Inline SVG output for Hugeicons (free Stroke Rounded set) in plain-HTML projects.
// Requires @hugeicons/core-free-icons to be installed in (or above) the current
// working directory:   npm install @hugeicons/core-free-icons
//
//   node hugeicon.mjs search cart                 list icon names containing "cart"
//   node hugeicon.mjs ShoppingCart01Icon          print one inline <svg>
//   node hugeicon.mjs A B C --sprite              print a hidden <svg> sprite of <symbol>s
//   options: --size 24  --stroke 1.5 (overrides every stroke width, e.g. --stroke 2 for 16px icons)  --class icon
// Usage hints go to stderr, so `--sprite > icons.svg` gives a clean file.

import { createRequire } from "node:module";
import path from "node:path";

const argv = process.argv.slice(2);
const opt = (name, def) => { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv[i + 1] : def; };
const flags = new Set(argv.filter(a => a.startsWith("--")));
const valueFlags = ["--size", "--stroke", "--class"];
const names = argv.filter((a, i) => !a.startsWith("--") && !valueFlags.includes(argv[i - 1]));

if (!names.length || flags.has("--help")) {
  console.log("Usage:\n  node hugeicon.mjs search <word>\n  node hugeicon.mjs <IconName> [more…] [--sprite] [--size 24] [--stroke 1.5] [--class icon]");
  process.exit(names.length ? 0 : 1);
}

let icons;
try {
  const require = createRequire(path.join(process.cwd(), "noop.js"));
  icons = require("@hugeicons/core-free-icons");
} catch {
  console.error("Cannot find @hugeicons/core-free-icons from " + process.cwd() + "\nRun: npm install @hugeicons/core-free-icons");
  process.exit(1);
}

const canonical = Object.keys(icons).filter(k => /Icon$/.test(k) && !/FreeIcons$/.test(k) && Array.isArray(icons[k]));

if (names[0] === "search") {
  // normalise "arrow-right", "arrow right", "ArrowRight" → ["arrow","right"]
  const words = names.slice(1).flatMap(w => w.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().split(/[^a-z0-9]+/)).filter(Boolean);
  if (!words.length) { console.error("Give a word to search for."); process.exit(1); }
  const parts = k => k.replace(/Icon$/, "").replace(/([a-z])([A-Z0-9])/g, "$1 $2").replace(/([0-9])([A-Z])/g, "$1 $2").toLowerCase().split(" ");
  const score = k => { const ps = parts(k); let sc = 0; for (const w of words) { if (ps.includes(w)) sc += 3; else if (ps.some(p => p.startsWith(w))) sc += 2; else if (k.toLowerCase().includes(w)) sc += 0.5; else return -1; } return sc - ps.length * 0.05; };
  const hits = canonical.map(k => [k, score(k)]).filter(([, sc]) => sc >= 0).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([k]) => k);
  console.log(hits.length ? hits.slice(0, 60).join("\n") : "No icons match. Try a synonym (e.g. cancel for close, tick for check, delete for trash).");
  if (hits.length > 60) console.log(`… and ${hits.length - 60} more (best matches first)`);
  process.exit(0);
}

const kebab = s => s.replace(/[A-Z]/g, m => "-" + m.toLowerCase());
const stroke = opt("stroke", null);
const body = name => {
  const data = icons[name] || icons[name + "Icon"];
  if (!data) {
    const near = canonical.filter(k => k.toLowerCase().includes(name.replace(/Icon$/, "").replace(/\d+$/, "").toLowerCase())).slice(0, 8);
    console.error(`Unknown icon "${name}".` + (near.length ? ` Did you mean: ${near.join(", ")}` : " Use: node hugeicon.mjs search <word>"));
    process.exit(1);
  }
  return data
    .map(([tag, attrs]) => {
      const a = Object.entries(attrs)
        .filter(([k]) => k !== "key")
        .map(([k, v]) => `${kebab(k)}="${k === "strokeWidth" && stroke ? stroke : v}"`)
        .join(" ");
      return `<${tag} ${a}/>`;
    })
    .join("");
};

const size = opt("size", "24");
const cls = opt("class", "icon");

if (flags.has("--sprite")) {
  const symbols = names.map(n => `  <symbol id="${n.endsWith("Icon") ? n : n + "Icon"}" viewBox="0 0 24 24" fill="none">${body(n)}</symbol>`).join("\n");
  console.log(`<svg xmlns="http://www.w3.org/2000/svg" data-icons="hugeicons" style="display:none" aria-hidden="true">\n${symbols}\n</svg>`);
  console.error(`<!-- use: <svg class="${cls}" width="${size}" height="${size}" aria-hidden="true"><use href="#${names[0].endsWith("Icon") ? names[0] : names[0] + "Icon"}"/></svg> -->`);
} else {
  for (const n of names)
    console.log(`<svg class="${cls}" data-icons="hugeicons" xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true">${body(n)}</svg>`);
}
