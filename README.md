# New Peng Hiang — Neo-Heritage Rebuild

A modern, futuristic **"Imperial Red & Cyber-Craft"** e-commerce experience for
**New Peng Hiang** (https://www.newpenghiang.com/), Singapore's traditional charcoal-grilled
bak kwa and pork floss brand, founded **1984**.

**100% offline-capable.** Every image, style and script is local. Zero external network
requests at runtime — open it directly or serve it from any static host.

---

## Run it

```bash
# Option A — just open it (works via file:// by design)
start index.html            # Windows
open index.html             # macOS

# Option B — any static server
python -m http.server 8080  # then visit http://localhost:8080
```

No build step, no dependencies, no network.

## Re-fetch the source assets (optional)

All imagery was downloaded from the live site into `assets/` and is committed locally.
To re-run or extend the pipeline:

```bash
python tools/fetch_assets.py          # downloads anything missing (idempotent)
python tools/fetch_assets.py --force  # re-download everything
python tools/verify_offline.py        # offline audit: no external refs, all assets resolve
```

The script writes `assets/manifest.json` recording every source → local mapping.
If a source image ever fails, `index.html` falls back to an inline SVG monogram
(see `NPH.ui.imgFail`) so cards still render sharply.

## Project layout

```
index.html          Single-page semantic HTML5 entry
css/tokens.css      Design tokens (Imperial Red palette, type, glows)
css/base.css        Reset, typography, surfaces, reveal utilities
css/components.css  Nav, hero, bundles, grid, timeline, carousel, drawer, footer
js/data.js          Local catalog: products, bundles, flavors, reviews, FAQs
js/cart.js          Cart store: localStorage persistence + pub/sub + drawer UI
js/ui.js            Reveal, 3D tilt, ember canvas, marquee, timeline, modal, toast
js/main.js          Content rendering + wiring; boots the experience
tools/              fetch_assets.py (download), verify_offline.py (audit)
assets/brand/       Logos, hero visual, craft backgrounds
assets/products/    Bak kwa, floss, rolls, CNY gift sets (real photos)
assets/partners/    Foodpanda, Grab, FairPrice, TikTok Shop, Lazada, Shopee
```

## Feature checklist

- Floating crimson-glass pill nav with live cart count, `SGD` badge, mobile menu
- Hero with canvas ember particles, floating heritage seal, dual CTAs
- Deduplicated monochrome glass partner marquee (6 platforms)
- Interactive gift-bundle showcase with flavor-profile selector + add-to-cart
- 12-product best-seller grid (bilingual, weight tags, SGD prices, Quick Add +, quick-view modal)
- Scroll-triggered 4-stage charcoal craft timeline with progress rail
- Verified review carousel (drag, arrows, dots)
- Corporate gifting metallic banner (mailto / tel CTAs)
- FAQ accordion (real questions from the source site)
- Slide-out cart drawer: quantity steppers, remove, SGD subtotal, `localStorage` persistence
- Woodlands Loop address, +65 6753 7707, inquiry@newpenghiang.com in the footer
- `prefers-reduced-motion` respected throughout; responsive 1→4 column layouts
- Phone-tuned nav (emblem-only ≤640px so the glass pill always fits), mobile-safe fixed
  ambient backdrop, and `svh`/`dvh` viewport fallbacks
- Luminous crimson canvas palette (Round 2) with AA-contrast gold accents

## Credits

Product names, photography, prices and FAQ content sourced from
`https://www.newpenghiang.com/` (scraped Dec 2026) for this redesign prototype.
New Peng Hiang and its logo are trademarks of their respective owner.
