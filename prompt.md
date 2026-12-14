Act as an award-winning Creative Director and Senior Frontend Engineer. Redesign and build a modern, futuristic "Neo-Heritage" e-commerce experience for **New Peng Hiang** (https://www.newpenghiang.com/), Singapore's traditional charcoal-grilled Bak Kwa and pork floss brand founded in 1984. The final build must work 100% offline with all visual assets stored locally.

### 0. ENGINEERING WORKFLOW & DOCUMENTATION (EXECUTE FIRST)
Before writing application code, set up three living markdown files in the project root:
1. **Brainstorm & Create `plan.md`:**
   - Outline the frontend architecture, component hierarchy, local asset pipeline, cart/bundle state management, animation strategy, and responsive layout milestones.
2. **Create `progress.md`:**
   - Maintain a milestone checklist aligned with `plan.md` covering asset downloads, layout sections, interactive components, and offline verification. Update this file continuously as tasks finish.
3. **Create `decision.md`:**
   - Record key architectural, visual, and offline-readiness decisions (e.g., CSS approach, animation library vs. vanilla JS, fallback SVG/canvas placeholders if an external image fails to download, and relative path structure) with rationale and trade-offs.

---

### 1. LOCAL ASSET PIPELINE (OFFLINE-FIRST REQUIREMENT)
- **Download & Store Locally:** Fetch the reference images from `https://www.newpenghiang.com/` (logos, hero visuals, festive gift bundles, product photos, partner badges, and social icons) and save them into organized subdirectories:
  - `assets/brand/` (logos, hero banners, craft backgrounds)
  - `assets/products/` (bak kwa packs, floss jars, prawn rolls, gift tins)
  - `assets/partners/` (delivery, supermarket, and marketplace icons)
- **Relative Paths & Zero External Dependencies:** Reference all images exclusively via local relative paths (`./assets/...`). Do not rely on hotlinked remote URLs or external CDNs that break offline; bundle fonts or provide clean system font fallbacks.
- **Resilient Fallbacks:** Include an automated download script (e.g., Node.js or Python) in the repo and clean CSS/SVG fallbacks so every card renders sharply even if a source asset is unavailable.

---

### 2. DESIGN SYSTEM & VISUAL DIRECTION ("IMPERIAL RED & CYBER-CRAFT")
- **Theme:** A high-tech, luminous evolution of New Peng Hiang's signature brand red—blending deep crimson surfaces, glowing scarlet accents, and frosted-glass layers.
- **Color Palette:** 
  - Primary Brand Color: Signature Imperial Red (`#C8102E`) & Deep Crimson Velvet (`#1F0509` / `#2B070D` for dark-red canvas sections)
  - Secondary Surface: Translucent Crimson-Tinted Glass (`rgba(43, 7, 13, 0.65)`) and Warm Alabaster (`#FAF7F5`) for high-contrast product showcases
  - Luminous Accent: Radiant Scarlet Glow (`#FF2A4B`) for interactive borders, hover states, and micro-animations
  - Metallic Accent: Brushed Champagne Gold (`#D4AF37`) for heritage seals, badges, and gift sets
  - Text: Off-White (`#FFFFFF` / `#F8F5F5`) on red/dark surfaces, and Deep Charcoal (`#1A1415`) on light surfaces
- **Typography:** Pair a bold geometric sans-serif display font for English headlines with clean traditional Chinese typography for bilingual product labels.
- **Glassmorphism & Depth:** Use frosted-glass cards (`backdrop-filter: blur(16px)`) with thin glowing scarlet or gold hairline borders, ambient red radial glows, and subtle 3D card-tilt physics on hover.

---

### 3. PAGE ARCHITECTURE & SECTIONS
1. **Floating Crimson Glass Navigation Bar:**
   - Sticky top translucent red-tinted pill header with the local brand logo, clean navigation links (*Shop, Our Craft, Corporate Gifts, FAQ, Contact*), `SGD` currency badge, and a slide-out Cart trigger with live item count.
2. **Hero Section (Luminous Red & Spatial):**
   - Headline: *"Singapore’s Famous Bak Kwa, Reimagined."*
   - Subheadline: *"Hand-prepared and roasted fresh over glowing charcoal daily since 1984."*
   - Visual: Rich crimson-to-garnet gradient backdrop with subtle floating golden-red ember particle animations and local hero product photography.
   - Dual CTAs: Luminous gold-and-red primary button (*Explore Signature Collection*) and frosted-glass secondary button (*Build a Gift Box*).
   - **Partner Strip:** Single-row monochrome glass marquee displaying deduplicated retail/delivery partners (*Foodpanda, Grab, FairPrice, TikTok Shop, Lazada, Shopee*) from `assets/partners/`.
3. **Interactive Gift Bundle Showcase:**
   - Showcase the festive gift sets and Lion City mini series framed in glowing red-and-gold glass containers, with an interactive flavor-selector preview and direct add-to-cart controls.
4. **Best-Selling Product Grid:**
   - Responsive 3-to-4 column catalog featuring the store's signature items (traditional tender/sliced/pineapple bak kwa, bite packs, pork floss, crispy rolls, and prawn rolls) with bilingual titles, weight tags, SGD pricing, an instant **"Quick Add +"** red button, and a quick-view modal.
5. **Interactive "What is Bak Kwa" Heritage Timeline:**
   - Scroll-triggered storytelling section on a deep crimson canvas illustrating the 4-stage daily charcoal roasting craft.
6. **Verified Social Proof Ticker & Corporate Gifting Banner:**
   - Horizontal glass carousel of verified customer reviews highlighting vacuum-sealed freshness and non-oily packaging, followed by a metallic-red and gold corporate gifting CTA banner.
7. **Futuristic Crimson Footer:**
   - Multi-column footer featuring the Singapore Woodlands Loop address, `+65 6753 7707` contact line, `inquiry@newpenghiang.com`, and local marketplace badges.

---

### 4. TECHNICAL & OFFLINE VERIFICATION
- Build with semantic HTML5, modern CSS (or local Tailwind build), and modular JavaScript with smooth scroll-reveal animations and a functional slide-out shopping cart drawer (localStorage persistence, quantity controls, SGD subtotal).
- Verify that opening `index.html` directly or via a local static server renders all images, styles, and interactions cleanly with zero network requests required, updating `progress.md` and `decision.md` upon completion.