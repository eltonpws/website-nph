/* ============================================================
   cart.js — cart state: localStorage persistence + pub/sub
   Line items: { id, qty } where id may be composite
   ("bundle-fortune-blossom::pineapple"). Prices in cents.
   ============================================================ */
window.NPH = window.NPH || {};

NPH.cart = (function () {
  "use strict";

  var KEY = "nph_cart_v1";
  var MAX_QTY = 99;

  /* ---------- storage (safe in private mode) ---------- */
  var memoryFallback = null;

  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(function (it) { return it && typeof it.id === "string"; })
        .map(function (it) {
          return { id: it.id, qty: Math.min(MAX_QTY, Math.max(1, parseInt(it.qty, 10) || 1)) };
        });
    } catch (e) {
      return memoryFallback || [];
    }
  }

  function save(items) {
    memoryFallback = items;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(items));
    } catch (e) { /* private mode — in-memory fallback already set */ }
  }

  /* ---------- pub/sub ---------- */
  var listeners = [];
  function on(fn) { listeners.push(fn); }
  function emit() {
    var snapshot = count();
    listeners.forEach(function (fn) { fn(items, snapshot); });
  }

  /* ---------- state ---------- */
  var items = load();

  function count() {
    return items.reduce(function (n, it) { return n + it.qty; }, 0);
  }

  function subtotalCents() {
    return items.reduce(function (sum, it) {
      var p = NPH.data.find(it.id);
      return p ? sum + p.price * it.qty : sum;
    }, 0);
  }

  /* ---------- mutations ---------- */
  function add(id, qty) {
    qty = qty || 1;
    if (!NPH.data.find(id)) return false;
    var existing = null;
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) { existing = items[i]; break; }
    }
    if (existing) {
      existing.qty = Math.min(MAX_QTY, existing.qty + qty);
    } else {
      items.push({ id: id, qty: Math.min(MAX_QTY, qty) });
    }
    save(items);
    emit();
    return true;
  }

  function setQty(id, qty) {
    qty = Math.min(MAX_QTY, Math.max(0, parseInt(qty, 10) || 0));
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) {
        if (qty === 0) items.splice(i, 1);
        else items[i].qty = qty;
        break;
      }
    }
    save(items);
    emit();
  }

  function remove(id) {
    items = items.filter(function (it) { return it.id !== id; });
    save(items);
    emit();
  }

  function clear() {
    items = [];
    save(items);
    emit();
  }

  /* ---------- drawer UI ---------- */
  var drawer, scrim, itemsEl, subtotalEl, countEls;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function displayName(id) {
    var p = NPH.data.find(id);
    if (!p) return id;
    var flavor = id.split("::")[1];
    if (flavor) {
      var f = NPH.data.flavors.filter(function (x) { return x.id === flavor; })[0];
      if (f) return p.name + " — " + f.name;
    }
    return p.name;
  }

  function renderDrawer() {
    if (!itemsEl) return;
    if (!items.length) {
      itemsEl.innerHTML =
        '<div class="cart-empty">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">' +
            '<path d="M6 7h12l1.5 13.5a1 1 0 0 1-1 1.1H5.5a1 1 0 0 1-1-1.1L6 7Z"/>' +
            '<path d="M9 9V6a3 3 0 0 1 6 0v3"/>' +
          '</svg>' +
          '<b>Your cart is empty</b>' +
          '<span>Our charcoal-grilled bak kwa awaits.</span>' +
          '<button class="btn btn-glass" data-close-drawer>Browse the Signature Collection</button>' +
        '</div>';
      return;
    }

    itemsEl.innerHTML = items.map(function (it) {
      var p = NPH.data.find(it.id);
      if (!p) return "";
      var zh = p.zh ? '<div class="ci-zh">' + esc(p.zh) + "</div>" : "";
      var flavor = it.id.split("::")[1];
      var flavorTag = "";
      if (flavor) {
        var f = NPH.data.flavors.filter(function (x) { return x.id === flavor; })[0];
        if (f) flavorTag = ' <span class="tag tag-gold" style="font-size:0.6rem;padding:0.15em 0.5em;">' + esc(f.name) + "</span>";
      }
      return (
        '<article class="cart-item" data-id="' + esc(it.id) + '">' +
          '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" loading="lazy" onerror="NPH.ui.imgFail(this)">' +
          '<div>' +
            '<div class="ci-name">' + esc(displayName(it.id)) + flavorTag + "</div>" +
            zh +
            '<div class="ci-price">' + esc(NPH.data.formatPrice(p.price)) + " each" + (p.weight ? " · " + esc(p.weight) : "") + "</div>" +
          "</div>" +
          '<div class="ci-controls">' +
            '<div class="qty-stepper" role="group" aria-label="Quantity for ' + esc(p.name) + '">' +
              '<button type="button" data-dec aria-label="Decrease quantity">−</button>' +
              "<output>" + it.qty + "</output>" +
              '<button type="button" data-inc aria-label="Increase quantity">+</button>' +
            "</div>" +
            '<div class="ci-line-total">' + esc(NPH.data.formatPrice(p.price * it.qty)) + "</div>" +
            '<button type="button" class="ci-remove" data-remove>Remove</button>' +
          "</div>" +
        "</article>"
      );
    }).join("");

    if (subtotalEl) subtotalEl.textContent = NPH.data.formatPrice(subtotalCents());
  }

  function syncBadges(total) {
    countEls.forEach(function (el) {
      el.textContent = total;
      el.classList.remove("pop");
      // force reflow so the pop animation can replay
      void el.offsetWidth;
      el.classList.add("pop");
      window.setTimeout(function () { el.classList.remove("pop"); }, 220);
    });
  }

  /* ---------- open / close ---------- */
  function open() {
    if (!drawer) return;
    drawer.classList.add("open");
    if (scrim) scrim.classList.add("open");
    document.body.classList.add("no-scroll");
    drawer.setAttribute("aria-hidden", "false");
    var closeBtn = drawer.querySelector(".cart-close");
    if (closeBtn) closeBtn.focus();
  }

  function close() {
    if (!drawer) return;
    drawer.classList.remove("open");
    if (scrim) scrim.classList.remove("open");
    document.body.classList.remove("no-scroll");
    drawer.setAttribute("aria-hidden", "true");
  }

  function isOpen() { return drawer && drawer.classList.contains("open"); }

  /* ---------- wiring ---------- */
  function init() {
    drawer = document.getElementById("cart-drawer");
    scrim = document.getElementById("drawer-scrim");
    itemsEl = document.getElementById("cart-items");
    subtotalEl = document.getElementById("cart-subtotal");
    countEls = Array.prototype.slice.call(document.querySelectorAll("[data-cart-count]"));

    // trigger buttons
    document.querySelectorAll("[data-cart-open]").forEach(function (btn) {
      btn.addEventListener("click", function (e) { e.preventDefault(); open(); });
    });

    if (drawer) {
      drawer.addEventListener("click", function (e) {
        var t = e.target;

        if (t.closest("[data-close-drawer]")) { close(); return; }

        var itemEl = t.closest(".cart-item");
        if (itemEl) {
          var id = itemEl.getAttribute("data-id");
          var it = items.filter(function (x) { return x.id === id; })[0];
          if (!it) return;

          if (t.closest("[data-inc]")) { setQty(id, it.qty + 1); return; }
          if (t.closest("[data-dec]")) { setQty(id, it.qty - 1); return; }
          if (t.closest("[data-remove]")) {
            itemEl.classList.add("removing");
            var self = itemEl;
            window.setTimeout(function () { remove(id); }, 240);
            return;
          }
        }
      });
    }

    if (scrim) scrim.addEventListener("click", close);

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (isOpen()) close();
        if (NPH.ui && NPH.ui.closeModal) NPH.ui.closeModal();
      }
    });

    // react to state changes
    on(function (its, total) {
      renderDrawer();
      syncBadges(total);
    });

    renderDrawer();
    syncBadges(count());
  }

  return {
    init: init,
    add: add,
    remove: remove,
    setQty: setQty,
    clear: clear,
    count: count,
    subtotalCents: subtotalCents,
    open: open,
    close: close,
    isOpen: isOpen,
    on: on
  };
})();
