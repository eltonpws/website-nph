/* ============================================================
   ui.js — motion & interaction primitives (vanilla, offline)
   Reveal · 3D tilt · ember canvas · marquee · timeline ·
   carousel · modal · toast · SVG image fallbacks
   ============================================================ */
window.NPH = window.NPH || {};

NPH.ui = (function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ============ SVG fallback placeholder (D6) ============ */
  /* Crimson monogram tile so cards stay sharp offline even if
     a source asset is missing. Generated as a data URI.        */
  function placeholderSVG(label) {
    var text = String(label || "NPH").slice(0, 3).toUpperCase();
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">' +
        '<defs>' +
          '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0" stop-color="#C21732"/><stop offset="0.55" stop-color="#A51229"/><stop offset="1" stop-color="#8E0E21"/>' +
          "</linearGradient>" +
          '<radialGradient id="r" cx="0.7" cy="0.2" r="0.9">' +
            '<stop offset="0" stop-color="#C8102E" stop-opacity="0.5"/><stop offset="1" stop-color="#C8102E" stop-opacity="0"/>' +
          "</radialGradient>" +
        "</defs>" +
        '<rect width="600" height="600" fill="url(#g)"/>' +
        '<rect width="600" height="600" fill="url(#r)"/>' +
        '<circle cx="300" cy="270" r="120" fill="none" stroke="#D4AF37" stroke-opacity="0.55" stroke-width="2"/>' +
        '<circle cx="300" cy="270" r="104" fill="none" stroke="#FF2A4B" stroke-opacity="0.4" stroke-width="1" stroke-dasharray="4 7"/>' +
        '<text x="300" y="292" text-anchor="middle" font-family="Arial, sans-serif" font-size="64" font-weight="800" fill="#F0D77B">' + text + "</text>" +
        '<text x="300" y="452" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" letter-spacing="6" fill="#F8F5F5" fill-opacity="0.55">NEW PENG HIANG</text>' +
      "</svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  /* Global img error hook: swap to placeholder, keep layout sharp. */
  function imgFail(img) {
    if (img.dataset.fallbackApplied) return;
    img.dataset.fallbackApplied = "1";
    var label = img.getAttribute("data-fallback-label") ||
                (img.alt || "").split(/[\s·,]+/)[0] || "NPH";
    img.src = placeholderSVG(label);
    img.style.objectFit = "cover";
  }

  /* ============ Scroll reveal (IntersectionObserver) ============ */
  function initReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || reducedMotion) {
      els.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  /* Stagger helper: set --reveal-delay on grouped children */
  function stagger(selector, step) {
    document.querySelectorAll(selector).forEach(function (el, i) {
      el.style.setProperty("--reveal-delay", (i * (step || 70)) + "ms");
    });
  }

  /* ============ 3D card tilt physics ============ */
  function initTilt() {
    if (reducedMotion || !window.matchMedia("(hover: hover)").matches) return;
    document.querySelectorAll("[data-tilt]").forEach(function (card) {
      var raf = null;
      var rect = null;

      function onMove(e) {
        if (!rect) rect = card.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width - 0.5;   // -0.5..0.5
        var y = (e.clientY - rect.top) / rect.height - 0.5;
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = null;
          card.style.transform =
            "perspective(900px) rotateX(" + (-y * 7).toFixed(2) + "deg)" +
            " rotateY(" + (x * 9).toFixed(2) + "deg) translateY(-4px)";
        });
      }
      function onLeave() {
        rect = null;
        card.style.transform = "";
      }
      card.addEventListener("pointerenter", function () { rect = card.getBoundingClientRect(); });
      card.addEventListener("pointermove", onMove);
      card.addEventListener("pointerleave", onLeave);
    });
  }

  /* ============ Ember particle canvas (hero) ============ */
  function initEmbers() {
    var canvas = document.getElementById("ember-canvas");
    if (!canvas || reducedMotion) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, particles = [], running = true, rafId = null;

    function resize() {
      var r = canvas.parentElement.getBoundingClientRect();
      W = Math.max(1, Math.floor(r.width));
      H = Math.max(1, Math.floor(r.height));
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawn(initial) {
      return {
        x: Math.random() * W,
        y: initial ? Math.random() * H : H + 12,
        r: 0.8 + Math.random() * 2.6,
        vy: -(0.25 + Math.random() * 0.85),
        vx: (Math.random() - 0.5) * 0.35,
        life: 0,
        maxLife: 420 + Math.random() * 480,
        hue: Math.random() < 0.42 ? "gold" : "scarlet",
        wob: Math.random() * Math.PI * 2,
        wobSpeed: 0.008 + Math.random() * 0.02
      };
    }

    function seed() {
      var target = Math.min(46, Math.floor(W / 26));
      particles = [];
      for (var i = 0; i < target; i++) particles.push(spawn(true));
    }

    function tick() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.life++;
        p.wob += p.wobSpeed;
        p.x += p.vx + Math.sin(p.wob) * 0.35;
        p.y += p.vy;
        var t = p.life / p.maxLife;
        if (t >= 1 || p.y < -14) { particles[i] = spawn(false); continue; }
        var alpha = t < 0.15 ? t / 0.15 : (t > 0.75 ? (1 - t) / 0.25 : 1);
        alpha *= 0.85;
        var core = p.hue === "gold" ? "240,215,123" : "255,42,75";
        var grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        grad.addColorStop(0, "rgba(" + core + "," + (alpha).toFixed(3) + ")");
        grad.addColorStop(0.4, "rgba(" + core + "," + (alpha * 0.45).toFixed(3) + ")");
        grad.addColorStop(1, "rgba(" + core + ",0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
        ctx.fill();
        // bright core
        ctx.fillStyle = "rgba(255,244,214," + (alpha * 0.9).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(tick);
    }

    resize();
    seed();
    tick();

    var resizeTimer;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () { resize(); seed(); }, 180);
    });

    // pause when hero off-screen or tab hidden
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        var vis = entries[0].isIntersecting;
        if (vis && !running) { running = true; tick(); }
        else if (!vis && running) { running = false; if (rafId) cancelAnimationFrame(rafId); }
      }, { threshold: 0.02 }).observe(canvas);
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { running = false; if (rafId) cancelAnimationFrame(rafId); }
      else if (!running) { running = true; tick(); }
    });
  }

  /* ============ Marquee (duplicate track for seamless loop) ============ */
  function initMarquee() {
    document.querySelectorAll("[data-marquee]").forEach(function (track) {
      if (track.dataset.duplicated) return;
      track.dataset.duplicated = "1";
      track.innerHTML += track.innerHTML; // duplicate for -50% loop
      // mark clones aria-hidden
      var half = track.children.length / 2;
      for (var i = half; i < track.children.length; i++) {
        track.children[i].setAttribute("aria-hidden", "true");
      }
    });
  }

  /* ============ Heritage timeline ============ */
  function initTimeline() {
    var timeline = document.getElementById("timeline");
    if (!timeline) return;
    var fill = timeline.querySelector(".rail-fill");
    var stages = Array.prototype.slice.call(timeline.querySelectorAll(".stage"));
    if (!stages.length) return;

    function update() {
      var rail = timeline.querySelector(".timeline-rail");
      if (!rail || !fill) return;
      var railRect = rail.getBoundingClientRect();
      var mid = window.innerHeight * 0.55;
      var progress = (mid - railRect.top) / railRect.height;
      progress = Math.max(0, Math.min(1, progress));
      fill.style.height = (progress * 100).toFixed(2) + "%";

      var activeIdx = -1;
      stages.forEach(function (s, i) {
        var r = s.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.62) activeIdx = i;
        s.classList.toggle("active", i <= activeIdx);
      });
    }

    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { update(); ticking = false; });
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ============ Review carousel ============ */
  function initCarousel() {
    var viewport = document.getElementById("review-viewport");
    var track = document.getElementById("review-track");
    if (!viewport || !track) return;

    var index = 0;
    var dotsWrap = document.getElementById("review-dots");
    var cards = track.children.length;

    function perView() {
      var w = window.innerWidth;
      if (w < 640) return 1;
      if (w <= 1200) return 2;   // matches CSS max-width:1200px breakpoint exactly
      return 3;
    }
    function maxIndex() { return Math.max(0, cards - perView()); }

    function buildDots() {
      if (!dotsWrap) return;
      dotsWrap.innerHTML = "";
      for (var i = 0; i <= maxIndex(); i++) {
        (function (i) {
          var b = document.createElement("button");
          b.type = "button";
          b.setAttribute("aria-label", "Go to review slide " + (i + 1));
          b.addEventListener("click", function () { go(i); });
          dotsWrap.appendChild(b);
        })(i);
      }
    }

    function go(i) {
      index = Math.max(0, Math.min(maxIndex(), i));
      var card = track.children[0];
      if (!card) return;
      var step = card.getBoundingClientRect().width +
                 parseFloat(getComputedStyle(card).marginRight || 0);
      track.style.transform = "translateX(" + (-index * step) + "px)";
      if (dotsWrap) {
        Array.prototype.forEach.call(dotsWrap.children, function (d, di) {
          d.classList.toggle("active", di === index);
        });
      }
    }

    document.getElementById("review-prev").addEventListener("click", function () { go(index - 1); });
    document.getElementById("review-next").addEventListener("click", function () { go(index + 1); });

    // touch / drag support
    var startX = null;
    viewport.addEventListener("pointerdown", function (e) { startX = e.clientX; });
    viewport.addEventListener("pointerup", function (e) {
      if (startX === null) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 48) go(index + (dx < 0 ? 1 : -1));
      startX = null;
    });

    var rt;
    window.addEventListener("resize", function () {
      window.clearTimeout(rt);
      rt = window.setTimeout(function () { buildDots(); go(Math.min(index, maxIndex())); }, 160);
    });

    buildDots();
    go(0);
  }

  /* ============ Quick-view modal ============ */
  var modal, modalScrim, lastFocus = null;

  function openModal(html) {
    if (!modal) return;
    lastFocus = document.activeElement;
    var card = modal.querySelector(".modal-card");
    card.innerHTML = html;
    modal.classList.add("open");
    modalScrim.classList.add("open");
    document.body.classList.add("no-scroll");
    var closeBtn = card.querySelector(".modal-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("open");
    modalScrim.classList.remove("open");
    document.body.classList.remove("no-scroll");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function initModal() {
    modal = document.getElementById("quickview-modal");
    modalScrim = document.getElementById("modal-scrim");
    if (!modal || !modalScrim) return;
    modalScrim.addEventListener("click", closeModal);
    modal.addEventListener("click", function (e) {
      if (e.target.closest("[data-modal-close]")) closeModal();
    });
  }

  /* ============ Toast ============ */
  function toast(msg, icon) {
    var stack = document.getElementById("toast-stack");
    if (!stack) return;
    var el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    el.innerHTML =
      (icon || '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg>') +
      "<span>" + msg + "</span>";
    stack.appendChild(el);
    window.setTimeout(function () {
      el.classList.add("out");
      window.setTimeout(function () { el.remove(); }, 320);
    }, 2600);
  }

  /* ============ Nav behaviour ============ */
  function initNav() {
    var pill = document.querySelector(".nav-pill");
    var burger = document.getElementById("nav-burger");
    var mobile = document.getElementById("nav-mobile");

    function onScroll() {
      if (!pill) return;
      pill.classList.toggle("scrolled", window.scrollY > 24);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (burger && mobile) {
      burger.addEventListener("click", function () {
        var open = mobile.classList.toggle("open");
        burger.setAttribute("aria-expanded", open ? "true" : "false");
      });
      mobile.addEventListener("click", function (e) {
        if (e.target.closest("a")) {
          mobile.classList.remove("open");
          burger.setAttribute("aria-expanded", "false");
        }
      });
    }

    // active link highlight via section observers
    var sections = ["shop", "craft", "corporate", "faq", "contact"].map(function (id) {
      return document.getElementById(id);
    }).filter(Boolean);
    if ("IntersectionObserver" in window && sections.length) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          document.querySelectorAll(".nav-links a").forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id);
          });
        });
      }, { rootMargin: "-38% 0px -55% 0px" });
      sections.forEach(function (s) { spy.observe(s); });
    }
  }

  /* ============ Smooth anchor offset (fallback for older browsers) ============ */
  function initAnchors() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href").slice(1);
      if (!id) return;
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: top, behavior: reducedMotion ? "auto" : "smooth" });
    });
  }

  function init() {
    initReveal();
    initTilt();
    initEmbers();
    initMarquee();
    initTimeline();
    initCarousel();
    initModal();
    initNav();
    initAnchors();
  }

  return {
    init: init,
    initReveal: initReveal,
    stagger: stagger,
    placeholderSVG: placeholderSVG,
    imgFail: imgFail,
    openModal: openModal,
    closeModal: closeModal,
    toast: toast
  };
})();
