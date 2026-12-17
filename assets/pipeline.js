/* December 2026 pages: every number is read from window.EVAL (assets/evaldata.js), which is exported from the
   evaluation files themselves (media/eval/data). Nothing here is typed in by hand. */
(() => {
  "use strict";
  const E = window.EVAL; if (!E) return;
  const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const pct = (x, d = 1) => (x == null || isNaN(x) ? "–" : (100 * x).toFixed(d) + "%");
  const num = (x) => (x == null ? "–" : Number(x).toLocaleString("en-US"));
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const M = E.metrics, B = M.ball.test, PL = M.players.L5_all, PO = M.pose.L5_all, ST = M.striker.all_21, STX = M.striker.excluding_val_clips_5_8;
  const I = M.integrated, Y = M.yolonas_run, CU = M.court_unseen.sets, TW = Object.fromEntries(M.court_two_way.rows.map((r) => [r.set, r])), RK = M.racket;

  /* ---------- key numbers ---------- */
  const K = {
    ball_acc: pct(B.accuracy), ball_frames: num(B.frames), ball_bf: num(B.ball_frames), ball_nb: num(B.no_ball_frames), ball_correct: num(B.correct),
    ball_wrong: num(B.wrong), ball_missed: num(B.missed), ball_false: num(B.false), ball_prec: pct(B.precision_of_shown_points),
    ball_found: pct(B.ball_found_within_20px), ball_empty: pct(B.no_ball_kept_empty), ball_med: B.median_error_px_correct + " px", ball_videos: num(M.ball.unseen_videos),
    pl_acc: pct(PL.top2.frame_accuracy), pl_frames: num(PL.frames), pl_lab: num(PL.players_labelled), pl_tp: num(PL.top2.tp), pl_fp: num(PL.top2.fp), pl_fn: num(PL.top2.fn),
    pl_prec: pct(PL.top2.precision), pl_rec: pct(PL.top2.recall), pl_iou: PL.top2_mean_iou.toFixed(2),
    po_pck: pct(PO.pck_all), po_arms: pct(PO.pck_arms), po_players: num(PO.players), po_ok: pct(PO.player_ok_rate), po_missed: num(PO.model_missed),
    st_acc: pct(ST.play_accuracy), st_frames: num(ST.play_frames), st_found: num(ST.hits_found), st_hits: num(ST.labelled_hits), st_right: num(ST.hits_right_hitter),
    st_false: num(ST.predicted_hits_unmatched), st_videos: num(ST.videos.length), st_acc_ex: pct(STX.play_accuracy), st_none: pct(ST.play_no_striker),
    in_videos: num(I.videos), in_frames: num(I.frames), in_ball: pct(I.ball.accuracy), in_pl: pct(I.players.frame_accuracy), in_po: pct(I.pose_agreement_pck),
    in_found: `${num(I.striker.hits_found)} / ${num(I.striker.labelled_hits)}`, in_false: num(I.striker.false_hits), in_st: pct(I.striker.play_accuracy),
    in_st_ex: pct(I.striker_excluding_val_clips_5_8.play_accuracy), in_play: num(I.striker.play_frames),
    yn_ball: pct(Y.ball.accuracy), yn_pl: pct(Y.players.frame_accuracy), yn_po: pct(Y.pose_agreement_pck), yn_found: `${num(Y.striker.hits_found)} / ${num(Y.striker.labelled_hits)}`,
    yn_false: num(Y.striker.false_hits), yn_st: pct(Y.striker.play_accuracy),
    cu_test_u: pct(CU.test.unet_unseen.frame_accuracy_20px), cu_test_y: pct(CU.test.yolonas.frame_accuracy_20px), cu_test_n: num(CU.test.unet_unseen.images),
    cu_test_v: num(CU.test.unet_unseen.venues), cu_test_um: CU.test.unet_unseen.median_err_px.toFixed(1) + " px", cu_test_ym: CU.test.yolonas.median_err_px.toFixed(1) + " px",
    cu_all_u: pct(M.court_unseen.unet_all_unseen_images.frame_accuracy_20px), cu_all_n: num(M.court_unseen.unet_all_unseen_images.images),
    cu_all_v: num(M.court_unseen.unet_all_unseen_images.venues), cu_uv_u: pct(TW["U-Net valid"].unet.frame_accuracy_20px), cu_uv_y: pct(TW["U-Net valid"].nas.frame_accuracy_20px),
    cu_uv_n: num(TW["U-Net valid"].images), cu_112_u: pct(M.court_unet.frame_accuracy_calibrated_20px), cu_112_y: pct(M.court_yolonas.frame_accuracy_20px),
    cu_vid: num(M.court_unseen.videos_unseen.videos),
    rk_ap: RK.AP50.toFixed(2), rk_f1: RK.best_f1_at_iou50.f1.toFixed(2), rk_p: pct(RK.best_f1_at_iou50.precision), rk_r: pct(RK.best_f1_at_iou50.recall),
    rk_img: num(RK.images), rk_box: num(RK.gt_boxes), rk_conf: RK.best_f1_at_iou50.conf.toFixed(3), rk_ms: RK.ms_per_image_median.toFixed(0) + " ms",
  };
  $$("[data-e]").forEach((el) => { el.innerHTML = K[el.dataset.e] ?? "–"; });

  /* ---------- evidence links ---------- */
  const R = E.reports, D = E.data;
  const link = (href, t, label) => `<a href="${href}" target="_blank" rel="noopener"><span class="t ${t.toLowerCase()}">${t}</span>${esc(label)}</a>`;
  const PROOF = {
    ball: [[R.ball, "PDF", "Ball report"], [D["ball_frames.csv"], "CSV", "Every labelled frame + verdict"], [D["ball_metrics.json"], "JSON", "Metrics"]],
    players: [[R.players_pose, "PDF", "Players + pose report"], [D["players_frames.csv"], "CSV", "Players, per frame"], [D["pose_frames.csv"], "CSV", "Pose, per player per frame"],
      [D["players_metrics.json"], "JSON", "Players metrics"], [D["pose_metrics.json"], "JSON", "Pose metrics"], [D["racket_v2_validation.json"], "JSON", "Racket validation"]],
    striker: [[R.striker, "PDF", "Hits + striker report"], [D["striker_frames.csv"], "CSV", "Every live-play frame + verdict"], [D["striker_metrics.json"], "JSON", "Metrics"]],
    court: [[R.court_unet, "PDF", "U-Net court report"], [R.court_yolonas, "PDF", "YOLO-NAS court report"], [R.unet_vs_yolonas, "PDF", "U-Net vs YOLO-NAS"],
      [D["court_unet_frames.csv"], "CSV", "U-Net, per image"], [D["court_yolonas_frames.csv"], "CSV", "YOLO-NAS, per image"],
      [D["court_two_way_unet_valid_frames.csv"], "CSV", "Two-way test, per image"], [D["court_unet_unseen_summary.json"], "JSON", "Unseen-court summary"], [D["court_two_way_test.json"], "JSON", "Two-way table"]],
    integrated: [[R.integrated, "PDF", "Integrated report"], [D["integrated_frames.csv"], "CSV", "All 31,133 frames, every stage"], [D["integrated_metrics.json"], "JSON", "Metrics"],
      [R.run_comparison, "PDF", "U-Net run vs YOLO-NAS run"], [R.yolonas_run_integrated, "PDF", "YOLO-NAS-court run report"], [D["yolonas_run_frames.csv"], "CSV", "YOLO-NAS-court run, per frame"]],
  };
  $$("[data-proof]").forEach((el) => { el.innerHTML = (PROOF[el.dataset.proof] || []).map((x) => link(...x)).join(""); });
  const LIB = [
    ["Run 1: U-Net court pipeline (default)", [[R.ball, "PDF", "Ball"], [R.players_pose, "PDF", "Players + pose"], [R.striker, "PDF", "Hits + striker"], [R.court_unet, "PDF", "U-Net court"], [R.integrated, "PDF", "Integrated"]]],
    ["Run 2: YOLO-NAS court pipeline", [[R.yolonas_run_ball, "PDF", "Ball"], [R.yolonas_run_players_pose, "PDF", "Players + pose"], [R.yolonas_run_striker, "PDF", "Hits + striker"], [R.yolonas_run_court, "PDF", "YOLO-NAS court"], [R.yolonas_run_integrated, "PDF", "Integrated"]]],
    ["Comparisons", [[R.run_comparison, "PDF", "Run 1 vs run 2"], [R.unet_vs_yolonas, "PDF", "U-Net vs YOLO-NAS court"], [R.court_yolonas, "PDF", "YOLO-NAS court model"]]],
    ["Frame-by-frame files", Object.entries(D).map(([k, v]) => [v, k.split(".").pop().toUpperCase(), k])],
  ];
  $$("[data-library]").forEach((el) => { el.innerHTML = LIB.map(([h, xs]) => `<h3>${esc(h)}</h3><div class="proof">${xs.filter((x) => x[0]).map((x) => link(...x)).join("")}</div>`).join(""); });

  /* ---------- verdict codes (status colours always come with an icon + label) ---------- */
  const ST_ = { good: ["var(--st-good)", "✓"], warn: ["var(--st-warn)", "!"], serious: ["var(--st-serious)", "~"], crit: ["var(--st-crit)", "✕"] };
  const CODES = {
    ball: { c: ["good", "correct (within 20 px)"], e: ["good", "correct: no ball, nothing shown"], m: ["warn", "missed: ball visible, no point shown"], w: ["serious", "wrong place (> 20 px)"], f: ["crit", "false point on a no-ball frame"] },
    players: { o: ["good", "both players boxed (IoU ≥ 0.5)"], m: ["warn", "a player missed"], x: ["crit", "extra or misplaced box"] },
    playersI: { o: ["good", "players OK (IoU ≥ 0.5)"], x: ["crit", "players not OK (missed or extra box)"] },
    striker: { o: ["good", "striker correct"], h: ["crit", "wrong: false hit flipped the turn"], m: ["warn", "wrong: hit missed, turn did not change"], w: ["serious", "wrong: hit given to the wrong player"],
      d: ["serious", "wrong: turn changed a few frames late"], g: ["serious", "wrong: rule-engine decision"], r: ["serious", "wrong: rally ended early"], x: ["crit", "wrong"] },
  };
  const colour = (stage, c) => { const k = CODES[stage][c]; return k ? getComputedStyle(document.documentElement).getPropertyValue(`--st-${k[0] === "crit" ? "crit" : k[0]}`).trim() : null; };
  function legend(stage, only) {
    return `<div class="legend">${Object.entries(CODES[stage]).filter(([c]) => !only || only.includes(c)).map(([c, [s, l]]) =>
      `<span><i class="k-${s}" style="background:${ST_[s][0]}">${ST_[s][1]}</i>${esc(l)}</span>`).join("")}<span><i style="background:var(--st-none)"></i>not labelled / not scored</span></div>`;
  }

  /* ---------- strips ---------- */
  const tip = document.createElement("div"); tip.className = "tip"; document.body.appendChild(tip);
  function drawStrip(cv, rows) {   // rows: [{stage, frames:[], codes:"", label}], stacked vertically in one canvas
    const dpr = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; if (!W) return;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const g = cv.getContext("2d"); g.scale(dpr, dpr); g.clearRect(0, 0, W, H);
    const rh = H / rows.length, gap = rows.length > 1 ? 2 : 0;
    rows.forEach((r, k) => {
      const n = r.codes.length, w = W / n;
      for (let i = 0; i < n; i++) {
        const c = colour(r.stage, r.codes[i]); if (!c) continue;
        g.fillStyle = c; g.fillRect(Math.floor(i * w), k * rh + gap / 2, Math.max(1, Math.ceil(w) - (w > 4 ? 1 : 0)), rh - gap);
      }
    });
    cv.onmousemove = (ev) => {
      const b = cv.getBoundingClientRect(), x = ev.clientX - b.left, k = Math.min(rows.length - 1, Math.floor((ev.clientY - b.top) / rh)), r = rows[k];
      const i = Math.min(r.codes.length - 1, Math.max(0, Math.floor(x / W * r.codes.length))), code = r.codes[i], d = CODES[r.stage][code];
      tip.innerHTML = `${r.label ? `<span>${esc(r.label)}</span> · ` : ""}frame <b>${r.frames[i]}</b><br>${d ? `${ST_[d[0]][1]} ${esc(d[1])}` : "not labelled / not scored"}`;
      tip.style.left = Math.min(innerWidth - 290, ev.clientX + 14) + "px"; tip.style.top = ev.clientY + 16 + "px"; tip.classList.add("on");
    };
    cv.onmouseleave = () => tip.classList.remove("on");
  }
  const expand = (runs) => { const f = [], c = []; runs.forEach(([s, codes]) => { for (let i = 0; i < codes.length; i++) { f.push(s + i); c.push(codes[i]); } }); return { frames: f, codes: c.join("") }; };
  const fill = (runs) => {   // live-play frames on a continuous frame axis, gaps left empty
    const lo = runs[0][0], hi = runs[runs.length - 1][0] + runs[runs.length - 1][1].length; const a = new Array(hi - lo).fill(".");
    runs.forEach(([s, codes]) => { for (let i = 0; i < codes.length; i++) a[s - lo + i] = codes[i]; });
    return { frames: Array.from({ length: hi - lo }, (_, i) => lo + i), codes: a.join("") };
  };
  const count = (s, set) => [...s].filter((c) => set.includes(c)).length;
  const STRIPS = {
    ball: () => E.strips.ball.map((s) => { const x = expand(s.runs); return { name: s.video, sub: `${s.venue} · ${x.codes.length} labelled frames`, rows: [{ stage: "ball", ...x }],
      score: `${count(x.codes, "ce")}/${x.codes.length}`, scoreSub: "correct" }; }),
    players: () => E.strips.players.map((s) => { const x = expand(s.runs); return { name: s.video, sub: `${s.venue} · ${x.codes.length} labelled frames`, rows: [{ stage: "players", ...x }],
      score: `${count(x.codes, "o")}/${x.codes.length}`, scoreSub: "frames OK" }; }),
    striker: () => E.strips.striker.map((s) => { const x = fill(s.runs); const sc = x.codes.replace(/\./g, ""); return { name: s.video, sub: `${s.venue} · ${s.set}`, rows: [{ stage: "striker", ...x }],
      score: pct(count(sc, "o") / sc.length), scoreSub: `${num(sc.length)} play frames` }; }),
    integrated: () => E.strips.integrated.map((s) => { const fr = Array.from({ length: s.b.length }, (_, i) => i);
      return { name: s.video, sub: `${s.venue} · ${num(s.b.length)} frames`, tall: true,
        rows: [{ stage: "ball", frames: fr, codes: s.b, label: "ball" }, { stage: "playersI", frames: fr, codes: s.p, label: "players" }, { stage: "striker", frames: fr, codes: s.s, label: "striker" }],
        score: num(s.b.length), scoreSub: "frames" }; }),
  };
  function renderStrips(el) {
    if (el.dataset.done) { $$("canvas", el).forEach((cv) => drawStrip(cv, cv._rows)); return; }
    const stage = el.dataset.strips, list = STRIPS[stage]();
    const filt = el.dataset.filter ? list.filter((x) => (x.rows[0].codes.replace(/\./g, "").length > 0)) : list;
    el.innerHTML = filt.map((x, i) => `<div class="strip${x.tall ? " tall" : ""}"><div class="nm">${esc(x.name)}<small>${esc(x.sub)}</small></div><canvas data-i="${i}" role="img" aria-label="${esc(x.name)}: frame-by-frame verdicts"></canvas><div class="sc">${esc(x.score)}<small>${esc(x.scoreSub)}</small></div></div>`).join("");
    $$("canvas", el).forEach((cv) => { cv._rows = filt[+cv.dataset.i].rows; drawStrip(cv, cv._rows); });
    el.dataset.done = 1;
  }
  $$("[data-legend]").forEach((el) => { el.innerHTML = legend(el.dataset.legend, el.dataset.only); });

  /* ---------- evidence frames ---------- */
  const badge = (txt, cls) => `<span class="badge ${cls}">${esc(txt)}</span>`;
  const VB = { correct: "good", OK: "good", wrong: "serious", missed: "warn", false: "crit", "missed player": "warn", "extra/misplaced box": "crit", "not OK": "crit", WRONG: "crit" };
  const CAP = {
    ball: (s) => `${badge(s.verdict, VB[s.verdict])}${s.label === "no ball" ? badge("no-ball frame", "good") : ""}<br><b>${esc(s.video)} · frame ${s.frame}</b><br>${esc(s.venue)}. Green ring = where a person marked the ball; amber dot = the model's point${s.error_px ? `, ${s.error_px} px away` : ""}. Inset: 3× zoom.`,
    players: (s) => `${badge(s.verdict, VB[s.verdict])}${(s.pose || []).map((p) => badge(`pose ${p.verdict}${p.pck != null ? " " + Math.round(p.pck * 100) + "%" : ""}`, p.verdict === "OK" ? "good" : p.verdict.startsWith("no teacher") ? "warn" : "crit")).join("")}<br><b>${esc(s.video)} · frame ${s.frame}</b><br>${esc(s.venue)}. Green dashed = labelled player box; amber = model box + skeleton${s.iou ? ` (mean IoU ${(+s.iou).toFixed(2)})` : ""}.`,
    striker: (s) => `${badge(s.verdict, s.verdict === "correct" ? "good" : "crit")}${s.cause ? badge(s.cause.replace("_", " "), "serious") : ""}<br><b>${esc(s.video)} · frame ${s.frame}</b><br>${esc(s.venue)}. Label says striker <b>${esc(s.truth)}</b>; system says <b>${esc(s.system)}</b>. Rally phase: ${esc(s.phase.toLowerCase().replace(/_/g, " "))}.`,
    integrated: (s) => `${s.ball ? badge("ball " + s.ball, VB[s.ball]) : ""}${s.players ? badge("players " + s.players, VB[s.players]) : ""}${s.striker ? badge("striker " + s.striker, s.striker.startsWith("OK") ? "good" : "crit") : ""}<br><b>${esc(s.video)} · frame ${s.frame}</b><br>${esc(s.venue)}. Every stage drawn by the system on the same frame${s.truth ? `; labelled striker ${esc(s.truth)}, system ${esc(s.system || "none")}` : ""}.`,
    court: (s) => `${badge("U-Net " + (s.unet_ok ? "OK" : "off"), s.unet_ok ? "good" : "crit")}${badge("YOLO-NAS " + (s.yolonas_ok ? "OK" : "off"), s.yolonas_ok ? "good" : "crit")}<br><b>${esc(s.venue)}</b> (a court neither model trained on)<br>Green ring = labelled corner; amber dot = U-Net (after the camera fit); blue cross = YOLO-NAS. OK = every labelled corner within 20 px.`,
    court22: (s) => `<b>${esc(s.video)} · frame ${s.frame}</b><br>All 22 U-Net court points (numbered) and every court line, drawn by the camera fitted to them.`,
  };
  const zoom = document.createElement("div"); zoom.className = "zoom"; zoom.innerHTML = "<div><img alt=''><p></p></div>"; document.body.appendChild(zoom);
  zoom.addEventListener("click", () => zoom.classList.remove("on"));
  addEventListener("keydown", (e) => { if (e.key === "Escape") zoom.classList.remove("on"); });
  $$("[data-stills]").forEach((el) => {
    const st = el.dataset.stills, list = (E.stills[st] || []);
    el.innerHTML = list.map((s, i) => `<figure class="ev-fig" data-i="${i}"><img src="${s.src}" alt="${esc((s.video || s.venue) + " evidence frame")}" loading="lazy"><figcaption>${CAP[st](s)}</figcaption></figure>`).join("");
    el.addEventListener("click", (e) => { const f = e.target.closest(".ev-fig"); if (!f) return; const s = list[+f.dataset.i];
      $("img", zoom).src = s.src; $("p", zoom).innerHTML = CAP[st](s).replace(/<span class="badge[^>]*>([^<]*)<\/span>/g, "[$1] "); zoom.classList.add("on"); });
  });

  /* ---------- clips ---------- */
  const CLIPCAP = { ball_8: "Ball: Egypt Open (video 8): ring, trail and speed in km/h", ball_singapore: "Ball: Singapore dark venue (unseen test burst)",
    players_pose_singapore: "Players + pose: P1 / P2 boxes and skeletons", striker_12: "Striker: “STRIKER: Pn (because Pm was the hitter)”",
    integrated_8: "Integrated: every stage on Egypt Open", integrated_20: "Integrated: Australian Open", court_unet22_8: "U-Net court: all 22 points + lines (Egypt Open)",
    court_unet22_singapore: "U-Net court: all 22 points + lines (Singapore)", court_yolonas_8: "YOLO-NAS court: its 8 corners (Egypt Open)" };
  $$("[data-clips]").forEach((el) => {
    el.innerHTML = el.dataset.clips.split(",").filter((c) => E.clips.includes(c)).map((c) => `<figure><video controls muted playsinline preload="none" poster="media/eval/clips/${c}.jpg" src="media/eval/clips/${c}.mp4"></video><figcaption>${esc(CLIPCAP[c] || c)}</figcaption></figure>`).join("");
  });

  /* ---------- tables ---------- */
  const T = (id, head, rows) => { const t = document.getElementById(id); if (t) t.innerHTML = `<thead><tr>${head.map(([h, c]) => `<th class="${c || ""}">${h}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody>`; };
  T("evBallVid", [["Video"], ["Venue"], ["Frames", "n"], ["Correct", "n"], ["Wrong", "n"], ["Missed", "n"], ["False", "n"], ["Accuracy", "n"]],
    Object.entries(M.ball.per_video).filter(([, v]) => v.set === "test").map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v.venue)}</td><td class="n">${v.frames}</td><td class="n">${v.correct}</td><td class="n">${v.wrong}</td><td class="n">${v.missed}</td><td class="n">${v.false}</td><td class="n"><b>${pct(v.accuracy)}</b></td></tr>`));
  T("evPlVid", [["Burst"], ["Venue"], ["Labelled frames", "n"], ["Frames OK", "n"], ["Missed player", "n"], ["Extra box", "n"], ["Pose players OK", "n"]],
    E.strips.players.map((s) => { const x = expand(s.runs).codes, p = s.pose.replace(/-/g, "");
      return `<tr><td>${esc(s.video)}</td><td>${esc(s.venue)}</td><td class="n">${x.length}</td><td class="n"><b>${count(x, "o")}</b></td><td class="n">${count(x, "m")}</td><td class="n">${count(x, "x")}</td><td class="n">${p.length ? `${count(p, "o")}/${p.length}` : "–"}</td></tr>`; }));
  T("evStVid", [["Video"], ["Venue"], ["Hits found", "n"], ["Right hitter", "n"], ["Unmatched hits", "n"], ["Play frames", "n"], ["Striker correct", "n"]],
    E.striker_per_video.map((v) => `<tr><td>${esc(v.video)}</td><td>${esc(v.venue_name)}</td><td class="n">${v.hits_found}/${v.labelled_hits}</td><td class="n">${v.hits_right_hitter}</td><td class="n">${v.predicted_hits_unmatched}</td><td class="n">${num(v.play_frames)}</td><td class="n"><b>${pct(v.play_accuracy)}</b></td></tr>`));
  T("evStCause", [["Why a frame was wrong"], ["Frames", "n"], ["Share of play frames", "n"]],
    Object.entries(ST.error_causes).map(([k, v]) => `<tr><td>${esc({ false_hit: "False hit flipped the turn", missed_hit: "Hit missed, turn did not change", engine: "Rule-engine decision", rally_ended: "Rally ended early", wrong_hitter: "Hit given to the wrong player", delay: "Turn changed a few frames late" }[k] || k)}</td><td class="n">${num(v)}</td><td class="n">${pct(ST.error_causes_share_of_play_frames[k])}</td></tr>`));
  const IV = E.integrated_per_video;
  T("evInVid", [["Video"], ["Venue"], ["Frames", "n"], ["Ball", "n"], ["Players", "n"], ["Pose", "n"], ["Hits", "n"], ["Striker", "n"], ["Striker (YOLO-NAS run)", "n"]],
    Object.entries(IV).map(([k, { u, y }]) => `<tr><td>${esc(k)}</td><td>${esc(u.venue)}</td><td class="n">${num(u.frames)}</td><td class="n">${u.ball.labelled_frames ? pct(u.ball.accuracy) : "–"}</td><td class="n">${u.players.labelled_frames ? pct(u.players.frame_accuracy) : "–"}</td><td class="n">${u.pose_agreement_pck != null ? pct(u.pose_agreement_pck) : "–"}</td><td class="n">${u.striker.labelled_hits != null ? `${u.striker.hits_found}/${u.striker.labelled_hits}` : "–"}</td><td class="n">${pct(u.striker.play_accuracy)}</td><td class="n">${y ? pct(y.striker.play_accuracy) : "–"}</td></tr>`));
  T("evInCmp", [["Stage (unseen labels)"], ["U-Net court (default)", "n"], ["YOLO-NAS court", "n"]], [
    ["Ball (2D, within 20 px)", K.in_ball, K.yn_ball], ["Players (frame accuracy)", K.in_pl, K.yn_pl], ["Pose (agreement with teacher)", K.in_po, K.yn_po],
    ["Hits found", K.in_found, K.yn_found], ["False hits", K.in_false, K.yn_false], ["Striker (live-play frames)", K.in_st, K.yn_st],
    ["Court: courts neither model saw", K.cu_test_u, K.cu_test_y]].map(([a, b, c]) => `<tr><td>${a}</td><td class="n"><b>${b}</b></td><td class="n">${c}</td></tr>`));
  T("evCourtTW", [["Image set"], ["Images", "n"], ["U-Net has…"], ["YOLO-NAS has…"], ["U-Net frames OK", "n"], ["U-Net median", "n"], ["YOLO-NAS frames OK", "n"], ["YOLO-NAS median", "n"]],
    M.court_two_way.rows.filter((r) => r.images).map((r) => `<tr><td>${esc(r.set)}</td><td class="n">${r.images}</td><td>${esc(r.unet_status)}</td><td>${esc(r.nas_status)}</td><td class="n"><b>${pct(r.unet.frame_accuracy_20px)}</b></td><td class="n">${r.unet.median_err_px.toFixed(1)} px</td><td class="n">${pct(r.nas.frame_accuracy_20px)}</td><td class="n">${r.nas.median_err_px.toFixed(1)} px</td></tr>`));
  T("evCourtVenue", [["Venue (YOLO-NAS test split)"], ["U-Net frames OK", "n"], ["YOLO-NAS frames OK", "n"]],
    Object.entries(CU.test.per_venue).map(([k, v]) => `<tr><td>${esc(k)}</td><td class="n"><b>${v.unet[0]}/${v.unet[1]}</b></td><td class="n">${v.yolonas[0]}/${v.yolonas[1]}</td></tr>`));
  T("evCourtSplits", [["YOLO-NAS split"], ["Images / courts", "n"], ["U-Net frames OK", "n"], ["U-Net median", "n"], ["YOLO-NAS frames OK", "n"], ["YOLO-NAS has…"]],
    ["test", "valid", "train"].map((k) => { const x = CU[k]; return `<tr><td>${k}</td><td class="n">${x.unet_unseen.images} / ${x.unet_unseen.venues}</td><td class="n"><b>${pct(x.unet_unseen.frame_accuracy_20px)}</b></td><td class="n">${x.unet_unseen.median_err_px.toFixed(1)} px</td><td class="n">${pct(x.yolonas.frame_accuracy_20px)}</td><td>${x.yolonas_saw_these ? (k === "train" ? "trained on these" : "picked its checkpoint here") : "never seen"}</td></tr>`; }));

  /* ---------- draw strips when their page is shown ---------- */
  const drawVisible = () => requestAnimationFrame(() => $$("[data-strips]").forEach((el) => { if (el.offsetParent) renderStrips(el); }));
  addEventListener("hashchange", drawVisible); addEventListener("load", drawVisible); drawVisible();
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(drawVisible, 150); });
  new MutationObserver(drawVisible).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
})();
