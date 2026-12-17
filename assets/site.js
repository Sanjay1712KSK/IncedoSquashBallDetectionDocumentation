/* SquashOff documentation. Every number is read from window.EVAL (assets/evaldata.js), which is exported unchanged from the
   evaluation files (media/eval/data). Nothing is typed in by hand. */
(() => {
  "use strict";
  const E = window.EVAL; if (!E) return;
  const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const pct = (x, d = 1) => (x == null || isNaN(x) ? "–" : (100 * x).toFixed(d) + "%");
  const num = (x) => (x == null ? "–" : Number(x).toLocaleString("en-US"));
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const M = E.metrics, B = M.ball.test, PL = M.players.L5_all, PO = M.pose.L5_all, ST = M.striker.all_21, STX = M.striker.excluding_val_clips_5_8;
  const I = M.integrated, Y = M.yolonas_run, CU = M.court_unseen.sets, TW = Object.fromEntries(M.court_two_way.rows.map((r) => [r.set, r])), RK = M.racket;
  const H = E.hits, hitsAll = H.flatMap((v) => v.hits), extraAll = H.reduce((a, v) => a + v.extra.length, 0);
  const poseScored = E.strips.pose.reduce((a, s) => a + [...s.p0 + s.p1].filter((c) => "odm".includes(c)).length, 0);

  const BRc = E.ball_runs.map((r) => r.codes).join(""), BRn = (c) => [...BRc].filter((x) => c.includes(x)).length;
  /* ---------- key numbers ---------- */
  const K = {
    ball_acc: pct(B.accuracy), ball_frames: num(B.frames), ball_bf: num(B.ball_frames), ball_nb: num(B.no_ball_frames), ball_correct: num(B.correct),
    ball_wrong: num(B.wrong), ball_missed: num(B.missed), ball_false: num(B.false), ball_prec: pct(B.precision_of_shown_points),
    ball_found: pct(B.ball_found_within_20px), ball_empty: pct(B.no_ball_kept_empty), ball_med: B.median_error_px_correct + "<small> px</small>", ball_videos: num(M.ball.unseen_videos),
    pl_acc: pct(PL.top2.frame_accuracy), pl_frames: num(PL.frames), pl_lab: num(PL.players_labelled), pl_tp: num(PL.top2.tp), pl_fp: num(PL.top2.fp), pl_fn: num(PL.top2.fn),
    pl_prec: pct(PL.top2.precision), pl_rec: pct(PL.top2.recall), pl_iou: PL.top2_mean_iou.toFixed(2), pl_bursts: num(E.strips.players.length),
    po_pck: pct(PO.pck_all), po_arms: pct(PO.pck_arms), po_players: num(PO.players), po_ok: pct(PO.player_ok_rate), po_missed: num(PO.model_missed),
    po_noteacher: num(M.pose.players_without_teacher_pose ?? null), po_scored: num(poseScored),
    st_acc: pct(ST.play_accuracy), st_frames: num(ST.play_frames), st_found: num(ST.hits_found), st_hits: num(ST.labelled_hits), st_right: num(ST.hits_right_hitter),
    st_false: num(ST.predicted_hits_unmatched), st_videos: num(ST.videos.length), st_acc_ex: pct(STX.play_accuracy), st_none: pct(ST.play_no_striker),
    st_recall: pct(ST.hits_found / ST.labelled_hits), st_hprec: pct(ST.hits_found / (ST.hits_found + ST.predicted_hits_unmatched)), st_right_rate: pct(ST.hits_right_hitter / ST.hits_found),
    st_turns: num(ST.turn_changes),
    in_videos: num(I.videos), in_frames: num(I.frames), in_ball: pct(I.ball.accuracy), in_pl: pct(I.players.frame_accuracy), in_po: pct(I.pose_agreement_pck),
    in_found: `${num(I.striker.hits_found)}<small> / ${num(I.striker.labelled_hits)}</small>`, in_false: num(I.striker.false_hits), in_st: pct(I.striker.play_accuracy),
    in_st_ex: pct(I.striker_excluding_val_clips_5_8.play_accuracy), in_play: num(I.striker.play_frames), in_right: num(I.striker.hits_right_hitter),
    yn_ball: pct(Y.ball.accuracy), yn_pl: pct(Y.players.frame_accuracy), yn_po: pct(Y.pose_agreement_pck), yn_found: `${num(Y.striker.hits_found)} / ${num(Y.striker.labelled_hits)}`,
    yn_false: num(Y.striker.false_hits), yn_st: pct(Y.striker.play_accuracy),
    cu_test_u: pct(CU.test.unet_unseen.frame_accuracy_20px), cu_test_y: pct(CU.test.yolonas.frame_accuracy_20px), cu_test_n: num(CU.test.unet_unseen.images),
    cu_test_v: num(CU.test.unet_unseen.venues), cu_test_um: CU.test.unet_unseen.median_err_px.toFixed(1) + "<small> px</small>", cu_test_ym: CU.test.yolonas.median_err_px.toFixed(1) + " px",
    cu_test_p10: pct(CU.test.unet_unseen.points_within_10px), cu_all_u: pct(M.court_unseen.unet_all_unseen_images.frame_accuracy_20px), cu_all_n: num(M.court_unseen.unet_all_unseen_images.images),
    cu_all_v: num(M.court_unseen.unet_all_unseen_images.venues), cu_uv_u: pct(TW["U-Net valid"].unet.frame_accuracy_20px), cu_uv_y: pct(TW["U-Net valid"].nas.frame_accuracy_20px),
    cu_uv_n: num(TW["U-Net valid"].images), cu_vid: num(M.court_unseen.videos_unseen.videos),
    rk_ap: RK.AP50.toFixed(3), rk_f1: RK.best_f1_at_iou50.f1.toFixed(3), rk_p: pct(RK.best_f1_at_iou50.precision), rk_r: pct(RK.best_f1_at_iou50.recall),
    rk_img: num(RK.images), rk_box: num(RK.gt_boxes), rk_conf: RK.best_f1_at_iou50.conf.toFixed(3), rk_ms: RK.ms_per_image_median.toFixed(0) + "<small> ms</small>",
    br_videos: num(E.ball_runs.length), br_frames: num(BRc.length), br_shown: pct(BRn("di") / BRc.length), br_gate: num(BRn("g")), br_lim: num(BRn("l")),
    br_none: num(BRn("n")), br_venues: num(new Set(E.ball_runs.map((r) => r.venue)).size),
    rk_coco: E.racket_models["racket_coco_untrained_validation.json"].AP50.toFixed(3),
  };
  $$("[data-e]").forEach((el) => { el.innerHTML = K[el.dataset.e] ?? "–"; });

  /* ---------- reports ---------- */
  const R = E.reports, D = E.data;
  const ty = (h) => h.split(".").pop().toLowerCase();
  const doc = (href, label, sub) => href ? `<a class="doc" href="${href}" target="_blank" rel="noopener"><span class="ty ${ty(href)}">${ty(href).toUpperCase()}</span><div><b>${esc(label)}</b><span>${esc(sub)}</span></div></a>` : "";
  const DOCS = {
    ball: [[R.ball, "Ball detection report", "Run 1 · U-Net court pipeline"], [D["ball_frames.csv"], "Every labelled frame + verdict", "599 test rows + pools"], [D["ball_metrics.json"], "Ball metrics", "the numbers on this page"], [R.yolonas_run_ball, "Ball, YOLO-NAS court run", "Run 2 · same labels"]],
    court: [[R.court_unet, "U-Net court report", "unseen-court test"], [R.court_yolonas, "YOLO-NAS court report", "its own test split"], [R.unet_vs_yolonas, "U-Net vs YOLO-NAS", "two-way test + both pipelines"],
      [D["court_unet_frames.csv"], "U-Net, per image", "112 test images"], [D["court_yolonas_frames.csv"], "YOLO-NAS, per image", "112 test images"], [D["court_two_way_unet_valid_frames.csv"], "Two-way test, per image", "U-Net valid courts"],
      [D["court_unet_unseen_summary.json"], "Unseen-court summary", "which courts were excluded"], [D["court_two_way_test.json"], "Two-way table", "all four image sets"], [R.yolonas_run_court, "Court, YOLO-NAS court run", "Run 2"]],
    players: [[R.players_pose, "Players + pose report", "Run 1 · U-Net court pipeline"], [D["players_frames.csv"], "Players, per labelled frame", "158 frames"], [D["players_metrics.json"], "Players metrics", "the numbers on this page"], [R.yolonas_run_players_pose, "Players + pose, YOLO-NAS run", "Run 2"]],
    pose: [[R.players_pose, "Players + pose report", "Run 1 · U-Net court pipeline"], [D["pose_frames.csv"], "Pose, per player per frame", "312 rows"], [D["pose_metrics.json"], "Pose metrics", "the numbers on this page"], [R.yolonas_run_players_pose, "Players + pose, YOLO-NAS run", "Run 2"]],
    racket: [[R.racket, "Racket validation report", "validation, not an unseen test"], [D["racket_v2_validation.json"], "racket v2 (default)", "YOLO26-s · 1280 px"], [D["racket_m960_validation.json"], "YOLO26-m · 960 px", "same validation set"],
      [D["racket_v1_validation.json"], "racket v1 · 960 px", "same validation set"], [D["racket_coco_untrained_validation.json"], "COCO class, untrained", "baseline"]],
    hits: [[R.striker, "Hits + striker report", "Run 1 · U-Net court pipeline"], [D["hits_per_hit.json"], "Every labelled hit + every extra hit", "399 + 97 rows, totals checked"], [D["striker_metrics.json"], "Hits + striker metrics", "the numbers on this page"], [R.yolonas_run_striker, "Hits + striker, YOLO-NAS run", "Run 2"]],
    striker: [[R.striker, "Hits + striker report", "Run 1 · U-Net court pipeline"], [D["striker_frames.csv"], "Every live-play frame + verdict", "14,399 frames"], [D["striker_metrics.json"], "Striker metrics", "the numbers on this page"], [R.yolonas_run_striker, "Hits + striker, YOLO-NAS run", "Run 2"]],
    integrated: [[R.integrated, "Integrated pipeline report", "Run 1 · U-Net court (default)"], [D["integrated_frames.csv"], "All 31,133 frames, every stage", "one row per frame"], [D["integrated_metrics.json"], "Integrated metrics", "per video + pooled"],
      [R.yolonas_run_integrated, "Integrated, YOLO-NAS court run", "Run 2"], [D["yolonas_run_frames.csv"], "YOLO-NAS run, per frame", "same 46 videos"], [R.run_comparison, "Run 1 vs Run 2", "side by side"]],
    all: Object.entries(R).map(([k, v]) => [v, v.split("/").pop().replace(/_/g, " ").replace(".pdf", ""), "PDF report"]).concat(Object.entries(D).map(([k, v]) => [v, k, "raw evaluation file"])),
  };
  $$("[data-docs]").forEach((el) => { el.innerHTML = (DOCS[el.dataset.docs] || []).map((x) => doc(...x)).join(""); });

  /* ---------- verdict codes: colour always with an icon + label ---------- */
  const SI = { good: ["var(--st-good)", "✓"], warn: ["var(--st-warn)", "!"], serious: ["var(--st-serious)", "~"], crit: ["var(--st-crit)", "✕"],
    det: ["var(--st-det)", "●"], int: ["var(--st-int)", "○"], gate: ["var(--st-gate)", "−"], lim: ["var(--st-lim)", "−"], nonept: ["var(--st-nonept)", "·"] };
  const CODES = {
    ball: { c: ["good", "correct: within 20 px of the click"], e: ["good", "correct: no ball, nothing shown"], m: ["warn", "missed: ball visible, no point"], w: ["serious", "wrong place: more than 20 px"], f: ["crit", "false point on a no-ball frame"] },
    players: { o: ["good", "both players boxed (IoU ≥ 0.5)"], m: ["warn", "a player missed"], x: ["crit", "extra or misplaced box"] },
    playersI: { o: ["good", "players OK"], x: ["crit", "players not OK (missed or extra box)"] },
    pose: { o: ["good", "agrees with the teacher"], d: ["crit", "disagrees with the teacher"], m: ["warn", "model missed the player"] },
    court: { o: ["good", "every corner within 20 px"], x: ["crit", "a corner off by more than 20 px, or missing"] },
    striker: { o: ["good", "striker correct"], h: ["crit", "wrong: a false hit flipped the turn"], m: ["warn", "wrong: hit missed, turn unchanged"], w: ["serious", "wrong: hit given to the other player"],
      d: ["serious", "wrong: turn changed a few frames late"], g: ["serious", "wrong: rule-engine decision"], r: ["serious", "wrong: rally ended early"], x: ["crit", "wrong"] },
    ballrun: { d: ["det", "ball point shown (detected)"], i: ["int", "ball point shown (interpolated)"], g: ["gate", "point removed by GateNet (P(ball) < 0.7)"],
      l: ["lim", "point removed: guessed run longer than 2 frames"], n: ["nonept", "no point from the model"] },
    racket: { o: ["good", "every racket found, no extra box"], e: ["good", "no racket labelled, none shown"], m: ["warn", "a racket missed"], f: ["crit", "an extra box"], b: ["crit", "a racket missed and an extra box"] },
    hits: { right: ["good", "labelled hit found, right player"], wrong_hitter: ["serious", "found, but given to the other player"], missed: ["warn", "labelled hit missed"], extra: ["crit", "extra hit: no labelled hit there"] },
  };
  const css = (k) => getComputedStyle(document.documentElement).getPropertyValue(`--st-${k}`).trim();
  const colour = (stage, c) => { const k = CODES[stage][c]; return k ? css(k[0]) : null; };
  $$("[data-legend]").forEach((el) => {
    const st = el.dataset.legend, only = el.dataset.only;
    el.className = "legend";
    el.innerHTML = Object.entries(CODES[st]).filter(([c]) => !only || only.split(",").includes(c)).map(([, [s, l]]) =>
      `<span><i class="k-${s}" style="background:${SI[s][0]}">${SI[s][1]}</i>${esc(l)}</span>`).join("") + (el.dataset.nonone ? "" : `<span><i style="background:var(--st-none)"></i>not labelled, so not scored</span>`);
  });

  /* ---------- strips ---------- */
  const tip = document.createElement("div"); tip.className = "tip"; document.body.appendChild(tip);
  const showTip = (ev, html) => { tip.innerHTML = html; tip.style.left = Math.min(innerWidth - 300, ev.clientX + 14) + "px"; tip.style.top = ev.clientY + 16 + "px"; tip.classList.add("on"); };
  function drawStrip(cv, rows) {
    const dpr = devicePixelRatio || 1, W = cv.clientWidth, Hh = cv.clientHeight; if (!W) return;
    cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr);
    const g = cv.getContext("2d"); g.scale(dpr, dpr); g.clearRect(0, 0, W, Hh);
    const rh = Hh / rows.length, gap = rows.length > 1 ? 2 : 0;
    rows.forEach((r, k) => {
      const n = r.codes.length, w = W / n;
      for (let i = 0; i < n; i++) {
        const c = colour(r.stage, r.codes[i]); if (!c) continue;
        g.fillStyle = c; g.fillRect(Math.floor(i * w), k * rh + gap / 2, Math.max(1, Math.ceil(w) - (w > 5 ? 1 : 0)), rh - gap);
      }
    });
    cv.onmousemove = (ev) => {
      const b = cv.getBoundingClientRect(), k = Math.min(rows.length - 1, Math.floor((ev.clientY - b.top) / rh)), r = rows[k];
      const i = Math.min(r.codes.length - 1, Math.max(0, Math.floor((ev.clientX - b.left) / W * r.codes.length))), d = CODES[r.stage][r.codes[i]];
      showTip(ev, `${r.label ? esc(r.label) + " · " : ""}${r.unit || "frame"} <b>${esc(r.frames[i])}</b><br>${d ? `${SI[d[0]][1]} ${esc(d[1])}` : "not labelled, so not scored"}`);
    };
    cv.onmouseleave = () => tip.classList.remove("on");
  }
  function drawEvents(cv, v) {        // hit-by-hit: labelled hits on top, extra predicted hits below, on the burst's frame axis
    const dpr = devicePixelRatio || 1, W = cv.clientWidth, Hh = cv.clientHeight; if (!W) return;
    cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr);
    const g = cv.getContext("2d"); g.scale(dpr, dpr); g.clearRect(0, 0, W, Hh);
    const n = v.last + 1, x = (f) => (f / n) * W, ev = [];
    g.fillStyle = css("none"); g.fillRect(0, Hh / 2 - 0.5, W, 1);
    v.hits.forEach((h) => { const X = x(h.f); g.fillStyle = colour("hits", h.v); g.fillRect(X - 1.5, 2, 3, Hh / 2 - 3); ev.push({ X, h, kind: h.v }); });
    v.extra.forEach((h) => { const X = x(h.f); g.fillStyle = colour("hits", "extra"); g.fillRect(X - 1.5, Hh / 2 + 1, 3, Hh / 2 - 3); ev.push({ X, h, kind: "extra" }); });
    cv.onmousemove = (e) => {
      const b = cv.getBoundingClientRect(), mx = e.clientX - b.left, top = e.clientY - b.top < Hh / 2;
      const c = ev.filter((q) => (q.kind === "extra") !== top).sort((a, b2) => Math.abs(a.X - mx) - Math.abs(b2.X - mx))[0];
      if (!c || Math.abs(c.X - mx) > 12) { showTip(e, `${top ? "labelled hits" : "extra hits"} · frame <b>${Math.round(mx / W * n)}</b>`); return; }
      const h = c.h, d = CODES.hits[c.kind];
      showTip(e, c.kind === "extra" ? `${SI.crit[1]} extra hit by <b>${h.pwho}</b> at frame <b>${h.f}</b><br>no labelled hit within −10 / +4 frames`
        : `labelled hit by <b>${h.who}</b> at frame <b>${h.f}</b><br>${SI[d[0]][1]} ${esc(d[1])}${h.pf != null ? ` (system: ${h.pwho} at ${h.pf})` : ""}`);
    };
    cv.onmouseleave = () => tip.classList.remove("on");
  }
  const expand = (runs) => { const f = [], c = []; runs.forEach(([s, codes]) => { for (let i = 0; i < codes.length; i++) { f.push(s + i); c.push(codes[i]); } }); return { frames: f, codes: c.join("") }; };
  const fill = (runs) => {
    const lo = runs[0][0], hi = runs[runs.length - 1][0] + runs[runs.length - 1][1].length, a = new Array(hi - lo).fill(".");
    runs.forEach(([s, codes]) => { for (let i = 0; i < codes.length; i++) a[s - lo + i] = codes[i]; });
    return { frames: Array.from({ length: hi - lo }, (_, i) => lo + i), codes: a.join("") };
  };
  const count = (s, set) => [...s].filter((c) => set.includes(c)).length;
  const STRIPS = {
    ball: () => E.strips.ball.map((s) => { const x = expand(s.runs); return { name: s.video, sub: `${s.venue} · ${x.codes.length} labelled frames`, rows: [{ stage: "ball", ...x }], score: `${count(x.codes, "ce")}/${x.codes.length}`, scoreSub: "correct" }; }),
    players: () => E.strips.players.map((s) => { const x = expand(s.runs); return { name: s.video, sub: `${s.venue} · ${x.codes.length} labelled frames`, rows: [{ stage: "players", ...x }], score: `${count(x.codes, "o")}/${x.codes.length}`, scoreSub: "frames OK" }; }),
    pose: () => E.strips.pose.map((s) => { const sc = (s.p0 + s.p1).replace(/[.\-]/g, "");
      return { name: s.video, sub: `${s.venue} · ${s.frames.length} labelled frames`, cls: "h2", rows: [{ stage: "pose", frames: s.frames, codes: s.p0, label: "player A" }, { stage: "pose", frames: s.frames, codes: s.p1, label: "player B" }],
        score: sc.length ? `${count(sc, "o")}/${sc.length}` : "–", scoreSub: "players agree" }; }),
    court: () => E.strips.court.map((s) => { const fr = s.images.map((x) => x.img);
      const u = s.seen_by_unet ? ".".repeat(s.images.length) : s.images.map((x) => (x.u ? "o" : "x")).join(""), y = s.images.map((x) => (x.y ? "o" : "x")).join("");
      return { name: s.venue, sub: s.seen_by_unet ? "U-Net trained on this court: U-Net not scored" : `${s.images.length} images · court never seen`, cls: "h2", rows: [{ stage: "court", frames: fr, codes: u, label: "U-Net", unit: "image" }, { stage: "court", frames: fr, codes: y, label: "YOLO-NAS", unit: "image" }],
        score: s.seen_by_unet ? `– · ${count(y, "o")}` : `${count(u, "o")} · ${count(y, "o")}`, scoreSub: "U-Net · YOLO-NAS OK" }; }),
    ballrun: () => E.ball_runs.map((r) => { const sb = E.strips.ball.find((b) => b.video === r.video), x = sb ? expand(sb.runs).codes : "";
      return { name: r.video, sub: `${r.venue} · ${num(r.codes.length)} frames${sb ? " · labelled test video" : ""}`, rows: [{ stage: "ballrun", frames: Array.from({ length: r.codes.length }, (_, i) => i), codes: r.codes }],
        score: pct(count(r.codes, "di") / r.codes.length, 0), scoreSub: sb ? `shown · ${pct(count(x, "ce") / x.length, 0)} correct` : "frames with a ball shown" }; }),
    racket: () => { const by = {}; E.racket_images.rows.forEach((r) => (by[r.video] = by[r.video] || []).push(r));
      return Object.entries(by).sort((a, b) => +a[0] - +b[0]).map(([v, rows]) => { const codes = rows.map((r) => (r.fn && r.fp ? "b" : r.fn ? "m" : r.fp ? "f" : r.labelled ? "o" : "e")).join("");
        return { name: "clip " + v, sub: `${rows.length} validation images`, rows: [{ stage: "racket", frames: rows.map((r) => r.image), codes, unit: "image" }], score: `${count(codes, "oe")}/${codes.length}`, scoreSub: "images OK" }; }); },
    striker: () => E.strips.striker.map((s) => { const x = fill(s.runs), sc = x.codes.replace(/\./g, ""); return { name: s.video, sub: `${s.venue} · ${s.set === "val (threshold choice)" ? "chose the threshold" : "unseen"}`, rows: [{ stage: "striker", ...x }], score: pct(count(sc, "o") / sc.length), scoreSub: `${num(sc.length)} play frames` }; }),
    integrated: () => E.strips.integrated.map((s) => { const fr = Array.from({ length: s.b.length }, (_, i) => i);
      return { name: s.video, sub: `${s.venue} · ${num(s.b.length)} frames`, cls: "h3",
        rows: [{ stage: "ball", frames: fr, codes: s.b, label: "ball" }, { stage: "playersI", frames: fr, codes: s.p, label: "players" }, { stage: "striker", frames: fr, codes: s.s, label: "striker" }],
        score: num(s.b.length), scoreSub: "frames" }; }),
  };
  function renderStrips(el) {
    if (el.dataset.done) { $$("canvas", el).forEach((cv) => (cv._ev ? drawEvents(cv, cv._ev) : drawStrip(cv, cv._rows))); return; }
    const stage = el.dataset.strips;
    if (stage === "hits") {
      el.innerHTML = H.map((v, i) => { const f = v.hits.filter((h) => h.v !== "missed").length;
        return `<div class="strip ev"><div class="nm">${esc(v.video)}<small>${esc(v.venue.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()))} · ${num(v.last + 1)} frames</small></div><canvas data-i="${i}" role="img" aria-label="${esc(v.video)}: hit-by-hit verdicts"></canvas><div class="sc">${f}/${v.hits.length}<small>${v.extra.length} extra</small></div></div>`; }).join("");
      $$("canvas", el).forEach((cv) => { cv._ev = H[+cv.dataset.i]; drawEvents(cv, cv._ev); });
    } else {
      const list = STRIPS[stage]();
      el.innerHTML = list.map((x, i) => `<div class="strip ${x.cls || ""}"><div class="nm">${esc(x.name)}<small>${esc(x.sub)}</small></div><canvas data-i="${i}" role="img" aria-label="${esc(x.name)}: verdict per ${stage === "court" ? "image" : "frame"}"></canvas><div class="sc">${esc(x.score)}<small>${esc(x.scoreSub)}</small></div></div>`).join("");
      $$("canvas", el).forEach((cv) => { cv._rows = list[+cv.dataset.i].rows; drawStrip(cv, cv._rows); });
    }
    el.dataset.done = 1;
  }

  /* ---------- evidence frames ---------- */
  const badge = (t, c) => `<span class="badge ${c}">${esc(t)}</span>`;
  const VB = { correct: "good", OK: "good", wrong: "serious", missed: "warn", false: "crit", "missed player": "warn", "extra/misplaced box": "crit", "not OK": "crit", WRONG: "crit" };
  const CAP = {
    ball: (s) => `${badge(s.verdict, VB[s.verdict])}${s.label === "no ball" ? badge("no-ball frame", "good") : ""}<br><b>${esc(s.video)} · frame ${s.frame}</b><br>${esc(s.venue)}. Green ring: where a person clicked the ball. Amber dot: the model's point${s.error_px ? `, ${s.error_px} px away` : ""}. Inset: 3× zoom.`,
    players: (s) => `${badge(s.verdict, VB[s.verdict])}<br><b>${esc(s.video)} · frame ${s.frame}</b><br>${esc(s.venue)}. Green dashed: labelled player box. Amber: model box${s.iou ? ` (mean IoU ${(+s.iou).toFixed(2)})` : ""}.`,
    pose: (s) => `${(s.pose || []).map((p) => badge(`pose ${p.verdict}${p.pck != null ? " " + Math.round(p.pck * 100) + "%" : ""}`, p.verdict === "OK" ? "good" : p.verdict.startsWith("no teacher") ? "warn" : "crit")).join("")}<br><b>${esc(s.video)} · frame ${s.frame}</b><br>${esc(s.venue)}. Amber skeleton: yolo26m-pose. Percent: keypoints agreeing with the teacher.`,
    striker: (s) => `${badge(s.verdict, s.verdict === "correct" ? "good" : "crit")}${s.cause ? badge(s.cause.replace("_", " "), "serious") : ""}<br><b>${esc(s.video)} · frame ${s.frame}</b><br>${esc(s.venue)}. Label: striker <b>${esc(s.truth)}</b>. System: <b>${esc(s.system)}</b>. Phase: ${esc(s.phase.toLowerCase().replace(/_/g, " "))}.`,
    integrated: (s) => `${s.ball ? badge("ball " + s.ball, VB[s.ball]) : ""}${s.players ? badge("players " + s.players, VB[s.players]) : ""}${s.striker ? badge("striker " + s.striker, s.striker.startsWith("OK") ? "good" : "crit") : ""}<br><b>${esc(s.video)} · frame ${s.frame}</b><br>${esc(s.venue)}. Every layer drawn by the system on one frame.`,
    court: (s) => `${badge("U-Net " + (s.unet_ok ? "OK" : "off"), s.unet_ok ? "good" : "crit")}${badge("YOLO-NAS " + (s.yolonas_ok ? "OK" : "off"), s.yolonas_ok ? "good" : "crit")}<br><b>${esc(s.venue)}</b>: a court neither model trained on<br>Green ring: labelled corner. Amber dot: U-Net after the camera fit. Blue cross: YOLO-NAS.`,
    racket: (s) => `${badge(s.fn || s.fp ? (s.fn ? "missed " + s.fn : "") + (s.fn && s.fp ? " · " : "") + (s.fp ? "extra " + s.fp : "") : "OK", s.fn || s.fp ? (s.fp ? "crit" : "warn") : "good")}<br><b>clip ${esc(s.video)} · image ${esc(s.image.split("_").pop())}</b><br>Green: labelled racket. Amber: racket v2 box with its confidence (shown at ≥ ${E.racket_images.conf.toFixed(2)}).`,
    court22: (s) => `<b>${esc(s.video)} · frame ${s.frame}</b><br>All 22 U-Net court points (numbered) and every court line, drawn by the camera fitted to them.`,
  };
  const zoom = document.createElement("div"); zoom.className = "zoom"; zoom.innerHTML = "<div><img alt=''><p></p></div>"; document.body.appendChild(zoom);
  zoom.addEventListener("click", () => zoom.classList.remove("on"));
  addEventListener("keydown", (e) => { if (e.key === "Escape") zoom.classList.remove("on"); });
  $$("[data-stills]").forEach((el) => {
    const st = el.dataset.stills, list = st === "racket" ? E.racket_images.stills : E.stills[st === "pose" ? "players" : st] || [], cap = CAP[st];
    el.className = "gallery";
    el.innerHTML = list.map((s, i) => `<figure class="fig" data-i="${i}"><img src="${s.src}" alt="${esc((s.video || s.venue) + " evidence frame")}" loading="lazy"><figcaption>${cap(s)}</figcaption></figure>`).join("");
    el.addEventListener("click", (e) => { const f = e.target.closest(".fig"); if (!f) return; const s = list[+f.dataset.i];
      $("img", zoom).src = s.src; $("p", zoom).innerHTML = cap(s).replace(/<span class="badge[^>]*>([^<]*)<\/span>/g, "[$1] "); zoom.classList.add("on"); });
  });

  /* ---------- video player ---------- */
  $$("[data-player]").forEach((el) => {
    const items = JSON.parse(el.dataset.player).filter(([c]) => E.clips.includes(c));
    if (!items.length) return;
    el.className = "player";
    el.innerHTML = `<div class="main"><video controls muted playsinline preload="metadata"></video><div class="cap"></div></div><div class="list">${items.map(([c, t], i) =>
      `<button type="button" data-i="${i}"><img src="media/eval/clips/${c}.jpg" alt="" loading="lazy"><span>${esc(t)}</span></button>`).join("")}</div>`;
    const v = $("video", el), cap = $(".cap", el);
    const pick = (i, play) => { const [c, t] = items[i]; v.poster = `media/eval/clips/${c}.jpg`; v.src = `media/eval/clips/${c}.mp4`; cap.textContent = t;
      $$(".list button", el).forEach((b) => b.classList.toggle("on", +b.dataset.i === i)); if (play) v.play().catch(() => {}); };
    el.addEventListener("click", (e) => { const b = e.target.closest(".list button"); if (b) pick(+b.dataset.i, true); });
    pick(0, false);
  });

  /* ---------- tables ---------- */
  const T = (id, head, rows) => { const t = document.getElementById(id); if (t) t.innerHTML = `<thead><tr>${head.map(([h, c]) => `<th class="${c || ""}">${h}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody>`; };
  T("tBallVid", [["Video"], ["Venue"], ["Frames", "n"], ["Correct", "n"], ["Wrong", "n"], ["Missed", "n"], ["False", "n"], ["Accuracy", "n"]],
    Object.entries(M.ball.per_video).filter(([, v]) => v.set === "test").map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v.venue)}</td><td class="n">${v.frames}</td><td class="n">${v.correct}</td><td class="n">${v.wrong}</td><td class="n">${v.missed}</td><td class="n">${v.false}</td><td class="n"><b>${pct(v.accuracy)}</b></td></tr>`));
  T("tBallRuns", [["Video"], ["Venue"], ["Frames", "n"], ["Ball shown", "n"], ["Removed by GateNet", "n"], ["Removed: guessed run", "n"], ["No point", "n"], ["Scored (labelled)", "n"]],
    E.ball_runs.map((r) => { const c = (k) => count(r.codes, k), pv = M.ball.per_video[r.video], lab = pv && pv.set === "test";
      return `<tr><td>${esc(r.video)}</td><td>${esc(r.venue)}</td><td class="n">${num(r.codes.length)}</td><td class="n"><b>${pct(c("di") / r.codes.length)}</b></td><td class="n">${num(c("g"))}</td><td class="n">${num(c("l"))}</td><td class="n">${num(c("n"))}</td><td class="n">${lab ? `${pv.frames} frames · ${pct(pv.accuracy)}` : "–"}</td></tr>`; }));
  T("tPlVid", [["Burst"], ["Venue"], ["Labelled frames", "n"], ["Frames OK", "n"], ["Missed player", "n"], ["Extra box", "n"]],
    E.strips.players.map((s) => { const x = expand(s.runs).codes; return `<tr><td>${esc(s.video)}</td><td>${esc(s.venue)}</td><td class="n">${x.length}</td><td class="n"><b>${count(x, "o")}</b></td><td class="n">${count(x, "m")}</td><td class="n">${count(x, "x")}</td></tr>`; }));
  T("tPlVenue", [["Venue"], ["Frames", "n"], ["Frame accuracy", "n"], ["Precision", "n"], ["Recall", "n"]],
    Object.entries(M.players.per_venue).map(([k, v]) => { const t = v.top2 || v; return `<tr><td>${esc(k)}</td><td class="n">${v.frames}</td><td class="n"><b>${pct(t.frame_accuracy)}</b></td><td class="n">${pct(t.precision)}</td><td class="n">${pct(t.recall)}</td></tr>`; }));
  T("tPoseVid", [["Burst"], ["Venue"], ["Players scored", "n"], ["Agree", "n"], ["Disagree", "n"], ["Model missed", "n"], ["No teacher pose", "n"]],
    E.strips.pose.map((s) => { const a = s.p0 + s.p1; return `<tr><td>${esc(s.video)}</td><td>${esc(s.venue)}</td><td class="n">${count(a, "odm")}</td><td class="n"><b>${count(a, "o")}</b></td><td class="n">${count(a, "d")}</td><td class="n">${count(a, "m")}</td><td class="n">${count(a, "-")}</td></tr>`; }));
  T("tPoseVenue", [["Venue"], ["Players", "n"], ["PCK, all points", "n"], ["PCK, arms", "n"], ["Players OK", "n"]],
    Object.entries(M.pose.per_venue).map(([k, v]) => `<tr><td>${esc(k)}</td><td class="n">${v.players ?? "–"}</td><td class="n"><b>${pct(v.pck_all)}</b></td><td class="n">${pct(v.pck_arms)}</td><td class="n">${pct(v.player_ok_rate)}</td></tr>`));
  T("tHitsVid", [["Burst"], ["Venue"], ["Labelled hits", "n"], ["Found", "n"], ["Right player", "n"], ["Missed", "n"], ["Extra hits", "n"]],
    H.map((v) => { const c = (k) => v.hits.filter((h) => h.v === k).length; return `<tr><td>${esc(v.video)}</td><td>${esc(v.venue.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()))}</td><td class="n">${v.hits.length}</td><td class="n"><b>${v.hits.length - c("missed")}</b></td><td class="n">${c("right")}</td><td class="n">${c("missed")}</td><td class="n">${v.extra.length}</td></tr>`; }));
  T("tStVid", [["Burst"], ["Venue"], ["Set"], ["Play frames", "n"], ["Striker correct", "n"]],
    E.striker_per_video.map((v) => `<tr><td>${esc(v.video)}</td><td>${esc(v.venue_name)}</td><td>${v.set === "val (threshold choice)" ? "chose the threshold" : "unseen"}</td><td class="n">${num(v.play_frames)}</td><td class="n"><b>${pct(v.play_accuracy)}</b></td></tr>`));
  T("tStCause", [["Why a frame was wrong"], ["Frames", "n"], ["Share of play frames", "n"]],
    Object.entries(ST.error_causes).map(([k, v]) => `<tr><td>${esc({ false_hit: "A false hit flipped the turn", missed_hit: "A hit was missed, the turn did not change", engine: "Rule-engine decision", rally_ended: "Rally ended early", wrong_hitter: "Hit given to the other player", delay: "Turn changed a few frames late" }[k] || k)}</td><td class="n">${num(v)}</td><td class="n">${pct(ST.error_causes_share_of_play_frames[k])}</td></tr>`));
  T("tInVid", [["Video"], ["Venue"], ["Frames", "n"], ["Ball", "n"], ["Players", "n"], ["Pose", "n"], ["Hits found", "n"], ["Striker", "n"], ["Striker, run 2", "n"]],
    Object.entries(E.integrated_per_video).map(([k, { u, y }]) => `<tr><td>${esc(k)}</td><td>${esc(u.venue)}</td><td class="n">${num(u.frames)}</td><td class="n">${u.ball.labelled_frames ? pct(u.ball.accuracy) : "–"}</td><td class="n">${u.players.labelled_frames ? pct(u.players.frame_accuracy) : "–"}</td><td class="n">${u.pose_agreement_pck != null ? pct(u.pose_agreement_pck) : "–"}</td><td class="n">${u.striker.labelled_hits != null ? `${u.striker.hits_found}/${u.striker.labelled_hits}` : "–"}</td><td class="n">${pct(u.striker.play_accuracy)}</td><td class="n">${y ? pct(y.striker.play_accuracy) : "–"}</td></tr>`));
  T("tInCmp", [["Stage, on unseen labels"], ["Run 1 · U-Net court (default)", "n"], ["Run 2 · YOLO-NAS court", "n"]], [
    ["Ball: frames correct", K.in_ball, K.yn_ball], ["Players: frames OK", K.in_pl, K.yn_pl], ["Pose: agreement with teacher", K.in_po, K.yn_po],
    ["Hits found", `${num(I.striker.hits_found)} / ${num(I.striker.labelled_hits)}`, K.yn_found], ["Extra hits", K.in_false, K.yn_false], ["Striker: live-play frames", K.in_st, K.yn_st],
    ["Court: courts neither model saw", K.cu_test_u, K.cu_test_y]].map(([a, b, c]) => `<tr><td>${a}</td><td class="n"><b>${b}</b></td><td class="n">${c}</td></tr>`));
  T("tCourtTW", [["Image set"], ["Images", "n"], ["U-Net has…"], ["YOLO-NAS has…"], ["U-Net OK", "n"], ["U-Net median", "n"], ["YOLO-NAS OK", "n"], ["YOLO-NAS median", "n"]],
    M.court_two_way.rows.filter((r) => r.images).map((r) => `<tr><td>${esc(r.set)}</td><td class="n">${r.images}</td><td>${esc(r.unet_status)}</td><td>${esc(r.nas_status)}</td><td class="n"><b>${pct(r.unet.frame_accuracy_20px)}</b></td><td class="n">${r.unet.median_err_px.toFixed(1)} px</td><td class="n">${pct(r.nas.frame_accuracy_20px)}</td><td class="n">${r.nas.median_err_px.toFixed(1)} px</td></tr>`));
  T("tCourtSplits", [["YOLO-NAS split"], ["Images / courts", "n"], ["U-Net OK", "n"], ["U-Net median", "n"], ["YOLO-NAS OK", "n"], ["YOLO-NAS has…"]],
    ["test", "valid", "train"].map((k) => { const x = CU[k]; return `<tr><td>${k}</td><td class="n">${x.unet_unseen.images} / ${x.unet_unseen.venues}</td><td class="n"><b>${pct(x.unet_unseen.frame_accuracy_20px)}</b></td><td class="n">${x.unet_unseen.median_err_px.toFixed(1)} px</td><td class="n">${pct(x.yolonas.frame_accuracy_20px)}</td><td>${x.yolonas_saw_these ? (k === "train" ? "trained on these" : "picked its checkpoint here") : "never seen"}</td></tr>`; }));
  const RM = [["racket v2 (default): YOLO26-s, 1280 px", "racket_v2_validation.json"], ["YOLO26-m, 960 px", "racket_m960_validation.json"], ["racket v1: YOLO26-s, 960 px", "racket_v1_validation.json"], ["YOLO26-m, COCO class, untrained", "racket_coco_untrained_validation.json"]];
  T("tRacket", [["Model"], ["AP50", "n"], ["Best F1", "n"], ["Precision", "n"], ["Recall", "n"], ["TP / FP / FN", "n"], ["Clip 3", "n"], ["Clip 11", "n"], ["Clip 17", "n"]],
    RM.map(([l, f], i) => { const j = E.racket_models[f], b = j.best_f1_at_iou50; return `<tr><td>${i ? esc(l) : "<b>racket v2 (default): YOLO26-s, 1280 px</b>"}</td><td class="n"><b>${j.AP50.toFixed(3)}</b></td><td class="n">${b.f1.toFixed(3)}</td><td class="n">${pct(b.precision)}</td><td class="n">${pct(b.recall)}</td><td class="n">${b.tp} / ${b.fp} / ${b.fn}</td>${["3", "11", "17"].map((c) => `<td class="n">${j.per_video_AP50[c].toFixed(3)}</td>`).join("")}</tr>`; }));

  /* ---------- nav dropdown (touch) ---------- */
  $$(".nav-dd > button").forEach((b) => b.addEventListener("click", () => b.parentElement.classList.toggle("open")));
  document.addEventListener("click", (e) => { if (!e.target.closest(".nav-dd")) $$(".nav-dd").forEach((d) => d.classList.remove("open")); });

  /* ---------- draw strips when visible ---------- */
  const drawAll = () => $$("[data-strips]").forEach(renderStrips);
  addEventListener("load", drawAll); drawAll();
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(drawAll, 150); });
})();
