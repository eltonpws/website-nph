/* ============================================================
   data.js — local catalog (no API, offline)
   Prices stored in integer SGD cents to avoid float drift.
   Names/prices sourced from newpenghiang.com (Dec 2026 scrape).
   ============================================================ */
window.NPH = window.NPH || {};

NPH.data = (function () {
  "use strict";

  var P = "./assets/products/";

  /* ---- Best-selling product grid ---- */
  var products = [
    {
      id: "bakkwa-tender-500g",
      name: "Tender Pork Bak Kwa",
      zh: "傳統手工軟肉干",
      weight: "500g",
      price: 3200,
      img: P + "bakkwa-tender-500g.jpg",
      badge: "Bestseller",
      desc: "The original that built a nation's taste. Premium pork, hand-shaped and slow-roasted over glowing charcoal until tender, glossy and caramelised. The signature soft, juicy chew Singaporeans grew up with."
    },
    {
      id: "bakkwa-sliced-500g",
      name: "Sliced Pork Bak Kwa",
      zh: "傳統手工切片肉干",
      weight: "500g",
      price: 3200,
      img: P + "bakkwa-sliced-500g.jpg",
      badge: "Classic",
      desc: "Same charcoal-grilled heritage, pre-sliced for effortless sharing. Edge-caramelised strips with a drier, chewier bite — perfect with kopi while watching the CNY parades."
    },
    {
      id: "bakkwa-pineapple-500g",
      name: "Pineapple Pork Bak Kwa",
      zh: "鳳梨肉干",
      weight: "500g",
      price: 3200,
      img: P + "bakkwa-pineapple-500g.jpg",
      badge: "Fan Favourite",
      desc: "Our award-inspired twist: sweet pineapple woven through every slab for a tangy-sweet glaze and a juicy, melt-in-the-mouth finish. A festive-table favourite year after year."
    },
    {
      id: "bakkwa-bites-500g",
      name: "Bak Kwa Bites",
      zh: "一口肉干",
      weight: "500g",
      price: 2500,
      img: P + "bakkwa-bites-500g.jpg",
      badge: "Bite-Size",
      desc: "All the charcoal-grilled flavour, cut into mini squares and individually vacuum-packed. One-bite portions for offices, school runs and late-night cravings."
    },
    {
      id: "bakkwa-bites-bundle",
      name: "Bak Kwa Bites Bundle",
      zh: "一口肉干組合",
      weight: "Mixed packs",
      price: 1050,
      img: P + "bakkwa-bites-bundle.jpg",
      badge: "Bundle Deal",
      desc: "A curated mix of bite-pack flavours at our best bundle price. Grab an assortment for gifting days and company pantries alike."
    },
    {
      id: "pork-floss-crispy-100g",
      name: "Crispy Pork Floss (Bottle)",
      zh: "酥脆豬肉鬆（罐）",
      weight: "100g",
      price: 550,
      img: P + "pork-floss-crispy-100g.jpg",
      badge: "Jar",
      desc: "Feather-light pork floss fried to a golden crisp, sealed in a keepsake jar. Scatter over congee, rice or your child's bento — or eat it straight by the spoonful."
    },
    {
      id: "pork-floss-sesame-seaweed-500g",
      name: "Crispy Sesame & Seaweed Pork Floss",
      zh: "酥脆芝麻紫菜豬肉鬆",
      weight: "500g",
      price: 2500,
      img: P + "pork-floss-sesame-seaweed-500g.jpg",
      badge: "Signature",
      desc: "Our most-loved floss: crisp pork floss tossed with toasted sesame and roasted seaweed. Nutty, savoury, dangerously shovelable. Also legendary on soft-serve ice cream."
    },
    {
      id: "pork-floss-traditional-500g",
      name: "Traditional Pork Floss",
      zh: "傳統豬肉絲",
      weight: "500g",
      price: 2500,
      img: P + "pork-floss-traditional-500g.jpg",
      badge: "Heritage",
      desc: "The old-school fluffy floss our elders grew up with — hand-beaten, wok-dried and impossibly light. The classic pairing with steamed buns and kaya toast."
    },
    {
      id: "prawn-rolls-400g",
      name: "Mini Prawn Rolls",
      zh: "香酥蝦米捲",
      weight: "400g",
      price: 1450,
      img: P + "prawn-rolls-400g.jpg",
      badge: "Crispy",
      desc: "Wafer-thin spring roll skin wrapped around savoury dried-prawn floss, fried to a shattering crunch. Tea-time perfection — dip in sweet chilli and thank us later."
    },
    {
      id: "floss-rolls-400g",
      name: "Mini Floss Rolls",
      zh: "香酥肉鬆捲",
      weight: "400g",
      price: 1680,
      img: P + "floss-rolls-400g.jpg",
      badge: "Crispy",
      desc: "Crispy prawn-skin rolls stuffed with our golden pork floss. Airy, aromatic and endlessly snackable — a New Peng Hiang exclusive on many Singaporean dinner tables."
    },
    {
      id: "lion-city-gold-coin-80g",
      name: "Lion City Series — Gold Coin Bak Kwa",
      zh: "獅城系列 · 金錢肉干",
      weight: "80g",
      price: 680,
      img: P + "lion-city-gold-coin-80g.jpg",
      badge: "Lion City",
      desc: "Charcoal-grilled bak Kwa pressed into auspicious gold-coin rounds — Singapore's souvenir, packaged for lucky bags and care packages alike."
    },
    {
      id: "lion-city-prawn-roll-80g",
      name: "Lion City Series — Mini Prawn Roll",
      zh: "獅城系列 · 香酥蝦米捲",
      weight: "80g",
      price: 580,
      img: P + "lion-city-prawn-roll-80g.jpg",
      badge: "Lion City",
      desc: "The pocket-sized Lion City edit of our crunchy prawn rolls. Carry-on friendly, desk-drawer approved, Singapore-proud."
    }
  ];

  /* ---- Festive gift bundles (showcase + flavor selector) ---- */
  var bundles = [
    {
      id: "bundle-fortune-blossom",
      name: "Fortune Blossom",
      zh: "花開富貴",
      price: 5490,
      img: P + "bundle-fortune-blossom.png",
      ribbon: "CNY 2026",
      tagline: "A bloom of good fortune, boxed in imperial red.",
      desc: "Our festive centrepiece: tender charcoal-grilled bak kwa wrapped with golden floss rolls and prawn rolls — arranged like a blossom for a fragrant, prosperous New Year.",
      includes: ["Tender Bak Kwa", "Crispy Floss Rolls", "Mini Prawn Rolls", "Gold-foil greeting card"]
    },
    {
      id: "bundle-abundant-blessings",
      name: "Abundant Blessings",
      zh: "臻品金盒",
      price: 5931,
      img: P + "bundle-abundant-blessings.png",
      ribbon: "Premium",
      tagline: "The full charcuterie of the gods — abundance in every layer.",
      desc: "A premium tiered box layering tender and sliced bak kwa, sesame-seaweed floss and crunchy rolls in a champagne-gold keepsake chest built for the biggest households.",
      includes: ["Tender + Sliced Bak Kwa", "Sesame Seaweed Floss", "Floss & Prawn Rolls", "Linen-tier gift chest"]
    },
    {
      id: "bundle-golden-prosperity",
      name: "Golden Prosperity",
      zh: "金福臨門",
      price: 6792,
      img: P + "bundle-golden-prosperity.png",
      ribbon: "Flagship",
      tagline: "Our flagship tribute — gold coin bak kwa fit for a lion city.",
      desc: "The flagship celebration set: gold-coin bak kwa rounds, premium tender slabs and crisp rolls sealed in a lacquered gold-red coffer. The definitive New Peng Hiang flex.",
      includes: ["Gold Coin Bak Kwa", "Premium Tender Bak Kwa", "Golden Floss Rolls", "Lacquered coffer box"]
    },
    {
      id: "bundle-lion-city",
      name: "Lion City Mini Series",
      zh: "獅城系列 · 禮品套裝",
      price: 1780,
      img: P + "bundle-lion-city.jpg",
      ribbon: "Souvenir",
      tagline: "Singapore in a box — the mini series for gifting days.",
      desc: "A travel-sized lion: gold coin bak kwa, mini floss rolls and mini prawn rolls in a skyline-ready sleeve. The favourite carry-on gift for relatives back home.",
      includes: ["Gold Coin Bak Kwa 80g", "Mini Floss Roll 80g", "Mini Prawn Roll 80g", "Skyline sleeve"]
    }
  ];

  /* Flavor profiles selectable inside any festive bundle */
  var flavors = [
    { id: "tender",    name: "Tender",    zh: "軟肉干", note: "Soft, juicy, the classic" },
    { id: "sliced",    name: "Sliced",    zh: "切片肉干", note: "Chewy edge-caramelised strips" },
    { id: "pineapple", name: "Pineapple", zh: "鳳梨肉干", note: "Tangy-sweet glazed twist" },
    { id: "goldcoin",  name: "Gold Coin", zh: "金錢肉干", note: "Auspicious coin rounds" }
  ];

  /* ---- Verified reviews ---- */
  var reviews = [
    {
      stars: 5,
      quote: "Ordered the Fortune Blossom set for Chinese New Year — everything arrived <mark>vacuum-sealed and still fragrant</mark> like it came off the charcoal yesterday. My mother asked where I found it!",
      name: "Mei Ling T.", meta: "Verified buyer · Clementi"
    },
    {
      stars: 5,
      quote: "Genuinely <mark>not oily at all</mark> — the packaging soaks up every drop, so my hands and the table stay clean. The sliced bak kwa is my permanent now- staple.",
      name: "Daniel O.", meta: "Verified buyer · Jurong East"
    },
    {
      stars: 5,
      quote: "We gifted 60 Imperial Treasures boxes to clients. The gold-red tins photograph beautifully and <mark>the vacuum packs kept everything fresh</mark> through humid delivery days.",
      name: "Priya R.", meta: "Corporate gifting · Verified"
    },
    {
      stars: 5,
      quote: "Brought the Lion City mini series back as carry-on gifts — <mark>zero grease in the bag</mark>, and my in-laws now order it online every year. The gold coin bak kwa disappeared first.",
      name: "Ken W.", meta: "Verified buyer · Toa Payoh"
    },
    {
      stars: 5,
      quote: "The sesame seaweed floss on rice is dangerous. <mark>Sealed fresh, never rancid</mark>, and the jar is reusable. I've reordered four times this quarter.",
      name: "Aisha B.", meta: "Verified buyer · Woodlands"
    },
    {
      stars: 5,
      quote: "Charcoal flavour you simply cannot fake. <mark>Non-oily packaging</mark> means it travels perfectly to family gatherings. New Peng Hiang is our family's default CNY gift.",
      name: "Ravi S.", meta: "Verified buyer · Tampines"
    }
  ];

  /* ---- Heritage timeline: the 4-stage charcoal craft ---- */
  var stages = [
    {
      num: "01",
      title: "Select & Marinate",
      zh: "選肉 · 醃製",
      temp: "4°C cold rooms · overnight",
      body: "Every dawn, premium pork cuts are hand-inspected, trimmed and massaged in the house's closely-guarded soy-sesame marinade. Overnight rest in the cold lets the caramel precursors and aromatics bind deep into the fibre."
    },
    {
      num: "02",
      title: "Hand-Shape",
      zh: "手工塑形",
      temp: "Hand-pressed · signature squares",
      body: "No molds, no machines. Artisans press each portion flat by hand into the signature thin square — the same gesture since 1984 — ensuring an even thickness that will roast evenly and chew perfectly."
    },
    {
      num: "03",
      title: "Charcoal Roast",
      zh: "炭火烘烤",
      temp: "Glowing charcoal · slow turn",
      body: "Slabs rest on wire grilles over glowing charcoal fires, turned and basted by eye. Heat renders the fat, glazes the sugars and paints the mahogany sheen — the smoke that defines New Peng Hiang."
    },
    {
      num: "04",
      title: "Cool & Seal",
      zh: "冷卻 · 密封",
      temp: "Rack-cooled · vacuum-sealed",
      body: "Roasted bak kwa rests on racks until the interior sets, then is vacuum-sealed within hours to lock in smoke, shine and tenderness — straight from our Woodlands workshop to your table, fresh and non-oily."
    }
  ];

  /* ---- FAQ (questions from newpenghiang.com/faqs) ---- */
  var faqs = [
    {
      q: "Where and how is the bak kwa made?",
      a: "Every slab is prepared at our Woodlands workshop the traditional way — hand-marinated, hand-shaped and slow-roasted over glowing charcoal, daily since 1984. No shortcuts, no mechanical pressing."
    },
    {
      q: "How should I store my bak kwa?",
      a: "Keep vacuum-sealed packs in a cool, dry place away from sunlight. Once opened, reseal and refrigerate, and enjoy within a week for the best texture and aroma."
    },
    {
      q: "How do I reheat bak kwa?",
      a: "For that fresh-off-the-charcoal experience, warm sealed packs briefly in a low oven or air-fryer, or microwave on low for a few seconds. Gentle heat re-caramelises the glaze."
    },
    {
      q: "Do you deliver, and can I track my order?",
      a: "Yes — we deliver islandwide through our own fleet and trusted delivery partners, with tracking details sent once your order is dispatched. Multiple delivery addresses per order are supported for gifting runs."
    },
    {
      q: "Can I make bulk or corporate purchases?",
      a: "Absolutely. Our corporate gifting team curates hampers and gift sets in volume, with custom sleeves and company cards. Email inquiry@newpenghiang.com or call +65 6753 7707."
    },
    {
      q: "What payment methods do you accept?",
      a: "All major cards, PayLah!, PayNow and standard online payment gateways. Corporate invoice arrangements are available on request."
    }
  ];

  /* ---- Partners (deduplicated, per brief) ---- */
  var partners = [
    { id: "foodpanda",   name: "Foodpanda",   img: "./assets/partners/foodpanda.png" },
    { id: "grab",        name: "Grab",        img: "./assets/partners/grab.png" },
    { id: "fairprice",   name: "FairPrice",   img: "./assets/partners/fairprice.png" },
    { id: "tiktok-shop", name: "TikTok Shop", img: "./assets/partners/tiktok-shop.png" },
    { id: "lazada",      name: "Lazada",      img: "./assets/partners/lazada.png" },
    { id: "shopee",      name: "Shopee",      img: "./assets/partners/shopee.png" }
  ];

  /* ---- Catalog lookup: supports composite ids like "bundle-id::flavor" ---- */
  function find(id) {
    var baseId = String(id).split("::")[0];
    var i, list = [products, bundles];
    for (i = 0; i < list.length; i++) {
      for (var j = 0; j < list[i].length; j++) {
        if (list[i][j].id === baseId) return list[i][j];
      }
    }
    return null;
  }

  function formatPrice(cents) {
    return "S$" + (cents / 100).toLocaleString("en-SG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  return {
    products: products,
    bundles: bundles,
    flavors: flavors,
    reviews: reviews,
    stages: stages,
    faqs: faqs,
    partners: partners,
    find: find,
    formatPrice: formatPrice
  };
})();
