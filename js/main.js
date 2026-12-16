/* ============================================================
   main.js — content rendering + wiring; boots the experience
   ============================================================ */
window.NPH = window.NPH || {};

NPH.main = (function () {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* width/height attrs are required: like every other inline icon in the
     codebase (hero CTA, checkout). An unsized <svg> has no deterministic
     box — Chrome collapses it to 0x0 in the nowrap .btn flex row (>=640px,
     icon invisible) and inflates it to a ~80px square under the <=639px
     wrap rule (button height doubling to ~105px on phones). */
  var PLUS_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  var EYE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.6"/></svg>';

  /* ================= Product grid ================= */
  function renderProducts() {
    var grid = $("#product-grid");
    if (!grid) return;

    grid.innerHTML = NPH.data.products.map(function (p, i) {
      var badge = p.badge
        ? '<span class="p-badge' + (p.badge === "Lion City" || p.badge === "Bundle Deal" ? " gold" : "") + '">' + esc(p.badge) + "</span>"
        : "";
      return (
        '<article class="p-card reveal" data-tilt data-product="' + esc(p.id) + '" style="--reveal-delay:' + (i % 4) * 80 + 'ms">' +
          '<div class="p-media">' +
            '<div class="p-badges">' + badge + "</div>" +
            '<img src="' + esc(p.img) + '" alt="' + esc(p.name + " " + p.zh) + '" loading="lazy" ' +
              'data-fallback-label="' + esc(p.name.split(" ")[0]) + '" onerror="NPH.ui.imgFail(this)">' +
            '<button type="button" class="p-quickview" data-quickview="' + esc(p.id) + '" ' +
              'aria-label="Quick view ' + esc(p.name) + '">' + EYE_ICON + "</button>" +
          "</div>" +
          '<div class="p-body">' +
            '<h3 class="p-title">' + esc(p.name) + "</h3>" +
            '<div class="p-zh">' + esc(p.zh) + "</div>" +
            '<div class="p-tags"><span class="tag">' + esc(p.weight) + "</span></div>" +
            '<div class="p-foot">' +
              '<div class="p-price"><small>S$</small>' + (p.price / 100).toFixed(2) + "</div>" +
              '<button type="button" class="p-add" data-add="' + esc(p.id) + '" ' +
                'aria-label="Add ' + esc(p.name) + ' to cart">' + PLUS_ICON + '<span class="add-label">Quick Add +</span></button>' +
            "</div>" +
          "</div>" +
        "</article>"
      );
    }).join("");
  }

  /* ================= Quick view modal ================= */
  function bindQuickView() {
    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-quickview]");
      if (!btn) return;
      var p = NPH.data.find(btn.getAttribute("data-quickview"));
      if (!p) return;

      var html =
        '<button type="button" class="modal-close" data-modal-close aria-label="Close quick view">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
        "</button>" +
        '<div class="modal-media">' +
          '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" onerror="NPH.ui.imgFail(this)">' +
        "</div>" +
        '<div class="modal-body">' +
          '<div class="modal-tags">' +
            (p.badge ? '<span class="tag tag-red">' + esc(p.badge) + "</span>" : "") +
            '<span class="tag">' + esc(p.weight) + "</span>" +
            '<span class="tag tag-gold">Charcoal-Grilled</span>' +
          "</div>" +
          "<h3>" + esc(p.name) + "</h3>" +
          '<div class="zh-line">' + esc(p.zh) + "</div>" +
          "<p>" + esc(p.desc) + "</p>" +
          '<div class="modal-price">' + esc(NPH.data.formatPrice(p.price)) + "</div>" +
          '<div class="modal-actions">' +
            '<button type="button" class="btn btn-primary" data-modal-add="' + esc(p.id) + '">' + PLUS_ICON + "Add to Cart</button>" +
            '<button type="button" class="btn btn-glass" data-modal-close>Keep Browsing</button>' +
          "</div>" +
        "</div>";

      NPH.ui.openModal(html);
    });

    document.addEventListener("click", function (e) {
      var add = e.target.closest("[data-modal-add]");
      if (!add) return;
      var id = add.getAttribute("data-modal-add");
      if (NPH.cart.add(id, 1)) {
        var p = NPH.data.find(id);
        NPH.ui.toast(esc(p.name) + " added to cart");
        NPH.ui.closeModal();
        NPH.cart.open();
      }
    });
  }

  /* ================= Quick add buttons ================= */
  function bindQuickAdd() {
    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-add]");
      if (!btn) return;
      var id = btn.getAttribute("data-add");
      if (!NPH.cart.add(id, 1)) return;

      btn.classList.add("added");
      window.setTimeout(function () { btn.classList.remove("added"); }, 900);

      var p = NPH.data.find(id);
      NPH.ui.toast(esc(p.name) + " added to cart");
    });
  }

  /* ================= Bundle showcase + flavor selector ================= */
  var bundleState = { bundle: NPH.data.bundles[0].id, flavor: "tender" };

  function renderBundles() {
    var picker = $("#bundle-picker");
    var preview = $("#bundle-preview");
    if (!picker || !preview) return;

    function renderPicker() {
      picker.innerHTML = NPH.data.bundles.map(function (b) {
        return (
          '<button type="button" class="bundle-option reveal" data-bundle="' + esc(b.id) + '" ' +
            'aria-pressed="' + (b.id === bundleState.bundle ? "true" : "false") + '">' +
            '<img src="' + esc(b.img) + '" alt="' + esc(b.name) + '" loading="lazy" onerror="NPH.ui.imgFail(this)">' +
            '<span>' +
              '<span class="b-name">' + esc(b.name) + "</span><br>" +
              '<span class="b-zh">' + esc(b.zh) + "</span>" +
              '<span class="b-desc">' + esc(b.tagline) + "</span>" +
            "</span>" +
            '<span class="b-price">' + esc(NPH.data.formatPrice(b.price)) + "</span>" +
          "</button>"
        );
      }).join("");
    }

    function flavorChips() {
      return NPH.data.flavors.map(function (f) {
        return (
          '<button type="button" class="tag' + (f.id === bundleState.flavor ? " tag-gold" : "") + '" ' +
            'data-flavor="' + esc(f.id) + '" aria-pressed="' + (f.id === bundleState.flavor) + '" ' +
            'style="cursor:pointer;font-size:0.72rem;">' + esc(f.name) + " · " + esc(f.zh) + "</button>"
        );
      }).join("");
    }

    function renderPreview() {
      var b = NPH.data.bundles.filter(function (x) { return x.id === bundleState.bundle; })[0];
      var f = NPH.data.flavors.filter(function (x) { return x.id === bundleState.flavor; })[0];
      if (!b) return;

      preview.innerHTML =
        '<div class="bundle-media">' +
          '<span class="ribbon">' + esc(b.ribbon) + "</span>" +
          '<img id="bundle-img" src="' + esc(b.img) + '" alt="' + esc(b.name) + ' gift set" onerror="NPH.ui.imgFail(this)">' +
        "</div>" +
        '<div class="bundle-info">' +
          "<h3>" + esc(b.name) + "</h3>" +
          '<div class="zh-line">' + esc(b.zh) + " — " + esc(f.name) + " " + esc(f.zh) + " profile</div>" +
          "<p>" + esc(b.desc) + " Choose your bak kwa profile below; the box is assembled the same day.</p>" +
          '<div class="bundle-includes">' +
            b.includes.map(function (inc) { return '<span class="tag">' + esc(inc) + "</span>"; }).join("") +
          "</div>" +
          '<div class="eyebrow" style="margin-bottom:0.6rem;">Choose flavour profile</div>' +
          '<div class="bundle-includes" id="flavor-chips">' + flavorChips() + "</div>" +
        "</div>" +
        '<div class="bundle-buy">' +
          '<div class="bundle-price"><span>' + esc(b.name) + " · " + esc(f.name) + "</span><b>" + esc(NPH.data.formatPrice(b.price)) + "</b></div>" +
          '<button type="button" class="btn btn-primary" data-bundle-add>' + PLUS_ICON + "Add Gift Box to Cart</button>" +
        "</div>";
    }

    renderPicker();
    renderPreview();

    picker.addEventListener("click", function (e) {
      var opt = e.target.closest("[data-bundle]");
      if (!opt) return;
      bundleState.bundle = opt.getAttribute("data-bundle");
      $all("[data-bundle]", picker).forEach(function (o) {
        o.setAttribute("aria-pressed", o === opt ? "true" : "false");
      });
      var img = $("#bundle-img");
      if (img) {
        img.classList.add("swapping");
        window.setTimeout(function () { renderPreview(); }, 180);
      } else {
        renderPreview();
      }
    });

    preview.addEventListener("click", function (e) {
      var chip = e.target.closest("[data-flavor]");
      if (chip) {
        bundleState.flavor = chip.getAttribute("data-flavor");
        renderPreview();
        return;
      }
      var addBtn = e.target.closest("[data-bundle-add]");
      if (addBtn) {
        var id = bundleState.bundle + "::" + bundleState.flavor;
        if (NPH.cart.add(id, 1)) {
          var b = NPH.data.bundles.filter(function (x) { return x.id === bundleState.bundle; })[0];
          var f = NPH.data.flavors.filter(function (x) { return x.id === bundleState.flavor; })[0];
          NPH.ui.toast(esc(b.name) + " (" + esc(f.name) + ") added to cart");
          NPH.cart.open();
        }
      }
    });
  }

  /* ================= Reviews ================= */
  function renderReviews() {
    var track = $("#review-track");
    if (!track) return;
    var star = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.6 0.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-0.9z"/></svg>';
    var check = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l2.4 2 3.1-.3 1 3 2.8 1.4-1 3 1 3-2.8 1.4-1 3-3.1-.3-2.4 2-2.4-2-3.1.3-1-3L2.7 17.9l1-3-1-3 2.8-1.4 1-3 3.1.3zM9.7 15.5l7-7-1.4-1.5-5.6 5.6-2.5-2.5-1.4 1.5z"/></svg>';

    track.innerHTML = NPH.data.reviews.map(function (r, i) {
      var initials = r.name.split(" ").map(function (w) { return w[0]; }).join("").slice(0, 2).toUpperCase();
      return (
        '<article class="review-card reveal" style="--reveal-delay:' + i * 60 + 'ms">' +
          '<div class="review-stars" aria-label="' + r.stars + ' out of 5 stars">' + star.repeat(r.stars) + "</div>" +
          '<p class="review-quote">"' + r.quote + '"</p>' +
          '<div class="review-who">' +
            '<span class="review-ava" aria-hidden="true">' + esc(initials) + "</span>" +
            "<span><b>" + esc(r.name) + "</b>" +
            '<span class="verified">' + check + " Verified</span> · " + esc(r.meta) + "</span>" +
          "</div>" +
        "</article>"
      );
    }).join("");
  }

  /* ================= Timeline ================= */
  function renderTimeline() {
    var wrap = $("#timeline-stages");
    if (!wrap) return;
    wrap.innerHTML = NPH.data.stages.map(function (s, i) {
      return (
        '<div class="stage reveal" style="--reveal-delay:' + i * 90 + 'ms">' +
          '<div class="stage-node" aria-hidden="true">' + esc(s.num) + "</div>" +
          '<div class="stage-card">' +
            "<h3>" + esc(s.title) + "</h3>" +
            '<div class="zh">' + esc(s.zh) + "</div>" +
            "<p>" + esc(s.body) + "</p>" +
            '<span class="stage-temp">' +
              '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 2c1 4-4 6-4 10a4 4 0 0 0 8 0c0-4-3-6-4-10z"/></svg>' +
              esc(s.temp) +
            "</span>" +
          "</div>" +
        "</div>"
      );
    }).join("");
  }

  /* ================= FAQ ================= */
  function renderFAQ() {
    var wrap = $("#faq-list");
    if (!wrap) return;
    wrap.innerHTML = NPH.data.faqs.map(function (f, i) {
      return (
        '<details class="faq-item reveal" style="--reveal-delay:' + i * 50 + 'ms"' + (i === 0 ? " open" : "") + ">" +
          "<summary>" + esc(f.q) + '<span class="faq-icon" aria-hidden="true">+</span></summary>' +
          '<div class="faq-answer">' + esc(f.a) + "</div>" +
        "</details>"
      );
    }).join("");
  }

  /* ================= Partner marquee ================= */
  function renderPartners() {
    var track = $("#partner-track");
    if (!track) return;
    track.innerHTML = NPH.data.partners.map(function (p) {
      return '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" loading="lazy" onerror="NPH.ui.imgFail(this)">';
    }).join("");
  }

  /* ================= Footer marketplace badges ================= */
  function renderFooterBadges() {
    var wrap = $("#footer-badges");
    if (!wrap) return;
    wrap.innerHTML = NPH.data.partners.map(function (p) {
      return '<a href="#contact" aria-label="Find us on ' + esc(p.name) + '" title="' + esc(p.name) + '">' +
        '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" loading="lazy" onerror="NPH.ui.imgFail(this)"></a>';
    }).join("");
  }

  /* ================= Boot ================= */
  function boot() {
    renderProducts();
    renderBundles();
    renderReviews();
    renderTimeline();
    renderFAQ();
    renderPartners();
    renderFooterBadges();

    NPH.cart.init();
    NPH.ui.init();
    NPH.ui.initReveal();       // re-run after dynamic render
    bindQuickView();
    bindQuickAdd();

    // "Build a Gift Box" hero CTA → bundle section
    var giftCta = document.getElementById("cta-giftbox");
    if (giftCta) {
      giftCta.addEventListener("click", function () {
        var target = document.getElementById("bundles");
        if (target) {
          var top = target.getBoundingClientRect().top + window.scrollY - 90;
          window.scrollTo({ top: top, behavior: "smooth" });
        }
      });
    }

    document.body.classList.add("ready");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  return { boot: boot };
})();
