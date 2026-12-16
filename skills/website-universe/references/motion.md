# Motion, hover and scroll effects

## Contents
1. Principles · 2. Tokens · 3. Tool choice · 4. Hover and press recipes · 5. Entrance and text recipes · 6. Scroll recipes · 7. Page and layout transitions · 8. Cursor effects · 9. Feedback motion (loading, success, error) · 10. Performance and accessibility · 11. Motion by site type

## 1. Principles

Every animation must earn its place by doing one of four jobs:

1. **Feedback** — "I heard you": press states, toggles, form results.
2. **Continuity** — "this came from there": drawers, modals, shared elements, list reordering.
3. **Attention** — "look here": a new notification, an error, the next step.
4. **Brand** — "this is us": the one signature moment from the brief.

Rules of thumb:
- Fast in, slightly slower out is wrong for UI; use **ease-out for entering**, **ease-in for exiting**, ease-in-out for moving on screen. Never linear except for continuous loops/progress.
- Things that the user triggers must respond **instantly** (< 100ms) and finish quickly (120–250ms). Only ambient/brand moments may be slow.
- Small distances (4–24px), small scales (0.96–1.04). Large movements look cheap.
- Stagger groups (30–80ms between items), cap the total so the last item is not late (< 500ms total).
- Animate once. Content that re-animates every time it scrolls into view is tiring.
- Stillness is a design choice. A page where one thing moves beautifully beats a page where everything wiggles.

## 2. Tokens

```css
:root {
  --dur-1: 120ms;  /* press, hover color */
  --dur-2: 200ms;  /* small transitions */
  --dur-3: 320ms;  /* drawers, modals, cards */
  --dur-4: 600ms;  /* hero / brand moments */
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);      /* entering */
  --ease-in: cubic-bezier(0.55, 0, 1, 0.45);       /* exiting */
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);   /* moving */
  --ease-spring: linear(0, 0.36 11%, 0.86 27%, 1.06 39%, 1.03 51%, 0.99 67%, 1); /* soft overshoot */
}
```

Pick a personality and adjust: **precise** (short durations, no overshoot — fintech, dashboards), **soft** (springs, slight overshoot — consumer, education), **cinematic** (long eases, large type, scroll-linked — agency, portfolio, luxury).

## 3. Tool choice

| Need | Use |
|---|---|
| Hover, press, simple reveals, loaders | CSS transitions/animations |
| Scroll-linked progress, reveal on view | CSS scroll-driven animations (`animation-timeline: view()/scroll()`) with a JS fallback (IntersectionObserver) |
| Page-to-page and state-to-state morphs | View Transitions API |
| React component animation, layout animation, gestures, exit animations | Motion — `npm i motion`, `import { motion, AnimatePresence } from "motion/react"` |
| Complex timelines, pinning, scrubbing, SVG, text splitting | GSAP — `npm i gsap` (ScrollTrigger, SplitText, Flip and the other plugins are free) |
| Smooth/inertial scrolling | Lenis — `npm i lenis` (use only for cinematic sites; never on dashboards or docs) |
| 3D, shaders, particles | Three.js / React Three Fiber / OGL |
| Vector animation from designers | Lottie / Rive |
| Animated numbers | `@number-flow/react`, or the counter recipe below |

Start with CSS. Add a library only when you need what it offers.

## 4. Hover and press recipes

Wrap hover styles so touch devices do not get sticky hovers:

```css
@media (hover: hover) and (pointer: fine) { .card:hover { /* … */ } }
```

**Button: press feedback (checkpoint 1)**
```css
.btn {
  transition: transform var(--dur-1) var(--ease-out), background-color var(--dur-1), box-shadow var(--dur-1);
}
@media (hover: hover) { .btn:hover { background: var(--primary-hover); transform: translateY(-1px); } }
.btn:active { transform: translateY(1px) scale(0.98); box-shadow: none; }
.btn:focus-visible { outline: 2px solid var(--focus); outline-offset: 3px; }
```

**Button: fill sweep**
```css
.btn-sweep { position: relative; overflow: hidden; isolation: isolate; }
.btn-sweep::before {
  content: ""; position: absolute; inset: 0; z-index: -1; background: var(--text);
  transform: translateY(101%); transition: transform var(--dur-3) var(--ease-out);
}
.btn-sweep:hover::before { transform: translateY(0); }
.btn-sweep:hover { color: var(--bg); }
```

**Button: arrow nudge / swap**
```css
.btn .icon { transition: transform var(--dur-2) var(--ease-out); }
.btn:hover .icon { transform: translateX(4px); }
```

**Link: underline that draws in**
```css
.link {
  background: linear-gradient(currentColor, currentColor) 0 100% / 0 1.5px no-repeat;
  transition: background-size var(--dur-3) var(--ease-out);
}
.link:hover, .link:focus-visible { background-size: 100% 1.5px; }
```

**Card: lift with intent** (shadow grows as it rises; do not scale text)
```css
.card { transition: transform var(--dur-2) var(--ease-out), box-shadow var(--dur-2); }
@media (hover: hover) { .card:hover { transform: translateY(-4px); box-shadow: var(--shadow-lg); } }
```

**Card: image zoom inside a fixed frame**
```css
.thumb { overflow: hidden; }
.thumb img { transition: transform var(--dur-4) var(--ease-out); }
.card:hover .thumb img { transform: scale(1.06); }
```

**Card: spotlight following the cursor**
```css
.spot { position: relative; }
.spot::after {
  content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; opacity: 0;
  background: radial-gradient(280px circle at var(--mx) var(--my), color-mix(in oklab, var(--primary) 18%, transparent), transparent 70%);
  transition: opacity var(--dur-2);
}
.spot:hover::after { opacity: 1; }
```
```js
document.querySelectorAll(".spot").forEach(el =>
  el.addEventListener("pointermove", e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  }));
```

**3D tilt**
```js
function tilt(el, max = 8) {
  el.addEventListener("pointermove", e => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(800px) rotateX(${-y * max}deg) rotateY(${x * max}deg)`;
  });
  el.addEventListener("pointerleave", () => (el.style.transform = ""));
}
```
Give the element `transition: transform 200ms var(--ease-out)`.

**Magnetic button** (pointer: fine only)
```js
function magnetic(el, strength = 0.3) {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  el.addEventListener("pointermove", e => {
    const r = el.getBoundingClientRect();
    el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * strength}px, ${(e.clientY - r.top - r.height / 2) * strength}px)`;
  });
  el.addEventListener("pointerleave", () => (el.style.transform = ""));
}
```

**List with focus dimming** (hovered row stays, siblings fade)
```css
.list:has(.row:hover) .row:not(:hover) { opacity: 0.45; }
.row { transition: opacity var(--dur-2); }
```

**Nav: sliding active pill** — position one absolutely-placed pill and move it to the hovered/active item's `offsetLeft/offsetWidth`; in React use Motion's `layoutId`.

**Text roll on hover** — duplicate the label in a `overflow:hidden` wrapper and translate both by `-100%`.

## 5. Entrance and text recipes

**Reveal on view (JS, works everywhere)**
```css
[data-reveal] { opacity: 0; transform: translateY(16px); transition: opacity var(--dur-4) var(--ease-out), transform var(--dur-4) var(--ease-out); transition-delay: calc(var(--i, 0) * 60ms); }
[data-reveal].is-in { opacity: 1; transform: none; }
```
```js
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { threshold: 0.2 });
document.querySelectorAll("[data-reveal]").forEach(el => io.observe(el));
```
Add the hidden state only when JS is running (e.g. under `.js [data-reveal]`) so content is visible without JS. Use on a few key elements, not every section.

**Headline line reveal (mask)**
```html
<h1><span class="line"><span>Bread worth</span></span><span class="line"><span>waking up for.</span></span></h1>
```
```css
.line { display: block; overflow: hidden; }
.line > span { display: block; transform: translateY(110%); animation: rise var(--dur-4) var(--ease-out) forwards; }
.line:nth-child(2) > span { animation-delay: 90ms; }
@keyframes rise { to { transform: none; } }
```
For automatic splitting use GSAP SplitText; keep an `aria-label` on the heading when splitting into characters.

**Clip-path image reveal**
```css
.reveal-img { clip-path: inset(0 0 100% 0); transition: clip-path 900ms var(--ease-out); }
.reveal-img.is-in { clip-path: inset(0); }
```

**Staggered list** — set `style="--i: n"` per item and use the reveal recipe; in React: Motion `variants` with `staggerChildren: 0.05`.

**Number counter**
```js
function countUp(el, to, ms = 1200) {
  const t0 = performance.now(), fmt = new Intl.NumberFormat();
  (function tick(t) {
    const p = Math.min((t - t0) / ms, 1), e = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt.format(Math.round(to * e));
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}
```
Only for real numbers; use `tabular-nums` so width does not jitter.

**Marquee**
```css
.marquee { overflow: hidden; }
.marquee__track { display: flex; gap: 3rem; width: max-content; animation: marquee 30s linear infinite; }
.marquee:hover .marquee__track { animation-play-state: paused; }
@keyframes marquee { to { transform: translateX(-50%); } } /* content duplicated once */
```

## 6. Scroll recipes

**Reading / page progress bar (CSS only)**
```css
.progress { position: fixed; inset: 0 0 auto 0; height: 3px; background: var(--primary); transform-origin: 0 50%; transform: scaleX(0); animation: grow linear both; animation-timeline: scroll(root); }
@keyframes grow { to { transform: scaleX(1); } }
```

**Reveal tied to scroll position (CSS scroll-driven)**
```css
@supports (animation-timeline: view()) {
  .scroll-in { animation: fadeUp linear both; animation-timeline: view(); animation-range: entry 0% cover 30%; }
}
@keyframes fadeUp { from { opacity: 0; transform: translateY(24px); } }
```

**Parallax** — move layers at different rates with `animation-timeline: view()` and `translateY`, or GSAP `scrub`. Keep offsets small (≤ 10% of element height). Disable on reduced motion.

**Sticky storytelling** — text steps scroll past a `position: sticky` visual; an IntersectionObserver on each step swaps the visual's state. Great for "how it works".

**Pinned horizontal gallery (GSAP)**
```js
import gsap from "gsap"; import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
const track = document.querySelector(".h-track");
gsap.to(track, { x: () => -(track.scrollWidth - innerWidth), ease: "none",
  scrollTrigger: { trigger: ".h-wrap", pin: true, scrub: 1, end: () => "+=" + (track.scrollWidth - innerWidth), invalidateOnRefresh: true } });
```
On mobile prefer native horizontal scroll with `scroll-snap-type: x mandatory`.

**Header that hides on scroll down, shows on scroll up** — toggle a class by comparing `scrollY` to the last value; transition `transform`.

**Smooth scroll (Lenis)**
```js
import Lenis from "lenis";
const lenis = new Lenis(); (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })();
```
Do not hijack scroll speed or direction; keep anchor links and keyboard scrolling working.

## 7. Page and layout transitions

**Cross-document view transitions (multi-page sites, no JS)**
```css
@view-transition { navigation: auto; }
.product-image { view-transition-name: product-hero; } /* same name on both pages → morphs */
::view-transition-old(root), ::view-transition-new(root) { animation-duration: 250ms; }
```

**Same-document**
```js
function swap(update) { document.startViewTransition ? document.startViewTransition(update) : update(); }
```
Use for theme toggle, filter changes, list ↔ detail.

**React (Motion)**
```jsx
<AnimatePresence mode="wait">
  <motion.div key={route} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} />
</AnimatePresence>
```
- `layout` prop animates size/position changes (accordions, reordering, filters).
- `layoutId` morphs one element into another (tab underline, card → modal).

**Modal / drawer** — backdrop fades (200ms); panel scales from 0.96 or slides 16–24px (250–320ms ease-out); exit faster than enter. Native `<dialog>` + `@starting-style` and `transition-behavior: allow-discrete` can do this without JS.

**Accordion** — animate `grid-template-rows: 0fr → 1fr` (inner element `overflow: hidden`), or `interpolate-size: allow-keywords` with `height: auto`.

## 8. Cursor effects (desktop, fine pointer only)

- **Custom cursor / follower**: a small fixed element lerped toward the pointer with `requestAnimationFrame`; grows or shows a label ("View", "Drag") over interactive media. Keep the native cursor for text and forms; hide the custom one on touch.
- **Image preview following the cursor** in a project list: one fixed `<img>` whose `src` changes on row hover and position follows the pointer.
- **Spotlight / reveal masks** using `mask-image: radial-gradient(...)` positioned by CSS variables.

Never make the cursor the only signifier of interactivity.

## 9. Feedback motion

**Skeleton shimmer (checkpoint 2)**
```css
.skeleton { background: linear-gradient(90deg, var(--surface-2) 25%, color-mix(in oklab, var(--surface-2) 60%, var(--surface)) 37%, var(--surface-2) 63%) 0 0 / 400% 100%; animation: shimmer 1.4s ease infinite; border-radius: 6px; color: transparent; }
@keyframes shimmer { from { background-position: 100% 0; } to { background-position: 0 0; } }
```

**Spinner**
```css
.spinner { width: 1em; height: 1em; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: spin 0.7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
```

**Success check that draws**
```css
.check path { stroke-dasharray: 24; stroke-dashoffset: 24; animation: draw 350ms var(--ease-out) 100ms forwards; }
@keyframes draw { to { stroke-dashoffset: 0; } }
```

**Error shake** (once, small)
```css
.shake { animation: shake 300ms var(--ease-in-out); }
@keyframes shake { 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
```

**Toast** — slide in 12px + fade (200ms), auto-dismiss 4–6s (errors persist), pause on hover.

**Progress bar** — animate `transform: scaleX()` or width with a short transition so jumps look smooth; indeterminate variant slides a segment.

## 10. Performance and accessibility

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
}
```
Prefer replacing movement with a simple fade rather than removing feedback entirely; in JS check `matchMedia("(prefers-reduced-motion: reduce)")` before starting Lenis, parallax, autoplay or cursor effects.

- Animate only `transform`, `opacity`, `filter`, `clip-path`. Animating `width/height/top/left/box-shadow` causes layout/paint jank (animate shadow via a pseudo-element's opacity).
- `will-change` only on elements about to animate; remove after.
- Pause off-screen loops and videos (IntersectionObserver). No autoplaying motion longer than 5s without a pause control.
- No flashing more than 3 times per second.
- Lazy-load heavy libraries (Three.js, Lottie) and gate them behind capability checks; provide a static fallback.
- Test on a mid-range phone. If it drops frames, simplify.

## 11. Motion by site type

| Type | Personality | Spend effort on | Avoid |
|---|---|---|---|
| Landing / SaaS | soft–precise | hero reveal, product demo, pricing toggle | scroll-jacking, reveal on every section |
| Dashboard / tool | precise | press feedback, skeletons, layout transitions, toasts | anything decorative or > 250ms |
| E-commerce | soft | add-to-cart feedback, gallery, card hover, drawer | effects that delay browsing |
| Portfolio / agency | cinematic | signature interaction, page transitions, text choreography | sacrificing usability and speed |
| Editorial / docs | still | reading progress, copy feedback, anchor highlights | smooth-scroll libraries |
| Fintech | precise, calm | confirmation and receipt moments, number transitions | bounce, playfulness near money |
| Local / restaurant | soft | photo reveals, sticky CTA | heavy libraries on mobile |
