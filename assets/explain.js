/* "Explained" tab: seven animated scenes that show, in plain language, what the videos and charts on this site mean.
   Each scene is an SVG drawn from a time value; the steps beside it double as chapters (click to jump).
   Everything here is illustrative: no measured numbers are drawn, those stay on their own pages. */
(() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const E = (tag, attrs = {}, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };
  const A = (n, attrs) => { for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };
  const T = (parent, x, y, txt, cls = "x-lbl", extra = {}) => { const t = E("text", { x, y, class: cls, ...extra }, parent); t.textContent = txt; return t; };
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const YEL = "#facc15", GRN = "#22c55e", RED = "#ef4444", INK = "#16130b";
  // fade in during phase i, stay visible after it
  const on = (ph, pt, i, speed = 3) => (ph > i ? 1 : ph === i ? clamp(pt * speed) : 0);

  /* ---------- a squash court seen from the broadcast camera (canonical 640×400) ---------- */
  function court(parent, { x = 0, y = 0, w = 640, h = 400, white = false, players = true } = {}) {
    const g = E("g", {}, parent);
    const s = E("svg", { x, y, width: w, height: h, viewBox: "0 0 640 400", preserveAspectRatio: "xMidYMid slice" }, g);
    E("rect", { width: 640, height: 400, fill: "#1d1a14" }, s);
    const side = white ? "#e6e7ea" : "#e4ddcd", wall = white ? "#f8f8fa" : "#f2ede3", floor = white ? "#eeeff2" : "#d9bd88";
    E("polygon", { points: "0,0 140,40 140,230 20,400 0,400", fill: side }, s);
    E("polygon", { points: "640,0 500,40 500,230 620,400 640,400", fill: side }, s);
    E("rect", { x: 140, y: 40, width: 360, height: 190, fill: wall }, s);
    E("polygon", { points: "140,230 500,230 620,400 20,400", fill: floor }, s);
    E("rect", { x: 140, y: 0, width: 360, height: 40, fill: "#2a251b" }, s);
    E("ellipse", { cx: 200, cy: 18, rx: 16, ry: 6, fill: "#fff7d6" }, s);
    E("ellipse", { cx: 440, cy: 18, rx: 16, ry: 6, fill: "#fff7d6" }, s);
    const L = { stroke: "#cf3b30", "stroke-width": 3, fill: "none" };
    ["M10 22 L140 60 L500 60 L630 22", "M140 150 L500 150", "M87.5 300 L552.5 300", "M320 300 L320 400", "M140 300 L130 345 L52 345", "M500 300 L510 345 L588 345"]
      .forEach((d) => E("path", { d, ...L }, s));
    E("rect", { x: 140, y: 212, width: 360, height: 18, fill: "#cf3b30", opacity: 0.85 }, s);
    if (players) [[255, 300, "#2b3a55"], [405, 292, "#6b2c2c"]].forEach(([px, py, c]) => {
      E("rect", { x: px - 10, y: py - 50, width: 20, height: 50, rx: 9, fill: c }, s);
      E("circle", { cx: px, cy: py - 60, r: 10, fill: c }, s);
    });
    return { g, s };
  }

  /* ---------- the ball's flight: front wall, bounce, back again (kept above the subtitle area) ---------- */
  const SEG = [[230, 285, 380, 95, 40, 0.9], [380, 95, 470, 290, 60, 0.9], [470, 290, 520, 250, 40, 0.5], [520, 250, 260, 120, 70, 0.9], [260, 120, 170, 280, 50, 0.8], [170, 280, 230, 285, 30, 0.5]];
  const PATH_T = SEG.reduce((a, s) => a + s[5], 0);
  function ballAt(t) {
    t = ((t % PATH_T) + PATH_T) % PATH_T;
    for (const [x0, y0, x1, y1, h, d] of SEG) {
      if (t <= d) { const s = t / d; return { x: lerp(x0, x1, s), y: lerp(y0, y1, s) - h * 4 * s * (1 - s) }; }
      t -= d;
    }
    return { x: 230, y: 285 };
  }
  const map = (px, py, w, h) => (p) => ({ x: px + (p.x * w) / 640, y: py + (p.y * h) / 400 });
  const pill = (parent, txt, fill = "rgba(10,9,6,.82)", color = "#fff8e6") => {
    const g = E("g", { opacity: 0 }, parent);
    const r = E("rect", { rx: 8, height: 26, fill }, g);
    const t = T(g, 10, 18, txt, "x-lbl", { style: `fill:${color}` });
    const set = (s) => { t.textContent = s; A(r, { width: s.length * 8.3 + 20 }); };
    set(txt);
    return { g, set, w: () => +r.getAttribute("width") };
  };

  const SCENES = {
    /* 1. how to read the overlay */
    legend: {
      beats: [3.4, 3, 3, 3, 4.2],
      build(svg) {
        court(svg);
        const trail = E("polyline", { fill: "none", stroke: YEL, "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: 0 }, svg);
        const ball = E("circle", { r: 5, fill: "#111" }, svg);
        const ring = E("circle", { r: 15, fill: "none", stroke: GRN, "stroke-width": 2.5, opacity: 0 }, svg);
        const glow = E("circle", { r: 13, fill: YEL, opacity: 0 }, svg);
        const dot = E("circle", { r: 5.5, fill: YEL, opacity: 0 }, svg);
        const dia = E("rect", { x: -12, y: -12, width: 24, height: 24, fill: "none", stroke: YEL, "stroke-width": 2, opacity: 0 }, svg);
        const TAGS = ["the ball", "computer's guess", "detected!", "recent path", "person's mark ✓ correct"];
        const tag = pill(svg, TAGS[0]);
        let lastPh = -1;
        return (t, ph, pt) => {
          const b = ballAt(t * 0.9);
          A(ball, { cx: b.x, cy: b.y, r: 3 + (b.y / 400) * 4 });
          A(dot, { cx: b.x, cy: b.y, opacity: on(ph, pt, 1) });
          A(glow, { cx: b.x, cy: b.y, opacity: on(ph, pt, 1) * (0.25 + 0.12 * Math.sin(t * 7)) });
          A(dia, { transform: `translate(${b.x} ${b.y}) rotate(45)`, opacity: on(ph, pt, 2) });
          const pts = [];
          for (let k = 0; k < 18; k++) { const p = ballAt(t * 0.9 - k * 0.035); pts.push(p.x.toFixed(1) + "," + p.y.toFixed(1)); }
          A(trail, { points: pts.join(" "), opacity: on(ph, pt, 3) * 0.85 });
          A(ring, { cx: b.x + 1.5, cy: b.y - 1, opacity: on(ph, pt, 4) });
          if (ph !== lastPh) { tag.set(TAGS[ph]); lastPh = ph; }
          const w = tag.w(); let tx = b.x + 24, ty = b.y - 44;
          if (tx + w > 630) tx = b.x - 24 - w; if (ty < 8) ty = b.y + 26;
          A(tag.g, { transform: `translate(${tx} ${ty})`, opacity: clamp(pt * 5) * (1 - clamp((pt - 0.94) * 16)) });
        };
      },
    },

    /* 2. three frames -> model -> heat map -> dot */
    detect: {
      beats: [3.2, 3.2, 3.4, 3.4, 3.6],
      build(svg) {
        T(svg, 98, 30, "3 frames in", "x-sm", { "text-anchor": "middle" });
        T(svg, 315, 30, "the model", "x-sm", { "text-anchor": "middle" });
        T(svg, 517, 30, "heat map out", "x-sm", { "text-anchor": "middle" });
        const frames = [0, 1, 2].map((i) => {
          const c = court(svg, { x: 24, y: 44 + i * 82, w: 148, h: 74, players: false });
          const m = map(24, 44 + i * 82, 148, 74), p = m(ballAt(1.05 + i * 0.13));
          E("circle", { cx: p.x, cy: p.y, r: 2.6, fill: "#111" }, c.g);
          E("rect", { x: 24, y: 44 + i * 82, width: 148, height: 74, rx: 6, fill: "none", stroke: "rgba(255,248,230,.25)" }, c.g);
          return c.g;
        });
        const box = E("rect", { x: 252, y: 120, width: 126, height: 96, rx: 16, fill: "#2a2416", stroke: YEL, "stroke-width": 1.5 }, svg);
        const neurons = [];
        for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) neurons.push(E("circle", { cx: 278 + c * 25, cy: 146 + r * 22, r: 4, fill: YEL, opacity: 0.25 }, svg));
        const flyers = [0, 1, 2].map(() => E("rect", { width: 46, height: 23, rx: 4, fill: "#f2ede3", stroke: YEL, opacity: 0 }, svg));
        const arrow = E("path", { d: "M384 168 L414 168", stroke: YEL, "stroke-width": 2.5, fill: "none", pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1, "marker-end": "" }, svg);
        const defs = E("defs", {}, svg);
        const rg = E("radialGradient", { id: "dt-hot" }, defs);
        [["0", "#fffbe0", 1], [".35", "#f59e0b", 0.9], ["1", "#f59e0b", 0]].forEach(([o, c, a]) => E("stop", { offset: o, "stop-color": c, "stop-opacity": a }, rg));
        const hm = map(420, 108, 196, 122);
        E("rect", { x: 420, y: 108, width: 196, height: 122, rx: 6, fill: "#050505", stroke: "rgba(255,248,230,.25)" }, svg);
        const bp = hm(ballAt(1.31)), lp = hm({ x: 200, y: 18 });
        const outCourt = court(svg, { x: 420, y: 108, w: 196, h: 122, players: false }); A(outCourt.g, { opacity: 0 });
        const hot = E("circle", { cx: bp.x, cy: bp.y, r: 18, fill: "url(#dt-hot)", opacity: 0 }, svg);
        const dim = E("circle", { cx: lp.x, cy: lp.y, r: 14, fill: "url(#dt-hot)", opacity: 0 }, svg);
        const cross = E("path", { d: `M${lp.x - 9} ${lp.y - 9} L${lp.x + 9} ${lp.y + 9} M${lp.x + 9} ${lp.y - 9} L${lp.x - 9} ${lp.y + 9}`, stroke: RED, "stroke-width": 3, opacity: 0 }, svg);
        const crossLbl = T(svg, 518, 262, "never moves → ignored", "x-sm", { "text-anchor": "middle", style: `fill:${RED}`, opacity: 0 });
        const target = E("circle", { cx: bp.x, cy: bp.y, r: 12, fill: "none", stroke: GRN, "stroke-width": 2.5, opacity: 0 }, svg);
        const fdot = E("circle", { cx: bp.x, cy: bp.y, r: 4, fill: YEL, opacity: 0 }, svg);
        const fLbl = T(svg, 518, 262, "→ the yellow dot", "x-sm", { "text-anchor": "middle", style: `fill:${YEL}`, opacity: 0 });
        return (t, ph, pt) => {
          frames.forEach((g, i) => {
            const k = ph === 0 ? ease(clamp(pt * 2.2 - i * 0.35)) : 1;
            A(g, { transform: `translate(${-190 * (1 - k)} 0)`, opacity: k });
          });
          flyers.forEach((f, i) => {
            const k = ph === 1 ? ease(clamp(pt * 1.6 - i * 0.2)) : 0;
            const x = lerp(75, 292, k), y = lerp(70 + i * 82, 156, k);
            A(f, { x, y, opacity: ph === 1 ? Math.sin(Math.PI * k) * 0.95 : 0 });
          });
          const busy = ph === 1 ? clamp(pt * 1.4) : ph > 1 ? 0.5 : 0;
          neurons.forEach((n, i) => A(n, { opacity: 0.2 + busy * 0.8 * (0.5 + 0.5 * Math.sin(t * 9 + i * 1.7)) }));
          A(box, { "stroke-width": 1.5 + busy * 2 });
          A(arrow, { "stroke-dashoffset": ph < 2 ? 1 : ph === 2 ? 1 - ease(clamp(pt * 3)) : 0 });
          const heat = on(ph, pt, 2, 2) * (ph >= 4 ? 1 - clamp(pt * 2) * 0.7 : 1);
          A(hot, { opacity: heat * (0.85 + 0.15 * Math.sin(t * 5)), r: 16 + 3 * Math.sin(t * 5) });
          A(dim, { opacity: heat * 0.55 * (ph >= 3 ? 1 - on(ph, pt, 3) * 0.6 : 1) });
          A(cross, { opacity: ph === 3 ? clamp(pt * 3 - 0.3) : 0 }); A(crossLbl, { opacity: ph === 3 ? clamp(pt * 3 - 0.6) : 0 });
          A(target, { opacity: ph === 3 ? clamp(pt * 3 - 0.9) : ph > 3 ? 1 - clamp(pt * 2) : 0 });
          A(outCourt.g, { opacity: ph === 4 ? ease(clamp(pt * 2)) : 0 });
          A(fdot, { opacity: ph === 4 ? clamp(pt * 2 - 0.5) : 0 }); A(fLbl, { opacity: ph === 4 ? clamp(pt * 2 - 0.8) : 0 });
        };
      },
    },

    /* 3. original vs v5 on an unseen white court */
    compare: {
      beats: [3, 3.6, 3.6, 3.6, 4],
      build(svg) {
        const P = [[12, 52, "Original"], [328, 52, "v5 (final)"]].map(([px, py, name]) => {
          const g = E("g", {}, svg);
          court(g, { x: px, y: py, w: 300, h: 188, white: true });
          T(g, px + 150, 40, name, "x-lbl", { "text-anchor": "middle" });
          const m = map(px, py, 300, 188);
          const ball = E("circle", { r: 3, fill: "#111" }, g);
          const dot = E("circle", { r: 4.5, fill: YEL, opacity: 0 }, g);
          const ring = E("circle", { r: 11, fill: "none", "stroke-width": 2.5, opacity: 0 }, g);
          const lbl = pill(g, "");
          const cnt = T(g, px + 150, 270, "", "x-mono", { "text-anchor": "middle" });
          return { g, m, ball, dot, ring, lbl, cnt };
        });
        const LIGHT = [{ x: 200, y: 18 }, { x: 440, y: 18 }];
        const step = 0.25;
        const state = (side, b) => {
          const r = hash(b * (side ? 7 : 3) + (side ? 2 : 1));
          if (side) return r < 0.9 ? "hit" : "none";
          return r < 0.15 ? "hit" : r < 0.33 ? "fa" : "none";
        };
        return (t, ph, pt, lt) => {
          const nb = Math.floor(lt / step), b = Math.floor(t / step), bp = ballAt(t * 0.9);
          P.forEach((p, side) => {
            const pos = p.m(bp); A(p.ball, { cx: pos.x, cy: pos.y });
            const st = state(side, b);
            let mp = null;
            if (st === "hit") mp = pos; else if (st === "fa") mp = p.m(LIGHT[b % 2]);
            A(p.dot, mp ? { cx: mp.x, cy: mp.y, opacity: 1 } : { opacity: 0 });
            const showFA = st === "fa" && ph >= 2 && side === 0, showOK = st === "hit" && ph >= 3 && side === 1;
            A(p.ring, mp && (showFA || showOK) ? { cx: mp.x, cy: mp.y, stroke: showFA ? RED : GRN, opacity: 1 } : { opacity: 0 });
            let lab = "";
            if (side === 0 && ph === 1 && st === "none") lab = "lost the ball";
            if (showFA) lab = "false alarm: a light";
            if (side === 1 && ph === 3 && st === "hit") lab = "on the ball";
            p.lbl.set(lab || " ");
            const at = mp || pos; let lx = at.x + 16, ly = at.y + 14;
            if (lx + p.lbl.w() > (side ? 628 : 312)) lx = at.x - 16 - p.lbl.w();
            A(p.lbl.g, { transform: `translate(${lx} ${ly})`, opacity: lab ? 1 : 0 });
            let found = 0, fa = 0;
            for (let k = 0; k <= nb; k++) { const s = state(side, Math.floor((t - lt) / step) + k); if (s === "hit") found++; if (s === "fa") fa++; }
            p.cnt.textContent = `found ${found}/${nb + 1} · false alarms ${fa}`;
            A(p.cnt, { style: ph === 4 ? `fill:${YEL};font-weight:600` : "" });
            const dimmed = (side === 1 && (ph === 1 || ph === 2)) || (side === 0 && ph === 3);
            A(p.g, { opacity: dimmed ? 0.3 : 1 });
          });
        };
      },
    },

    /* 4. the 2×2 match videos */
    grid: {
      beats: [3, 4, 4.5, 3.5],
      build(svg) {
        const ACC = [0.12, 0.45, 0.72, 0.95], NAMES = ["Original", "v2", "v3", "v5 (final)"];
        const P = [0, 1, 2, 3].map((i) => {
          const px = 62 + (i % 2) * 262, py = 16 + Math.floor(i / 2) * 142;
          const g = E("g", {}, svg);
          court(g, { x: px, y: py, w: 254, h: 134 });
          E("rect", { x: px, y: py, width: 254, height: 134, fill: "none", stroke: "rgba(255,248,230,.25)" }, g);
          const lb = E("rect", { x: px + 6, y: py + 6, rx: 6, height: 22, width: NAMES[i].length * 8 + 16, fill: "rgba(10,9,6,.8)" }, g);
          const lt = T(g, px + 14, py + 22, NAMES[i], "x-lbl", { style: "font-size:13px" });
          const ball = E("circle", { r: 2.6, fill: "#111" }, g);
          const dot = E("circle", { r: 4, fill: YEL, opacity: 0 }, g);
          const barBg = E("rect", { x: px, y: py + 130, width: 254, height: 4, fill: "rgba(0,0,0,.4)", opacity: 0 }, g);
          const bar = E("rect", { x: px, y: py + 130, width: 0, height: 4, fill: YEL, opacity: 0 }, g);
          // slice: scale = max(254/640, 134/400); centred crop
          const s = Math.max(254 / 640, 134 / 400), ox = px + (254 - 640 * s) / 2, oy = py + (134 - 400 * s) / 2;
          return { m: (p) => ({ x: ox + p.x * s, y: oy + p.y * s }), ball, dot, lb, lt, bar, barBg };
        });
        const step = 0.25;
        const st = (i, b) => { const r = hash(b * 11 + i * 5); return r < ACC[i] ? "hit" : r < ACC[i] + (1 - ACC[i]) / 2 ? "wrong" : "none"; };
        return (t, ph, pt, lt) => {
          const b = Math.floor(t / step), bp = ballAt(t * 0.9), nb = Math.floor(lt / step), b0 = Math.floor((t - lt) / step);
          P.forEach((p, i) => {
            const pos = p.m(bp); A(p.ball, { cx: pos.x, cy: pos.y });
            const s = st(i, b);
            const mp = s === "hit" ? pos : s === "wrong" ? p.m({ x: 150 + hash(b * 13 + i) * 340, y: 60 + hash(b * 17 + i) * 200 }) : null;
            A(p.dot, mp ? { cx: mp.x, cy: mp.y, opacity: 1 } : { opacity: 0 });
            const hl = ph === 1 && Math.floor(pt * 4) === i;
            A(p.lb, { fill: hl ? YEL : "rgba(10,9,6,.8)" }); A(p.lt, { style: `font-size:13px;fill:${hl ? INK : "#fff8e6"}` });
            let hits = 0; for (let k = 0; k <= nb; k++) if (st(i, b0 + k) === "hit") hits++;
            const show = ph >= 2 ? 1 : 0;
            A(p.barBg, { opacity: show }); A(p.bar, { opacity: show, width: (254 * hits) / (nb + 1) });
          });
        };
      },
    },

    /* 5. court lines: trap, line model, reject vs keep */
    court: {
      beats: [3.2, 3.4, 3.6, 3.6, 3.4],
      build(svg) {
        court(svg, { players: false });
        const D = ["M10 22 L140 60 L500 60 L630 22", "M140 150 L500 150", "M140 212 L500 212", "M140 230 L500 230", "M87.5 300 L552.5 300", "M320 300 L320 400"];
        const flick = D.map((d) => E("path", { d, stroke: "#fff", "stroke-width": 6, fill: "none", opacity: 0, "stroke-linecap": "round" }, svg));
        const qs = [[300, 140], [470, 290], [200, 52]].map(([x, y]) => T(svg, x, y, "?", "x-lbl", { style: "font-size:26px;fill:#ef4444", opacity: 0 }));
        const lines = D.map((d) => E("path", { d, stroke: YEL, "stroke-width": 4, fill: "none", pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1, "stroke-linecap": "round" }, svg));
        const KP = [[140, 60], [500, 60], [140, 150], [500, 150], [140, 230], [500, 230], [87.5, 300], [552.5, 300], [320, 300]];
        const kps = KP.map(([x, y]) => E("circle", { cx: x, cy: y, r: 0, fill: INK, stroke: YEL, "stroke-width": 2.5 }, svg));
        const cand = E("circle", { cx: 300, cy: 150, r: 5, fill: YEL, opacity: 0 }, svg);
        const x1 = E("path", { d: "M290 140 L310 160 M310 140 L290 160", stroke: RED, "stroke-width": 4, opacity: 0 }, svg);
        const rej = pill(svg, "just a line → rejected", "rgba(10,9,6,.85)", "#fecaca");
        A(rej.g, { transform: "translate(318 112)" });
        const ball = E("circle", { r: 5, fill: "#111", opacity: 0 }, svg);
        const keepDot = E("circle", { r: 5, fill: YEL, opacity: 0 }, svg);
        const keepRing = E("circle", { r: 14, fill: "none", stroke: GRN, "stroke-width": 2.5, opacity: 0 }, svg);
        const keep = pill(svg, "real ball on a line → kept", "rgba(10,9,6,.85)", "#bbf7d0");
        const b1 = pill(svg, "fewer false alarms ↓", "rgba(10,9,6,.88)", "#fde68a"), b2 = pill(svg, "real balls kept ✓", "rgba(10,9,6,.88)", "#bbf7d0");
        A(b1.g, { transform: "translate(150 250)" }); A(b2.g, { transform: "translate(350 250)" });
        return (t, ph, pt) => {
          flick.forEach((f, i) => A(f, { opacity: ph === 0 ? 0.35 + 0.35 * Math.sin(t * 8 + i * 1.3) : 0 }));
          qs.forEach((q, i) => A(q, { opacity: ph === 0 ? clamp(pt * 3 - i * 0.4) : 0 }));
          lines.forEach((l, i) => A(l, { "stroke-dashoffset": ph < 1 ? 1 : ph === 1 ? 1 - ease(clamp(pt * 1.6 - i * 0.1)) : 0, opacity: ph >= 4 ? 0.9 : 1 }));
          kps.forEach((k, i) => A(k, { r: ph < 1 ? 0 : ph === 1 ? 6 * ease(clamp(pt * 2 - 0.6 - i * 0.06)) : 6 }));
          const c = ph === 2 ? pt : 0;
          A(cand, { opacity: ph === 2 ? clamp(c * 4) * (c < 0.35 ? 0.6 + 0.4 * Math.sin(t * 14) : 1) : 0 });
          A(x1, { opacity: ph === 2 ? clamp(c * 4 - 1.4) : 0 }); A(rej.g, { opacity: ph === 2 ? clamp(c * 4 - 1.8) : 0 });
          if (ph === 3) {
            const s = ease(clamp(pt * 1.5)), x = lerp(200, 450, s), y = lerp(275, 150, s) - 60 * 4 * s * (1 - s);
            A(ball, { cx: x, cy: y, opacity: 1 });
            const k = clamp(pt * 4 - 2.4);
            A(keepDot, { cx: x, cy: y, opacity: s > 0.05 ? 1 : 0 }); A(keepRing, { cx: x, cy: y, opacity: k });
            A(keep.g, { transform: "translate(250 100)", opacity: k });
          } else { [ball, keepDot, keepRing].forEach((n) => A(n, { opacity: 0 })); A(keep.g, { opacity: 0 }); }
          A(b1.g, { opacity: ph === 4 ? clamp(pt * 4) : 0 }); A(b2.g, { opacity: ph === 4 ? clamp(pt * 4 - 0.6) : 0 });
        };
      },
    },

    /* 6. found / missed / false alarm -> F1 */
    score: {
      beats: [3, 3.2, 3, 3, 4.2],
      build(svg) {
        const S = ["c", "c", "m", "c", "f", "c", "c", "m", "c", "c"];
        const tiles = S.map((s, i) => {
          const x = 32 + (i % 5) * 118, y = 22 + Math.floor(i / 5) * 84;
          const g = E("g", { opacity: 0 }, svg);
          E("rect", { x, y, width: 104, height: 70, rx: 8, fill: "#f2ede3" }, g);
          E("rect", { x, y: y + 42, width: 104, height: 28, fill: "#d9bd88" }, g);
          E("rect", { x, y: y + 34, width: 104, height: 5, fill: "#cf3b30", opacity: 0.8 }, g);
          E("rect", { x, y, width: 104, height: 70, rx: 8, fill: "none", stroke: "rgba(255,248,230,.3)" }, g);
          const bx = x + 22 + hash(i) * 60, by = y + 14 + hash(i + 9) * 40;
          if (s !== "f") { E("circle", { cx: bx, cy: by, r: 3.2, fill: "#111" }, g); E("circle", { cx: bx, cy: by, r: 10, fill: "none", stroke: GRN, "stroke-width": 2 }, g); }
          else T(g, x + 52, y + 30, "no ball", "x-sm", { "text-anchor": "middle", style: "fill:#7c745d" });
          const fx = s === "f" ? x + 70 : bx + 1, fy = s === "f" ? y + 50 : by;
          const dot = E("circle", { cx: fx, cy: fy, r: 4.5, fill: YEL, opacity: 0 }, svg);
          const badge = E("g", { opacity: 0, transform: `translate(${x + 92} ${y + 12})` }, svg);
          E("circle", { r: 11, fill: s === "c" ? GRN : s === "m" ? "#8f8870" : RED }, badge);
          T(badge, 0, 5, s === "c" ? "✓" : s === "m" ? "–" : "✗", "x-lbl", { "text-anchor": "middle", style: "font-size:14px;fill:#fff" });
          return { s, g, dot, badge };
        });
        const tally = T(svg, 320, 210, "", "x-mono", { "text-anchor": "middle" });
        const mg = E("g", { opacity: 0 }, svg);
        E("rect", { x: 32, y: 226, width: 576, height: 16, rx: 8, fill: "rgba(255,248,230,.12)" }, mg);
        const defs = E("defs", {}, svg), lg = E("linearGradient", { id: "sc-g" }, defs);
        [["0", "#d97706"], [".5", "#f59e0b"], ["1", "#fde047"]].forEach(([o, c]) => E("stop", { offset: o, "stop-color": c }, lg));
        const fill = E("rect", { x: 32, y: 226, width: 0, height: 16, rx: 8, fill: "url(#sc-g)" }, mg);
        const f1 = T(mg, 320, 274, "", "x-lbl", { "text-anchor": "middle", style: "font-size:20px;fill:#facc15" });
        const F1 = (2 * (7 / 8) * (7 / 9)) / (7 / 8 + 7 / 9);
        return (t, ph, pt) => {
          let found = 0, missed = 0, fa = 0;
          tiles.forEach((tl, i) => {
            A(tl.g, { opacity: ph === 0 ? clamp(pt * 3 - i * 0.15) : 1 });
            const k = (p) => (ph > p ? 1 : ph === p ? clamp(pt * 3 - (i % 5) * 0.2) : 0);
            if (tl.s === "c") { const v = k(1); A(tl.dot, { opacity: v }); A(tl.badge, { opacity: v }); if (v > 0.5) found++; }
            if (tl.s === "m") { const v = k(2); A(tl.badge, { opacity: v }); if (v > 0.5) missed++; }
            if (tl.s === "f") { const v = k(3); A(tl.dot, { opacity: v }); A(tl.badge, { opacity: v }); if (v > 0.5) fa++; }
          });
          tally.textContent = ph === 0 ? "9 frames with a ball · 1 frame without" : `found ${found} · missed ${missed} · false alarms ${fa}`;
          A(mg, { opacity: ph === 4 ? clamp(pt * 4) : 0 });
          const v = ph === 4 ? F1 * ease(clamp(pt * 1.6)) : 0;
          A(fill, { width: 576 * v }); f1.textContent = `F1 ≈ ${Math.round(v * 100)}%`;
        };
      },
    },

    /* 7. flat video -> camera -> rays -> 3D arc */
    threed: {
      beats: [3.2, 4, 3.6, 3.6, 4.2],
      build(svg) {
        const fw = E("g", {}, svg);
        court(fw, { x: 0, y: 0, w: 300, h: 188 });
        E("rect", { width: 300, height: 188, fill: "none", stroke: "rgba(255,248,230,.35)" }, fw);
        const m = map(0, 0, 300, 188), DOTS = [0.15, 0.45, 0.75, 1.05, 1.4].map((tt) => m(ballAt(tt)));
        const fdots = DOTS.map((p) => E("circle", { cx: p.x, cy: p.y, r: 4, fill: YEL, opacity: 0 }, fw));
        const flbl = T(svg, 320, 30, "2D video: near or far?", "x-lbl", { "text-anchor": "middle" });
        const F = [[340, 285], [620, 285], [578, 205], [382, 205]], W = [[382, 205], [578, 205], [578, 70], [382, 70]];
        const cg = E("g", { opacity: 0 }, svg);
        E("polygon", { points: F.map((p) => p.join(",")).join(" "), fill: "rgba(217,189,136,.18)", stroke: "#d9d0b8", "stroke-width": 1.5 }, cg);
        E("polygon", { points: W.map((p) => p.join(",")).join(" "), fill: "rgba(242,237,227,.08)", stroke: "#d9d0b8", "stroke-width": 1.5 }, cg);
        E("path", { d: "M382 182 L578 182 M382 110 L578 110 M361 245 L599 245", stroke: "#cf3b30", "stroke-width": 1.5, opacity: 0.8 }, cg);
        T(cg, 480, 60, "real-size court", "x-sm", { "text-anchor": "middle" });
        const corners = F.map(([x, y]) => E("circle", { cx: x, cy: y, r: 5, fill: YEL, opacity: 0 }, svg));
        // frame floor corners (canonical) for the matching lines; frame sits at (20,70) scaled 0.7 once moved
        const FC = [[20, 400], [620, 400], [500, 230], [140, 230]].map(([x, y]) => [20 + (x * 300 / 640) * 0.7, 70 + (y * 188 / 400) * 0.7]);
        const match = FC.map((p, i) => E("path", { d: `M${p[0]} ${p[1]} L${F[i][0]} ${F[i][1]}`, stroke: YEL, "stroke-width": 1.2, "stroke-dasharray": "4 5", fill: "none", opacity: 0 }, svg));
        const cam = E("g", { opacity: 0, transform: "translate(118 262)" }, svg);
        E("rect", { x: -18, y: -12, width: 30, height: 24, rx: 4, fill: "#f2ede3" }, cam);
        E("path", { d: "M12 -7 L26 -13 L26 13 L12 7 Z", fill: "#f2ede3" }, cam);
        E("circle", { cx: -3, cy: 0, r: 6, fill: INK }, cam);
        const camLbl = T(svg, 118, 300, "camera position found", "x-sm", { "text-anchor": "middle", opacity: 0 });
        const arc = E("path", { d: "M420 268 C 440 160 480 108 500 116 C 520 124 540 196 548 268 Q 560 240 584 236", fill: "none", stroke: YEL, "stroke-width": 3.5, pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1, "stroke-linecap": "round" }, svg);
        const AP = [[420, 268], [458, 150], [500, 116], [532, 170], [548, 268]];
        const rays = AP.map(([x, y]) => E("path", { d: `M136 258 L${x} ${y}`, stroke: YEL, "stroke-width": 1.2, fill: "none", pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1, opacity: 0.7 }, svg));
        const ball3 = E("circle", { r: 5, fill: "#111", stroke: YEL, "stroke-width": 2, opacity: 0 }, svg);
        const hLine = E("path", { d: "M500 116 L500 258", stroke: "#fff8e6", "stroke-dasharray": "3 4", opacity: 0 }, svg);
        const lh = pill(svg, "height"), lb = pill(svg, "bounce spot"), ls = pill(svg, "speed");
        A(lh.g, { transform: "translate(510 160)" }); A(lb.g, { transform: "translate(470 290)" }); A(ls.g, { transform: "translate(560 200)" });
        const bRing = E("ellipse", { cx: 548, cy: 268, rx: 14, ry: 5, fill: "none", stroke: GRN, "stroke-width": 2, opacity: 0 }, svg);
        let len = 0;
        return (t, ph, pt) => {
          const mv = ph === 0 ? 0 : ph === 1 ? ease(clamp(pt * 2)) : 1;
          const fx = lerp(170, 20, mv), fy = lerp(50, 70, mv), sc = lerp(1, 0.7, mv);
          A(fw, { transform: `translate(${fx} ${fy}) scale(${sc})` });
          fdots.forEach((d, i) => A(d, { opacity: ph === 0 ? clamp(pt * 3 - i * 0.35) : ph === 2 ? 0.4 + 0.6 * clamp(pt * 5 - i) : 1 }));
          A(flbl, { opacity: ph === 0 ? 1 : 1 - mv });
          A(cg, { opacity: ph >= 1 ? clamp(mv * 1.5 - 0.3) : 0 });
          corners.forEach((c, i) => A(c, { opacity: ph === 1 ? clamp(pt * 4 - 2 - i * 0.2) : ph > 1 ? 0.8 : 0 }));
          match.forEach((l, i) => A(l, { opacity: ph === 1 ? clamp(pt * 4 - 2.2 - i * 0.2) : ph === 2 ? 0.25 : 0 }));
          A(cam, { opacity: ph === 1 ? clamp(pt * 3 - 2) : ph > 1 ? 1 : 0 }); A(camLbl, { opacity: ph === 1 ? clamp(pt * 3 - 2.2) : 0 });
          rays.forEach((r, i) => A(r, { "stroke-dashoffset": ph < 2 ? 1 : ph === 2 ? 1 - ease(clamp(pt * 5 - i * 0.8)) : 0, opacity: ph >= 4 ? 0.25 : 0.7 }));
          A(arc, { "stroke-dashoffset": ph < 3 ? 1 : ph === 3 ? 1 - ease(clamp(pt * 1.4)) : 0 });
          if (ph >= 3) {
            if (!len) len = arc.getTotalLength ? arc.getTotalLength() : 0;
            const f = ph === 3 ? ease(clamp(pt * 1.4)) : ((t * 0.35) % 1);
            if (len) { const p = arc.getPointAtLength(f * len); A(ball3, { cx: p.x, cy: p.y, opacity: 1 }); }
          } else A(ball3, { opacity: 0 });
          const k = ph === 4 ? clamp(pt * 3) : 0;
          A(hLine, { opacity: k }); A(lh.g, { opacity: k }); A(lb.g, { opacity: ph === 4 ? clamp(pt * 3 - 0.5) : 0 });
          A(ls.g, { opacity: ph === 4 ? clamp(pt * 3 - 1) : 0 }); A(bRing, { opacity: ph === 4 ? clamp(pt * 3 - 0.5) : 0 });
        };
      },
    },
  };

  /* ---------- player: steps, subtitles, story bar, play/pause, only runs while visible ---------- */
  function setup(art) {
    const def = SCENES[art.dataset.scene]; if (!def) return;
    const svg = art.querySelector("svg"), draw = def.build(svg);
    const lis = [...art.querySelectorAll(".beats li")], cap = art.querySelector(".stage-cap");
    const story = art.querySelector(".story"), play = art.querySelector(".stage-play");
    const D = def.beats.slice(0, lis.length), total = D.reduce((a, b) => a + b, 0);
    const startOf = (i) => D.slice(0, i).reduce((a, b) => a + b, 0);
    story.innerHTML = D.map((_, i) => `<i title="Step ${i + 1}"><b></b></i>`).join("");
    const segs = [...story.children];
    let clock = reduced ? D[0] * 0.75 : 0, last = null, playing = !reduced, visible = false, cur = -1, raf = 0, capT = 0;

    const setPhase = (ph) => {
      if (ph === cur) return; cur = ph;
      lis.forEach((li, i) => { li.classList.toggle("on", i === ph); li.classList.toggle("done", i < ph); });
      clearTimeout(capT); cap.classList.add("swap");
      capT = setTimeout(() => { cap.textContent = lis[ph].textContent.trim(); cap.classList.remove("swap"); }, 180);
    };
    function frame(now) {
      raf = 0;
      if (playing && last != null) clock += Math.min(0.05, (now - last) / 1000);
      last = playing ? now : null;
      const lt = clock % total; let ph = 0, acc = 0;
      while (ph < D.length - 1 && lt >= acc + D[ph]) { acc += D[ph]; ph++; }
      const pt = clamp((lt - acc) / D[ph]);
      setPhase(ph);
      lis.forEach((li, i) => li.firstElementChild.style.setProperty("--bp", i === ph ? pt.toFixed(3) : 0));
      segs.forEach((s, i) => s.style.setProperty("--sp", i < ph ? 1 : i === ph ? pt.toFixed(3) : 0));
      draw(clock, ph, pt, lt);
      if (playing && visible && art.offsetParent) raf = requestAnimationFrame(frame);
    }
    const kick = () => { if (!raf && visible && art.offsetParent) raf = requestAnimationFrame(frame); };
    const jump = (i) => { clock = Math.floor(clock / total) * total + startOf(i) + (playing ? 0.001 : D[i] * 0.75); last = null; kick(); };
    lis.forEach((li, i) => li.firstElementChild.addEventListener("click", () => jump(i)));
    segs.forEach((s, i) => s.addEventListener("click", () => jump(i)));
    const setPlay = (p) => { playing = p; play.textContent = p ? "❚❚" : "►"; play.setAttribute("aria-label", p ? "Pause animation" : "Play animation"); last = null; kick(); };
    play.addEventListener("click", () => setPlay(!playing));
    setPlay(playing);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }, { threshold: 0.15 }).observe(art);
    addEventListener("hashchange", () => setTimeout(kick, 60));
  }
  document.querySelectorAll(".scene").forEach(setup);
})();
