/* Motion layer for the documentation site. Loaded after app.js; only adds behaviour, never changes data or routing. */
(() => {
  "use strict";
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!reduced) root.classList.add("motion");

  /* ---------- what gets revealed on scroll ---------- */
  const RV = [
    [".page-head > .kicker, .page-head > .lede, .page-head > p, .hero-text .kicker, .hero-text .lede, .hero-cta", ""],
    [".page h1", "rv-split"],
    [".h-sec, .page h2", "rv-blur"],
    [".stat, .mini-card, .card-plain, .step, .tl, .bar-row, .callout, .person, .facts > div, .explain > div, .credit-box > div, .eq-box, .seg, .chips, .chart-legend, .note-small, .two-col > div:not(.cards4), .depth > *, .legend-box, .flow", ""],
    [".wide-fig, .hero-media, .gallery figure, .table-wrap, .frame-3d, .vcard, .next-ch", "rv-zoom"],
    [".about-cta, .scroll-cue, .scene-copy > p, .beats, .scene-note", ""],
    [".tile, .connect, .stage", "rv-zoom"],
    [".timeline, .bars", ""],
  ];

  const isShown = (el) => !!el.closest(".page.on") && (!el.closest(".sub") || !!el.closest(".sub.on"));

  // split a heading's text into masked words (elements and &nbsp;-joined words stay whole)
  function splitWords(h) {
    if (h.dataset.split) return;
    h.dataset.split = "1";
    let i = 0;
    const wrap = (node) => { const w = document.createElement("span"); w.className = "w"; const s = document.createElement("span"); s.style.setProperty("--wi", i++); w.appendChild(s); s.appendChild(node); return w; };
    [...h.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.nodeValue.split(/( +)/).forEach((part) => {
          if (!part) return;
          frag.appendChild(/^ +$/.test(part) ? document.createTextNode(part) : wrap(document.createTextNode(part)));
        });
        h.replaceChild(frag, n);
      } else if (n.nodeType === 1) h.replaceChild(wrap(n.cloneNode(true)), n);
    });
  }

  const watched = new Set();
  function tag(scope = document) {
    RV.forEach(([q, extra]) => $$(q, scope).forEach((el) => {
      if (el.classList.contains("rv")) return;
      if (el.closest(".lightbox")) return;
      el.classList.add("rv");
      if (extra) el.classList.add(extra);
      if (extra === "rv-split") splitWords(el);
    }));
  }

  /* ---------- reveal observer: batch entries so siblings stagger ---------- */
  const io = new IntersectionObserver((entries) => {
    const hits = entries.filter((e) => e.isIntersecting).map((e) => e.target)
      .sort((a, b) => { const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return ra.top - rb.top || ra.left - rb.left; });
    hits.forEach((el, k) => {
      el.style.setProperty("--d", Math.min(k, 8) * 70 + "ms");
      el.classList.add("in");
      io.unobserve(el);
      onReveal(el);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

  function sync() {
    $$(".rv").forEach((el) => {
      const shown = isShown(el);
      if (!shown && watched.has(el)) {          // left the view: reset so it animates again next time
        watched.delete(el); io.unobserve(el); el.classList.remove("in"); onHide(el);
      } else if (shown && !watched.has(el)) {
        watched.add(el);
        if (reduced) { el.classList.add("in"); onReveal(el); } else io.observe(el);
      }
    });
  }

  /* ---------- per-element hooks ---------- */
  function onReveal(el) {
    if (el.classList.contains("stat")) countUp($(".v", el));
    if (el.classList.contains("tile") && $(".big", el)) countUp($(".big", el));
    if (el.classList.contains("bars")) growBars(el);
  }
  function onHide(el) {
    if (el.classList.contains("bars")) $$(".bar i", el).forEach((i) => { i.style.width = "0"; });
  }

  function growBars(box) {
    $$(".bar-row", box).forEach((row, r) => $$(".bar", row).forEach((bar, j) => {
      const i = $("i", bar);
      bar.style.setProperty("--bd", reduced ? "0s" : r * 90 + j * 120 + "ms");
      i.style.width = `calc(${Math.max(0.4, 100 * i.dataset.w)}% * .86)`;
    }));
  }

  // animate every number inside an element from 0 to its value
  function countUp(el) {
    if (!el || reduced) return;
    const nodes = [], tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (tw.nextNode()) nodes.push(tw.currentNode);
    nodes.forEach((n) => { if (n.__orig == null) n.__orig = n.nodeValue; });
    const t0 = performance.now(), D = 1300;
    const frame = (t) => {
      const p = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - p, 4);
      nodes.forEach((n) => { n.nodeValue = n.__orig.replace(/\d+(?:\.\d+)?/g, (m) => (parseFloat(m) * e).toFixed((m.split(".")[1] || "").length)); });
      if (p < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  /* ---------- re-tag content that app.js re-renders (gallery filters) ---------- */
  let pending = false;
  new MutationObserver((muts) => {
    if (pending) return;
    if (!muts.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && !n.classList.contains("w")))) return;
    pending = true;
    queueMicrotask(() => { pending = false; tag(); sync(); prepImages(); spotlight(); });
  }).observe($("#main"), { childList: true, subtree: true });

  /* ---------- thumbnails fade in once loaded ---------- */
  function prepImages() {
    $$(".vthumb img:not([data-ld])").forEach((img) => {
      img.dataset.ld = "1";
      if (img.complete && img.naturalWidth) return;
      img.classList.add("ld");
      const done = () => img.classList.remove("ld");
      img.addEventListener("load", done, { once: true });
      img.addEventListener("error", done, { once: true });
    });
  }

  /* ---------- cursor spotlight + tilt on cards ---------- */
  function spotlight() {
    if (!finePointer) return;
    $$(".vcard, .mini-card, .card-plain, .person, .step, .credit-box > div, .tile").forEach((el) => {
      if (el.dataset.spot) return;
      el.dataset.spot = "1";
      el.classList.add("spot");
      const tilt = !reduced && (el.classList.contains("vcard") || el.classList.contains("mini-card"));
      if (tilt) el.classList.add("tilt");
      let raf = 0;
      el.addEventListener("pointermove", (e) => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          el.style.setProperty("--mx", x * 100 + "%"); el.style.setProperty("--my", y * 100 + "%");
          if (tilt) el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 5}deg) rotateY(${(x - 0.5) * 6}deg) translateY(-3px)`;
        });
      });
      el.addEventListener("pointerleave", () => { if (tilt) el.style.transform = ""; });
    });
  }

  /* ---------- magnetic buttons ---------- */
  if (finePointer && !reduced) $$(".hero-cta .btn, .more .btn").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    });
    b.addEventListener("pointerleave", () => { b.style.transform = ""; });
  });

  /* ---------- sliding pill in segmented controls ---------- */
  $$(".seg").forEach((seg) => { const p = document.createElement("span"); p.className = "seg-pill"; seg.prepend(p); seg.classList.add("has-pill"); });
  function movePills() {
    $$(".seg").forEach((seg) => {
      const on = $("button.on", seg), pill = $(".seg-pill", seg);
      if (!on || !pill || !on.offsetWidth) return;
      pill.style.width = on.offsetWidth + "px"; pill.style.height = on.offsetHeight + "px";
      pill.style.transform = `translate(${on.offsetLeft}px, ${on.offsetTop}px)`;
    });
  }

  /* ---------- scroll progress, masthead shadow, back to top ---------- */
  const bar = document.createElement("div"); bar.className = "scroll-prog"; document.body.appendChild(bar);
  const top = document.createElement("button");
  top.className = "to-top"; top.type = "button"; top.setAttribute("aria-label", "Back to top");
  top.innerHTML = `<svg viewBox="0 0 46 46" aria-hidden="true"><circle class="trk" cx="23" cy="23" r="21"/><circle class="ind" cx="23" cy="23" r="21"/></svg><b aria-hidden="true">↑</b>`;
  document.body.appendChild(top);
  top.addEventListener("click", () => scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));
  const mast = $(".masthead");
  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, scrollY / max) : 0;
      bar.style.setProperty("--p", p); top.style.setProperty("--p", p);
      top.classList.toggle("show", scrollY > 700);
      mast.classList.toggle("scrolled", scrollY > 8);
    });
  };
  addEventListener("scroll", onScroll, { passive: true });

  /* ---------- theme switch with a circular wipe from the button ---------- */
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("#themeBtn"); if (!btn) return;
    e.stopImmediatePropagation();          // replaces app.js's handler, same logic
    const flip = () => {
      const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
      root.dataset.theme = dark ? "light" : "dark";
      try { localStorage.setItem("theme", root.dataset.theme); } catch (err) {}
    };
    if (reduced) return flip();
    if (!document.startViewTransition) {
      root.classList.add("theme-fade"); flip(); setTimeout(() => root.classList.remove("theme-fade"), 450); return;
    }
    const r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(flip).ready.then(() => {
      root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 650, easing: "cubic-bezier(.2,.7,.2,1)", pseudoElement: "::view-transition-new(root)" });
    });
  }, true);

  /* ---------- hero: a tracked ball bouncing behind the headline (push it with the cursor) ---------- */
  function heroBall() {
    const hero = $(".hero"); if (!hero || reduced) return;
    const cv = document.createElement("canvas"); cv.className = "hero-fx"; cv.setAttribute("aria-hidden", "true");
    hero.prepend(cv);
    const ctx = cv.getContext("2d");
    let W = 0, H = 0, dpr = 1, visible = true, raf = 0;
    const ball = { x: 80, y: 60, vx: 3.4, vy: 0, r: 6 }, trail = [], G = 0.22;
    const ptr = { x: -1e4, y: -1e4 };
    let frameN = 0, trailColor = "#8e84ff";
    const size = () => {
      const r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    new ResizeObserver(size).observe(cv);
    hero.addEventListener("pointermove", (e) => { const r = cv.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; });
    hero.addEventListener("pointerleave", () => { ptr.x = ptr.y = -1e4; });

    const step = () => {
      raf = 0;
      if (!W) size();
      const floor = H - 14;
      ball.vy += G; ball.x += ball.vx; ball.y += ball.vy;
      if (ball.y > floor - ball.r) { ball.y = floor - ball.r; ball.vy *= -0.84; ball.vx *= 0.995; if (Math.abs(ball.vy) < 4.5) ball.vy = -(9 + Math.random() * 4); }
      if (ball.x < ball.r) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); }
      if (ball.x > W - ball.r) { ball.x = W - ball.r; ball.vx = -Math.abs(ball.vx); }
      if (ball.y < ball.r) { ball.y = ball.r; ball.vy = Math.abs(ball.vy); }
      if (Math.abs(ball.vx) < 1.6) ball.vx = Math.sign(ball.vx || 1) * 2.6;
      // a "racket" at the cursor
      const dx = ball.x - ptr.x, dy = ball.y - ptr.y, d = Math.hypot(dx, dy);
      if (d < 70 && d > 0) { const f = (70 - d) / 70 * 2.2; ball.vx += dx / d * f; ball.vy += dy / d * f; }
      const sp = Math.hypot(ball.vx, ball.vy); if (sp > 16) { ball.vx *= 16 / sp; ball.vy *= 16 / sp; }
      trail.push([ball.x, ball.y]); if (trail.length > 34) trail.shift();

      ctx.clearRect(0, 0, W, H);
      if (!(frameN++ % 30)) trailColor = getComputedStyle(root).getPropertyValue("--accent").trim() || "#8e84ff";
      for (let i = 1; i < trail.length; i++) {          // fading trail, like the model's tracking overlay
        ctx.globalAlpha = (i / trail.length) * 0.6; ctx.strokeStyle = i > trail.length * 0.6 ? "#e8b530" : trailColor; ctx.lineWidth = 1 + (i / trail.length) * 2.5;
        ctx.beginPath(); ctx.moveTo(trail[i - 1][0], trail[i - 1][1]); ctx.lineTo(trail[i][0], trail[i][1]); ctx.stroke();
      }
      ctx.globalAlpha = 0.9; ctx.fillStyle = "#e8b530";
      ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(ball.x, ball.y); ctx.rotate(Math.PI / 4);   // detection marker
      ctx.globalAlpha = 0.6; ctx.strokeStyle = "#e8b530"; ctx.lineWidth = 1.5; ctx.strokeRect(-11, -11, 22, 22);
      ctx.restore(); ctx.globalAlpha = 1;
      loop();
    };
    const loop = () => { if (!raf && visible && !document.hidden && hero.closest(".page.on")) raf = requestAnimationFrame(step); };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; loop(); }).observe(hero);
    document.addEventListener("visibilitychange", loop);
    addEventListener("hashchange", () => setTimeout(loop, 0));
    loop();
  }

  /* ---------- "up next" card at the end of every page, so there is always somewhere to go ---------- */
  const tabLinks = $$(".tabs a[data-tab]");
  const pageTitle = (pg) => { const h = $(`.page[data-page="${pg}"] h1`); return h ? h.textContent.replace(/\s+/g, " ").trim() : ""; };
  tabLinks.forEach((t, i) => {
    const page = $(`.page[data-page="${t.dataset.tab}"]`); if (!page) return;
    const last = i === tabLinks.length - 1, nx = tabLinks[last ? 0 : i + 1], pg = nx.dataset.tab;
    const kick = ($(`.page[data-page="${pg}"] .page-head .kicker`) || {}).textContent || nx.textContent;
    const lede = ($(`.page[data-page="${pg}"] .lede`) || {}).textContent || "";
    const box = document.createElement("div"); box.className = "wrap";
    box.innerHTML = `<a class="next-ch" href="#/${pg}"><span class="nc-k">${last ? "Back to the start" : "Up next"} · ${kick.trim()}</span>
      <span class="nc-t">${pageTitle(pg)}</span>${lede ? `<span class="nc-l">${lede.trim()}</span>` : ""}<span class="nc-arrow" aria-hidden="true"><span>→</span></span></a>`;
    page.appendChild(box);
  });

  /* ---------- hero scroll cue ---------- */
  const heroEl = $(".hero");
  if (heroEl) {
    const cue = document.createElement("button");
    cue.type = "button"; cue.className = "scroll-cue"; cue.innerHTML = "<i></i>Scroll to explore";
    heroEl.insertAdjacentElement("afterend", cue);
    cue.addEventListener("click", () => {
      const t = $("#heroStats"); if (!t) return;
      scrollTo({ top: t.getBoundingClientRect().top + scrollY - mast.offsetHeight - 24, behavior: reduced ? "auto" : "smooth" });
    });
  }

  /* ---------- section rail: one dot per section of the current page ---------- */
  const rail = document.createElement("nav"); rail.className = "rail"; rail.setAttribute("aria-label", "Sections on this page");
  document.body.appendChild(rail);
  let railIO = null;
  function buildRail() {
    railIO && railIO.disconnect();
    const heads = $$(".page.on h1, .page.on h2").filter((h) => isShown(h) && h.offsetParent);
    rail.innerHTML = "";
    if (heads.length < 3) return;
    heads.forEach((h, i) => {
      const b = document.createElement("button"); b.type = "button";
      const label = h.textContent.replace(/\s+/g, " ").trim();
      b.innerHTML = `<span>${label.length > 46 ? label.slice(0, 44) + "…" : label}</span>`;
      b.setAttribute("aria-label", label);
      b.addEventListener("click", () => scrollTo({ top: i ? h.getBoundingClientRect().top + scrollY - mast.offsetHeight - 20 : 0, behavior: reduced ? "auto" : "smooth" }));
      h.__dot = b; rail.appendChild(b);
    });
    railIO = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      $$("button", rail).forEach((b) => b.classList.toggle("on", b === e.target.__dot));
    }), { rootMargin: "-30% 0px -60% 0px" });
    heads.forEach((h) => railIO.observe(h));
    heads[0].__dot.classList.add("on");
  }

  /* ---------- gentle parallax on the hero video ---------- */
  const heroMedia = $(".hero-media");
  if (heroMedia && !reduced) addEventListener("scroll", () => {
    if (!heroMedia.closest(".page.on")) return;
    heroMedia.style.setProperty("--py", Math.min(60, scrollY * 0.08).toFixed(1) + "px");
  }, { passive: true });

  /* ---------- About hero: shrinks and fades a little as you scroll past it ---------- */
  const aboutHero = $(".about-hero");
  if (aboutHero && !reduced) addEventListener("scroll", () => {
    if (!aboutHero.closest(".page.on")) return;
    const k = Math.min(1, scrollY / 600);
    aboutHero.style.setProperty("--hs", (1 - k * 0.06).toFixed(3));
    aboutHero.style.setProperty("--ho", (1 - k * 0.5).toFixed(3));
  }, { passive: true });

  /* ---------- wire up ---------- */
  const refresh = () => { sync(); movePills(); onScroll(); buildRail(); };
  tag(); prepImages(); spotlight(); heroBall();
  addEventListener("hashchange", () => requestAnimationFrame(refresh));   // after app.js has switched pages
  addEventListener("resize", movePills);
  document.fonts?.ready.then(movePills);
  refresh();
})();
