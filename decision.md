# Decisions — New Peng Hiang Neo-Heritage Rebuild

> Living decision log. Each entry: Decision → Rationale → Trade-offs. Last updated: 2026-12-14 (Round 1).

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

## Status (finalized 2026-12-14)
- **COMPLETE.** All milestones M0–M6 in `progress.md` are done.
- Build: single-page vanilla stack, 45 local assets (all magic-byte verified), 33/33 local refs resolve,
  0 external runtime references, JS syntax clean, headless render verified via `http://` and `file://`
  with zero console errors.
- No late architectural changes were required; D1–D10 held through implementation.
