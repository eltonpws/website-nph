# Decisions — New Peng Hiang Neo-Heritage Rebuild

> Living decision log. Each entry: Decision → Rationale → Trade-offs. Last updated: 2026-12-16 (Round 2.1).

## D1 — Single-page, vanilla stack (no framework, no build step)
- **Decision:** Hand-authored semantic HTML5 + modern CSS + vanilla JS. No React/Vue/Tailwind build.
- **Rationale:** The brief allows "modern CSS (or local Tailwind build)". Vanilla keeps the repo instantly
  runnable via `file://` or any static server with zero toolchain, which directly serves the 100%-offline
  requirement and avoids build-artifact drift. Modern CSS (custom props, grid, `backdrop-filter`, `clamp()`)
  covers the entire design system.
- **Trade-offs:** No component framework reactivity → we hand-roll a small pub/sub cart store. Acceptable
  at this scope.

## D2 — Scripts as classic `<script>` (not ES modules)
- **Decision:** Use plain `<script src>` files sharing globals under a single `NPH` namespace object.
- **Rationale:** ES modules (`type="module"`) are blocked by CORS under the `file://` protocol. Since the
  brief requires opening `index.html` **directly**, classic scripts guarantee `file://` works.
- **Trade-offs:** No native `import`/`export` scoping → mitigated with one namespace + IIFEs.

## D3 — CSS split: tokens / base / components
- **Decision:** Three stylesheets instead of one monolith.
- **Rationale:** Tokens isolate the exact palette from the brief (`#C8102E`, `#1F0509`, `#2B070D`,
  `#FF2A4B`, `#D4AF37`, `#FAF7F5`, `#1A1415`) so theming stays auditable; components stay readable.
- **Trade-offs:** Extra HTTP requests — irrelevant offline (local files) and can be inlined later.

## D4 — Animation: vanilla JS + CSS, not a library
- **Decision:** IntersectionObserver reveals, rAF canvas embers, pointer-based 3D tilt, CSS keyframe
  marquee. No GSAP/Animate.css/AOS.
- **Rationale:** Zero external dependencies is mandatory offline; these primitives are small, controllable,
  and `prefers-reduced-motion`-aware.
- **Trade-offs:** More lines of code than a library, but full control + no vendored bundles.

## D5 — Fonts: system stacks, no webfont binaries
- **Decision:** Display = bold geometric system sans (`"Avenir Next", "Segoe UI", Futura, ...`);
  bilingual CJK labels use a CJK-capable system stack (`"PingFang TC", "Microsoft JhengHei", "Noto Sans TC"`).
- **Rationale:** Bundling font binaries bloats the repo and risks licensing; clean system fallbacks satisfy
  "bundle fonts **or** provide clean system font fallbacks".
- **Trade-offs:** Slightly less distinctive typography; compensated with weight/tracking/gradient treatments.

## D6 — Image fallback strategy
- **Decision:** Every `<img>` carries an `onerror` handler that swaps in an inline SVG data-URI
  (crimson monogram / product silhouette) + CSS gradient behind media.
- **Rationale:** If a source image fails to download, cards must still render sharply offline.
- **Trade-offs:** SVG placeholders are stylized, not photographic; acceptable degradation.

## D7 — Asset download tooling: Python script
- **Decision:** `tools/fetch_assets.py` (stdlib `urllib` + `html.parser`) rather than Node.
- **Rationale:** Python3 is preinstalled and scriptable on this machine; stdlib-only keeps it dependency-free
  and re-runnable/idempotent. It writes `assets/manifest.json` mapping source→local.
- **Trade-offs:** Assumes Python availability for *re*-fetching; the built site itself needs no runtime.

## D8 — Cart state: localStorage + pub/sub
- **Decision:** `localStorage["nph_cart_v1"] = [{id, qty}]`; catalog lives in `js/data.js`; prices stored as
  integer cents; a tiny event bus keeps nav badge / drawer / subtotal in sync.
- **Rationale:** Persistence across reloads with no backend; integer cents avoid float rounding on SGD.
- **Trade-offs:** localStorage can be unavailable (private mode) → wrapped in try/catch with in-memory fallback.

## D9 — Relative paths & directory structure
- **Decision:** All references use `./assets/...` relative paths; `index.html` at root.
- **Rationale:** Portable across any static host or `file://`; matches brief's "relative path structure".
- **Trade-offs:** None significant.

## D10 — Partner deduplication
- **Decision:** The brief lists six partners (Foodpanda, Grab, FairPrice, TikTok Shop, Lazada, Shopee).
  We render exactly these, deduplicated, in one marquee row; if a specific logo can't be sourced we render
  a clean monochrome glass wordmark tile so the strip never shows a broken image.
- **Rationale:** Honors "deduplicated" + "monochrome glass" + resilience.
- **Trade-offs:** Wordmark tiles are typographic rather than official logos when assets are unavailable.

## D11 — Verification tooling: scripted audit + headless Chrome DOM test
- **Decision:** Ship `tools/verify_offline.py` (external-ref grep + local-ref resolution + `node --check`)
  and verify rendering with headless Chrome `--dump-dom` over both `http://` and `file://`.
- **Rationale:** "Zero network requests" and "renders cleanly" are claims that need evidence. The audit
  script is re-runnable by anyone; the DOM dump proves dynamic sections render without a console error
  under both protocols (the two access modes the brief requires).
- **Trade-offs:** Headless screenshots proved flaky in this environment (tall-window capture hangs);
  DOM + reference auditing was chosen as the more reliable evidence channel. A single hero screenshot
  (`preview-desktop.png`) is kept as visual evidence.

## D12 — Brighter crimson canvases (Round 2, user-driven palette revision)
- **Decision:** Replace the near-black "Deep Crimson Velvet" canvases with luminous imperial crimson:
  `--velvet-1 #8E0E21`, `--velvet-2 #A51229`, `--velvet-3 #BC1631`, glass tints
  `rgba(142,14,33,.55)` / `rgba(124,11,28,.80)`, and brighter `--grad-hero` / `--grad-metal`.
  Footer base lifted from `#120306` to `#700A1A`; scrims warmed to `rgba(56,5,15,…)`. Brand red
  `#C8102E`, scarlet `#FF2A4B`, champagne gold `#D4AF37` and the alabaster shop surface are unchanged.
- **Rationale:** Review feedback: the original `#1F0509`/`#2B070D` canvases (≈2% luminance) made the
  site read dark and gloomy. Brighter canvases keep the "Imperial Red" identity while letting the
  frosted-glass and gold layers glow against a genuinely red surface. Off-white body text holds
  ≈5.5–6.5:1 contrast on the new canvases.
- **Trade-offs:** Deviates from the brief's exact canvas hexes (`#1F0509`/`#2B070D`) — explicitly
  requested by the owner. Gold accents lose some contrast on a lighter canvas, so small-caps
  eyebrows move to `--gold-bright` (≈5:1) and text on gold surfaces gets a dedicated `--on-gold`
  (`#2B060D`) token instead of reusing a canvas token. SVG image fallbacks re-colored to match.
  `theme-color` meta updated to `#A51229` so mobile browser chrome matches.

## D13 — Mobile rendering & nav fixes (Round 2)
- **Decision:**
  1. Ambient backdrop moved from `body { background-attachment: fixed }` to a fixed `body::before`
     layer (z-index -1, pointer-events none) over a solid `body` background-color.
  2. Nav wordmark hidden ≤639px (emblem-only logo); logo img trimmed to 40px at that breakpoint.
  3. `min-height: 100vh` fallback added before `100svh` (hero); `height: 100vh` before `100dvh`
     (cart drawer).
  4. Review carousel `perView()` uses `w <= 1200` so slide math matches the CSS `max-width: 1200px`
     breakpoint exactly (previously mismatched at exactly 1200px: JS asked for 3/view, CSS showed 2).
- **Rationale:** Measured, not guessed — a headless Chrome probe at a simulated 375px width showed
  the nav pill needed 426px for logo+wordmark+actions inside a 343px pill (83px overflow), pushing
  the cart button and burger outside the glass container. `background-attachment: fixed` is
  unreliable and janky on iOS Safari / Android Chrome and can seam or stall on long mobile pages;
  a fixed pseudo-element is the robust cross-device pattern and also fixes overscroll color on
  rubber-band. The svh/dvh fallbacks protect older mobile browsers that drop those units entirely.
- **Trade-offs:** The wordmark ("New Peng Hiang · Est. 1984") is hidden on phones — brand name
  remains in the hero, footer and page title, and the emblem carries the nav. The fixed backdrop
  adds one compositor layer (negligible; it replaces the attachment-based repaint cost).

## D14 — Root viewport clip + narrow-screen button wrap (Round 2.1, 2026-12-16)
- **Decision:** Add `overflow-x: clip` to `html` (body keeps `overflow-x: hidden` as the fallback
  path); let `.btn` labels wrap below 640px (`white-space: normal; max-width: 100%; text-align:
  center`); give `.modal-actions` `flex-wrap: wrap`.
- **Rationale:** User reported that in DevTools mobile mode "main page content doesn't scale to fit
  page width". A CDP probe at true 375×812 emulation (touch, dpr 2) found the root cause: the
  decorative `.glow-orb` (`right:-140px`) was the only *unclipped* page-level horizontal overflow,
  stretching document scroll width to 515px; under mobile emulation the layout viewport/ICB stretches
  to match (measured `innerWidth` 515 vs `clientWidth` 375), which pushed the fixed nav pill (~489px)
  ~127px off the right screen edge. With the root clip: `innerWidth`=375, `docScroll`=375, nav pill
  349px fits; re-verified clean at 360px and 768px. The corporate mailto CTA also measured 354px
  against a 343px shell at 375px (OVER+28) — label wrapping brings it to 277px.
- **Trade-offs:** `overflow-x: clip` on html is ignored by older browsers (<Chrome 90, <Safari 16);
  body's `overflow-x: hidden` preserves the previous behaviour there. Longest CTAs wrap to two lines
  on phones — a standard mobile pattern, and safer than font-metric-dependent one-line fit.

## D15 — Size the JS-injected plus icon explicitly (Round 2.2, 2026-12-16)
- **Decision:** Add `width="16" height="16"` attributes to the `PLUS_ICON` SVG constant in
  `js/main.js` (used by the bundle "Add Gift Box to Cart" button, the quick-view modal "Add to
  Cart" button, and the product Quick Add). No new CSS rule.
- **Rationale:** User reported the "Add Gift Box to Cart" button was enlarged on small screens.
  CDP measurement found the root cause: `PLUS_ICON` was the only inline icon in the codebase with
  no intrinsic size (every other icon carries width/height attributes or a CSS sizing rule, e.g.
  `.p-add svg`, `.toast svg`; the hero/checkout `.btn` icons are inline 16×16). An unsized
  `<svg>` in the `inline-flex` button has no deterministic box — Chrome resolved it to **0×0** at
  ≥640px (icon invisible on desktop) and to a **79.6×79.6** square at ≤639px, where the Round 2.1
  `.btn` wrap rule (`white-space: normal; max-width: 100%`) changes the flex sizing context. That
  80px icon doubled the button height (50.9px → 105.4px) on phones. The Round 2.1 rule did not
  create the bug, it only changed how the unsized icon resolved. Post-fix the button measures an
  identical 228.2×50.9 with a 16×16 icon at 360/375/414/639/640/768/1024/1440px.
- **Trade-offs:** Fixed 16px icon (attribute) rather than a `.btn svg` CSS rule — matches the
  existing convention for `.btn` icons and keeps `.p-add`'s 15px CSS override intact (CSS beats
  presentation attributes). An unsized SVG remains a latent trap if future icons forget
  width/height; the inline comment on `PLUS_ICON` documents the failure mode.

## D16 — Right-align nav actions when links are hidden (Round 2.3, 2026-12-16)
- **Decision:** Add `.nav-actions { margin-left: auto; }` inside the existing
  `@media (max-width: 1023px)` block in `css/components.css`.
- **Rationale:** User reported the cart and menu buttons sit left of centre on mobile/smaller
  views. Measured cause: on desktop the actions group is pushed right by `.nav-links`'
  `margin-inline: auto`; the ≤1023px query hides the links (`display: none`), which removes
  that auto margin, and the pill falls back to `justify-content: normal` (flex-start) — the
  actions pack against the logo (measured gap to pill right edge: 94px @360, 109px @375,
  291px @768, 526px @1023). `margin-left: auto` on `.nav-actions` restores right alignment at
  exactly the breakpoint where the links disappear. Post-fix gap is a uniform 12.2px (the
  pill's own right padding + border) at 360/375/639/768/1023px; ≥1024px positions are
  byte-identical to before (rule is scoped to the media query).
- **Trade-offs:** Chosen over `justify-content: space-between` on `.nav-pill` (which would
  also work, since auto margins absorb free space before justify-content on desktop) because
  the explicit margin is scoped to the exact breakpoint and has zero blast radius on the
  desktop layout.

## Status (Round 2.3 — 2026-12-16)
- **COMPLETE.** All milestones M0–M7 (incl. Rounds 2.1–2.3) in `progress.md` are done.
- Round 1 build held: single-page vanilla stack, 45 local assets, 0 external runtime references.
- Round 2: brighter crimson palette shipped across tokens/components/placeholder SVG; mobile nav
  overflow fixed and verified by measurement (343/343px at 375px); offline audit re-run clean
  (33/33 refs, `node --check` 4/4); headless probe confirms bright tokens and fixed ambient layer
  apply with zero errors. `preview-mobile.png` added; `preview-desktop.png` refreshed.
- Round 2.1: DevTools mobile-mode width-stretch root-caused via CDP emulation (decorative orb
  overflow → ICB stretch) and fixed with a root `overflow-x: clip` + narrow-screen button wrapping;
  verified at 360/375/768px; `preview-mobile.png` recaptured at true 375px (retina).
- Round 2.2: "Add Gift Box to Cart" enlargement root-caused to the unsized `PLUS_ICON` SVG
  (0×0 at ≥640px, 79.6×79.6 at ≤639px → 105px-tall button on phones); fixed with explicit 16×16
  attributes; button now measures an identical 228.2×50.9 at every width 360→1440px; offline audit
  re-run clean (33/33 refs, `node --check` 4/4). See D15.
- Round 2.3: nav cart + burger buttons right-aligned ≤1023px — the desktop right-push came from
  `.nav-links`' `margin-inline: auto`, which vanishes when the links are `display: none`; restored
  with `.nav-actions { margin-left: auto }` scoped to the breakpoint. Verified uniform 12.2px edge
  gap at 360→1023px, desktop pixel-identical. See D16.
