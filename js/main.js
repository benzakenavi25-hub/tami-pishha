(function () {
  "use strict";

  var C = window.SITE_CONFIG;
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b === undefined ? 1 : b, Math.max(a || 0, v)); };
  var smooth = function (t) { return t * t * (3 - 2 * t); };
  var backOut = function (t) { var c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  var pad2 = function (n) { return String(n).padStart(2, "0"); };
  var VH = window.innerHeight; // refreshed in measureAll(), never read per frame

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }
  function wa(text) { return "https://wa.me/" + C.contact.whatsapp + "?text=" + encodeURIComponent(text); }
  // A missing fact renders as a dashed "X" pill
  function val(v) { return v == null || v === "" ? '<span class="x" title="פרט שעוד צריך להשלים">X</span>' : esc(v); }
  var PH_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="1.5"/><circle cx="12" cy="12" r="3.2"/><path d="M8.5 5.5l1.2-2h4.6l1.2 2"/></svg>';
  function ph(text) {
    return '<div class="ph" role="img" aria-label="' + esc("צריך להוסיף: " + text) + '">' + PH_ICON +
      "<b>צריך להוסיף:</b><span>" + esc(text) + "</span></div>";
  }
  function waLink(cta, cls) {
    return '<a class="' + cls + '" href="' + wa(cta.wa) + '" target="_blank" rel="noopener">' + esc(cta.label) + "</a>";
  }
  function docTop(el) { return el.getBoundingClientRect().top + window.scrollY; }

  // <picture> with WebP + JPG fallback; `small` is an extra narrow copy (name-480.*)
  function pic(item, opts) {
    opts = opts || {};
    if (!item || item.ph || !item.src) return ph((item && item.ph) || "תמונה");
    var b = item.src;
    var set = function (ext) { return (item.small ? b + "-" + item.small + ext + " " + item.small + "w, " : "") + b + ext + " " + item.w + "w"; };
    var sizes = opts.sizes || "(min-width: 960px) 30vw, 60vw";
    return '<picture><source type="image/webp" srcset="' + set(".webp") + '" sizes="' + sizes + '">' +
      '<img class="fill" src="' + b + '.jpg" srcset="' + set(".jpg") + '" sizes="' + sizes + '" width="' + item.w + '" height="' + item.h + '"' +
      ' alt="' + esc(item.alt || "") + '"' + (opts.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async"' +
      (item.pos ? ' style="--pos:' + item.pos + '"' : "") + ' data-ph="' + esc(item.alt || "תמונה") + '"></picture>';
  }
  // Never fail: a broken image becomes its placeholder
  function guardMedia() {
    $$("img[data-ph]").forEach(function (img) {
      img.addEventListener("error", function () {
        var host = img.closest("picture") || img;
        host.outerHTML = ph(img.getAttribute("data-ph"));
      }, { once: true });
    });
  }

  /* Section head: a strand segment, then the label + title with the 7-strand split behind them */
  function head(s, id, sub) {
    return '<div class="seg" aria-hidden="true"><i></i></div>' +
      '<header class="sh"><svg class="strands" aria-hidden="true" focusable="false" preserveAspectRatio="none"></svg>' +
      '<span class="caps">' + esc(s.label) + '</span><h2 class="h2" id="' + id + '-title">' + esc(s.title) + "</h2>" +
      (sub ? '<p class="sh-sub">' + esc(sub) + "</p>" : "") + "</header>";
  }
  function arrows(label) {
    var chev = function (d) { return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' + d + '"/></svg>'; };
    return '<div class="arrows"><button type="button" class="prev" aria-label="' + label + ' הקודמים">' + chev("M6 3l5 5-5 5") + "</button>" +
      '<button type="button" class="next" aria-label="' + label + ' הבאים">' + chev("M10 3L5 8l5 5") + "</button></div>";
  }

  /* ---------- render ---------- */
  function renderChrome() {
    $("#drawer-list").innerHTML = C.nav.map(function (n, i) {
      return '<li style="--i:' + i + '"><a href="' + n.href + '">' + esc(n.label) + "</a></li>";
    }).join("");
    $("#hdr-cta").href = wa(C.header.cta.wa);
    var f = $("#wa-float");
    f.href = wa(C.float.wa);
    f.setAttribute("aria-label", C.float.label);
  }

  function renderHero() {
    var h = C.hero;
    var stats = h.stats.map(function (s) {
      return "<li><b>" + val(s.value) + "</b><span>" + esc(s.text) + "</span></li>";
    }).join("");
    $(".hero").innerHTML =
      '<div class="hero-in">' +
        '<div class="hero-label rv"><span class="caps">' + esc(h.label) + '</span><span class="rule" aria-hidden="true"></span></div>' +
        '<div class="hero-oval rv" style="--d:.12s">' +
          '<figure class="oval">' +
            '<div class="oval-ring">' +
              '<div class="before">' + pic(h.before, { eager: true, sizes: "(min-width: 960px) 400px, 62vw" }) + "</div>" +
              '<div class="after">' + pic(h.after, { eager: true, sizes: "(min-width: 960px) 400px, 62vw" }) + "</div>" +
            "</div>" +
            '<div class="iron" aria-hidden="true"></div>' +
          "</figure>" +
          '<span class="caps after-label" aria-hidden="true">' + esc(h.afterLabel) + "</span>" +
        "</div>" +
        '<div class="hero-text">' +
          '<h1 class="rv" id="hero-title" style="--d:.2s">' + esc(h.title) + "</h1>" +
          '<p class="hero-sub rv" style="--d:.3s">' + esc(h.sub) + "</p>" +
          '<ul class="stats rv" style="--d:.38s">' + stats + "</ul>" +
          '<div class="ctas rv" style="--d:.46s">' + waLink(h.primary, "btn") +
            '<a class="link" href="' + h.secondary.href + '">' + esc(h.secondary.label) + "</a></div>" +
        "</div>" +
      "</div>";
  }

  function renderTreatment() {
    var t = C.treatment;
    var media = t.video
      ? '<video class="vid fill" muted playsinline loop preload="none" poster="' + esc(t.video.poster) + '" aria-label="' + esc(t.media.alt) + '">' +
        '<source src="' + esc(t.video.src) + '" type="video/mp4"></video>'
      : pic(t.media, { sizes: "(min-width: 960px) 480px, 64vw" });
    var strips = "";
    for (var i = 0; i < 9; i++) strips += '<span class="strip" style="left:calc(100% / 9 * ' + i + ')"><i></i></span>';
    var steps = t.steps.map(function (s, i) {
      return '<li class="t-fade"><span class="num" aria-hidden="true">' + pad2(i + 1) + "</span><h3>" + esc(s.title) + "</h3><p>" + esc(s.text) +
        (s.fact ? " " + esc(s.fact.label) + " " + val(C.facts[s.fact.key]) : "") + "</p></li>";
    }).join("");
    $(".treatment").innerHTML = head(t, "treatment") +
      '<div class="pin"><div class="stage">' +
        '<figure class="curtain rect">' + media + '<div aria-hidden="true">' + strips + "</div>" +
          (t.video ? "" : '<figcaption class="reel-note">' + esc(t.note) + "</figcaption>") + "</figure>" +
        '<div class="t-copy"><h3 class="h3 t-fade">' + esc(t.headline) + '</h3><ol class="t-steps">' + steps + "</ol></div>" +
      "</div></div>" +
      '<div class="promise"><p class="rv">' + esc(t.promise).replace(/(\d+%)/, '<span class="en">$1</span>') + "</p></div>";
  }

  function renderLoyalty() {
    var l = C.loyalty;
    var cards = l.reviews.map(function (r) {
      if (r.photo) return '<figure class="rc"><div class="rect">' + pic(r.photo, { sizes: "250px" }) + "</div><figcaption>" + esc(r.caption) + "</figcaption></figure>";
      if (r.text) return '<div class="rc"><blockquote class="rc-text"><q>' + esc(r.text) + "</q><cite>— " + esc(r.by) + "</cite></blockquote></div>";
      return '<div class="rc"><div class="rect">' + ph(r.ph) + "</div></div>";
    }).join("");
    $(".loyalty").innerHTML = head(l, "loyalty") +
      '<div class="wrap sec-body">' +
        '<div class="ring"><svg aria-hidden="true" focusable="false"></svg>' +
          '<div class="ring-copy"><blockquote><p>' + esc(l.quote) + "</p></blockquote><cite>— " + esc(l.by) + "</cite>" +
          '<div class="count" aria-hidden="true"><b>1</b><span class="caps">YEARS</span></div></div>' +
        "</div>" +
        '<div class="reviews"><div class="row-head"><h3 class="row-t">' + esc(l.reviewsLabel) + "</h3>" + arrows("המלצות") + "</div>" +
          '<div class="rail" tabindex="0" role="region" aria-label="' + esc(l.reviewsLabel) + '">' + cards + "</div></div>" +
      "</div>";
  }

  function renderBeads() {
    var b = C.beads;
    var beads = b.steps.map(function () { return '<span class="bead"></span>'; }).join("");
    var steps = b.steps.map(function (s) {
      return '<li><div class="b-in"><h3>' + esc(s.title) + "</h3>" +
        (s.fact ? "<p>" + esc(s.fact.label) + " " + val(C.facts[s.fact.key]) + "</p>" : "") + "</div></li>";
    }).join("");
    $(".beads").innerHTML = head(b, "beads") +
      '<div class="wrap sec-body split">' +
        '<div class="rect media rv">' + pic(b.media) + "</div>" +
        '<div class="b-copy"><h3 class="h3 rv">' + esc(b.headline) + "</h3>" +
          '<div class="b-steps"><span class="b-strand" aria-hidden="true"></span><span aria-hidden="true">' + beads + "</span><ol>" + steps + "</ol></div>" +
          "<p>" + waLink(b.link, "link") + "</p></div>" +
      "</div>";
  }

  function renderAcademy() {
    var a = C.academy;
    var certs = a.courses.map(function (c, i) {
      return '<article class="cert rv" style="--d:' + i * 0.12 + 's"><div class="cert-in">' +
        '<img src="assets/logo/tp-monogram.png" width="60" height="45" alt="" loading="lazy" decoding="async">' +
        '<span class="en">' + esc(c.en) + "</span><h3>" + esc(c.he) + "</h3>" +
        "<dl>" + a.details.map(function (d) { return "<div><dt>" + esc(d) + "</dt><dd>" + val(null) + "</dd></div>"; }).join("") + "</dl>" +
        waLink({ label: a.cta, wa: a.waTemplate.replace("{course}", c.he) }, "link") +
        '</div><span class="foil" aria-hidden="true"></span></article>';
    }).join("");
    $(".academy").innerHTML = head(a, "academy", a.sub) +
      '<div class="wrap sec-body"><div class="certs">' + certs + '</div><div class="rect a-media rv">' + pic(a.media) + "</div></div>";
  }

  function renderResults() {
    var r = C.results;
    var panels = r.items.map(function (it, i) {
      return '<div class="panel" style="--i:' + Math.min(i, 9) + '">' + pic(it, { sizes: "(min-width: 960px) 270px, 42vw" }) + "</div>";
    }).join("");
    $(".results").innerHTML = head(r, "results") +
      '<div class="wrap sec-body"><div class="row-head row-head--end">' + arrows("עבודות") + "</div>" +
        '<div class="rail" tabindex="0" role="region" aria-label="' + esc(r.title) + '">' + panels + "</div>" +
        '<p class="r-more"><a class="link" href="' + C.contact.instagram + '" target="_blank" rel="noopener">' + esc(r.more) + "</a></p></div>";
  }

  function renderAbout() {
    var a = C.about;
    $(".about").innerHTML = head(a, "about") +
      '<div class="wrap sec-body about-grid">' +
        '<div class="about-media rv"><figure class="oval"><div class="oval-ring">' + pic(a.portrait, { sizes: "330px" }) + "</div></figure>" +
          '<div class="rect side">' + pic(a.side, { sizes: "160px" }) + "</div></div>" +
        '<div class="letter"><p class="rv">' + esc(a.letter).replace("{years}", val(C.facts.years)) + "</p>" +
          '<svg class="sig" viewBox="0 0 150 64" role="img" aria-label="' + esc(a.signature) + '"><text x="75" y="50" text-anchor="middle">' + esc(a.signature) + "</text></svg></div>" +
      "</div>";
  }

  function renderFaq() {
    var f = C.faq;
    var items = f.items.map(function (it, i) {
      return '<div class="qa"><h3><button type="button" class="qa-b" id="qa-b-' + i + '" aria-expanded="false" aria-controls="qa-p-' + i + '">' +
        "<span>" + esc(it.q) + '</span><span class="plus" aria-hidden="true"></span></button></h3>' +
        '<div class="qa-p" id="qa-p-' + i + '" role="region" aria-labelledby="qa-b-' + i + '"><div><p>' + val(it.a) + "</p></div></div></div>";
    }).join("");
    $(".faq").innerHTML = head(f, "faq") + '<div class="wrap sec-body"><div class="qa-list">' + items + "</div></div>";
  }

  function renderBooking() {
    var b = C.booking, c = C.contact;
    var ext = function (href, text) { return '<a href="' + href + '" target="_blank" rel="noopener">' + esc(text) + "</a>"; };
    var info = [
      ["PHONE", '<a href="tel:' + c.phoneIntl + '" dir="ltr">' + esc(c.phone) + "</a>"],
      ["ADDRESS", "<span>" + (c.address ? esc(c.address) + ", " : val(null) + " ") + esc(C.brand.city) + "</span>"],
      ["HOURS", "<span>" + val(c.hours) + "</span>"],
      ["INSTAGRAM", ext(c.instagram, "@tamipishha_hair")],
      ["FACEBOOK", ext(c.facebook, C.brand.he)],
      ["WAZE", c.waze ? ext(c.waze, "ניווט לסלון") : "<span>" + val(null) + "</span>"]
    ].map(function (r) { return '<li><span class="caps">' + r[0] + "</span>" + r[1] + "</li>"; }).join("");
    $(".booking").innerHTML = head(b, "booking") +
      '<div class="wrap sec-body"><div class="book-cta rv">' + waLink(b.primary, "btn") + '</div><ul class="info rv">' + info + "</ul></div>";
    $("#ftr").innerHTML = '<div class="seg" aria-hidden="true"><i></i></div><span class="end-bead" aria-hidden="true"></span>' +
      '<img src="assets/logo/tp-monogram.png" width="72" height="54" alt="' + esc(C.brand.he) + '" loading="lazy" decoding="async">' +
      '<span class="caps">' + esc(C.footer.line) + "</span><p>© " + new Date().getFullYear() + " " + esc(C.brand.he) + "</p>";
  }

  /* ---------- the one frame loop ----------
     Effects compute a target from scrollY + cached rects and ease toward it: cur += (target - cur) * k,
     with k corrected for frame time. Nothing in a frame reads layout; rects are cached in measureAll(). */
  var fx = [], running = false, lastT = 0, lastY = -1, NOW = 0, headerFrame = null;

  function track(el, prog, apply, measure) {
    var o = { el: el, top: 0, h: 0, cur: null, last: null };
    o.measure = function () { o.top = docTop(el); o.h = el.offsetHeight; if (measure) measure(o); };
    o.frame = function (y, k) {
      var tgt = reduce ? 1 : prog(y, o);
      var far = o.top > y + VH * 1.6 || o.top + o.h < y - VH * 0.6;
      if (o.cur === null || far || k >= 1) o.cur = tgt;
      else { var d = tgt - o.cur; o.cur = Math.abs(d) < 1e-4 ? tgt : o.cur + d * k; }
      if (o.cur !== o.last) { apply(o.cur, o); o.last = o.cur; }
      return o.cur !== tgt || !!o.busy;
    };
    fx.push(o);
    return o;
  }
  // Progress from the element's top entering at `start` (fraction of VH from the bottom) over `span` px
  function range(y, o, start, span) { return clamp((y + VH * (1 - start) - o.top) / Math.max(1, span)); }

  function loop(t) {
    NOW = t;
    var dt = lastT ? Math.min(64, t - lastT) : 16.67;
    lastT = t;
    var k = reduce ? 1 : 1 - Math.pow(1 - 0.1, dt / 16.67);
    var y = window.scrollY, busy = false;
    headerFrame(y);
    for (var i = 0; i < fx.length; i++) if (fx[i].frame(y, k)) busy = true;
    if (busy || y !== lastY) { lastY = y; requestAnimationFrame(loop); } else running = false;
  }
  function kick() { if (!running) { running = true; lastT = 0; requestAnimationFrame(loop); } }

  /* ---------- header + drawer + floating WhatsApp ---------- */
  function initHeader() {
    var hdr = $("#hdr"), btn = $(".hdr-menu"), drawer = $("#drawer"), float = $("#wa-float");
    var prevY = window.scrollY, hidden = false, open = false;
    var setOpen = function (v, toLink) {
      open = v;
      btn.setAttribute("aria-expanded", String(v));
      btn.setAttribute("aria-label", v ? "סגירת תפריט" : "פתיחת תפריט");
      root.classList.toggle("menu-open", v);
      if (v) {
        drawer.hidden = false;
        hdr.classList.remove("hidden");
        requestAnimationFrame(function () { drawer.classList.add("open"); $("a", drawer).focus({ preventScroll: true }); });
      } else {
        drawer.classList.remove("open");
        setTimeout(function () { if (!open) drawer.hidden = true; }, reduce ? 0 : 450);
        if (!toLink) btn.focus();
      }
    };
    btn.addEventListener("click", function () { setOpen(!open); });
    $$("a", drawer).forEach(function (a) { a.addEventListener("click", function () { setOpen(false, true); }); });
    doc.addEventListener("keydown", function (e) {
      if (!open) return;
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab") {
        var f = [btn].concat($$("a", drawer)), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    hdr.addEventListener("focusin", function () { hdr.classList.remove("hidden"); hidden = false; });

    var heroH = 0;
    headerFrame = function (y) {
      hdr.classList.toggle("scrolled", y > 24);
      var dy = y - prevY;
      if (Math.abs(dy) > 6) {
        var hide = dy > 0 && y > 160 && !open;
        if (hide !== hidden) { hidden = hide; hdr.classList.toggle("hidden", hide); }
        prevY = y;
      }
      float.classList.toggle("show", y > heroH * 0.75);
    };
    return function measure() { heroH = $(".hero").offsetHeight; };
  }

  /* ---------- intro: line → double oval → wordmark (1.4s, tap to skip) ---------- */
  function runIntro(done) {
    var layer = $("#intro");
    if (!root.classList.contains("intro")) { layer.remove(); done(); return; }
    var finished = false, timer;
    var lift = function (fast) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      ["pointerdown", "keydown", "wheel", "touchmove"].forEach(function (t) { window.removeEventListener(t, skip); });
      if (fast) layer.style.transitionDuration = "250ms";
      layer.classList.add("lift");
      done();
      setTimeout(function () { root.classList.remove("intro"); layer.remove(); }, fast ? 260 : 420);
    };
    var skip = function () { lift(true); };
    ["pointerdown", "keydown", "wheel", "touchmove"].forEach(function (t) { window.addEventListener(t, skip, { passive: true }); });
    layer.classList.add("run");
    timer = setTimeout(function () { lift(false); }, 1000);
  }

  /* ---------- reveal ---------- */
  function initReveal() {
    var els = $$(".rv").filter(function (e) { return !e.closest(".hero"); });
    if (!("IntersectionObserver" in window) || reduce) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    els.forEach(function (e) { io.observe(e); });
  }
  // One-shot classes (foil sheen, falling strands, signature)
  function once(sel, cls, threshold) {
    var els = $$(sel);
    if (!("IntersectionObserver" in window) || reduce) { els.forEach(function (e) { e.classList.add(cls); }); return; }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add(cls); io.unobserve(en.target); } });
    }, { threshold: threshold });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- 2 · hero: the iron pass ---------- */
  function initIron() {
    var hero = $(".hero"), ring = $(".hero .oval-ring"), after = $(".hero .after"), iron = $(".hero .iron"), label = $(".after-label");
    var ovalTop = 0, ovalH = 0, R = 1, autoStart = 0, autoP = 0;
    var o = track(hero, function (y, o) {
      if (autoStart) {
        var t = clamp((NOW - autoStart) / 1900);
        autoP = 0.35 * smooth(t);
        o.busy = t < 1;
      }
      var s = clamp(y / R);
      return s > 0 ? Math.max(autoP, 0.35 + 0.65 * s) : autoP;
    }, function (p) {
      after.style.clipPath = "inset(0 0 " + (100 - p * 100).toFixed(2) + "% 0)";
      iron.style.transform = "translateY(" + (p * ovalH).toFixed(1) + "px)";
      iron.style.opacity = (1 - clamp((p - 0.9) / 0.08)).toFixed(3);
      label.style.opacity = clamp((p - 0.93) / 0.07).toFixed(3);
    }, function (o) {
      ovalTop = docTop(ring);
      ovalH = ring.offsetHeight;
      R = Math.max(160, Math.min(o.h * 0.7, ovalTop + ovalH - VH * 0.25));
    });
    o.cur = 0;
    return function start() { if (!reduce) { autoStart = performance.now(); kick(); } };
  }

  /* ---------- 3 · the strand line ---------- */
  function initStrands() {
    $$(".seg").forEach(function (seg) {
      var i = $("i", seg), bead = seg.nextElementSibling && seg.nextElementSibling.classList.contains("end-bead") ? seg.nextElementSibling : null;
      track(seg, function (y, o) { return range(y, o, 0.08, o.h + VH * 0.15); }, function (p) {
        i.style.transform = "scaleY(" + p.toFixed(4) + ")";
        if (bead) bead.style.transform = "scale(" + clamp((p - 0.8) / 0.2).toFixed(3) + ")";
      });
    });
    $$(".sh").forEach(function (sh) {
      var svg = $(".strands", sh), paths = [];
      track(sh, function (y, o) { return range(y, o, 0.08, o.h + VH * 0.3); }, function (p) {
        var off = (1 - p).toFixed(4);
        for (var j = 0; j < paths.length; j++) paths[j].style.strokeDashoffset = off;
      }, function (o) {
        // 7 parallel strands, 6px apart: split from one point, run straight, rejoin below the title
        var H = Math.round(o.h), f = Math.min(56, H * 0.2), d = "";
        for (var j = 0; j < 7; j++) {
          var x = 30 + (j - 3) * 6;
          d += '<path pathLength="1" d="M30 0C30 ' + (f * 0.55).toFixed(1) + " " + x + " " + (f * 0.45).toFixed(1) + " " + x + " " + f.toFixed(1) +
            "V" + (H - f).toFixed(1) + "C" + x + " " + (H - f * 0.45).toFixed(1) + " 30 " + (H - f * 0.55).toFixed(1) + " 30 " + H + '"/>';
        }
        svg.setAttribute("viewBox", "0 0 60 " + H);
        svg.innerHTML = d;
        paths = $$("path", svg);
        o.last = null; // repaint dash offsets onto the new paths
      });
    });
  }

  /* ---------- 4 · treatment: silk curtain ---------- */
  function initCurtain() {
    var pin = $(".treatment .pin");
    var strips = $$(".treatment .strip").map(function (s, i) { return { el: s, line: $("i", s), o: Math.abs(i - 4) }; });
    var media = $(".treatment .curtain .fill");
    var fades = $$(".treatment .t-fade");
    track(pin, function (y, o) { return clamp((y - o.top) / Math.max(1, o.h - VH)); }, function (P) {
      var q = clamp(P / 0.62);
      strips.forEach(function (s) {
        var t = smooth(clamp((q - s.o * 0.11) / 0.56));
        s.el.style.transform = "translateY(" + (t * 101).toFixed(2) + "%)";
        s.line.style.opacity = (1 - clamp(t * 1.6)).toFixed(3);
      });
      if (media) media.style.transform = "scale(" + (1 + 0.06 * P).toFixed(4) + ")";
      var tt = clamp((P - 0.5) / 0.3);
      fades.forEach(function (el, j) {
        var e = smooth(clamp(tt * 1.75 - j * 0.25));
        el.style.opacity = e.toFixed(3);
        el.style.transform = "translateY(" + ((1 - e) * 14).toFixed(1) + "px)";
      });
    });
  }

  /* ---------- 5 · loyalty: 14 rings ---------- */
  function initRing() {
    var ring = $(".loyalty .ring"), svg = $("svg", ring), num = $(".count b", ring);
    var n = C.loyalty.years, ticks = [], mode = "", shown = 0;
    track(ring, function (y, o) { return range(y, o, 0.2, o.h * 0.5 + VH * 0.35); }, function (P) {
      var c = P * n;
      ticks.forEach(function (t, i) {
        var lit = clamp(c - i);
        t.style.opacity = (0.38 + 0.62 * lit).toFixed(3);
        t.style.transform = "scale(" + (1 + 0.55 * Math.sin(Math.PI * lit)).toFixed(3) + ")";
      });
      var v = Math.max(1, Math.min(n, Math.ceil(c - 0.02)));
      if (v !== shown) { shown = v; num.textContent = v; }
    }, function (o) {
      var wide = window.innerWidth >= 720, m = wide ? "w" : "n";
      if (m === mode) return;
      mode = m;
      var W = wide ? 880 : 340, H = wide ? 540 : 440, cx = W / 2, cy = H / 2, rx = cx - 14, ry = cy - 14, out = "";
      out += '<ellipse class="ell" cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '"/>';
      for (var i = 0; i < n; i++) {
        var a = -Math.PI / 2 + (i / n) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        var px = cx + rx * ca, py = cy + ry * sa, nx = ca / rx, ny = sa / ry, nl = Math.hypot(nx, ny), L = 10;
        nx /= nl; ny /= nl;
        out += '<line class="tick" x1="' + (px - nx * L).toFixed(1) + '" y1="' + (py - ny * L).toFixed(1) + '" x2="' + (px + nx * L).toFixed(1) + '" y2="' + (py + ny * L).toFixed(1) + '"/>';
      }
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      svg.innerHTML = out;
      ticks = $$(".tick", svg);
      o.last = null;
    });
  }

  /* ---------- 6 · beads on a strand ---------- */
  function initBeads() {
    var box = $(".beads .b-steps");
    var beads = $$(".bead", box), steps = $$("li", box), ins = $$(".b-in", box), stops = [];
    track(box, function (y, o) { return range(y, o, 0.25, o.h * 0.8 + VH * 0.2); }, function (P) {
      beads.forEach(function (b, i) {
        var t = clamp(P * beads.length - i);
        b.style.transform = "translateY(" + (backOut(t) * stops[i]).toFixed(1) + "px)";
        b.style.opacity = i === 0 ? 1 : clamp(t * 12).toFixed(3);
        var e = clamp((t - 0.82) / 0.18);
        ins[i].style.opacity = e.toFixed(3);
        ins[i].style.transform = "translateX(" + ((e - 1) * 10).toFixed(1) + "px)";
      });
    }, function (o) {
      stops = steps.map(function (li) { return li.offsetTop + Math.min(li.offsetHeight / 2, 34); });
      o.last = null;
    });
  }

  /* ---------- 8 · results: gentle parallax inside each strand ---------- */
  function initParallax() {
    if (reduce) return;
    var rail = $(".results .rail"), imgs = $$(".panel .fill", rail), f = [1, 0.75, 1.1, 0.85];
    track(rail, function (y, o) {
      return clamp((o.top + o.h / 2 - (y + VH / 2)) / (VH / 2 + o.h / 2), -1, 1) * 0.5 + 0.5;
    }, function (p) {
      var v = (p - 0.5) * 2 * 20;
      imgs.forEach(function (img, i) { img.style.transform = "translateY(" + (v * f[i % 4]).toFixed(1) + "px)"; });
    });
  }

  /* ---------- horizontal rails: snap + drag + arrows ---------- */
  function initRail(rail) {
    var wrap = rail.parentNode, prev = $(".prev", wrap), next = $(".next", wrap);
    var rtl = getComputedStyle(rail).direction === "rtl";
    var step = function () { var c = rail.firstElementChild; return c ? c.offsetWidth + 14 : 300; };
    var update = function () {
      if (!prev) return;
      var x = Math.abs(rail.scrollLeft);
      prev.disabled = x < 4;
      next.disabled = x + rail.clientWidth >= rail.scrollWidth - 4;
    };
    if (prev) {
      prev.addEventListener("click", function () { rail.scrollBy({ left: (rtl ? 1 : -1) * step(), behavior: reduce ? "auto" : "smooth" }); });
      next.addEventListener("click", function () { rail.scrollBy({ left: (rtl ? -1 : 1) * step(), behavior: reduce ? "auto" : "smooth" }); });
    }
    rail.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
    // Mouse drag (touch scrolls natively)
    var x0 = 0, s0 = 0, down = false, moved = false;
    rail.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; moved = false; x0 = e.clientX; s0 = rail.scrollLeft;
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - x0;
      if (!moved && Math.abs(dx) > 5) { moved = true; rail.classList.add("dragging"); }
      if (moved) rail.scrollLeft = s0 - dx;
    }, { passive: true });
    window.addEventListener("pointerup", function () {
      if (!down) return;
      down = false;
      if (moved) rail.classList.remove("dragging");
    });
    rail.addEventListener("click", function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    rail.addEventListener("dragstart", function (e) { e.preventDefault(); });
  }

  /* ---------- faq ---------- */
  function initFaq() {
    $$(".qa-b").forEach(function (b) {
      b.addEventListener("click", function () {
        var open = b.getAttribute("aria-expanded") !== "true";
        b.setAttribute("aria-expanded", String(open));
        b.closest(".qa").classList.toggle("open", open);
      });
    });
  }

  /* ---------- videos (when a reel is set in config): max 2 playing, preload when near ---------- */
  function initVideos() {
    var videos = $$("video.vid");
    if (!videos.length || !("IntersectionObserver" in window)) return;
    var refresh = function () {
      var on = videos.filter(function (v) { return v._vis; }).sort(function (a, b) { return b._ratio - a._ratio; }).slice(0, 2);
      videos.forEach(function (v) {
        if (on.indexOf(v) >= 0 && !reduce) { if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
        else if (!v.paused) v.pause();
      });
    };
    var near = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.preload = "auto"; near.unobserve(en.target); } });
    }, { rootMargin: "150% 0px" });
    var vis = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { en.target._vis = en.isIntersecting && en.intersectionRatio >= 0.15; en.target._ratio = en.intersectionRatio; });
      refresh();
    }, { threshold: [0, 0.15, 0.5, 1] });
    videos.forEach(function (v) { v._ratio = 0; near.observe(v); vis.observe(v); });
  }

  /* ---------- boot ---------- */
  renderChrome();
  renderHero();
  renderTreatment();
  renderLoyalty();
  renderBeads();
  renderAcademy();
  renderResults();
  renderAbout();
  renderFaq();
  renderBooking();
  guardMedia();

  var measureHeader = initHeader();
  var startIron = initIron();
  initStrands();
  initCurtain();
  initRing();
  initBeads();
  initParallax();
  $$(".rail").forEach(initRail);
  initFaq();
  initVideos();
  initReveal();
  once(".cert", "foiled", 0.5);
  once(".results .rail", "in", 0.2);
  once(".sig", "in", 0.8);

  runIntro(function () {
    $$(".hero .rv").forEach(function (e) { e.classList.add("in"); });
    startIron();
  });

  function measureAll() {
    VH = window.innerHeight;
    measureHeader();
    fx.forEach(function (o) { o.measure(); });
    kick();
  }
  var resizeTimer = 0;
  window.addEventListener("scroll", kick, { passive: true });
  window.addEventListener("resize", function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(measureAll, 150); }, { passive: true });
  window.addEventListener("load", measureAll);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(measureAll);
  // Page height changes (fonts, content-visibility sections rendering) → re-measure once per frame at most
  if ("ResizeObserver" in window) {
    var pending = false, lastH = 0;
    new ResizeObserver(function (ents) {
      var h = ents[0].contentRect.height;
      if (h === lastH) return;
      lastH = h;
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () { pending = false; measureAll(); });
    }).observe($("#main"));
  }
  measureAll();
})();
