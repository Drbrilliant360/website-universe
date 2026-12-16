# The 10 checkpoints: how to build and verify each

These ten behaviors are the finishing gate for every site. Build them in as you go — retrofitting states at the end is slower and usually incomplete. Each section gives: why it matters, the pattern, code, and how to test it.

A reusable async-action pattern covers checkpoints 1, 2, 4, 5 and 10 at once — see "The async button" at the end.

## 1. Immediate button feedback

**Why**: without a visible response within ~100ms people assume the click failed and click again (Norman: feedback).

**Pattern**
- Every clickable element has `:hover` (pointer devices), `:focus-visible`, `:active` and `[disabled]` styles.
- `:active` changes something physical: scale 0.97–0.98, translateY(1px), darker background, shadow removed.
- If the action takes longer than ~300ms, the button itself switches to a pending state (spinner + label change) immediately on click — do not wait for the response.
- Toggles, tabs, checkboxes, likes and add-to-cart update optimistically, then reconcile.

```css
.btn:active { transform: translateY(1px) scale(0.98); }
.btn:focus-visible { outline: 2px solid var(--focus); outline-offset: 3px; }
.btn[disabled], .btn[aria-disabled="true"] { opacity: 0.55; cursor: not-allowed; }
* { -webkit-tap-highlight-color: transparent; } /* only when you supply your own :active style */
```

Plain links need this too (nav links, footer links, text links): a hover style alone gives touch users nothing, so add an `:active` change (background tint, color, underline thickness).

**Test**: `scripts/verify.mjs` presses each button and link and reports any with no visible change, and any with no focus style. Then press and hold a few yourself — does it look pressed? Tab through — is focus always visible?

## 2. Loading states

**Why**: blank areas look broken; layout that jumps when data arrives causes mis-clicks.

**Pattern**
- **Skeletons** for content with a known shape (cards, tables, profiles) — same dimensions as the real content to avoid layout shift.
- **Spinners** for short, shapeless waits (inside a button, a small panel).
- **Top progress bar** for route changes.
- Delay showing a loader ~150ms so fast responses do not flash; once shown keep it ≥ 300ms.
- Images: reserve space (`width`/`height` or `aspect-ratio`), blurred/colored placeholder, `loading="lazy"` below the fold.
- Mark regions `aria-busy="true"` while loading; keep previous data visible when refetching (dim it) instead of clearing.
- Never show an empty state while still loading. Order: loading → (error | empty | data).

```jsx
if (isPending) return <TableSkeleton rows={8} />;
if (isError)   return <ErrorState onRetry={refetch} />;
if (!data.length) return <EmptyState action={<NewItemButton />} />;
return <Table rows={data} />;
```
Skeleton CSS is in `motion.md` §9.

**Test**: throttle to "Slow 3G" (or add an artificial 1.5s delay) and reload each view. Anything blank, frozen or jumping fails.

## 3. Progress indicators

**Why**: for waits over ~10s, or multi-step tasks, people need to know how far along they are (and that it has not stalled).

**Pattern**
- **Determinate** bar/percentage whenever progress is measurable: uploads (`XMLHttpRequest.upload.onprogress`), downloads (stream length), batch jobs (n of N), imports.
- **Steppers** for multi-step flows (checkout, onboarding, KYC): show all steps, current step, completed steps; allow going back without losing data.
- **Indeterminate** only when progress cannot be known — then add text that changes ("Uploading… → Processing… → Almost done").
- Show what is happening, how much remains and a cancel option for long tasks.
- Use native semantics: `<progress value max>` or `role="progressbar"` with `aria-valuenow/min/max`; steps get `aria-current="step"`.

```html
<label for="up">Uploading report.pdf — <span id="pct">42%</span></label>
<progress id="up" value="42" max="100"></progress>
```
```js
const xhr = new XMLHttpRequest();
xhr.upload.onprogress = e => { if (e.lengthComputable) setPct(Math.round((e.loaded / e.total) * 100)); };
```

**Test**: run each long task and each multi-step flow. Can you always answer "where am I, how much is left"?

**n/a when**: the site has no long operations or multi-step flows (say so in the report; do not add fake progress). A reading-progress bar on long articles is a nice extra, not a requirement.

## 4. Success confirmation

**Why**: without confirmation people repeat the action or leave unsure (Norman: close the loop).

**Pattern**
- Minor, frequent actions (save, copy, add to cart): **toast** or inline change (button briefly shows a tick icon and "Saved"), 3–5s, non-blocking.
- Major actions (payment, booking, signup, submission): a dedicated **confirmation view** with what happened, a reference number, and the next step.
- Deletions: confirm it is gone and offer **Undo** where possible.
- Name the thing: "Invoice #1042 sent to amina@…" beats "Success!".
- Announce to assistive tech: `role="status"` / `aria-live="polite"`.
- Success uses icon + text, not just green.

```jsx
import { toast } from "sonner";
toast.success("Changes saved", { description: "Your profile is up to date." });
toast("Project deleted", { action: { label: "Undo", onClick: restore } });
```
Vanilla: a `<div role="status" aria-live="polite" class="toast-region">` you append messages to.

**Test**: complete every action. Is there an unmistakable sign it worked, naming what was done?

## 5. Error handling

**Why**: errors are inevitable; silent or cryptic ones destroy trust.

**Pattern** — every error message answers three questions in plain words: **what happened, why (if known), what to do now**.
- Bad: "Error 500", "Something went wrong", "Invalid input".
- Good: "We couldn't save your changes because the connection dropped. Your edits are still here — try again."
- Place errors where the problem is: field errors by the field, section errors in the section (with Retry), global failures in a toast/banner; page-level failures get a full error state.
- Never lose user input on error. Keep the form filled; keep the draft.
- Offer the way out: Retry, edit, contact, go back.
- Handle: network offline, timeout, 4xx validation, 401 (re-auth, return to the task), 403, 404 (designed page with navigation), 409 conflict, 429, 5xx.
- Wrap `fetch`: check `response.ok`, catch rejections, add a timeout (`AbortController`). In React add error boundaries with a fallback UI.
- Use `role="alert"` for errors that need immediate attention. Log technical detail to the console/monitoring, not to the user.
- Tone: calm, blame the system not the person, no jokes when money or data is at stake.

```js
async function api(url, opts) {
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(url, { ...opts, signal: ctrl.signal });
    if (!res.ok) throw Object.assign(new Error("http"), { status: res.status, body: await res.json().catch(() => null) });
    return await res.json();
  } catch (e) {
    if (e.name === "AbortError") throw new Error("This is taking longer than expected. Check your connection and try again.");
    if (!navigator.onLine) throw new Error("You're offline. Reconnect and try again — nothing was lost.");
    throw e;
  } finally { clearTimeout(t); }
}
```

**Test**: go offline and trigger each action; force a 500; visit a bad URL. Is every failure visible, understandable and recoverable?

## 6. Form validation

**Why**: catching problems before submit, with specific guidance, is the cheapest error prevention.

**Pattern**
- Prevent first: right input types, `inputmode`, `autocomplete`, masks, pickers, sensible defaults, constraints (`required`, `min`, `max`, `pattern`, `maxlength`).
- Validate **on blur** for a field's first visit, then **on input** once it has an error (so the error clears as they fix it). Do not shout while the user is still typing the first time.
- On submit: validate all, block submission, **focus the first invalid field** (with a sticky header, set `scroll-padding-top` on `html` so the field is not hidden underneath), and for long forms show an error summary at the top linking to fields.
- Messages are specific and say how to fix: "Enter a phone number with country code, e.g. +255 712 345 678", not "Invalid".
- Mark the field: red border **plus** icon **plus** text below it; `aria-invalid="true"` and `aria-describedby` linking to the message.
- Visible labels above inputs (never placeholder-only). Mark optional fields "(optional)" or required with `*` plus a legend — be consistent.
- Show requirements up front (password rules, formats) rather than after failure.
- Validate on the server too and map server errors back to fields.
- Positive confirmation (a check) only where it helps (username available, password strength).

```html
<div class="field" data-invalid>
  <label for="email">Email</label>
  <input id="email" name="email" type="email" autocomplete="email" required aria-invalid="true" aria-describedby="email-err">
  <p id="email-err" class="field-error"><!-- alert icon --> Enter an email like name@example.com</p>
</div>
```
```js
form.noValidate = true; // use the Constraint Validation API but render our own messages
form.addEventListener("submit", e => {
  const bad = [...form.elements].filter(el => el.willValidate && !el.checkValidity());
  if (bad.length) { e.preventDefault(); bad.forEach(showError); bad[0].focus(); }
});
```
React: React Hook Form + Zod (`zodResolver`), `mode: "onTouched"`.

**Test**: submit empty; submit with wrong formats; fix one field and watch the error clear; use keyboard only; check that focus lands on the first problem.

## 7. Consistent design

**Why**: consistency makes a site learnable and trustworthy; inconsistency reads as carelessness.

**Pattern**
- All values come from tokens: colors, font sizes, spacing, radii, shadows, durations. No raw hex or one-off pixel values in components.
- One component per job: one primary button style, one input style, one card style, one icon family (Hugeicons) at fixed sizes and stroke.
- Same action, same word, same place everywhere ("Save" is not "Submit" on another page; primary action always on the same side).
- Shared layout shell across pages (header, nav, footer, page-title pattern, container widths).
- Same states for the same components; same motion tokens.

**Test**: run `scripts/audit.mjs` (counts distinct colors, font sizes, radii and flags raw values). View pages side by side: do buttons, headings, spacing and icons match? Search the code for hex values outside the token file.

## 8. Responsive design

**Why**: most traffic is mobile; many users are on small, slow devices.

**Pattern**
- `<meta name="viewport" content="width=device-width, initial-scale=1">`.
- Mobile-first CSS; add breakpoints where the *content* breaks (commonly ~640, 768, 1024, 1280). Prefer intrinsic layouts: `grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr))`, `flex-wrap`, `clamp()`, `min()`, container queries for components.
- Fluid media: `img, video { max-width: 100%; height: auto; }`, `srcset/sizes` for large images.
- Navigation collapses to a menu/drawer or bottom bar; tables become stacked cards or scroll inside their own container with a visible cue; multi-column forms become one column.
- Touch targets ≥ 44×44px with ≥ 8px between; inputs ≥ 16px font (prevents iOS zoom).
- No horizontal page scroll at 320–360px. Use `dvh` units for full-height mobile sections; respect `env(safe-area-inset-*)`.
- Hover-only content must have a tap/focus equivalent.
- Large screens: cap line length and container width; do not just stretch.

- Touch-target rule applies to buttons, nav links, form controls and icon buttons. Links inside a sentence are exempt; a small radio or checkbox is fine when its whole label is the hit area.
- A short navigation (3–4 links) does not need a hamburger; it does need to fit at 360px (smaller gaps, shorter labels, or wrap). Navigation overflow is the most common mobile defect.
- Sticky bottom bars: add equal `padding-bottom` to the page and `env(safe-area-inset-bottom)`; do not let them cover a form's submit button.

**Test**: `node scripts/verify.mjs <url-or-file> --out shots` checks overflow (and names the elements causing it), targets under 44px, text under 12px and console errors at 360/768/1024/1440, and saves full-page screenshots. Open the screenshots and look — the script cannot see cramped, overlapping or ugly. In full-page screenshots, fixed and sticky elements appear mid-page; that is a capture artefact, not a defect.

## 9. Clear navigation

**Why**: people must always know where they are, where they can go and how to get back (Krug's trunk test).

**Pattern**
- Persistent primary navigation with plain-language labels (5–7 top-level items); logo links home.
- Current location marked visually **and** with `aria-current="page"`. On a one-page site with anchor navigation, mark the section in view instead (`aria-current="true"` or `"location"`, updated with an IntersectionObserver) and give each section an `id` and a heading.
- Every page has a unique visible `<h1>` and matching `<title>`; the page name matches the link that led there.
- Back paths: breadcrumbs for depth > 2, a back link on detail pages and in multi-step flows, browser back must work (real URLs, state in the URL for filters/tabs/pagination).
- The primary action of each page is visually dominant and in a predictable place.
- Search where content is large. A footer with the full site map on marketing sites.
- Mobile menu: obvious trigger (labelled or universally recognised), closes on navigation and on Esc, traps focus while open, `aria-expanded` on the trigger.
- Skip link ("Skip to content") and landmarks (`header`, `nav`, `main`, `footer`).
- No dead ends: 404s, empty states and confirmation pages all offer a next step. No links to `#`.

**Test**: land on a random deep page: can you tell the site, the page, the section, and how to go up/home? Navigate using only the keyboard. Open and close the mobile menu.

## 10. Prevent duplicate actions

**Why**: double submits create duplicate orders, payments and records; accidental destructive clicks lose data.

**Pattern**
- On submit, immediately set a pending flag: disable the button (`disabled` + `aria-busy="true"`), show a spinner and "Saving…", ignore further submits until settled. Guard in the handler too, not only in the UI.
- Re-enable on error so the user can retry; on success navigate or reset.
- For payments and other critical writes, send an **idempotency key** (a UUID generated when the form is opened) so the server can drop repeats — mention this to the user if the backend is theirs.
- Debounce/throttle rapid triggers (search, like buttons); cancel stale requests (`AbortController`).
- **Confirm before critical or irreversible actions**: a dialog that states the consequence and names the object, with specific button labels ("Delete 3 invoices" / "Keep them"), safe option as default focus. For very destructive actions require typing the name.
- **The threshold for a confirmation step**: the action destroys data, cannot be undone, moves money *now*, or reaches other people (publish, send to a list, bulk changes). An ordinary enquiry, booking request or pay-on-collection order does not need an "are you sure?" dialog — the submit lock plus a clear confirmation is enough, and a review step before a long or expensive order is a courtesy rather than a requirement. Unnecessary confirmations train people to click through them.
- Prefer **Undo** over confirmation for reversible actions (archive, remove from list).
- Add friction to destructive actions: lower visual prominence, placed away from primary actions (Practical UI).
- Warn before leaving a page with unsaved changes (`beforeunload` / router guard).

```js
let pending = false;
form.addEventListener("submit", async e => {
  e.preventDefault();
  if (pending) return;               // guard
  pending = true; setBusy(btn, true, "Placing order…");
  try { await api("/orders", { method: "POST", headers: { "Idempotency-Key": key }, body }); showSuccess(); }
  catch (err) { showError(err); }
  finally { pending = false; setBusy(btn, false); }
});
```
```html
<dialog id="confirm-delete" aria-labelledby="cd-title">
  <h2 id="cd-title">Delete “Q3 Report”?</h2>
  <p>This removes the file for everyone on the team. It can't be undone.</p>
  <button value="cancel" autofocus>Keep file</button>
  <button value="confirm" class="btn-danger">Delete file</button>
</dialog>
```

**Test**: double- and triple-click every submit; press Enter repeatedly; check only one request is sent. Trigger each destructive action and confirm a clear confirmation (or undo) appears.

---

## No backend yet ("simulate the submit")

Prototypes still need every state, and the states must be testable.

- Put the network call in one function (`sendOrder(data)`) that returns a promise. Today it waits ~1.2s and resolves; later it becomes a real `fetch` with nothing else to change.
- Add a failure switch so the error path can be seen and tested, e.g. `?simulate=error` in the URL or a rejected promise for a magic input. Test the success *and* failure paths.
- Be honest in the UI: a deployable page that says "Order received" when nothing was sent misleads real customers. Show a visible note in the confirmation ("Preview — this order was not actually sent") or a banner, and tell the user in your final reply that it must be removed when the backend is connected.
- List test hooks you left in (query switches, counters on `window`) in the final reply.

## The async button (covers 1, 2, 4, 5, 10)

One component/function used for every action that talks to a server.

```jsx
function AsyncButton({ action, children, pendingLabel = "Working…", success, ...props }) {
  const [state, setState] = useState("idle"); // idle | pending
  async function onClick() {
    if (state === "pending") return;                 // 10: guard
    setState("pending");                             // 1 + 2: instant feedback, spinner
    try { await action(); if (success) toast.success(success); }   // 4
    catch (e) { toast.error(humanize(e), { action: { label: "Retry", onClick } }); } // 5
    finally { setState("idle"); }
  }
  return (
    <button {...props} onClick={onClick} disabled={state === "pending"} aria-busy={state === "pending"}>
      {state === "pending" ? <><Spinner /> {pendingLabel}</> : children}
    </button>
  );
}
```
Keep the button width stable between states (reserve space or use `min-width`) so the layout does not jump. In React 19 forms, `useActionState` / `useFormStatus` give you `pending` for free; with TanStack Query use `mutation.isPending`.

Vanilla equivalent:
```js
function setBusy(btn, busy, label) {
  btn.disabled = busy; btn.setAttribute("aria-busy", busy);
  if (busy) { btn.dataset.label = btn.innerHTML; btn.innerHTML = `<span class="spinner"></span> ${label}`; }
  else if (btn.dataset.label) btn.innerHTML = btn.dataset.label;
}
```

## Checkpoint report template

End your work with this, filled in honestly:

```
Quality gate
 1 Button feedback      pass — all buttons have hover/active/focus; submit switches to pending on click
 2 Loading states       pass — skeletons on product grid and cart; spinner in buttons
 3 Progress             pass — 3-step checkout stepper   (or: n/a — no long tasks or multi-step flows)
 4 Success              pass — toast on add-to-cart; order confirmation page with reference
 5 Errors               pass — field, toast and full-page error states; retry offered
 6 Validation           pass — on-blur + on-submit, focus to first error
 7 Consistency          pass — tokens only; audit shows N colors / N font sizes
 8 Responsive           pass — checked 360/768/1024/1440, no overflow
 9 Navigation           pass — current page marked, breadcrumbs, working back
10 Duplicate actions    pass — buttons lock while pending; delete asks for confirmation
Not verified: <anything you could not test, e.g. real payment backend, iOS Safari, screen reader>
Invented content to replace: <address, phone, hours, prices… or "none">
Left in for testing: <simulated submit note, ?simulate=error switch… or "none">
```
