# Progress — New Peng Hiang Neo-Heritage Rebuild

> Living checklist aligned with `plan.md`. Update as tasks finish. Last updated: 2026-12-16 (Round 2.1).

## M0 — Documentation (execute first)
- [x] `plan.md` — architecture, components, asset pipeline, cart state, animation, responsive milestones
- [x] `progress.md` — this file
- [x] `decision.md` — key decisions + rationale + trade-offs

## M1 — Local Asset Pipeline (offline-first)
- [x] Crawl homepage + product pages; extract all image URLs (also queried WooCommerce Store API v1 for 71 products + real SGD prices)
- [x] Write `tools/fetch_assets.py` (retries, UA, extension inference, size validation, manifest)
- [x] Download brand assets → `assets/brand/` (2 logos, hero webp, 2 craft backgrounds, shop banner, logo mark)
- [x] Download product images → `assets/products/` (24 files: bak kwa, floss, rolls, CNY bundles, frozen, sausages)
- [x] Download partner icons → `assets/partners/` (Foodpanda, Grab, FairPrice, TikTok Shop, Lazada, Shopee)
- [x] Verify every downloaded file is a valid image — 45/45 pass magic-byte check (PNG/JPEG/WebP signatures), dimensions spot-checked
- [x] Record source→local mapping in `assets/manifest.json` (written by script)
- Content scraped for accuracy: address `15 Woodlands Loop #03-35/36 Singapore 738322`, `+65 6753 7707`, `inquiry@newpenghiang.com`, real FAQ question set, real product prices

## M2 — Design System & Scaffolding
- [x] `css/tokens.css` — palette, type scale, spacing, glow/glass recipes
- [x] `css/base.css` — reset, typography, surfaces, reduced-motion
- [x] `index.html` — semantic skeleton, all 9 sections + drawer + modal (+ JSON-LD Organization, local favicon)

## M3 — Layout Sections
- [x] Floating crimson glass nav (sticky pill, SGD badge, live cart count, mobile burger menu, scroll-spy active links)
- [x] Hero (crimson→garnet gradient, ember canvas, hero webp in glass frame, dual CTAs, EST.1984 seal, live chip)
- [x] Partner marquee strip (6 deduplicated partners, monochrome glass, seamless -50% loop, hover pause)
- [x] Gift bundle showcase (4 sets, flavor-profile selector, preview sheen, add-to-cart with composite ids)
- [x] Best-selling product grid (12 items, 4→3→2→1 col, bilingual, weight tags, SGD, Quick Add +, quick-view)
- [x] Heritage timeline (4 stages, scroll progress rail, active-stage glow)
- [x] Social proof review carousel (6 verified reviews, arrows/dots/drag)
- [x] Corporate gifting banner (metallic red-gold, mailto + tel CTAs, perks tags)
- [x] Futuristic crimson footer (Woodlands Loop address, phone, email, 6 marketplace badges)
- [x] FAQ accordion (6 real questions from source site) — bonus, makes nav FAQ link functional

## M4 — Interactive Components (JS)
- [x] Scroll-reveal (IntersectionObserver, staggered delays)
- [x] Ember particle canvas (rAF, DPR-aware, pauses off-screen/hidden-tab, reduced-motion aware)
- [x] 3D card tilt on hover (pointermove, rAF-throttled, hover-devices only)
- [x] Cart drawer (slide-out, qty steppers, remove w/ animation, SGD subtotal, empty state)
- [x] Cart persistence (localStorage `nph_cart_v1`, try/catch memory fallback) + pub/sub badge sync w/ pop animation
- [x] Quick-view modal (image, bilingual info, price, add-to-cart)
- [x] Bundle flavor selector state (composite cart ids `bundle::flavor`)
- [x] Timeline scroll progress (rail fill + stage activation)
- [x] Review carousel (prev/next/dots, pointer drag, resize-aware)
- [x] Image `onerror` → inline SVG monogram fallback wiring (all imgs)
- [x] Toast notifications for add-to-cart / checkout demo

## M5 — Responsive & Offline Verification
- [x] Mobile (<640), tablet (≥640), desktop (≥1024), wide (≥1440) CSS breakpoints implemented
- [x] `tools/verify_offline.py`: greps runtime files for external http(s) refs → **0 found**
- [x] Scripted check: **33/33** `./assets/...` references resolve to real local files
- [x] `node --check` passes on all 4 JS files
- [x] Headless Chrome render test via `http://localhost:8123` → 12 product cards, 4 bundle options, 6 reviews, 6 FAQs, 4 timeline stages, 12 marquee imgs all rendered; **zero console errors**
- [x] Headless Chrome render test via `file://` → identical DOM, clean console
- [x] `README.md` with run instructions + offline guarantees

## M6 — Finalization
- [x] `decision.md` status section finalized
- [x] `preview-desktop.png` captured (headless render evidence)
- [x] Objective verified complete

## M7 — Round 2: Brighter Palette & Mobile Polish (2026-12-15)
- [x] Canvas palette brightened in `css/tokens.css` — `--velvet-1 #8E0E21`, `--velvet-2 #A51229`,
      `--velvet-3 #BC1631`, glass `rgba(142,14,33,.55)` / `rgba(124,11,28,.80)`, brighter
      `--grad-hero` and `--grad-metal`; brand red / scarlet / gold / alabaster untouched
- [x] Hardcoded dark surfaces re-tuned in `css/components.css` — heritage seal, partner strip,
      pressed bundle option, footer (`#700A1A` base), cart drawer/foot, quick-view modal,
      drawer + modal scrims (warm crimson-black), craft section glow
- [x] Ambient backdrop moved to fixed `body::before` layer in `css/base.css` — replaces
      `background-attachment: fixed` (mobile-unreliable); solid `body` colour guards overscroll
- [x] Legibility — new `--on-gold` token for text on gold surfaces (primary button, cart count,
      gold badges, ribbon, active stage node, review avatar); eyebrows → `--gold-bright`
- [x] `index.html` — `theme-color` → `#A51229`; bundle glow orb brightened for the lighter canvas
- [x] `js/ui.js` — SVG fallback placeholder re-colored to bright palette; carousel `perView()`
      boundary aligned with CSS (`w <= 1200` → 2 per view)
- [x] **Mobile nav overflow fixed** — wordmark hidden ≤639px (emblem-only nav); headless probe
      confirms pill content 343/343px at 375px width (was 426/343 → 83px overflow)
- [x] `vh` fallbacks added before `100svh` (hero) and `100dvh` (cart drawer)
- [x] Re-verified — `node --check` clean (4/4), `tools/verify_offline.py`: 0 external refs,
      33/33 local assets resolve; headless render probe: 12 product cards, bright tokens applied,
      fixed ambient layer active, zero errors
- [x] Evidence — `preview-mobile.png` captured (new); `preview-desktop.png` refreshed to new theme

### Round 2.1 — mobile viewport-width fix (2026-12-16)
- [x] User report (DevTools mobile mode): "main page content doesn't scale to fit page width"
- [x] Root cause found via CDP probe at true 375×812 emulation (touch + dpr 2): the decorative
      `.glow-orb` (`right:-140px`) was the only unclipped page-level horizontal overflow, stretching
      document scroll width to 515px; mobile emulation stretched the layout viewport/ICB to match
      (measured `innerWidth` 515 vs `clientWidth` 375), pushing the fixed nav pill (~489px) ~127px
      off the right screen edge
- [x] Fix — `overflow-x: clip` on `html` (root hard-clip; body's `overflow-x: hidden` remains as
      fallback for pre-2022 browsers)
- [x] Fix — button labels wrap ≤639px (`white-space: normal; max-width: 100%`): corporate mailto CTA
      measured 354px vs 343px shell (OVER+28) → 277px after wrap; `.modal-actions` now wraps
- [x] Verified post-fix at 375px: `innerWidth`=375, `docScroll`=375, nav pill 349px fits, no
      unclipped overflow; also clean at 360px (tightest common phone) and 768px (tablet, wordmark nav)
- [x] `preview-mobile.png` recaptured at true 375px (retina 750×1624)

### Round 2.2 — gift-box button scaling fix (2026-12-16)
- [x] User report: "Add Gift Box to Cart" button enlarged on smaller screens — make it scale naturally
- [x] Root cause found via CDP probe (360–1440px): `PLUS_ICON` SVG (js/main.js) had no width/height
      and no CSS sizing rule — the only unsized icon in the codebase. Chrome resolved it to 0×0 at
      ≥640px (icon invisible) and to a 79.6×79.6 square at ≤639px, where the Round 2.1 `.btn` wrap
      rule changes the flex sizing context; the 80px icon doubled the button to 105.4px tall
- [x] Fix — explicit `width="16" height="16"` attributes on `PLUS_ICON`, matching the codebase
      convention for `.btn` icons (hero CTA, checkout); `.p-add` keeps its 15px CSS override
- [x] Verified post-fix at 360/375/414/639/640/768/1024/1440px: button identical 228.2×50.9 with
      16×16 icon at every width; no overflow (228.2px button fits the 287.6px buy row at 360px);
      `node --check` clean; offline audit 0 external refs / 33/33 assets resolve

### Round 2.3 — nav actions right-alignment on narrow screens (2026-12-16)
- [x] User report: cart and menu (burger) buttons should align right on mobile/smaller views
- [x] Root cause found via CDP probe: desktop right-alignment comes from `.nav-links`'
      `margin-inline: auto`; the ≤1023px query hides the links, removing that auto margin — the
      pill falls back to flex-start and the actions pack against the logo (gap to pill right
      edge measured 94px @360, 109px @375, 291px @768, 526px @1023)
- [x] Fix — `.nav-actions { margin-left: auto }` inside the existing `@media (max-width: 1023px)`
      block (scoped to the exact breakpoint; desktop layout untouched)
- [x] Verified post-fix: uniform 12.2px gap (pill right padding + border) at 360/375/639/768/
      1023px; ≥1024px positions byte-identical to pre-fix; no overflow at 360px; offline audit
      clean (0 external refs, 33/33 assets resolve)
