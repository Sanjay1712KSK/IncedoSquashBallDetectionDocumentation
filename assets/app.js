/* Squash Ball Tracking documentation: routing, tabs, galleries, tables. Data: window.SITE (assets/data.js). */
(() => {
  "use strict";
  const S = window.SITE || {};
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const pct = (x, d = 1) => (x == null ? "–" : (100 * x).toFixed(d) + "%");
  const p1 = (x) => (x == null ? "–" : Number(x).toFixed(1) + "%");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const sm = S.summary || {}, M = S.media || {};

  /* ---------- theme + notice ---------- */
  const root = document.documentElement;
  try { const t = localStorage.getItem("theme"); if (t) root.dataset.theme = t; } catch (e) {}
  $("#themeBtn").addEventListener("click", () => {
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
  });
  try { if (sessionStorage.getItem("noticeClosed")) $("#notice").classList.add("hidden"); } catch (e) {}
  $("#noticeClose").addEventListener("click", () => { $("#notice").classList.add("hidden"); try { sessionStorage.setItem("noticeClosed", "1"); } catch (e) {} });

  /* ---------- inline key numbers ---------- */
  const bc = S.broadcast || [];
  const bcTot = bc.reduce((a, r) => a + r.frames, 0);
  const bcAvg = (k) => bc.reduce((a, r) => a + r[k] * r.frames, 0) / Math.max(1, bcTot);
  const td = (S.threeD || {}).burst1_regulation || {};
  const lat = (S.latency || {}).v5 || {};
  const K = {
    orig_burst6: pct(sm.original?.burst6), orig_white: pct(sm.original?.rf_whitecourt), orig_glass: pct(sm.original?.rf_blueglass_b, 0),
    v5_white: pct(sm.v5?.rf_whitecourt, 0), lat_v5: (lat.median_ms ?? 16).toFixed(0) + " ms", fps_v5: Math.round(lat.fps_capacity || 63) + " frames per second",
    bc_orig: bcAvg("original_detected").toFixed(1) + "%", bc_v5: bcAvg("v5_detected").toFixed(1) + "%",
    stuck_orig: pct(sm.original?.hotspot_rate), stuck_v5: pct(sm.v5?.hotspot_rate),
    td_within: td["3d_points_total"] ? `${td["3d_points_within_tolerance_of_label"]} of ${td["3d_points_total"]}` : "–",
    td_err: td.by_3d_status ? td.by_3d_status["Verified (High/Med)"].median_3d_reprojection_err_px + " pixels" : "–",
  };
  $$("[data-k]").forEach((el) => { el.textContent = K[el.dataset.k] ?? "–"; });

  $("#heroStats").innerHTML = [
    [`${pct(sm.original?.ts_screens, 0)} <small>→</small> ${pct(sm.v5?.ts_screens, 0)}`, "found on white-court photos (F1)"],
    [`${pct(sm.original?.rf_blueglass_b, 0)} <small>→</small> ${pct(sm.v5?.rf_blueglass_b, 0)}`, "on a blue glass court it never trained on"],
    [`${pct(sm.v5?.burst6)}`, "on the original match: nothing lost"],
    [`${(lat.median_ms ?? 16).toFixed(0)} ms`, "per frame on a laptop GPU, faster than the video plays"],
  ].map(([v, l]) => `<div class="stat"><div class="v">${v}</div><div class="l">${l}</div></div>`).join("");

  /* ---------- results chart ---------- */
  const SETS = [
    ["burst6", "Original match, burst 6", "test"], ["rf_whitecourt", "Unseen white court (video)", "test"],
    ["ts_screens", "White court photos", "test"], ["ts_qatar", "Qatar glass court photos", "test"],
    ["ts_custom", "Mixed club court photos", "test"], ["rf_blueglass_b", "Blue glass court (video)", "validation"],
    ["tf_sq3", "Second white court (video)", "validation"], ["burst5", "Original match, burst 5", "validation"],
  ];
  $("#barsMain").innerHTML = SETS.map(([k, name, role]) => {
    const o = sm.original?.[k] ?? 0, v = sm.v5?.[k] ?? 0;
    return `<div class="bar-row"><div class="bar-label"><b>${name}</b><span>${role}</span></div>
      <div class="bar-pair"><div class="bar orig" title="Original ${pct(o)}"><i data-w="${o}"></i><em>${pct(o)}</em></div>
      <div class="bar v5" title="v5 ${pct(v)}"><i data-w="${v}"></i><em>${pct(v)}</em></div></div></div>`;
  }).join("");
  const growBars = () => $$("#barsMain .bar i").forEach((i) => { i.style.width = `calc(${Math.max(0.4, 100 * i.dataset.w)}% * .86)`; });

  /* ---------- timeline ---------- */
  const TL = [
    ["original", "Original", "The starting point", "Learned from 1,440 marked frames of a single match. Excellent there; lost everywhere else, and mistook lights and logos for the ball.", [["white court", "rf_whitecourt"], ["blue glass", "rf_blueglass_b"]]],
    ["v2", "v2", "Learn what is not a ball", "Shown frames from many videos with the message \"nothing outside the court is a ball\", plus varied lighting and blur.", [["blue glass", "rf_blueglass_b"], ["outputs outside court", "out_of_court_rate", true]]],
    ["v3", "v3", "More courts, without new marking", "We found that a downloaded photo collection was really three whole matches cut into frames, and rebuilt them into video so the model could use movement again.", [["blue glass", "rf_blueglass_b"], ["second white court", "tf_sq3"]]],
    ["v4a", "v4a", "White-court video", "Added short white and club-court video sequences from new downloads. Helped a little; not enough.", [["white court", "rf_whitecourt"], ["white photos", "ts_screens"]]],
    ["v4b", "v4b", "White-court photos, carefully mixed in", "Added 3,420 marked photos, many of white courts, but kept them to about 15% of training so the model would not forget how to use movement.", [["white photos", "ts_screens"], ["white court", "rf_whitecourt"]]],
    ["v5", "v5 · final", "Know where the court lines are", "A second small model finds the court lines. Guessing \"ball\" on an empty line now costs more, while a real ball on a line is always kept, and shown twice as often.", [["white photos", "ts_screens"], ["mixed club photos", "ts_custom"], ["stuck on a spot", "hotspot_rate", true]]],
  ];
  $("#timeline").innerHTML = TL.map(([k, name, title, text, eff]) => `<div class="tl${k === "v5" ? " final" : ""}"><h3>${title} <small>${name}</small></h3><p>${text}</p>
    <div class="eff">${eff.map(([l, m]) => `<span>${l}: <b>${pct(sm[k]?.[m])}</b></span>`).join("")}</div></div>`).join("");

  /* ---------- video cards + lightbox ---------- */
  const lists = {};   // gallery id -> array of items (for prev/next)
  const fmtDur = (s) => { s = Math.round(s || 0); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  function card(item, idx, gid) {
    const v = item.v || {};
    return `<article class="vcard${item.wide ? " wide" : ""}" data-g="${gid}" data-i="${idx}" tabindex="0" aria-label="Play ${esc(item.title)}">
      <div class="vthumb"><img loading="lazy" src="${v.poster || ""}" alt="">${item.num ? `<span class="num">#${item.num}</span>` : ""}<span class="dur">${fmtDur(v.duration)}</span><div class="play"><span></span></div></div>
      <div class="vbody">${item.tag ? `<span class="tag${item.warn ? " warn" : ""}">${esc(item.tag)}</span>` : ""}<h4>${esc(item.title)}</h4>${item.html || ""}</div></article>`;
  }
  function render(gid, items) {
    lists[gid] = items;
    $("#" + gid).innerHTML = items.map((it, i) => card(it, i, gid)).join("");
  }
  const lb = $("#lightbox"), lbv = $("#lbVideo");
  let cur = null;
  function openLB(gid, i) {
    const it = lists[gid][i]; if (!it) return;
    cur = { gid, i };
    $("#lbTitle").textContent = it.title;
    $("#lbMeta").innerHTML = it.meta || "";
    lbv.poster = it.v.poster || ""; lbv.src = it.v.src; lbv.play().catch(() => {});
    lb.classList.add("on"); lb.setAttribute("aria-hidden", "false");
  }
  function closeLB() { lb.classList.remove("on"); lb.setAttribute("aria-hidden", "true"); lbv.pause(); lbv.removeAttribute("src"); lbv.load(); cur = null; }
  const step = (d) => { if (!cur) return; const n = lists[cur.gid].length; openLB(cur.gid, (cur.i + d + n) % n); };
  document.addEventListener("click", (e) => {
    if (e.target.closest(".vcard a")) return;   // links inside a card open on their own
    const c = e.target.closest(".vcard"); if (c) return openLB(c.dataset.g, +c.dataset.i);
    if (e.target === lb) closeLB();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && document.activeElement?.classList.contains("vcard")) { const c = document.activeElement; openLB(c.dataset.g, +c.dataset.i); }
    if (!cur) return;
    if (e.key === "Escape") closeLB(); if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1);
  });
  $("#lbClose").onclick = closeLB; $("#lbNext").onclick = () => step(1); $("#lbPrev").onclick = () => step(-1);

  // inline players (hero, 3D)
  $$(".player").forEach((el) => {
    const v = el.dataset.video.split(".").reduce((o, k) => o?.[k], M);
    if (!v) return;
    el.innerHTML = `<img src="${v.poster}" alt="" loading="lazy"><div class="play"><span></span></div>`;
    el.addEventListener("click", () => {
      if (el.querySelector("video")) return;
      el.innerHTML = `<video src="${v.src}" controls autoplay playsinline poster="${v.poster}"></video>`;
    }, { once: false });
  });

  /* highlights + proof */
  const P = S.proof || {};
  const proofTxt = (k) => { const p = P[k]; if (!p) return ""; return Object.entries(p.correct).map(([n, c]) => `${n}: ${c}/${p.visible}`).join(" · "); };
  render("galHighlights", [
    { title: "Highlight reel: original vs final model", v: M.reel, tag: "84 seconds", html: "<p>Title cards, the hardest courts, then live match footage.</p>" },
    { title: "Unseen white court: four versions against the true ball", v: M.proof?.white_court, tag: "test footage", html: `<p>The original finds nothing here. ${esc(proofTxt("rf_whitecourt"))}</p>`, meta: "Counts over the whole match: " + esc(proofTxt("rf_whitecourt")) },
  ]);
  render("galProof", [
    ["white_court", "rf_whitecourt", "Unseen white court (80 s excerpt)", "test, never trained on"],
    ["blue_glass", "rf_blueglass_b", "Blue glass court (80 s excerpt)", "validation"],
    ["burst6", "burst6", "Original match, burst 6", "test, never trained on"],
    ["sq3", "tf_sq3", "Second white court", "validation"],
  ].map(([m, k, t, tag]) => ({ title: t, v: M.proof?.[m], tag, html: `<p class="muted" style="font-family:var(--mono);font-size:12.5px">${esc(proofTxt(k))}</p>`, meta: "Correct, out of frames where the ball is visible (whole clip): " + esc(proofTxt(k)) })));

  /* 26 labelled clips */
  const segs = S.segments || [];
  const wins = segs.filter((s) => s.v5_f1 > s.original_f1).length;
  $("#labWins").textContent = `v5 beats the original on ${wins} of ${segs.length} clips.`;
  const segItems = segs.map((s, i) => {
    const up = s.v5_f1 > s.original_f1;
    return {
      num: i + 1, title: s.name, tag: s.role, v: M.labelled?.[s.id], court: s.clip, wide: true,
      html: `<div class="vstats"><span></span><span class="h n">found</span><span class="h n">false alarms</span><span class="h n">F1</span>
        <span>Original</span><span class="n">${s.original_correct}/${s.ball_frames}</span><span class="n">${s.original_false_alarm}</span><span class="n">${p1(s.original_f1)}</span>
        <span><b>v5</b></span><span class="n"><b>${s.v5_correct}/${s.ball_frames}</b></span><span class="n">${s.v5_false_alarm}</span><span class="n ${up ? "up" : "dn"}">${p1(s.v5_f1)}</span></div>`,
      meta: `Original: ${s.original_correct}/${s.ball_frames} found, ${s.original_false_alarm} false alarms, F1 ${p1(s.original_f1)} · v5: ${s.v5_correct}/${s.ball_frames} found, ${s.v5_false_alarm} false alarms, F1 ${p1(s.v5_f1)}`,
    };
  });
  const COURTS = [["all", "All"], ["rf_whitecourt", "Unseen white court"], ["rf_blueglass_b", "Blue glass"], ["burst", "Original match"]];
  $("#labChips").innerHTML = COURTS.map(([k, l], i) => `<button data-f="${k}" class="${i ? "" : "on"}">${l}</button>`).join("");
  const filterLab = (f) => render("galLabelled", segItems.filter((x) => f === "all" || (f === "burst" ? x.court.startsWith("burst") : x.court === f)));
  $("#labChips").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; $$("#labChips button").forEach((x) => x.classList.toggle("on", x === b)); filterLab(b.dataset.f); });
  filterLab("all");

  /* 20 match videos */
  $("#bcFrames").textContent = bcTot.toLocaleString("en");
  const matchItems = (view) => bc.map((r, i) => {
    const n = r.video.split(".")[0];
    const bar = (d, nn) => `<div class="mbar" title="found ${d}% · nothing ${nn}%"><i style="width:${d}%;background:var(--v5)"></i><i style="width:${100 - d - nn}%;background:var(--orig);opacity:.5"></i></div>`;
    return {
      num: segs.length + i + 1, title: `Match video ${n}`, tag: `${r.duration_s} s · ${Math.round(r.fps)} fps · no human marks`,
      v: view === "v5" ? M.v5?.[n] : M.matches?.[n],
      html: `<div class="vstats" style="grid-template-columns:auto 1fr 1fr"><span></span><span class="h n">ball found</span><span class="h n">nothing</span>
        <span>Original</span><span class="n">${p1(r.original_detected)}</span><span class="n">${p1(r.original_none)}</span>
        <span>v3</span><span class="n">${p1(r.v3_detected)}</span><span class="n">${p1(r.v3_none)}</span>
        <span><b>v5</b></span><span class="n"><b>${p1(r.v5_detected)}</b></span><span class="n">${p1(r.v5_none)}</span></div>`,
      meta: (view === "v5" ? "Final model only." : "Grid: Original | v2 | v3 | v5.") + ` Ball found in ${p1(r.original_detected)} of frames (original) vs ${p1(r.v5_detected)} (v5). Behaviour, not accuracy: no human marks.`,
    };
  });
  render("galMatches", matchItems("compare"));
  $("#matchChips").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; $$("#matchChips button").forEach((x) => x.classList.toggle("on", x === b)); render("galMatches", matchItems(b.dataset.view)); });

  /* extra */
  const EX = {
    "3d_burst1_15s": ["15-second burst 1 (original match)", "same match as the original's training", false],
    "3d_burst2_15s": ["15-second burst 2 (original match)", "same match as the original's training", false],
    "cvbase06_squash1_overhead_60s": ["Overhead ceiling camera, recording 1", "stress test: camera never seen", true],
    "cvbase06_squash2_overhead_60s": ["Overhead ceiling camera, recording 2", "stress test: camera never seen", true],
  };
  render("galExtra", Object.entries(S.extra || {}).map(([k, r], i) => ({
    num: segs.length + bc.length + i + 1, wide: true, title: EX[k]?.[0] || k, tag: EX[k]?.[1], warn: EX[k]?.[2], v: M.extra?.[k],
    html: `<div class="vstats" style="grid-template-columns:auto 1fr 1fr"><span></span><span class="h n">output shown</span><span class="h n">nothing</span>
      <span>Original</span><span class="n">${p1(r.original.detected)}</span><span class="n">${p1(r.original.none)}</span>
      <span>v5</span><span class="n">${p1(r.v5.detected)}</span><span class="n">${p1(r.v5.none)}</span></div><p class="muted" style="font-size:12.5px">${r.frames} frames · ${r.res}</p>`,
    meta: "Left: original · right: v5. Output shown % is not accuracy." + (EX[k]?.[2] ? " Many v5 outputs on this camera are false alarms." : ""),
  })));

  /* 3D iframe on demand */
  /* ---------- 3D v2 (TrackNetV1 v5 + squash3d) ---------- */
  const T3 = (id, head, rows) => { const el = $("#" + id); if (el) el.innerHTML = `<thead><tr>${head.map((h) => `<th class="${h[1] || ""}">${h[0]}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody>`; };
  const T2 = S.threeD2 || {}, V2 = T2.videos || {}, M2 = M.threed2 || {};
  const bnames = Object.keys(V2).filter((k) => k.startsWith("broadcast_")).sort((a, b) => +a.split("_")[1] - +b.split("_")[1]);
  const sum = (ks, f) => ks.reduce((a, k) => a + (V2[k][f] || 0), 0);
  const calOK = bnames.filter((k) => V2[k].camera_shots > 0);
  const share3d = sum(bnames, "detections_with_3d_high_medium") / Math.max(1, sum(bnames, "detections_in_calibrated_frames"));
  const calFrac = sum(bnames, "calibrated_frames") / Math.max(1, sum(bnames, "frames"));
  const lab = (V2.burst1_15s || {}).vs_labels || {};
  const fx1 = (x) => (x == null ? "–" : Number(x).toFixed(1));
  const h3d = $("#gal3d") && $("#gal3d").previousElementSibling && $("#gal3d").previousElementSibling.previousElementSibling;
  if (h3d && h3d.tagName === "H2") h3d.textContent = `${Object.keys(M2).length} videos in 3D: ${bnames.length} new broadcasts + ${Object.keys(M2).length - bnames.length} reference clips`;
  if (T2.interim && $("#gal3d")) $("#gal3d").insertAdjacentHTML("beforebegin", `<p class="callout compact"><b>Evaluation in progress:</b> ${bnames.length} of 20 broadcast videos were finished when this page was built; the rest are added when the run completes. The labelled accuracy results are complete.</p>`);
  if ($("#stats3d")) $("#stats3d").innerHTML = [
    [`${calOK.length}/${bnames.length}`, "new broadcast videos calibrated automatically"],
    [pct(calFrac, 0), "of their frames have a working camera calibration"],
    [pct(share3d, 0), "of ball detections in those frames get a confident 3D point"],
    [lab["3d_high_medium_points"] ? `${lab["3d_high_medium_on_true_ball"]}/${lab["3d_high_medium_points"]}` : "–", "confident 3D points on the human-marked ball (labelled clip)"],
  ].map(([v, l]) => `<div class="stat"><div class="v">${v}</div><div class="l">${l}</div></div>`).join("");

  const R0 = S.threeD || {}, o1 = R0.burst1 || {}, o2 = R0.burst1_regulation || {};
  const vl = (k) => (V2[k] || {}).vs_labels || {};
  const accRows = [
    ["Original notebook", "7 clicked landmarks (as given)", o1["3d_points_total"], o1["3d_points_within_tolerance_of_label"], o1.by_3d_status?.["Verified (High/Med)"]?.median_3d_reprojection_err_px, o1["3d_points_within_tolerance_of_label"], o1.labelled_visible_frames, ""],
    ["Original notebook", "clicked landmarks, regulation-corrected", o2["3d_points_total"], o2["3d_points_within_tolerance_of_label"], o2.by_3d_status?.["Verified (High/Med)"]?.median_3d_reprojection_err_px, o2["3d_points_within_tolerance_of_label"], o2.labelled_visible_frames, ""],
    ["v2 engine", "clicked landmarks, regulation-corrected", vl("burst1_15s_manual_calibration")["3d_high_medium_points"], vl("burst1_15s_manual_calibration")["3d_high_medium_on_true_ball"], vl("burst1_15s_manual_calibration")["3d_high_medium_median_err_px"], vl("burst1_15s_manual_calibration").of_which_on_true_ball, vl("burst1_15s_manual_calibration").labelled_balls, ""],
    ["v2 engine", "automatic (court keypoints)", vl("burst1_15s")["3d_high_medium_points"], vl("burst1_15s")["3d_high_medium_on_true_ball"], vl("burst1_15s")["3d_high_medium_median_err_px"], vl("burst1_15s").of_which_on_true_ball, vl("burst1_15s").labelled_balls, "hl"],
  ];
  const accHead = [["Clip · method"], ["Calibration"], ["Confident 3D points", "n"], ["On the true ball", "n"], ["Median miss", "n"], ["Frames with a correct 3D position", "n"]];
  const accBody = accRows.map((r) => `<tr class="${r[7]}"><td>burst1 (226 marked balls) · ${r[0]}</td><td>${r[1]}</td><td class="n">${r[2] ?? "–"}</td><td class="n">${r[3] ?? "–"}${r[2] ? ` (${pct(r[3] / r[2], 0)})` : ""}</td><td class="n">${r[4] != null ? fx1(r[4]) + " px" : "–"}</td><td class="n">${r[5] ?? "–"} / ${r[6] ?? "–"}</td></tr>`);
  const b6 = vl("burst6_test");
  if (b6.labelled_balls) accBody.push(`<tr class="hl"><td>burst 6 test clip (${b6.labelled_balls} marked balls) · v2 engine</td><td>automatic (the clicked landmarks do not fit this zoom)</td><td class="n">${b6["3d_high_medium_points"]}</td><td class="n">${b6["3d_high_medium_on_true_ball"]} (${pct(b6["3d_high_medium_on_true_ball"] / Math.max(1, b6["3d_high_medium_points"]), 0)})</td><td class="n">${fx1(b6["3d_high_medium_median_err_px"])} px</td><td class="n">${b6.of_which_on_true_ball} / ${b6.labelled_balls}</td></tr>`);
  T3("tbl3dAcc", accHead, accBody); T3("tbl3dAccTech", accHead, accBody);

  if ($("#gal3d")) render("gal3d", bnames.map((k, i) => {
    const r = V2[k], m = M2[k] || {};
    const sh = r.detections_with_3d_high_medium / Math.max(1, r.detections_in_calibrated_frames);
    return {
      num: i + 1, title: `Broadcast video ${k.split("_")[1]}`, tag: `${r.resolution} · ${Math.round(r.fps)} fps · ${r.camera_shots} camera shot${r.camera_shots === 1 ? "" : "s"}`, v: m,
      html: `<div class="vstats" style="grid-template-columns:1fr auto"><span>frames calibrated</span><span class="n">${pct(r.calibrated_frames / r.frames, 0)}</span>
        <span>detections with confident 3D</span><span class="n"><b>${pct(sh, 0)}</b></span><span>median miss</span><span class="n">${fx1(r.median_resid_px)} px</span>
        <span>points inside the court</span><span class="n">${fx1(r.inside_court_pct)}%</span><span>speed, top 5%</span><span class="n">${r.speed_p95_kmh ? Math.round(r.speed_p95_kmh) + " km/h" : "–"}</span></div>
        <div class="vlinks">${m.trajectory ? `<a href="${m.trajectory}" target="_blank" rel="noopener">3D court ↗</a>` : ""}${m.calibration ? `<a href="${m.calibration}" target="_blank" rel="noopener">calibration ↗</a>` : ""}</div>`,
      meta: `${r.flights} flights · ${r.detections_with_3d_high_medium} of ${r.direct_detections} detections with confident 3D · calibration error ${fx1(r.calibration_err_px_median)} px`,
    };
  }));
  T3("tbl3dAll", [["Video"], ["Frames", "n"], ["Calibrated", "n"], ["Shots", "n"], ["Calib. err px", "n"], ["Detections", "n"], ["Confident 3D", "n"], ["Median miss px", "n"], ["In court", "n"], ["Not physical", "n"], ["Speed p50 / p95 km/h", "n"]],
    Object.keys(V2).map((k) => { const r = V2[k]; return `<tr><td>${k.replace(/_/g, " ")}<small>${r.calibration}</small></td><td class="n">${r.frames}</td><td class="n">${pct(r.calibrated_frames / r.frames, 0)}</td><td class="n">${r.camera_shots}</td><td class="n">${fx1(r.calibration_err_px_median)}</td><td class="n">${r.direct_detections}</td><td class="n">${r.detections_with_3d_high_medium} (${pct(r.detections_with_3d_high_medium / Math.max(1, r.detections_in_calibrated_frames), 0)})</td><td class="n">${fx1(r.median_resid_px)}</td><td class="n">${fx1(r.inside_court_pct)}%</td><td class="n">${r.rejected_not_physical ?? 0}</td><td class="n">${r.speed_p50_kmh ? Math.round(r.speed_p50_kmh) + " / " + Math.round(r.speed_p95_kmh) : "–"}</td></tr>`; }));
  if ($("#safety3d") && T2.safety) $("#safety3d").innerHTML = `<b>Model safety check:</b> the v5 checkpoint and all ${T2.safety.files_checked - 1} detection files were SHA-256 hashed before and after the evaluation: <b>${T2.safety.unchanged ? "unchanged" : "CHANGED"}</b> (v5 sha256 ${String(T2.safety.v5_sha256).slice(0, 12)}…). The 3D stage only reads the ball model's output.`;
  const kp = S.courtkp || {};
  const mb = /([0-9.]+) ->/.exec(kp.best || ""), mt = /train (\d+) images \/ (\d+) sources, val (\d+) images \/ (\d+) sources/.exec(kp.log_first || "");
  if ($("#kpLine") && mb) $("#kpLine").textContent = `Court-keypoint model: ${pct(+mb[1])} of keypoints within 5 px (at 512×288) on validation videos never used in training` + (mt ? ` (trained on ${mt[1]} images from ${mt[2]} source videos; validated on ${mt[3]} images from ${mt[4]} other videos).` : ".");
  const LBL = { burst1_15s: "burst1 (human-marked clip)", burst6_test: "burst 6 test clip (human-marked)" };
  const LBLSEL = { ...LBL, burst2_15s: "15-second burst 2" };
  const keys3d = Object.keys(M2).filter((k) => M2[k].trajectory).sort((a, b) => (a.startsWith("broadcast_") ? +a.split("_")[1] : 100 + (a in LBL ? 0 : 1)) - (b.startsWith("broadcast_") ? +b.split("_")[1] : 100 + (b in LBL ? 0 : 1)));
  const sel = $("#sel3d");
  if (sel) sel.innerHTML = keys3d.map((k) => `<option value="${k}">${LBLSEL[k] || k.replace("broadcast_", "Broadcast video ")}</option>`).join("");
  const load3d = () => { const k = sel && sel.value || keys3d[0]; const t = (M2[k] || {}).trajectory || "media/3d/burst1_trajectory.html"; $("#traj3d").innerHTML = `<iframe src="${t}" title="Interactive 3D trajectory of the ball"></iframe>`; };
  $("#load3d").addEventListener("click", load3d);
  if (sel) sel.addEventListener("change", load3d);
  // the human-marked clips, with their accuracy, after the broadcast videos
  const labCards = Object.keys(LBL).filter((k) => V2[k] && M2[k]).map((k, i) => {
    const r = V2[k], m = M2[k], L = r.vs_labels || {};
    return { num: bnames.length + i + 1, title: LBL[k], tag: "human ball marks: accuracy measured", v: m,
      html: `<div class="vstats" style="grid-template-columns:1fr auto"><span>marked balls</span><span class="n">${L.labelled_balls}</span>
        <span>confident 3D points on the true ball</span><span class="n"><b>${L["3d_high_medium_on_true_ball"]}/${L["3d_high_medium_points"]}</b></span>
        <span>frames with a correct 3D position</span><span class="n">${L.of_which_on_true_ball}</span><span>median miss</span><span class="n">${fx1(L["3d_high_medium_median_err_px"])} px</span></div>
        <div class="vlinks">${m.trajectory ? `<a href="${m.trajectory}" target="_blank" rel="noopener">3D court ↗</a>` : ""}${m.calibration ? `<a href="${m.calibration}" target="_blank" rel="noopener">calibration ↗</a>` : ""}</div>`,
      meta: `${L["3d_high_medium_on_true_ball"]} of ${L["3d_high_medium_points"]} confident 3D points land on the human-marked ball` };
  });
  // other evaluated clips without ball marks (e.g. the 15 s burst 2), same stats as the broadcast cards
  const OTHER = { burst2_15s: "15-second burst 2 (60 FPS, no ball marks)" };
  Object.keys(OTHER).filter((k) => V2[k] && M2[k]).forEach((k) => {
    const r = V2[k], m = M2[k], sh = r.detections_with_3d_high_medium / Math.max(1, r.detections_in_calibrated_frames);
    labCards.push({ num: 0, title: OTHER[k], tag: `${r.resolution} · ${Math.round(r.fps)} fps · ${r.repeated_frames || 0} repeated frames handled`, v: m,
      html: `<div class="vstats" style="grid-template-columns:1fr auto"><span>frames calibrated</span><span class="n">${pct(r.calibrated_frames / r.frames, 0)}</span>
        <span>detections with confident 3D</span><span class="n"><b>${pct(sh, 0)}</b></span><span>median miss</span><span class="n">${fx1(r.median_resid_px)} px</span>
        <span>points inside the court</span><span class="n">${fx1(r.inside_court_pct)}%</span><span>speed, top 5%</span><span class="n">${r.speed_p95_kmh ? Math.round(r.speed_p95_kmh) + " km/h" : "–"}</span></div>
        <div class="vlinks">${m.trajectory ? `<a href="${m.trajectory}" target="_blank" rel="noopener">3D court ↗</a>` : ""}${m.calibration ? `<a href="${m.calibration}" target="_blank" rel="noopener">calibration ↗</a>` : ""}</div>`,
      meta: `${r.flights} flights · ${r.detections_with_3d_high_medium} of ${r.direct_detections} detections with confident 3D` });
  });
  labCards.forEach((c, i) => { c.num = bnames.length + i + 1; });
  if (labCards.length && lists.gal3d) { lists.gal3d = lists.gal3d.concat(labCards); $("#gal3d").insertAdjacentHTML("beforeend", labCards.map((it, i) => card(it, bnames.length + i, "gal3d")).join("")); }

  /* ---------- technical tables ---------- */
  const T = (id, head, rows) => { const el = $("#" + id); if (el) el.innerHTML = `<thead><tr>${head.map((h) => `<th class="${h[1] || ""}">${h[0]}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody>`; };
  const L = S.latency || {};
  T("tblLatency", [["Model"], ["Parameters", "n"], ["Median ms/frame", "n"], ["p95 ms", "n"], ["Capacity", "n"]],
    ["Original", "v2", "v3", "v4a", "v4b", "v5", "CourtNet"].filter((k) => L[k]).map((k) => `<tr class="${k === "v5" ? "hl" : ""}"><td>${k}</td><td class="n">${L[k].params_M} M</td><td class="n">${L[k].median_ms}</td><td class="n">${L[k].p95_ms ?? "–"}</td><td class="n">${L[k].fps_capacity ? L[k].fps_capacity + " FPS" : "once per shot"}</td></tr>`));

  const DS = S.datasets || {};
  const DROWS = [
    ["train", "Original match bursts 1–4 + London Classic + blue glass (rebuilt sequences)", "train"],
    ["train_tf_seq", "White club, club glass, PSA sequences (TF exports)", "train (v4a+)"],
    ["train_tf_stills", "Marked still images, many white courts", "train (v4b+), ~15% share"],
    ["val", "Burst 5 + blue glass (second part)", "validation"],
    ["val_white", "White court sq3", "validation"],
    ["test", "Burst 6 + unseen white-court match", "test, never trained"],
    ["test_new", "New test bank: Qatar, Optasia/CIB, CIB white (deduplicated)", "test, never trained"],
  ];
  T("tblData", [["Split"], ["Content"], ["Role"], ["Frames", "n"], ["With ball", "n"], ["No ball", "n"]],
    DROWS.filter(([k]) => DS[k]).map(([k, c, r]) => `<tr><td><code>${k}</code></td><td>${c}<small>${(DS[k].clips || []).join(" · ")}</small></td><td>${r}</td><td class="n">${DS[k].frames.toLocaleString("en")}</td><td class="n">${DS[k].ball.toLocaleString("en")}</td><td class="n">${DS[k].no_ball.toLocaleString("en")}</td></tr>`)
      .concat([`<tr><td><code>court</code></td><td>Court keypoints, 4 Roboflow sets (22/8/7/8 points)<small>1,176 train / 653 val, split by source video</small></td><td>CourtNet</td><td class="n">1,843</td><td class="n">–</td><td class="n">–</td></tr>`]));

  const VERS = ["original", "v2", "v3", "v4a", "v4b", "v5"];
  const COLS = [["burst5", "Burst 5", "val"], ["rf_blueglass_b", "Blue glass", "val"], ["tf_sq3", "White sq3", "val"], ["burst6", "Burst 6", "test"], ["rf_whitecourt", "White court", "test"], ["ts_qatar", "Qatar", "test bank"], ["ts_custom", "Optasia/CIB", "test bank"], ["ts_screens", "CIB white", "test bank"]];
  const bestOf = (cols, get) => Object.fromEntries(cols.map(([c]) => [c, Math.max(...VERS.map((v) => get(v, c) ?? -1))]));
  const b1 = bestOf(COLS, (v, c) => sm[v]?.[c]);
  T("tblVersions", [["Version"], ...COLS.map(([, n, r]) => [`${n}<br><span style="text-transform:none;letter-spacing:0">${r}</span>`, "n"])],
    VERS.map((v) => `<tr class="${v === "v5" ? "hl" : ""}"><td>${v}</td>${COLS.map(([c]) => `<td class="n ${sm[v]?.[c] === b1[c] ? "best" : ""}">${pct(sm[v]?.[c])}</td>`).join("")}</tr>`));
  T("tblLive", [["Version"], ["Frames with output", "n"], ["Outside court", "n"], ["Stuck on a static spot", "n"], ["Jumps > 120 px", "n"]],
    VERS.map((v) => `<tr class="${v === "v5" ? "hl" : ""}"><td>${v}</td><td class="n">${pct(sm[v]?.accepted_rate)}</td><td class="n">${pct(sm[v]?.out_of_court_rate)}</td><td class="n">${pct(sm[v]?.hotspot_rate)}</td><td class="n">${pct(sm[v]?.jump_rate)}</td></tr>`));
  T("tblBom", [["Version"], ["Burst 6", "n"], ["Unseen white court", "n"], ["Blue glass", "n"]],
    VERS.map((v) => `<tr class="${v === "v5" ? "hl" : ""}"><td>${v}</td><td class="n">${pct(sm[v]?.burst6_bom_recall)}</td><td class="n">${pct(sm[v]?.rf_whitecourt_bom_recall)}</td><td class="n">${pct(sm[v]?.rf_blueglass_b_bom_recall)}</td></tr>`));

  const FL = S.frameLevel || {}, f1 = FL.f1 || {}, W = FL.wins || {};
  const b2 = bestOf(COLS, (v, c) => f1[v]?.[c]);
  T("tblFrame", [["Clip"], ...VERS.map((v) => [v, "n"])],
    COLS.map(([c, n, r]) => `<tr><td>${n}<small>${r}</small></td>${VERS.map((v) => `<td class="n ${f1[v]?.[c] === b2[c] ? "best" : ""}">${f1[v]?.[c]?.toFixed(1) ?? "–"}</td>`).join("")}</tr>`));
  T("tblWins", [["Clip"], ["Ball frames", "n"], ["v5 right, original wrong", "n"], ["Only v5 right", "n"]],
    COLS.filter(([c]) => W.ball_frames?.[c] != null).map(([c, n]) => `<tr><td>${n}</td><td class="n">${W.ball_frames[c]}</td><td class="n"><b>${W.v5_right_original_wrong[c]}</b></td><td class="n">${W.only_v5_right[c]}</td></tr>`));
  T("tblSegs", [["#"], ["Clip"], ["Ball frames", "n"], ["Original found", "n"], ["v5 found", "n"], ["Original F1", "n"], ["v5 F1", "n"], ["v5 false alarms", "n"]],
    segs.map((s, i) => `<tr><td class="n">${i + 1}</td><td>${esc(s.name)}<small>${esc(s.role)}</small></td><td class="n">${s.ball_frames}</td><td class="n">${s.original_correct}</td><td class="n"><b>${s.v5_correct}</b></td><td class="n">${p1(s.original_f1)}</td><td class="n ${s.v5_f1 > s.original_f1 ? "best" : ""}">${p1(s.v5_f1)}</td><td class="n">${s.v5_false_alarm}</td></tr>`));

  const R = S.threeD || {}, a = R.burst1 || {}, c = R.burst1_regulation || {};
  const g = (o, k) => o.by_3d_status?.[k] || {};
  T("tbl3d", [["Check"], ["Original calibration", "n"], ["Corrected calibration", "n"]], [
    `<tr><td>Calibration fit (mean reprojection of 7 landmarks)</td><td class="n">5.18 px</td><td class="n best">1.81 px</td></tr>`,
    `<tr><td>v5 2D detections correct (of ${a.labelled_visible_frames} labelled balls)</td><td class="n">${a.our_direct_detections_correct}</td><td class="n">${c.our_direct_detections_correct}</td></tr>`,
    `<tr><td>3D points reprojecting onto the true ball (≤ 18.75 px)</td><td class="n">${a["3d_points_within_tolerance_of_label"]}/${a["3d_points_total"]}</td><td class="n best">${c["3d_points_within_tolerance_of_label"]}/${c["3d_points_total"]}</td></tr>`,
    `<tr><td>Median 3D reprojection error vs label</td><td class="n">${g(a, "Verified (High/Med)").median_3d_reprojection_err_px} px</td><td class="n best">${g(c, "Verified (High/Med)").median_3d_reprojection_err_px} px</td></tr>`,
    `<tr><td>Correct detections discarded as "outliers"</td><td class="n">${g(a, "Filtered Out (Outlier)").frames}</td><td class="n">${g(c, "Filtered Out (Outlier)").frames}</td></tr>`,
  ]);

  /* ---------- router ---------- */
  const tabs = $$(".tabs a"), ink = $(".tabs-ink");
  const moveInk = (a) => { if (!a) return; ink.style.width = a.offsetWidth + "px"; ink.style.transform = `translateX(${a.offsetLeft}px)`; a.scrollIntoView({ block: "nearest", inline: "nearest" }); };
  const DEF = { videos: "highlights", technical: "pipeline" };
  function route() {
    const [, page = "overview", sub] = (location.hash || "#/overview").split("/");
    const pg = $(`.page[data-page="${page}"]`) ? page : "overview";
    $$(".page").forEach((p) => p.classList.toggle("on", p.dataset.page === pg));
    const t = tabs.find((x) => x.dataset.tab === pg);
    tabs.forEach((x) => { x.classList.toggle("on", x === t); x.setAttribute("aria-selected", x === t); });
    moveInk(t);
    const seg = $(`.seg[data-seg="${pg}"]`);
    if (seg) {
      const s = $(`[data-sub="${sub}"]`, seg) ? sub : DEF[pg];
      $$("button", seg).forEach((b) => { const on = b.dataset.sub === s; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
      $$(`.page[data-page="${pg}"] .sub`).forEach((x) => x.classList.toggle("on", x.dataset.subpage === s));
    }
    if (pg === "results") requestAnimationFrame(() => requestAnimationFrame(growBars));
    $$("video").forEach((v) => { if (!v.closest(".page.on") && v !== lbv) v.pause(); });
    if (!route.first) window.scrollTo({ top: 0, behavior: "instant" });
    route.first = false;
    document.title = (t ? t.textContent + " · " : "") + "Squash Ball Tracking";
  }
  route.first = true;
  $$(".seg").forEach((seg) => seg.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) location.hash = `#/${seg.dataset.seg}/${b.dataset.sub}`; }));
  addEventListener("hashchange", route);
  addEventListener("resize", () => moveInk(tabs.find((x) => x.classList.contains("on"))));
  document.fonts?.ready.then(() => moveInk(tabs.find((x) => x.classList.contains("on"))));
  route();
})();
