#!/usr/bin/env node
// Static audit: AI-slop tells + evidence for the 10 UX checkpoints.
// Heuristic by design — it reads source text, it does not run the site.
// Treat findings as leads to check by hand, not as a verdict.
//
//   node audit.mjs <file-or-directory> [--json]

import fs from "node:fs";
import path from "node:path";

const target = process.argv[2];
const asJson = process.argv.includes("--json");
if (!target || !fs.existsSync(target)) {
  console.error("Usage: node audit.mjs <file-or-directory> [--json]");
  process.exit(1);
}

const EXT = new Set([".html", ".htm", ".css", ".scss", ".js", ".mjs", ".jsx", ".ts", ".tsx", ".vue", ".svelte", ".astro", ".mdx"]);
const SKIP = new Set(["node_modules", ".git", "dist", "build", ".next", ".astro", ".output", "out", "coverage", ".vercel", ".cache", "vendor"]);

const files = [];
(function walk(p) {
  const st = fs.statSync(p);
  if (st.isDirectory()) {
    if (SKIP.has(path.basename(p))) return;
    for (const f of fs.readdirSync(p)) walk(path.join(p, f));
  } else if (EXT.has(path.extname(p)) && st.size < 1_500_000 && !/\.min\.(js|css)$/.test(p)) files.push(p);
})(target);

if (!files.length) { console.error("No source files found."); process.exit(1); }

const src = files.map(f => ({ f, t: fs.readFileSync(f, "utf8") }));
const all = src.map(s => s.t).join("\n");
// "code" = source with comments stripped; "copy" = text a visitor could read (tags, scripts and styles removed)
const code = all.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, "");
const copy = all.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ");
const count = re => (all.match(re) || []).length;
const where = (re, max = 3) => {
  const out = [];
  for (const { f, t } of src) {
    const lines = t.split("\n");
    for (let i = 0; i < lines.length && out.length < max; i++) if (re.test(lines[i])) out.push(`${path.relative(process.cwd(), f)}:${i + 1}`);
    if (out.length >= max) break;
  }
  return out;
};

const slop = [];
const flag = (level, msg, re) => slop.push({ level, msg, at: re ? where(re) : [] });

// ---------- slop tells ----------
const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{2B06}\u{2728}]/u;
const emojiCount = count(new RegExp(emojiRe.source, "gu"));
if (emojiCount) flag("warn", `${emojiCount} emoji found — use Hugeicons for UI icons, not emoji`, emojiRe);

const purpleTw = /\b(from|via|to)-(purple|violet|indigo|fuchsia)-\d{3}\b/;
const purpleCss = /gradient\([^)]*(#(?:[6-9a][0-9a-f][2-6][0-9a-f][c-f][0-9a-f])|purple|violet|indigo|blueviolet|rebeccapurple)/i;
if (purpleTw.test(all) || purpleCss.test(all)) flag("warn", "Purple/indigo gradient — the most recognisable AI-default look; justify it from the brief or change it", purpleTw.test(all) ? purpleTw : purpleCss);

const gradText = /(background-clip:\s*text|bg-clip-text)/;
if (gradText.test(all)) flag("info", "Gradient text — fine once as a signature, a tell when it is the default headline style", gradText);

const fonts = [...all.matchAll(/font-family:\s*([^;}{]+)/gi)].map(m => m[1].trim().split(",")[0].replace(/["']/g, "").trim().toLowerCase()).filter(f => !/^var\(|inherit|^-apple|monospace|^ui-monospace/.test(f));
const fontSet = [...new Set(fonts)];
const twFont = /fontFamily|--font-/.test(all);
if (fontSet.length && fontSet.every(f => ["inter", "roboto", "arial", "helvetica", "system-ui", "sans-serif", "poppins", "montserrat"].includes(f)) && !/@font-face|fonts\.googleapis|fontsource|next\/font/.test(all.replace(/Inter|Roboto|Poppins|Montserrat/g, "")))
  flag("warn", `Only default fonts in use (${fontSet.join(", ")}) — add a display face with character (typography.md)`);
if (fontSet.length && fontSet.every(f => ["georgia", "times new roman", "times", "serif", "verdana", "tahoma"].includes(f))) flag("info", `Only generic system serif/sans in use (${fontSet.join(", ")}) — fine if deliberate; otherwise choose a face with character`);
if (!fontSet.length && !twFont) flag("info", "No font-family declared — browser/framework default type; choose faces deliberately");

const lorem = /lorem ipsum|dolor sit amet/i;
if (lorem.test(all)) flag("fail", "Lorem ipsum placeholder copy", lorem);

const buzz = /\b(elevate your|unlock the power|supercharge|seamless(ly)?|revolutioni[sz]e|next-generation|cutting-edge|game-?chang(er|ing)|take .{0,20} to the next level|all-in-one (platform|solution)|unleash)\b/i;
const buzzCount = count(new RegExp(buzz.source, "gi"));
if (buzzCount) flag("warn", `${buzzCount} generic marketing phrase(s) — replace with specific claims`, buzz);

const deadLink = /href=["']#["']|href=\{?["']#["']\}?|href=["']javascript:/;
const deadCount = count(new RegExp(deadLink.source, "g"));
if (deadCount) flag("fail", `${deadCount} dead link(s) (href="#") — link somewhere real or use a <button>`, deadLink);

const otherIcons = /lucide-react|lucide\b|@heroicons|react-icons|font-?awesome|@fortawesome|@tabler\/icons|phosphor-(react|icons)|@radix-ui\/react-icons|bootstrap-icons|material-icons|ionicons/i;
const hasHuge = /hugeicons/i.test(all); // hugeicon.mjs output carries data-icons="hugeicons"
if (otherIcons.test(all)) flag(hasHuge ? "fail" : "warn", (hasHuge ? "Mixed icon families" : "Non-Hugeicons icon library") + " — this skill standardises on Hugeicons (one family)", otherIcons);

const scale105 = count(/hover:scale-10[25]|:hover[^{]*\{[^}]*scale\(1\.0[5-9]|scale\(1\.1/g);
if (scale105 > 4) flag("info", `${scale105} hover-scale effects — the same hover on everything reads as template; vary by component role`);

const blobs = count(/blur-(2xl|3xl)|filter:\s*blur\((\d{2,3})px\)/g);
if (blobs > 2) flag("info", `${blobs} large blur elements (glow blobs?) — decorative filler unless tied to the concept`);

const glass = count(/backdrop-blur|backdrop-filter:\s*blur/g);
if (glass > 3) flag("info", `${glass} glass/backdrop-blur surfaces — use sparingly`);

if (/#000000|#000\b/i.test(all) && /#ffffff|#fff\b/i.test(all) && !/--neutral-|--gray-|--ink|--paper/.test(all)) flag("info", "Pure black and pure white with no neutral scale — tint your neutrals (color.md)");

const fakeProof = /(10k\+|10,000\+|99\.9%|trusted by (thousands|millions|\d+k?\+))/i;
if (fakeProof.test(all)) flag("info", "Stat/social-proof claim — keep only if it is real and sourced", fakeProof);

if (/<img(?![^>]*\balt=)[^>]*>/i.test(all)) flag("warn", "<img> without alt attribute", /<img(?![^>]*\balt=)[^>]*>/i);

// ---------- checkpoints ----------
const has = re => re.test(all);
const cp = [];
const add = (n, name, status, evidence, hint) => cp.push({ n, name, status: status === "ok" && !evidence.length ? "partial" : status, evidence, hint });

const hasActive = has(/:active\b|active:[a-z]|whileTap|data-\[?pressed/);
const hasFocus = has(/:focus-visible|focus-visible:|:focus\b|focus:ring/);
add(1, "Immediate button feedback",
  hasActive && hasFocus ? "ok" : hasActive || hasFocus ? "partial" : "missing",
  [hasActive && "pressed/active state", hasFocus && "focus style", has(/:hover|hover:|whileHover/) && "hover state"].filter(Boolean),
  "Add :active (press) and :focus-visible styles to every interactive element.");

const loadingEv = [/skeleton/i.test(code) && "skeleton", /spinner|animate-spin/i.test(code) && "spinner", /aria-busy/.test(code) && "aria-busy", /<Suspense|loading\.(tsx|jsx|js)/.test(code) && "Suspense", /isLoading|isPending|isFetching|\$?loading\s*[=:?&]/.test(code.replace(/loading=["'](lazy|eager)["']/g, "")) && "loading flag"].filter(Boolean);
const loading = loadingEv.length > 0;
const fetches = has(/\bfetch\(|axios|useQuery|useSWR|XMLHttpRequest|\$fetch|getServerSideProps|server action|formAction|action=/i);
add(2, "Loading states", loading ? "ok" : fetches ? "missing" : "n/a?",
  loadingEv,
  fetches ? "Data is fetched but no loading UI was found." : "No data fetching detected — n/a if the site is fully static.");

const progressEv = [/<progress\b|role=["']progressbar|aria-valuenow|<Progress\b/.test(code) && "progress bar", /aria-current=["']step|stepper|step-indicator/i.test(code) && "stepper", /\.onprogress|upload\.addEventListener\(["']progress/.test(code) && "upload progress", /animation-timeline:\s*scroll/.test(code) && "scroll progress"].filter(Boolean);
const progress = progressEv.length > 0;
const longTasks = /type=["']file|\bupload|\bdownload\b|\bcheckout\b|wizard|onboarding|multi-?step|step \d of \d/i.test(copy) || /type=["']file|\.upload\b/.test(code);
add(3, "Progress indicators", progress ? "ok" : longTasks ? "missing" : "n/a?",
  progressEv,
  longTasks ? "Uploads/multi-step flows detected without a progress or step indicator." : "No long tasks or multi-step flows detected.");

const forms = has(/<form|onSubmit|handleSubmit|useForm|type=["']submit/i);
const actions = forms || fetches || has(/onClick|addEventListener\(["']click/);
const successEv = [/toast|sonner/i.test(code) && "toast", /role=["']status|aria-live/.test(code) && "live region", /\b(saved|sent|received|confirmed|thank you|thanks|success(fully)?|done|added to)\b/i.test(copy + (code.match(/["'`][^"'`\n]{3,80}["'`]/g) || []).join(" ")) && "success message text"].filter(Boolean);
const success = successEv.some(e => e !== "success message text") || (successEv.length && /success/i.test(code));
add(4, "Success confirmation", success ? "ok" : actions ? "missing" : "n/a?",
  successEv,
  "Actions exist but no success message/toast/live region was found.");

const errors = has(/role=["']alert|catch\s*\(|\.catch\(|onError|isError|error(State|Message|Boundary)|try\s*\{/i);
add(5, "Error handling", errors && has(/error/i) ? (fetches && !has(/catch|onError|isError|ErrorBoundary/) ? "partial" : "ok") : fetches || forms ? "missing" : "n/a?",
  [has(/catch\s*\(|\.catch\(/) && "catch", has(/role=["']alert/) && "role=alert", has(/ErrorBoundary|error\.(tsx|jsx)/) && "error boundary", has(/retry|try again/i) && "retry offered"].filter(Boolean),
  "Requests/forms need user-facing error messages with a way to recover.");

const validation = has(/aria-invalid|checkValidity|setCustomValidity|reportValidity|zodResolver|yupResolver|\bz\.object|validate|:invalid|:user-invalid|\brequired\b/i);
const fieldMsg = has(/aria-describedby|field-error|error-message|errors\.[a-zA-Z]+|FormMessage|helperText/i);
add(6, "Form validation", !forms ? "n/a?" : validation && fieldMsg ? "ok" : validation ? "partial" : "missing",
  [has(/\brequired\b/) && "required", has(/aria-invalid/) && "aria-invalid", fieldMsg && "field messages", has(/zod|yup|valibot/i) && "schema"].filter(Boolean),
  !forms ? "No forms detected." : "Validate before submit and show a specific message next to each bad field (aria-invalid + aria-describedby).");

const noTokens = code.replace(/(:root|\[data-theme[^\]]*\]|@theme)[^{]*\{[^}]*\}/g, "").replace(/--[\w-]+\s*:\s*#[0-9a-fA-F]{3,8}/g, "");
const rawHexRe = /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![\w-])/;
const rawHex = new Set((noTokens.match(new RegExp(rawHexRe.source, "g")) || []).filter(h => !/^#(\d{3}|\d{6})$/.test(h) || /[a-f]/i.test(h) || true).map(h => h.toLowerCase()));
const hexes = new Set((all.match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g) || []).map(h => h.toLowerCase()));
const vars = count(/var\(--/g);
const fontSizes = new Set((all.match(/font-size:\s*[^;}]+/g) || []).map(s => s.replace(/font-size:\s*/, "").trim()));
const radii = new Set((all.match(/border-radius:\s*[^;}]+/g) || []).map(s => s.replace(/border-radius:\s*/, "").trim()));
const tokens = has(/:root\s*\{[^}]*--|@theme|tailwind\.config|theme\s*:\s*\{/);
const rawFontSizes = [...fontSizes].filter(s => !/var\(|clamp\(|inherit|em$/.test(s) || /px/.test(s)).length;
add(7, "Consistent design",
  tokens && rawHex.size <= 6 && radii.size <= 8 ? "ok" : tokens ? "partial" : "missing",
  [`${hexes.size} distinct hex colors (${rawHex.size} used outside token definitions)`, `${vars} var(--…) uses`, `${fontSizes.size} font-size values (${rawFontSizes} raw)`, `${radii.size} border-radius values`, tokens && "tokens defined"].filter(Boolean),
  tokens ? "One-off values outside the token block — move colors/sizes/radii into tokens (hex in inline SVG artwork is acceptable)." : "No design tokens found (:root custom properties or theme config).");

const htmlFiles = src.filter(s => /\.(html?|astro|vue|svelte)$/.test(s.f) || /<html/i.test(s.t));
const viewport = has(/name=["']viewport["']/) || has(/next\/|astro|viewport\s*[:=]/i);
const mq = count(/@media[^{]*\((min|max)-width|@container|\b(sm|md|lg|xl):[a-z]/g);
const fluid = has(/clamp\(|minmax\(|auto-fit|auto-fill|flex-wrap/);
add(8, "Responsive design", viewport && (mq > 0 || fluid) ? "ok" : viewport || mq ? "partial" : "missing",
  [viewport && "viewport meta", `${mq} breakpoint/container rules`, fluid && "fluid layout (clamp/minmax/wrap)", has(/100dvh|safe-area-inset/) && "mobile viewport units"].filter(Boolean),
  "Needs a viewport meta tag and layouts that adapt (media/container queries or intrinsic grids). Then check 360/768/1024/1440 in a browser.");

const nav = has(/<nav\b|role=["']navigation/);
const current = has(/aria-current/);
const h1 = has(/<h1\b/);
const title = has(/<title\b|metadata\s*[:=]|<Head|title\s*:/);
add(9, "Clear navigation", nav && current && h1 && title ? "ok" : nav && h1 ? "partial" : "missing",
  [nav && "<nav>", current && "aria-current", h1 && "<h1>", title && "page title", has(/breadcrumb/i) && "breadcrumbs", has(/skip[- ]?(to|link)/i) && "skip link", has(/<main\b/) && "<main>"].filter(Boolean),
  "Mark the current page (aria-current), give every page an <h1> and <title>, provide a way back.");

const lock = has(/disabled\s*=\s*\{[^}]*(pending|submitting|loading|busy)|\.disabled\s*=\s*true|setBusy|isSubmitting|isPending|aria-busy|useFormStatus|if\s*\((pending|submitting|busy|loading)\)\s*return/i);
const confirmUi = has(/<dialog|AlertDialog|confirm\(|role=["']alertdialog|are you sure|can'?t be undone|cannot be undone|undo/i);
// judged from visible copy and button labels only, so classList.remove() etc. do not count
const destructive = /\b(delete|remove|discard|erase|destroy|cancel (my |your )?(order|subscription|account|booking)|pay now|pay \S+|place (my |your )?order|confirm payment|send money|transfer (money|funds)|withdraw|publish|deactivate)\b/i.test(copy) && !/pay (when|on|at) (you )?(collect|pick|deliver|arriv)/i.test(copy.match(/.{0,40}\bpay\b.{0,40}/i)?.[0] || "") || /\b(delete|discard|erase|destroy|send money|deactivate)\b/i.test(copy);
add(10, "Prevent duplicate actions",
  !forms && !destructive ? "n/a?" : lock && (confirmUi || !destructive) ? "ok" : lock || confirmUi ? "partial" : "missing",
  [lock && "submit lock while pending", confirmUi && "confirmation/undo", has(/idempotency/i) && "idempotency key", has(/beforeunload/) && "unsaved-changes guard"].filter(Boolean),
  lock ? "Submit lock found. Destructive or money-moving wording detected but no confirmation/undo — needed only if the action is irreversible or moves money now." : "Disable submit while pending (and guard in the handler); confirm irreversible or money-moving actions.");

// extras
const extras = [];
if (!has(/prefers-reduced-motion/) && has(/animation|transition|motion|gsap/i)) extras.push("Motion present but no prefers-reduced-motion handling.");
if (has(/outline:\s*(none|0)\b/) && !has(/:focus-visible/)) extras.push("outline removed without a :focus-visible replacement.");
if (!hasHuge && has(/<svg|icon/i)) extras.push('Icons present but no Hugeicons marker found (package import or data-icons="hugeicons" from hugeicon.mjs) — confirm the icon source.');
if (/\.hidden\s*=|\bhidden\b/.test(code) && !/\[hidden\]\s*\{[^}]*display:\s*none\s*!important/.test(code) && /display:\s*(grid|flex|block)/.test(code)) extras.push("The hidden attribute is used but there is no `[hidden]{display:none!important}` rule — any display: rule will override it.");
if (/position:\s*(sticky|fixed)/.test(code) && !/scroll-padding-top|scroll-margin-top/.test(code)) extras.push("Sticky/fixed header without scroll-padding-top — anchors and focused fields can hide under it.");
if (!has(/lang=["'][a-z]/) && htmlFiles.length) extras.push("No lang attribute on <html>.");

if (asJson) {
  console.log(JSON.stringify({ files: files.length, slop, checkpoints: cp, extras }, null, 2));
  process.exit(0);
}

const icon = { ok: "PASS   ", partial: "PARTIAL", missing: "MISSING", "n/a?": "N/A?   " };
console.log(`Website audit — ${files.length} file(s) scanned in ${target}\n`);
console.log("SLOP TELLS");
if (!slop.length) console.log("  none detected (still run the swap test in anti-slop.md)");
for (const s of slop) console.log(`  [${s.level.toUpperCase()}] ${s.msg}${s.at.length ? "\n         " + s.at.join(", ") : ""}`);
console.log("\n10 CHECKPOINTS (static evidence only)");
for (const c of cp) {
  console.log(`  ${String(c.n).padStart(2)} ${icon[c.status]} ${c.name}${c.evidence.length ? " — " + c.evidence.join(", ") : ""}`);
  if (c.status !== "ok") console.log(`             → ${c.hint}`);
}
if (extras.length) { console.log("\nALSO CHECK"); for (const e of extras) console.log("  - " + e); }
console.log("\nThis is a text scan: it cannot see overflow, tap-target size or whether a state really appears.\nRun scripts/verify.mjs for the browser checks, then use the site: click everything, submit bad data,\nthrottle the network, double-click submits.");
