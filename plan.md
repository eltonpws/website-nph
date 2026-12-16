# Plan — New Peng Hiang "Neo-Heritage" Rebuild

> Living document. Owner: lead agent. Last updated: 2026-12-16 (Round 2.1).

## 1. Vision

A luminous, futuristic e-commerce single-page experience for **New Peng Hiang** (est. 1984, Singapore),
translating the brand's Imperial Red heritage into an "Imperial Red & Cyber-Craft" design language:
bright imperial-crimson canvases, frosted crimson-tinted glass, radiant scarlet glow accents, and brushed
champagne-gold heritage details. The site must be **100% offline-capable** — every asset local, zero
external requests.

> **Round 2 (2026-12-15):** the original near-black "Deep Crimson Velvet" canvases read dark and gloomy
> in review; all canvas surfaces were brightened to luminous crimson while keeping the brand red,
> scarlet and gold accents. See section 9 and `decision.md` D12/D13.

## 2. Frontend Architecture

```
website/
├── index.html            # Single semantic HTML5 entry point
├── css/
│   ├── tokens.css        # Design tokens (colors, type scale, spacing, glow recipes)
│   ├── base.css          # Reset, typography, global surfaces
│   └── components.css    # Nav, hero, cards, timeline, carousel, cart, footer
├── js/
│   ├── data.js           # Product/bundle/review catalog data (local, no API)
│   ├── cart.js           # Cart state: localStorage persistence, drawer UI, SGD totals
│   ├── ui.js             # Scroll reveal, 3D tilt, marquee, ember particles, modal, timeline
│   └── main.js           # Bootstraps modules, wires nav + quick-view
├── assets/
│   ├── brand/            # logo, hero visuals, craft backgrounds
│   ├── products/         # bak kwa packs, floss jars, rolls, gift tins
│   └── partners/         # Foodpanda, Grab, FairPrice, TikTok Shop, Lazada, Shopee
├── tools/
│   └── fetch_assets.py   # Automated, resilient download script (re-runnable, idempotent)
├── plan.md / progress.md / decision.md
└── README.md             # How to run + offline guarantees
```

- **No build step, no framework, no CDN.** Hand-authored modern CSS (custom properties, `backdrop-filter`,
  `clamp()` fluid type, CSS grid) and vanilla ES2020 modules-as-classic-scripts so `file://` works without
  module/CORS issues.
- Fonts: system font stack + `@font-face`-free approach (clean fallbacks), with a locally-bundled
  CJK-friendly stack for bilingual labels.

## 3. Component Hierarchy

1. **Floating Crimson Glass Nav** — sticky pill header; logo · Shop / Our Craft / Corporate Gifts / FAQ / Contact · `SGD` badge · Cart button w/ live count.
2. **Hero** — crimson→garnet gradient, `<canvas>` ember particles, hero product photo in glass frame, dual CTAs (gold-red primary "Explore Signature Collection", frosted "Build a Gift Box"), heritage seal.
3. **Partner Marquee Strip** — deduplicated single-row glass marquee (Foodpanda, Grab, FairPrice, TikTok Shop, Lazada, Shopee) from `assets/partners/`.
4. **Gift Bundle Showcase** — festive gift sets + Lion City mini series in red/gold glass containers; flavor-selector preview swaps imagery/copy; add-to-cart.
5. **Best-Selling Product Grid** — 3→4 col responsive catalog: tender/sliced/pineapple bak kwa, bite packs, pork floss, crispy rolls, prawn rolls; bilingual titles, weight tags, SGD price, "Quick Add +", quick-view modal.
6. **Heritage Timeline ("What is Bak Kwa")** — scroll-triggered 4-stage charcoal craft storytelling on deep crimson canvas (progress line + IntersectionObserver reveals).
7. **Social Proof** — verified review glass carousel (vacuum-sealed freshness, non-oily packaging highlights).
8. **Corporate Gifting Banner** — metallic red + gold CTA.
9. **Footer** — Woodlands Loop address, +65 6753 7707, inquiry@newpenghiang.com, marketplace badges.
10. **Cart Drawer** — slide-out panel: line items, qty steppers, remove, SGD subtotal, localStorage persistence.
11. **Quick-View Modal** — product details + add to cart.

## 4. Local Asset Pipeline

- Source: `https://www.newpenghiang.com/` (WordPress + WooCommerce). Strategy: fetch homepage & key pages,
  parse `<img src>`, `srcset`, `data-src`, CSS `background-image` URLs; filter to brand-relevant images.
- `tools/fetch_assets.py`: downloads with retries, UA header, extension inference, size verification
  (reject <1KB error pages), per-category mapping into `assets/brand|products|partners/`, and a
  `manifest.json` recording source→local mapping.
- **Fallbacks**: every `<img>` gets an `onerror` → inline SVG data-URI placeholder (crimson monogram) so
  cards never render broken; CSS gradient fallbacks behind product media.

## 5. Cart / Bundle State Management

- `localStorage` key `nph_cart_v1` → array of `{id, qty}`. Catalog in `js/data.js` (name, nameZh, price,
  weight, image, category). Bundle flavor-selector stores selected flavor in bundle state before add.
- All price math in integer cents → formatted `S$ x,xxx.xx`. Cart events via small pub/sub so nav badge,
  drawer, and toasts stay in sync.

## 6. Animation Strategy (vanilla JS + CSS)

- **Scroll reveal**: IntersectionObserver toggling `.is-visible` (opacity/translate/scale), staggered delays.
- **Ember particles**: `<canvas>` rAF loop, ~40 particles, gold/red radial gradients, pauses when
  `prefers-reduced-motion` or off-screen.
- **3D card tilt**: pointermove → `rotateX/rotateY` w/ rAF throttle + spring-back on leave.
- **Marquee**: CSS keyframe translateX(-50%) duplicated track; pauses on hover.
- **Timeline**: IntersectionObserver per stage drives active state + progress line height.
- **Carousel**: transform translateX by index, prev/next + dots, drag optional.
- Respect `prefers-reduced-motion` globally (disable tilt/particles, keep opacity fades).

## 7. Responsive Layout Milestones

| Milestone | Breakpoint | Targets |
|---|---|---|
| M1 Mobile-first base | <640px | 1-col grid, stacked nav drawer, full-width cards; **nav collapses to emblem-only** (Round 2 — pill content measured 426px vs 343px available at 375px) |
| M2 Tablet | ≥640px | 2-col product grid, nav links inline |
| M3 Desktop | ≥1024px | 3-col grid, sticky pill nav, hero split layout |
| M4 Wide | ≥1440px | 4-col grid, max-width 1360px shell, larger hero |

Round 2 mobile hardening: ambient backdrop lives on a fixed `body::before` layer instead of
`background-attachment: fixed` (unreliable on iOS/Android); `vh` fallbacks precede `svh`/`dvh`;
review-carousel slide count matches the CSS 640px/1200px breakpoints exactly.

## 8. Offline Verification Checklist

- [ ] Grep HTML/CSS/JS for `http://` / `https://` external refs → only allowed in comments/README.
- [ ] Every `./assets/...` reference resolves to a real local file (scripted check).
- [ ] Open via `file://` and via local static server; confirm rendering + interactions.
- [ ] `progress.md` and `decision.md` updated with final status.

## 9. Round 2 Revision — Brighter Palette & Mobile Polish (2026-12-15)

Post-delivery review feedback: the near-black "Deep Crimson Velvet" canvases (`#1F0509` / `#2B070D`)
made the site read dark and gloomy, and the floating nav pill overflowed on phone widths
(measured 426px of content inside a 343px pill at a 375px viewport).

- **Palette:** canvas tokens brightened to luminous crimson — `--velvet-1 #8E0E21`,
  `--velvet-2 #A51229`, `--velvet-3 #BC1631`; glass tints, hero/metal gradients, footer, cart
  drawer, quick-view modal and scrims re-tuned to match. Brand red `#C8102E`, scarlet `#FF2A4B`,
  champagne gold `#D4AF37` and the alabaster shop surface are unchanged. See `decision.md` D12.
- **Legibility:** new `--on-gold` token (`#2B060D`) keeps button/badge text on gold surfaces
  high-contrast; eyebrows switch to `--gold-bright` so small caps hold AA contrast on the
  lighter canvas; SVG image fallbacks re-colored to the bright palette.
- **Mobile:** ambient backdrop moved from `background-attachment: fixed` to a fixed
  `body::before` layer (reliable and jank-free on iOS/Android, solid `body` colour prevents
  overscroll flashes); nav wordmark hidden ≤639px so the glass pill always fits; `vh`
  fallbacks added before `svh`/`dvh`; review-carousel `perView()` boundary aligned with the
  CSS 1200px breakpoint; `theme-color` meta updated. See `decision.md` D13.
- **Re-verification:** `node --check` clean on all JS, offline audit 0 external refs / 33/33
  assets resolve, headless Chrome probe confirms nav fits (343/343) and bright tokens apply;
  `preview-mobile.png` captured and `preview-desktop.png` refreshed.
- **Round 2.1 (2026-12-16):** DevTools mobile-mode report ("content doesn't scale to fit page
  width") traced via CDP emulation to the glow-orb's 140px page-level overflow stretching the
  emulated viewport/ICB (innerWidth 515 vs 375) — fixed with root `overflow-x: clip` plus
  narrow-screen button-label wrapping; CDP-verified at 360/375/768px. See `decision.md` D14.
