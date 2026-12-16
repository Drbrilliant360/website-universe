#!/usr/bin/env node
// Browser checks the text audit cannot do. Needs Playwright (npm i -D playwright, or a
// pre-installed one). Opens the page at four widths and reports:
//   - horizontal overflow (and which elements cause it)
//   - interactive elements smaller than 44x44 CSS px
//   - console errors and failed requests
//   - whether each button/link visibly changes when pressed (:active) and focused
// and saves a full-page screenshot per width for you to LOOK at.
//
//   node verify.mjs <url-or-html-file> [--out shots] [--widths 360,768,1024,1440]
//
// It does not exercise your forms or flows — script those yourself (empty submit, bad
// data, valid submit, double-click submit, forced failure) or do them by hand.

import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv[i + 1] : d; };
const target = argv.find((a, i) => !a.startsWith("--") && !["--out", "--widths"].includes(argv[i - 1]));
if (!target) { console.error("Usage: node verify.mjs <url-or-html-file> [--out shots] [--widths 360,768,1024,1440]"); process.exit(1); }

let chromium;
try {
  ({ chromium } = createRequire(path.join(process.cwd(), "noop.js"))("playwright"));
} catch {
  try { ({ chromium } = await import("playwright")); }
  catch { console.error("Playwright not found. Install it (npm i -D playwright && npx playwright install chromium) or check the site by hand at 360/768/1024/1440."); process.exit(1); }
}

const url = /^https?:/.test(target) ? target : pathToFileURL(path.resolve(target)).href;
const out = path.resolve(opt("out", "shots"));
const widths = opt("widths", "360,768,1024,1440").split(",").map(Number);
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
let problems = 0;
const note = (ok, msg) => { if (!ok) problems++; console.log(`  ${ok ? "ok  " : "FAIL"} ${msg}`); };

for (const width of widths) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1, hasTouch: width < 800, reducedMotion: "no-preference" });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", m => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", e => errors.push(String(e)));
  page.on("requestfailed", r => errors.push(`request failed: ${r.url()}`));
  await page.goto(url, { waitUntil: "load" });
  await page.waitForTimeout(1200); // let entrance animations finish

  console.log(`\n${width}px`);
  const res = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const label = el => (el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "") + " “" + (el.innerText || el.getAttribute("aria-label") || el.value || "").trim().slice(0, 30) + "”");
    const visible = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
    const overflow = document.documentElement.scrollWidth > vw + 1;
    const wide = overflow ? [...document.querySelectorAll("body *")].filter(el => visible(el) && el.getBoundingClientRect().right > vw + 1 && getComputedStyle(el).position !== "fixed").slice(0, 5).map(label) : [];
    const small = [...document.querySelectorAll("a[href], button, input:not([type=hidden]), select, textarea, [role=button], [tabindex]:not([tabindex='-1'])")]
      .filter(visible)
      .filter(el => {
        // inline links inside running text are exempt (WCAG 2.5.8 inline exception)
        if (el.tagName === "A" && getComputedStyle(el).display === "inline" && el.closest("p, li, dd, td, figcaption, blockquote")) return false;
        // a small radio/checkbox is fine when its <label> gives the hit area
        let r = el.getBoundingClientRect();
        if (/^(radio|checkbox)$/.test(el.type)) { const l = el.closest("label") || (el.id && document.querySelector(`label[for="${el.id}"]`)); if (l) r = l.getBoundingClientRect(); }
        return r.width < 44 || r.height < 44;
      })
      .map(el => { const r = el.getBoundingClientRect(); return `${label(el)} ${Math.round(r.width)}×${Math.round(r.height)}`; });
    const smallText = [...document.querySelectorAll("p, li, label, input, td, dd, span")].filter(visible).filter(el => el.childNodes.length && [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 20) && parseFloat(getComputedStyle(el).fontSize) < 12).slice(0, 5).map(label);
    return { overflow, wide, small, smallText, scrollWidth: document.documentElement.scrollWidth, vw, h1: document.querySelectorAll("h1").length, title: document.title };
  });

  note(!res.overflow, res.overflow ? `horizontal overflow: page is ${res.scrollWidth}px wide in a ${res.vw}px viewport — caused by: ${res.wide.join(" | ") || "unknown"}` : "no horizontal overflow");
  if (width < 800) note(res.small.length === 0, res.small.length ? `${res.small.length} touch target(s) under 44px: ${res.small.slice(0, 6).join(" | ")}` : "touch targets ≥ 44px");
  note(res.smallText.length === 0, res.smallText.length ? `text under 12px: ${res.smallText.join(" | ")}` : "no text under 12px");
  note(errors.length === 0, errors.length ? `console/network errors: ${[...new Set(errors)].slice(0, 4).join(" | ")}` : "no console or network errors");
  if (width === widths[0]) { note(res.h1 === 1, `${res.h1} <h1> element(s)`); note(!!res.title, res.title ? `title: “${res.title}”` : "missing <title>"); }

  // press and focus feedback, sampled on the widest viewport
  if (width === widths[widths.length - 1]) {
    const els = await page.$$("button:not([disabled]), a[href]");
    let noPress = [], noFocus = [];
    const style = el => el.evaluate(n => { const s = getComputedStyle(n); return [s.transform, s.backgroundColor, s.color, s.boxShadow, s.outlineStyle + s.outlineWidth + s.outlineColor, s.borderColor, s.opacity, s.filter, s.textDecorationLine, s.backgroundSize].join("|"); });
    for (const el of els.slice(0, 25)) {
      if (!(await el.isVisible())) continue;
      const name = await el.evaluate(n => (n.innerText || n.getAttribute("aria-label") || n.tagName).trim().slice(0, 28));
      const before = await style(el);
      await el.focus(); await page.keyboard.press("Shift"); // keyboard modality → :focus-visible
      await page.waitForTimeout(60);
      if ((await style(el)) === before) noFocus.push(name);
      await el.evaluate(n => n.blur());
      const box = await el.boundingBox(); if (!box) continue;
      await el.scrollIntoViewIfNeeded(); const b2 = await el.boundingBox();
      if (!b2 || b2.x < 0 || b2.y < 0 || b2.x + b2.width > width || b2.y + b2.height > 900) continue; // off-screen (e.g. skip link)
      await page.mouse.move(b2.x + b2.width / 2, b2.y + b2.height / 2);
      await page.waitForTimeout(250);
            await page.mouse.down(); await page.waitForTimeout(250);
      const down = await style(el);
      await page.mouse.move(0, 0); await page.mouse.up(); // release away from the element: no click fires
      if (down === before) noPress.push(name);
    }
    note(noPress.length === 0, noPress.length ? `no visible change while pressed on: ${noPress.join(" | ")} — add an :active style (headless browsers may not match @media (hover: hover), so hover-only feedback is not counted; touch users never see hover either)` : "buttons and links change while pressed");
    note(noFocus.length === 0, noFocus.length ? `no visible keyboard focus style on: ${noFocus.join(" | ")}` : "keyboard focus is visible");
  }

  // scroll through the page first so lazy images load and reveal-on-scroll content is shown in the capture
  await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += Math.round(innerHeight * 0.7)) { scrollTo(0, y); await new Promise(r => setTimeout(r, 180)); } scrollTo(0, 0); });
  await page.waitForTimeout(700);
  const file = path.join(out, `full-${width}.png`);
  await page.screenshot({ path: file, fullPage: true });
  console.log(`  shot ${file}`);
  await ctx.close();
}
await browser.close();
console.log(`\n${problems ? problems + " problem(s) found." : "No problems found by the automated checks."} Now open the screenshots and look at them —\nfixed/sticky elements repeat or sit mid-page in full-page shots (an artefact, not a defect).\nThen exercise forms and flows: empty submit, bad data, valid submit, double-click, forced failure.`);
process.exit(0);
