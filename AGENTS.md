# AGENTS.md — Blob game guide

Working notes for any coding agent resuming work on this project. Read this before changing anything: it records decisions already made (many set explicitly by the user) so solved problems stay solved.

## What this is

**Blob** — a full-screen iPhone doodle toy. Open it, a random cloud-like blob
appears, you finish the picture with a brush and eraser.

- Live: https://olyavinogradova.github.io/blob/ (GitHub Pages, deploy from `main` / root)

## Architecture

`index.html` (inline CSS + JS in an IIFE) and `words.js` (prompt data) —
**no frameworks, no dependencies, no backend**. Plus `manifest.json`, `sw.js`, `favicon.png`,
`icons/` (192 / 512 / apple-touch / maskable — the user's own artwork).

Key mechanisms inside `index.html`:

- **Canvas engine**: 
  - transparent canvas over the palette-coloured body background.
  - Brush = `source-over` with `globalAlpha = 1` (fully opaque, covers everything, even black).
  - Eraser = `destination-out` (true erase to background, never white paint).
  - Strokes smoothed with quadratic midpoints; first
  active pointer only; `setPointerCapture` for reliable drag tracking.
- **Shape generator** (`newBlob()`): picks from classic wobble, stretch,
crescent, hook, and twelve tuned rounded profiles.
`rollShape()` builds the recipe and its perceptual signature, `pickShape()`
enforces the 5-shape memory rule (details in design decision 1).
- **Word prompts**: **А** toggles a Russian word chosen for each shape before
the canvas is sized. Keep the row above the canvas in the layout while hidden
so toggling preserves the bitmap, position, scale and pointer mapping. Preserve
syllable breaks and `ё`. The word stays out of the PNG, temporarily hides
onboarding and starts hidden on New Blob.
- **Local statistics**: `blob.shapeStats.v1` stores counts and whole active
seconds by recipe. Count only moving pointer intervals up to 250 ms, and
exclude the entire round if a word was revealed, even after a partial save.
`?stats=1` enables manual JSON export. Keep the data local and aggregate.
- **Sizing**: the canvas fills the flex space next to the toolbar. On touch
devices in landscape, the actions are on the left and the toolbar is on the
right. `sizeNewScene()` measures the canvas box × `devicePixelRatio` (capped
at 3) when a blob starts. The stored bitmap, palette, tools and Undo history
survive viewport changes. CSS uses `object-fit:contain` to fit the artwork
without cropping or stretching. A `ResizeObserver` ends any in-progress stroke
when the drawing box changes size.
- **Drawing boundaries**: `scenePoint()` maps screen coordinates to the fitted
artwork. Strokes start inside the artwork, and `clampPoint()` keeps them within
the bitmap, including when a pointer drag crosses the edge.
- **Undo**: `toDataURL()` snapshot pushed at the start of each stroke (cap 15).
Undo restores snapshots in order. A new stroke or blob cancels pending restores.
Memory-only, cleared on `newBlob()`.
- **Screenshot**: composes background colour + live canvas into a PNG cropped at
  the scene's bitmap bounds (toolbar excluded), shown in a modal dialog. Save goes
through `navigator.share({files})`; iOS 16+ may omit "Save to Photos" from the
share sheet, so the overlay image supports long-press → "Add to Photos".
Desktop fallback: plain download of `blob.png`.
- **Onboarding bubble** (added 2026-11-24): `createBubble({ text, fontFamily, textColor, backgroundColor })` returns a speech-bubble element (`.bubble`;
defaults in `BUBBLE_DEFAULTS`, rules in design decision 8). The three look
options become CSS custom properties on the element (`--bubble-font/ink/bg`)
and the tail reads the very same `--bubble-bg`, so it can never mismatch;
shape, padding and wrapping are the component's own. It is as wide as its
text (capped at 85% of its parent), centres itself, and its caller positions
it (`style.top`). DOM only and `pointer-events:none` — never in the canvas,
so never in a saved screenshot, and it never shrinks the drawing area.
Shown once per device: on the first open only, in the slot under the top
buttons (`calc(62px + var(--top-clearance))`), removed for good by the
first stroke (canvas `pointerdown`, any tool). Not tied to `newBlob()`.
"First time" = `localStorage` key `blob.onboardingSeen`, written only at
dismissal — no cookies, nothing sent anywhere; if storage is refused
(private mode) the bubble simply shows again next time.
- **Service worker** (`sw.js`): versioned cache (`blob-cache-<CACHE_VERSION>`),
network-first for navigations (deployed updates arrive on next online load),
  revalidation for `words.js` with an offline fallback, cache-first for other
  same-origin assets, old caches deleted on activation, icons
cached best-effort. All paths relative — works under the Pages `/blob/` subpath.
**Bump** `CACHE_VERSION` **for every game change** so installed PWAs update.
Edits limited to prompt data in `words.js` are revalidated on an online reload.

## Design decisions (user-set — do not quietly change)

1. **Blob figures only**: smooth, cloud-like, rounded. NO sharp/angular mode,

   NO outline/stroke around the figure (filled silhouettes only — the hook
     family is a thick *filled* stroke, not a contour). The silhouette comes
   from one of five randomly picked families (classic/stretch/crescent/hook/
   tuned profiles, weights 20/10/15/15/40), all
     solid-fill and corner-free (user request 2026-11-23: more variation, incl.
     C and J shapes):
   - *classic* — radius modulated by 2–3 random sine harmonics (k 1–5; a k=1
    lobe makes eggs/pears) + 0–3 edge lumps;
   - *stretch* — classic wobble squashed/stretched (height factor 0.75–1.35,
    width = 1/height) plus a random tilt up to ~±32°;
   - *crescent* — lumpy disc with organic bite(s) carved out via
    `destination-out`. Sub-species by bite geometry (added 2026-11-23 after
    user feedback that crescents looked alike): *moon* (deep side bite),
    *ring* (centred bite → donut), *bigbite* (wide-open C), *nibble* (small
    rim bite, 35% chance of a second one). The bite is clamped so it can
    never erase the whole figure.
   - *hook* — thick round-ended stroke along a curve with a slow thickness
    drift, tilted up to ~±35°. Sub-species by bend structure (added
    2026-11-23 after user feedback that J's looked alike): *j* (curl at the
    bottom), *cane* (curl at the top), *snake* (S-curve, fat middle,
    tapered ends).
   - *profile* — twelve rounded silhouettes with distinct features such as
     uneven wings, a notch, or a curved neck. Small variations in radius,
     angle, and reflection use the same recipe signature.
     Plus ~30% chance of a small detached puff (all families). Goal:
     variative, imagination-sparking.
     **Shape memory (user rule, 2026-11-23)**: the last 5 generated shapes are
     remembered; a new one must differ from all of them. Signatures are
     perceptual — family + sub-species, with mirrored/rotated variants counting
     as the same shape — so same-looking cousins are blocked, not just exact
     repeats. Repeating the previous blob's family is also avoided when
     possible.
2. **Six fixed palettes** (Playful Garden, Candy Universe, Electric Nature,

   Midnight Cinema, Paper & Ink, Neon Lagoon — added 2026-11-23 at the user's
     request) — constants at the top of the script. Per blob:
     random palette, random distinct colour for the blob, random distinct colour
     for the background (body via `--paper` + `theme-color` meta update); the
     remaining seven — **including the blob's own colour** (user rule 2026-11-23:
     "add blob colour to the palette") — become the swatches; default selection =
     first swatch.
3. **Toolbar**: circled floating pill. Since 2026-11-23 it floats via margins

   (`0 12px calc(6px + env(safe-area-inset-bottom))`) as the last child of the
     body flex column — same visual as the old `position:fixed` version, but it
     can never desync from the canvas (a fixed-position toolbar measured against
     a JS-sized canvas was the root cause of the PWA "toolbar too high / brush
     below toolbar" bug). The `env()` part self-adapts: home-indicator zone in
     the installed PWA, zero above Safari's own toolbar in the browser. Do NOT
     dock it flush (tried, rejected: collided with Safari's bar / felt wrong in
     PWA).
4. **Icon-only buttons** in the toolbar (no "Brush"/"Eraser" words), long size

   slider, separate remembered sizes per tool (defaults 8 / 28).
5. **Top-right buttons**: Word А, Undo ↶, New blob ✦ (sparkle), Screenshot 📷 — in that

   order. There is deliberately NO Clear button (screenshot replaced it; New blob
     covers fresh starts).
6. **Rotation preserves the scene**: keep the current blob, drawing, palette,
   tool and Undo history. On a touch device, landscape places the actions left
   and the drawing toolbar right.
7. Title/name: **Blob** everywhere (manifest, apple metas, page title).
8. **Onboarding bubble** (user-set 2026-11-24): soft cream (`#FFF8ED`) speech

   bubble, dark text (`#292929`), centred, with a small triangular tail at
     the bottom pointing at the blob. No character, face, arrow or other
     illustrations — bubble and text only (the earlier smile-and-arrow draft in
     `drafts/onboarding/` is superseded). Default text "Нарисуй, что ты видишь /
     в этом пятне" with a manual line break after "видишь" (`\n` in the text —
     same two lines on every phone). Font stack `"Nunito", sans-serif` but
     **not bundled** (user choice: no third-party files) — in practice iPhones
     show the system font. Shown on the first open only, disappears at the
     first touch on the canvas with any tool, and never returns after blob
     renewal.

## Workflow rules (user-set — hard rules)

- **Never** `git push` **or publish without the user's explicit approval.** Commit
locally, then ask. 
- The user asks for a `safety.md` **release review** before publishing rounds —
run the checks from `safety.md` in the repo folder and report in its format
(blockers / warnings / passed, verdict).
- **Code comments**: before publishing, every comment in  
the code is checked, and any that records the user's decisions, the requests  
behind them, or attempts that did not work is deleted (safety.md check 6).  
Comments explain the code; decisions and history are recorded in this guide,  
not in the code.
- **Commit identity**: `olyavinogradova <blob@example.com>` set repo-local
- `.gitignore` is **deny-by-default** (`/`* then `!`-whitelist of the site
files). A new file is unpublishable until a `!/path` line is added.
`AGENTS.md` and `safety.md` are published;  
`blob-icon-assets/`, `.zcode/` and `drafts/` (local-only experiments, preview
pages and screenshots) stay local.
- **Verification method**: serve locally (`python3 -m http.server 8123`) and test in in-app browser at iPhone viewport 390×844 (pointer drags draw;  
canvas pixels can be sampled via `evaluate` for ground truth — vision models
misjudge colours/positions, prefer programmatic checks). The user reports
real-device bugs via phone screenshots — analyze them, but first check whether
their PWA is on the latest version (SW updates apply one launch later; Pages
also caches ~10 min).
- Deploy = `git push` (after approval) → Pages rebuilds in ~1 min → verify live
HTML markers with `curl`.
- The user is a terminal/git beginner: explain commands plainly, show real
output, never assume they track local repo state.

## Tested vs not

Tested locally (browser, iPhone viewport): all drawing/eraser/undo/clamp/palette/
screenshot behaviour, SW registration + offline reload, `/blob/` subpath hosting;
five-family generator with twelve tuned profiles and 5-shape memory; dvh flex-column
layout round (canvas meets the toolbar, strokes clamp at the canvas edge,
screenshot export excludes the toolbar); onboarding bubble round (first open shows it; six New
blob taps and a resize leave the same single bubble in place; a toolbar tap
does not dismiss it; the first stroke — brush or eraser, even one starting on
the bubble — removes it and sets the flag; it stays gone across New blob, Undo
and reload; drawing area and toolbar pixel-identical to before; saved
screenshots contain no bubble; all four options independent in the gallery,
tail follows the colour, wrapping checked at 320–430 px and inside a narrow
parent; refused storage shows it again next time).
Device-only (rely on user feedback): Add to Home Screen flow, share sheet on iOS,
real safe-area insets, and the onboarding bubble as installed (real insets, and
how iOS keeps the "seen" flag).

## Known caveats

- The ~34 px home-indicator zone is Apple's gesture area — nothing can paint
there; the pill sits just above it.
- iOS 16+ share sheet sometimes lacks "Save to Photos" — long-press fallback
exists in the overlay.
- If the blob looks wrong in PWA mode, suspect a stale service worker before
suspecting the code.
- Hook placement uses fractions of the drawable height (top `H*0.12`,
bottom `H*0.62`). Detached puffs are bounded by their radius and the actual
canvas dimensions so they fit even on short landscape canvases.
- **Onboarding bubble vs. tall blobs (open design question, 2026-11-24).** At
390×844 in the browser the bubble never meets the blob (0 of 120 sampled). In
the installed app there is less height under the notch insets: the card
covers the top of the blob in ~18% of blobs and the tail alone touches it in
~18% more (120 sampled). It vanishes at the first touch, so the contact is
brief. Options if the user dislikes it: accept; move the bubble below the
blob with a tail on top; re-roll the first blob until it leaves room. In
landscape there is no free space above the blob at all (pre-existing).
- "First open" means first open on that device, in that browser or app. A
Safari tab and the Home Screen app are believed to keep separate storage
(unverified on a device), so installing Blob shows the bubble once more.
Clearing website data, private browsing, or iOS deleting an unused site's
storage (reported for Safari tabs, not for installed apps) shows it again.
