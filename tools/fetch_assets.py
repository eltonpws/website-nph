#!/usr/bin/env python3
"""
New Peng Hiang — local asset pipeline (offline-first).

Downloads every brand/product/partner image used by the site from
https://www.newpenghiang.com/ into organized local subdirectories and writes
assets/manifest.json (source -> local mapping).

Stdlib-only, re-runnable and idempotent:
  python tools/fetch_assets.py            # download anything missing/invalid
  python tools/fetch_assets.py --force    # re-download everything

Design notes (see decision.md D6/D7):
  * Custom browser UA (the origin blocks default python UA patterns).
  * Retries with backoff; rejects tiny bodies (error pages) as failures.
  * Extension inferred from Content-Type when the URL has none.
  * A missing file is NOT fatal: index.html has SVG/CSS fallbacks so cards
    still render sharply offline (see ui.js -> NPH.placeholder()).
"""

import argparse
import json
import mimetypes
import os
import sys
import time
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "assets")
BASE = "https://www.newpenghiang.com"
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36")

THEME = "/wp-content/themes/new-peng-hiang/public/build/assets"
UPLOADS = "/wp-content/uploads"

# ---------------------------------------------------------------------------
# Asset catalogue: (url, local_relpath). Local names are stable + descriptive
# so index.html can reference them without hashes.
# ---------------------------------------------------------------------------
ASSET_MANIFEST = [
    # ---- brand: logos, hero, craft backgrounds ----
    (f"{BASE}{THEME}/logo-red-CjKEmOY6.png",              "assets/brand/logo-red.png"),
    (f"{BASE}{THEME}/logo-D43vgg1L.png",                  "assets/brand/logo-dark.png"),
    (f"{BASE}{THEME}/hero-HVbpRMPS.webp",                 "assets/brand/hero-bakkwa.webp"),
    (f"{BASE}{THEME}/copy-bg-86kDjYLV.png",               "assets/brand/craft-bg.png"),
    (f"{BASE}{THEME}/copy-bg-mob-TMOVph_8.png",           "assets/brand/craft-bg-mobile.png"),
    (f"{BASE}{UPLOADS}/2025/12/NPH-Wer-banner-with-text-and-CTA.webp",
                                                          "assets/brand/banner-shop.webp"),
    (f"{BASE}{UPLOADS}/2025/11/cropped-logo-red-192x192.png",
                                                          "assets/brand/logo-mark.png"),

    # ---- partners: delivery / supermarket / marketplace ----
    (f"{BASE}{THEME}/foodpanda-DD8ALYBS.png",             "assets/partners/foodpanda.png"),
    (f"{BASE}{THEME}/grab-jwLh5tjr.png",                  "assets/partners/grab.png"),
    (f"{BASE}{THEME}/fairprice-CnQivUPS.png",             "assets/partners/fairprice.png"),
    (f"{BASE}{THEME}/tiktok-shop-BOtuQOLC.png",           "assets/partners/tiktok-shop.png"),
    (f"{BASE}{THEME}/lazada-B47uNTvM.png",                "assets/partners/lazada.png"),
    (f"{BASE}{THEME}/shopee-DmXAsYZN.png",                "assets/partners/shopee.png"),

    # ---- products: CNY festive gift sets ----
    (f"{BASE}{UPLOADS}/2025/12/NPH-11-CNY.png",           "assets/products/bundle-fortune-blossom.png"),
    (f"{BASE}{UPLOADS}/2025/12/Bundle-2-Jan-1-1.png",     "assets/products/bundle-abundant-blessings.png"),
    (f"{BASE}{UPLOADS}/2025/12/NPH-11-CNY-2.png",         "assets/products/bundle-golden-prosperity.png"),
    (f"{BASE}{UPLOADS}/2025/12/Bundle-1-Jan.webp",        "assets/products/banner-fortune-blossom.webp"),
    (f"{BASE}{UPLOADS}/2026/01/Bundle-2-Jan.png",         "assets/products/banner-imperial-treasures.png"),
    (f"{BASE}{UPLOADS}/2026/01/Bundle-3-Jan.webp",        "assets/products/banner-golden-prosperity.webp"),

    # ---- products: bundle promos ----
    (f"{BASE}{UPLOADS}/2025/12/CRUNCHY-ROLL-BUNDLE.jpg",  "assets/products/bundle-crunchy-roll.jpg"),
    (f"{BASE}{UPLOADS}/2025/12/FLOSS-BUNDLE.jpg",         "assets/products/bundle-floss.jpg"),
    (f"{BASE}{UPLOADS}/2025/12/TOURIST-BUNDLE.jpg",       "assets/products/bundle-lion-city.jpg"),
    (f"{BASE}{UPLOADS}/2025/11/A7307292.jpg",             "assets/products/bakkwa-bites-bundle.jpg"),

    # ---- products: freshly BBQ bak kwa (signature) ----
    (f"{BASE}{UPLOADS}/2025/11/A7306972.jpg",             "assets/products/bakkwa-tender-500g.jpg"),
    (f"{BASE}{UPLOADS}/2025/11/A7306998.jpg",             "assets/products/bakkwa-sliced-500g.jpg"),
    (f"{BASE}{UPLOADS}/2025/11/A7307027.jpg",             "assets/products/bakkwa-pineapple-500g.jpg"),
    (f"{BASE}{UPLOADS}/2025/11/BAK-KWA-BITES-500G.jpg",   "assets/products/bakkwa-bites-500g.jpg"),
    (f"{BASE}{UPLOADS}/2025/11/BAK-KWA-BITES-500G-1.jpg", "assets/products/bakkwa-bites-chilli-500g.jpg"),
    (f"{BASE}{UPLOADS}/2025/11/A7307058.jpg",             "assets/products/bakkwa-gold-coin-500g.jpg"),
    (f"{BASE}{UPLOADS}/2025/11/A7306986.jpg",             "assets/products/bakkwa-duck-500g.jpg"),
    (f"{BASE}{UPLOADS}/2025/11/A7307043.jpg",             "assets/products/bakkwa-bacon-500g.jpg"),

    # ---- products: Lion City mini series ----
    (f"{BASE}{UPLOADS}/2025/12/Bak-Kwa-scaled.jpg",       "assets/products/lion-city-gold-coin-80g.jpg"),
    (f"{BASE}{UPLOADS}/2025/12/Floss-Rolls-scaled.jpg",   "assets/products/lion-city-floss-roll-80g.jpg"),
    (f"{BASE}{UPLOADS}/2025/12/Prawn-Rolls-scaled.jpg",   "assets/products/lion-city-prawn-roll-80g.jpg"),

    # ---- products: pork floss ----
    (f"{BASE}{UPLOADS}/2025/11/PORK-FLOSS-100G-1.jpg",    "assets/products/pork-floss-crispy-100g.jpg"),
    (f"{BASE}{UPLOADS}/2025/11/PORK-FLOSS-250G.jpg",      "assets/products/pork-floss-crispy-250g.jpg"),
    (f"{BASE}{UPLOADS}/2025/11/SESAME-SEAWEED-PORK-FLOSS-500G.jpg",
                                                          "assets/products/pork-floss-sesame-seaweed-500g.jpg"),
    (f"{BASE}{UPLOADS}/2025/11/TRADITIONAL-PORK-FLOSS-500G-1.jpg",
                                                          "assets/products/pork-floss-traditional-500g.jpg"),

    # ---- products: crispy rolls & sausages ----
    (f"{BASE}{UPLOADS}/2025/11/PRAWN-ROLL-400G.jpg",      "assets/products/prawn-rolls-400g.jpg"),
    (f"{BASE}{UPLOADS}/2025/11/FLOSS-ROLL-400G-1.jpg",    "assets/products/floss-rolls-400g.jpg"),
    (f"{BASE}{UPLOADS}/2025/11/MINI-PRAWN-ROLLS.jpg",     "assets/products/prawn-rolls-jar-160g.jpg"),
    (f"{BASE}{UPLOADS}/2025/11/MINI-FLOSS-ROLLS.jpg",     "assets/products/floss-rolls-jar-160g.jpg"),
    (f"{BASE}{UPLOADS}/2025/11/A7307065.jpg",             "assets/products/sausage-xo-500g.jpg"),
    (f"{BASE}{UPLOADS}/2025/11/New-Peng-Hiang65-edited.jpg",
                                                          "assets/products/sausage-standard-160g.jpg"),

    # ---- products: frozen self-BBQ ----
    (f"{BASE}{UPLOADS}/2025/12/FROZEN-BAKKWA.jpg",        "assets/products/bakkwa-frozen-1kg.jpg"),
]

MIN_VALID_BYTES = 512  # anything smaller is an error page, not an image


def fetch(url: str, dest: str, force: bool = False) -> dict:
    """Download url -> dest. Returns a manifest record."""
    rec = {"source": url, "local": os.path.relpath(dest, ROOT).replace("\\", "/"),
           "ok": False, "bytes": 0, "note": ""}
    if os.path.exists(dest) and not force:
        rec.update(ok=True, bytes=os.path.getsize(dest), note="cached")
        return rec

    os.makedirs(os.path.dirname(dest), exist_ok=True)
    last_err = None
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA,
                                                       "Accept": "image/avif,image/webp,image/*,*/*;q=0.8",
                                                       "Referer": BASE + "/"})
            with urllib.request.urlopen(req, timeout=45) as resp:
                data = resp.read()
                ctype = resp.headers.get("Content-Type", "")
            if len(data) < MIN_VALID_BYTES or "text/html" in ctype:
                raise ValueError(f"invalid body ({len(data)} bytes, ctype={ctype})")
            with open(dest, "wb") as fh:
                fh.write(data)
            rec.update(ok=True, bytes=len(data),
                       note=f"ctype={ctype}" if ctype else "")
            return rec
        except Exception as exc:  # noqa: BLE001 - retry any failure
            last_err = str(exc)
            time.sleep(1.2 * (attempt + 1))
    rec["note"] = f"FAILED: {last_err}"
    return rec


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--force", action="store_true", help="re-download everything")
    args = ap.parse_args()

    results, failed = [], []
    for url, rel in ASSET_MANIFEST:
        dest = os.path.join(ROOT, rel.replace("/", os.sep))
        rec = fetch(url, dest, force=args.force)
        results.append(rec)
        status = "OK " if rec["ok"] else "FAIL"
        print(f"[{status}] {rec['local']} ({rec['bytes']} bytes) {rec['note']}")
        if not rec["ok"]:
            failed.append(rel)

    manifest_path = os.path.join(ASSETS, "manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as fh:
        json.dump({"generated": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
                   "base": BASE, "assets": results}, fh, indent=2, ensure_ascii=False)

    print(f"\n{len(results) - len(failed)}/{len(results)} assets downloaded.")
    if failed:
        print("Missing (index.html will use SVG/CSS fallbacks):")
        for rel in failed:
            print("  -", rel)
    return 0


if __name__ == "__main__":
    sys.exit(main())
