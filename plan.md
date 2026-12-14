# Plan — New Peng Hiang "Neo-Heritage" Rebuild

> Living document. Owner: lead agent. Last updated: 2026-12-14 (Round 1).

## 1. Vision

A luminous, futuristic e-commerce single-page experience for **New Peng Hiang** (est. 1984, Singapore),
translating the brand's Imperial Red heritage into an "Imperial Red & Cyber-Craft" design language:
deep crimson velvet canvases, frosted crimson-tinted glass, radiant scarlet glow accents, and brushed
champagne-gold heritage details. The site must be **100% offline-capable** — every asset local, zero
external requests.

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
| M1 Mobile-first base | <640px | 1-col grid, stacked nav drawer, full-width cards |
| M2 Tablet | ≥640px | 2-col product grid, nav links inline |
| M3 Desktop | ≥1024px | 3-col grid, sticky pill nav, hero split layout |
| M4 Wide | ≥1440px | 4-col grid, max-width 1360px shell, larger hero |

## 8. Offline Verification Checklist

- [ ] Grep HTML/CSS/JS for `http://` / `https://` external refs → only allowed in comments/README.
- [ ] Every `./assets/...` reference resolves to a real local file (scripted check).
- [ ] Open via `file://` and via local static server; confirm rendering + interactions.
- [ ] `progress.md` and `decision.md` updated with final status.
