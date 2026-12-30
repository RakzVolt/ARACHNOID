// @ts-nocheck
/* =====================================================================
   MINIMAP: peta datar utara-di-atas yang digambar dari data dunia.
   - Ubin medan 240 x 240 m (air, bioma, pohon, jalan, bangunan) dirender bertahap supaya tidak tersendat.
   - Di atasnya: ikon lencana 3D, pemain, teman, musuh, sapuan radar, penunjuk tepi.
   - Nama tempat dan jam menyatu di kaki kartu.
   Mengganti miniTick() dan pinURL() lama.
   ===================================================================== */
(function () {
  "use strict";
  if (window.MM3 || typeof miniTick !== "function" || typeof waterAt !== "function") return;
  const MM3 = (window.MM3 = {});
  const card = document.querySelector(".mp-mini");
  if (!card) return;
  const cv = card.querySelector("canvas");
  const W = 256, H = 232, K = 1.7; /* piksel kanvas per meter */
  cv.width = W;
  cv.height = H;
  card.classList.add("mm3");
  const foot = document.createElement("span");
  foot.className = "mm-foot";
  foot.innerHTML = '<b class="mm-loc">Alun-alun</b><i class="mm-time"></i>';
  card.append(foot);
  const loc = foot.firstChild, tm = foot.lastChild;
  const x = cv.getContext("2d");
  const TAU = Math.PI * 2;

  const css = document.createElement("style");
  css.textContent = [
    "html body #mp .mp-mini.mm3{width:clamp(108px,34vh,148px)!important;height:auto!important;aspect-ratio:auto!important;padding:5px 5px 4px!important;border-radius:20px!important;clip-path:none!important;overflow:visible!important;line-height:0;",
    "background:linear-gradient(180deg,#2b6d96,#14405e 60%,#0e3049)!important;border:2px solid #8cc0dc!important;box-shadow:0 6px 0 #0a2a40,0 12px 22px rgba(0,0,0,.42),inset 0 1px 0 rgba(255,255,255,.45)!important;transition:translate .12s,box-shadow .12s}",
    "html body #mp .mp-mini.mm3::before,html body #mp .mp-mini.mm3::after{display:none!important}",
    "html body #mp .mp-mini.mm3:active{translate:0 4px;box-shadow:0 2px 0 #0a2a40!important}",
    "html body #mp .mp-mini.mm3 canvas{display:block;width:100%!important;height:auto!important;border-radius:15px!important;clip-path:none!important;border:2px solid #071c2c!important;box-shadow:none!important}",
    "html body #mp .mp-mini.mm3 .mm-foot{display:flex;align-items:center;justify-content:space-between;gap:4px;margin-top:4px;line-height:1.1;font-family:var(--ui,sans-serif);min-width:0}",
    "html body #mp .mm-foot .mm-loc{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;text-align:left;color:#fff;font-size:10px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;text-shadow:0 1px 0 #000}",
    "html body #mp .mm-foot .mm-time{flex:none;font-style:normal;font-size:10px;font-weight:900;color:#fff;background:linear-gradient(180deg,#ffa62e,#e07c06);border:1px solid #ffd093;border-radius:7px;padding:2px 5px;box-shadow:0 2px 0 #8a4804;font-variant-numeric:tabular-nums}",
    "html body.play.lobby #tod{display:none!important}",
  ].join("\n");
  document.head.append(css);

  /* ---------- ikon lencana 3D (dipakai juga di peta besar) ---------- */
  const shade = (hex, k) => {
    const n = parseInt(hex.slice(1), 16);
    const f = (v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
    return "#" + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, "0")).join("");
  };
  if (typeof ART_ === "object" && typeof IMGS === "object") {
    pinURL = function (kind, color) {
      const [fill, art] = ART_[kind] || ART_.flag;
      const face = kind == "portal" ? "#17263f" : kind == "friend" || kind == "flag" ? "#1f4f74" : fill;
      const rim = kind == "portal" || kind == "friend" || kind == "flag" ? color : shade(face, 0.55);
      const svg =
        '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="152" viewBox="-4 -4 72 84"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + shade(face, 0.3) + '"/><stop offset=".5" stop-color="' + face + '"/><stop offset="1" stop-color="' + shade(face, -0.18) + '"/></linearGradient></defs>' +
        '<ellipse cx="32" cy="75" rx="15" ry="3.6" fill="#000" opacity=".4"/>' +
        '<path d="M21 56L32 74L43 56Z" fill="' + shade(face, -0.45) + '" stroke="#061321" stroke-width="5" stroke-linejoin="round"/>' +
        '<rect x="0" y="0" width="64" height="65" rx="19" fill="' + shade(face, -0.45) + '" stroke="#061321" stroke-width="6"/>' +
        '<rect x="0" y="0" width="64" height="57" rx="19" fill="url(#g)" stroke="' + rim + '" stroke-width="4"/>' +
        '<path d="M8 19Q8 7 20 7H44Q56 7 56 19Q32 27 8 19Z" fill="#fff" opacity=".22"/>' +
        '<g transform="translate(3.7 0.6) scale(.885)">' + art.replace(/"C"/g, '"' + color + '"') + "</g></svg>";
      return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    };
    for (const k in IMGS) delete IMGS[k];
  }

  /* ---------- ubin medan ---------- */
  const TM = 240, PPM = 2, TS = TM * PPM, G = TM / 2; /* 1 sampel per 2 m */
  const mkC2 = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  };
  let tile = null, job = null;
  const startJob = (cx, cz) => {
    job = { cx, cz, x0: cx - TM / 2, z0: cz - TM / 2, row: 0, img: new ImageData(G, G) };
  };
  const stepJob = (rows) => {
    const { x0, z0, img } = job, d = img.data;
    const end = Math.min(G, job.row + rows);
    for (let j = job.row; j < end; j++)
      for (let i = 0; i < G; i++) {
        const X = x0 + i * 2 + 1, Z = z0 + j * 2 + 1, o = (j * G + i) * 4;
        const w = waterAt(X, Z);
        let r, g, b;
        if (w > 0) {
          const t = Math.min(1, w / 9);
          r = 62 - 38 * t;
          g = 172 - 66 * t;
          b = 222 - 40 * t;
        } else if (w > -4) {
          r = 236;
          g = 214;
          b = 156;
        } else {
          const m = BIO[biomeAt(X, Z)].map;
          const k = 0.9 + vn2(X / 38, Z / 38, 41) * 0.22 + (vn2(X / 26, Z / 26, 41) - vn2((X - 9) / 26, (Z - 9) / 26, 41)) * 0.5;
          const avg = (m[0] + m[1] + m[2]) / 3;
          r = (avg + (m[0] - avg) * 1.22) * k;
          g = (avg + (m[1] - avg) * 1.22) * k;
          b = (avg + (m[2] - avg) * 1.22) * k;
        }
        d[o] = r;
        d[o + 1] = g;
        d[o + 2] = b;
        d[o + 3] = 255;
      }
    job.row = end;
    if (end >= G) finishJob();
  };
  const rr = (c, a, b, w, h, r) => {
    c.beginPath();
    c.moveTo(a + r, b);
    c.arcTo(a + w, b, a + w, b + h, r);
    c.arcTo(a + w, b + h, a, b + h, r);
    c.arcTo(a, b + h, a, b, r);
    c.arcTo(a, b, a + w, b, r);
    c.closePath();
  };
  const ROOF = [
    [/Sawah|Taman/, "#79c95a", 0],
    [/Peternakan/, "#c59060", 0],
    [/Tambang/, "#8c90a4", 5],
    [/Kuil|Candi|Gerbang/, "#e2557a", 6],
    [/Penyeberangan|Dermaga|Jembatan/, "#c98a4a", 2],
    [/./, "#e56b3c", 6],
  ];
  const finishJob = () => {
    const { x0, z0, cx, cz, img } = job;
    const small = mkC2(G, G);
    small.getContext("2d").putImageData(img, 0, 0);
    const c = mkC2(TS, TS), g = c.getContext("2d");
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
    g.drawImage(small, 0, 0, TS, TS);
    const px = (v) => (v - x0) * PPM, pz = (v) => (v - z0) * PPM;
    const disc = (a, b, r, f) => {
      g.fillStyle = f;
      g.beginPath();
      g.arc(a, b, r, 0, TAU);
      g.fill();
    };
    try {
      /* pepohonan */
      const C = 9;
      for (let i = Math.floor(x0 / C); i * C < x0 + TM; i++)
        for (let j = Math.floor(z0 / C); j * C < z0 + TM; j++) {
          const X = (i + h2(i, j, 81)) * C, Z = (j + h2(i, j, 82)) * C;
          if (waterAt(X, Z) > -7 || inCity(X, Z, 8) || roadDist(X, Z) < 8) continue;
          const b = biomeAt(X, Z), q = h2(i, j, 83);
          let col = null, hi = null;
          if (b == 0 && (forestAt(X, Z) > 0.4 || q < 0.1)) (col = "#2c7a3a"), (hi = "#54ad4c");
          else if (b == 1 && q < 0.34) (col = "#d9588f"), (hi = "#ffa9cc");
          else if (b == 4 && q < 0.75) (col = "#155a34"), (hi = "#2f9a50");
          else if (b == 3 && q < 0.2) (col = "#4f88b4"), (hi = "#e8f6ff");
          else if (b == 2 && q < 0.08) (col = "#8a7a30"), (hi = "#c4b04a");
          else if (b >= 5 && q < 0.16) (col = "#4a2a80"), (hi = "#a878f0");
          if (!col) continue;
          const a = px(X), e = pz(Z), r = 5 + q * 4;
          disc(a + 3, e + 4, r, "rgba(3,20,30,.3)");
          disc(a, e, r, col);
          disc(a - r * 0.3, e - r * 0.3, r * 0.45, hi);
        }
      /* jalan */
      g.lineCap = "round";
      for (const [w, f, dash] of [[17, "rgba(30,40,52,.75)", []], [12, "#f6e6bc", []], [1.6, "#c9a86a", [8, 9]]]) {
        g.strokeStyle = f;
        g.lineWidth = w;
        g.setLineDash(dash);
        for (const [ax, az, bx, bz] of ROADS) {
          g.beginPath();
          g.moveTo(px(ax), pz(az));
          g.lineTo(px(bx), pz(bz));
          g.stroke();
        }
      }
      g.setLineDash([]);
      /* bangunan: bayangan, dinding, atap */
      for (const q of SITES) {
        if (!q || /Jalan|Setapak|Kota/.test(q.name || "")) continue;
        if (q.x < x0 - 20 || q.x > x0 + TM + 20 || q.z < z0 - 20 || q.z > z0 + TM + 20) continue;
        const [, col, lift] = ROOF.find((e) => e[0].test(q.name || ""));
        const s = Math.max(4, Math.min((q.r || 6) * 0.5, 9)) * PPM, a = px(q.x), e = pz(q.z);
        const w2 = s * (0.85 + h2(q.x | 0, q.z | 0, 91) * 0.35), h3 = s * 0.78;
        g.fillStyle = "rgba(3,20,30,.34)";
        rr(g, a - w2 + 6, e - h3 + 7, w2 * 2, h3 * 2, 4);
        g.fill();
        if (lift) {
          /* dinding krem, pintu, lalu atap pelana dua sisi */
          g.fillStyle = "#efe2c4";
          rr(g, a - w2 + 2, e, w2 * 2 - 4, h3 + lift, 3);
          g.fill();
          g.fillStyle = "#6a4128";
          g.fillRect(a - 2.5, e + h3 - 1, 5, lift + 1);
          const roof = h2(q.z | 0, q.x | 0, 92) < 0.5 && col === "#e56b3c" ? "#d8495a" : col;
          g.fillStyle = shade(roof, 0.22);
          rr(g, a - w2, e - h3, w2 * 2, h3, 3);
          g.fill();
          g.fillStyle = shade(roof, -0.2);
          rr(g, a - w2, e, w2 * 2, h3 * 0.8, 3);
          g.fill();
          g.strokeStyle = shade(roof, 0.6);
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(a - w2 + 2, e);
          g.lineTo(a + w2 - 2, e);
          g.stroke();
          g.strokeStyle = shade(roof, -0.5);
          g.lineWidth = 1.5;
          rr(g, a - w2, e - h3, w2 * 2, h3 * 1.8, 3);
          g.stroke();
        } else {
          g.fillStyle = col;
          rr(g, a - w2, e - h3, w2 * 2, h3 * 2, 5);
          g.fill();
          g.strokeStyle = shade(col, 0.5);
          g.lineWidth = 2;
          g.stroke();
        }
      }
      /* kota benteng */
      if (typeof CITY === "object") {
        const Hm = CITY.h * PPM, a = px(CITY.x), e = pz(CITY.z);
        g.lineJoin = "round";
        g.strokeStyle = "rgba(3,20,30,.35)";
        g.lineWidth = 12;
        g.strokeRect(a - Hm + 4, e - Hm + 6, Hm * 2, Hm * 2);
        g.strokeStyle = "#8d94a4";
        g.strokeRect(a - Hm, e - Hm, Hm * 2, Hm * 2);
        g.strokeStyle = "#e6e9f2";
        g.lineWidth = 3;
        g.strokeRect(a - Hm, e - Hm, Hm * 2, Hm * 2);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          disc(a + sx * Hm, e + sz * Hm + 4, 10, "#515a70");
          disc(a + sx * Hm, e + sz * Hm, 10, "#dfe3ee");
          disc(a + sx * Hm, e + sz * Hm, 5, "#4a63c8");
        }
      }
      /* alun-alun */
      const P0 = PLACES[0];
      disc(px(P0[1]), pz(P0[2]), 30, "rgba(232,226,210,.9)");
      g.strokeStyle = "#a99f86";
      g.lineWidth = 2.5;
      for (const r of [30, 20, 10]) {
        g.beginPath();
        g.arc(px(P0[1]), pz(P0[2]), r, 0, TAU);
        g.stroke();
      }
      disc(px(P0[1]), pz(P0[2]), 7, "#43b7e8");
      /* arena PVP */
      if (window.ELY && ELY.visible) {
        const a = px(ELY.x), e = pz(ELY.z), r = ELY.R * PPM;
        disc(a + 4, e + 6, r, "rgba(3,20,30,.35)");
        disc(a, e, r, "#232c44");
        g.strokeStyle = "#f4f8ff";
        g.lineWidth = 2.5;
        for (const k of [0.96, 0.7, 0.42]) {
          g.beginPath();
          g.arc(a, e, r * k, 0, TAU);
          g.stroke();
        }
        disc(a, e, r * 0.16, "#ffd257");
      }
    } catch (err) {
      MM3.err = String((err && err.stack) || err);
    }
    tile = { c, cx, cz, x0, z0 };
    job = null;
  };

  /* ---------- lapisan hidup ---------- */
  const chip = (a, b, col, ang) => {
    x.save();
    x.translate(a, b);
    x.rotate(ang);
    x.fillStyle = col;
    x.strokeStyle = "#061321";
    x.lineWidth = 4;
    x.lineJoin = "round";
    x.beginPath();
    x.moveTo(12, 0);
    x.lineTo(-6, -9);
    x.lineTo(-2, 0);
    x.lineTo(-6, 9);
    x.closePath();
    x.stroke();
    x.fill();
    x.restore();
  };
  let nameT = 0;
  const draw = (now) => {
    const t = now / 1000;
    x.clearRect(0, 0, W, H);
    x.fillStyle = "#1a3448";
    x.fillRect(0, 0, W, H);
    const ox = W / 2, oz = H / 2;
    const sx = (v) => ox + (v - P.x) * K, sz = (v) => oz + (v - P.z) * K;
    if (tile) {
      const s = K / PPM;
      x.imageSmoothingEnabled = true;
      x.drawImage(tile.c, sx(tile.x0), sz(tile.z0), TS * s, TS * s);
    }
    /* sapuan radar dan lingkar jarak */
    x.strokeStyle = "rgba(255,255,255,.2)";
    x.lineWidth = 1.5;
    for (const r of [28, 56]) {
      x.beginPath();
      x.arc(ox, oz, r * K, 0, TAU);
      x.stroke();
    }
    const sw = (t * 1.6) % TAU;
    for (let i = 0; i < 9; i++) {
      x.fillStyle = "rgba(160,240,255," + (0.13 - i * 0.014) + ")";
      x.beginPath();
      x.moveTo(ox, oz);
      x.arc(ox, oz, 170, sw - (i + 1) * 0.09, sw - i * 0.09);
      x.fill();
    }
    const inside = (a, b) => a > 14 && a < W - 14 && b > 26 && b < H - 6;
    const edge = (q, col) => {
      const ang = Math.atan2(q.z - P.z, q.x - P.x), c = Math.cos(ang), s = Math.sin(ang);
      const k = Math.min((W / 2 - 16) / Math.abs(c || 1e-4), (H / 2 - 18) / Math.abs(s || 1e-4));
      chip(ox + c * k, oz + s * k, col, ang);
      return [ox + c * (k - 22), oz + s * (k - 22)];
    };
    const mark = (q, kind, col, size, clampIt) => {
      const a = sx(q.x), b = sz(q.z);
      if (inside(a, b)) pin(x, a, b + 16, kind, col, size);
      else if (clampIt) edge(q, col);
    };
    for (const q of targets(0)) if (q.d < 110) mark(q, q.k, q.c, 1.25);
    targets(1).slice(0, 4).forEach((q, i) => mark(q, "portal", q.c, 1.25, i < 2));
    /* musuh */
    if (typeof en !== "undefined")
      for (const e of en) {
        if (!e || e.dead || e.x == null) continue;
        const a = sx(e.x), b = sz(e.z);
        if (!inside(a, b)) continue;
        x.fillStyle = "#ff3b4e";
        x.strokeStyle = "#fff";
        x.lineWidth = 2;
        x.beginPath();
        x.arc(a, b, 4.5 + Math.sin(t * 6 + a) * 0.8, 0, TAU);
        x.fill();
        x.stroke();
      }
    const team = mates();
    for (const q of targets(2)) mark(q, "friend", team.some((p) => p.id == q.pid) ? "#6dffb4" : "#b8c4e0", 1.15, team.some((p) => p.id == q.pid));
    if (TRACK) {
      const a = sx(TRACK.x), b = sz(TRACK.z), d = Math.round(Math.hypot(TRACK.x - P.x, TRACK.z - P.z));
      let at;
      if (inside(a, b)) {
        x.strokeStyle = TRACK.c;
        x.lineWidth = 3;
        x.beginPath();
        x.arc(a, b, 8 + ((t * 18) % 18), 0, TAU);
        x.stroke();
        pin(x, a, b + 16, "flag", TRACK.c, 1.35);
        at = [a, b + 28];
      } else at = edge(TRACK, TRACK.c);
      x.font = "900 17px Sirkuit, sans-serif";
      x.textAlign = "center";
      x.lineWidth = 5;
      x.strokeStyle = "#061321";
      x.strokeText(d + " m", at[0], at[1] + 6);
      x.fillStyle = "#fff";
      x.fillText(d + " m", at[0], at[1] + 6);
    }
    /* pemain: kerucut pandang dan panah */
    const yaw = -(typeof CY === "number" ? CY : 0);
    x.save();
    x.translate(ox, oz);
    x.rotate(yaw);
    const fan = x.createRadialGradient(0, 0, 4, 0, 0, 58);
    fan.addColorStop(0, "rgba(255,255,255,.55)");
    fan.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = fan;
    x.beginPath();
    x.moveTo(0, 0);
    x.arc(0, 0, 58, -Math.PI / 2 - 0.55, -Math.PI / 2 + 0.55);
    x.fill();
    const pulse = (t * 0.9) % 1;
    x.strokeStyle = "rgba(255,166,46," + (1 - pulse) + ")";
    x.lineWidth = 3;
    x.beginPath();
    x.arc(0, 0, 9 + pulse * 17, 0, TAU);
    x.stroke();
    x.fillStyle = "#ff9a1f";
    x.strokeStyle = "#fff";
    x.lineWidth = 3.5;
    x.lineJoin = "round";
    x.shadowColor = "rgba(0,0,0,.45)";
    x.shadowOffsetY = 4;
    x.beginPath();
    x.moveTo(0, -15);
    x.lineTo(11, 11);
    x.lineTo(0, 5);
    x.lineTo(-11, 11);
    x.closePath();
    x.fill();
    x.shadowColor = "transparent";
    x.stroke();
    x.restore();
    /* kompas */
    x.fillStyle = "#ee8a12";
    rr(x, ox - 13, 4, 26, 21, 8);
    x.fill();
    x.strokeStyle = "#ffd093";
    x.lineWidth = 2;
    x.stroke();
    x.fillStyle = "#fff";
    x.font = "900 16px Sirkuit, sans-serif";
    x.textAlign = "center";
    x.fillText("U", ox, 20);
    const vg = x.createRadialGradient(ox, oz, 70, ox, oz, 185);
    vg.addColorStop(0, "rgba(4,16,30,0)");
    vg.addColorStop(1, "rgba(4,16,30,.5)");
    x.fillStyle = vg;
    x.fillRect(0, 0, W, H);

    if (t > nameT) {
      nameT = t + 0.7;
      let best = null, bd = 48;
      for (const [n, a, b] of PLACES) {
        const d = Math.hypot(a - P.x, b - P.z);
        if (d < bd) (bd = d), (best = n);
      }
      const name = best || BIO[biomeAt(P.x, P.z)].n;
      if (loc.textContent !== name) {
        loc.textContent = name;
        if (window.Motion) Motion.animate(loc, { opacity: [0, 1], x: [-10, 0] }, { duration: 0.35 });
      }
      const clock = document.querySelector("#tod .tl b");
      if (clock && tm.textContent !== clock.textContent) tm.textContent = clock.textContent;
    }
  };

  let acc = 0;
  miniTick = function (dt) {
    if (!LOBBY || st == "menu" || !card.offsetParent) return;
    if (!job) {
      const cx = Math.round(P.x / 48) * 48, cz = Math.round(P.z / 48) * 48;
      if (!tile || tile.cx !== cx || tile.cz !== cz) startJob(cx, cz);
    }
    if (job) stepJob(tile ? 12 : 30);
    acc += dt;
    if (acc < 0.09) return;
    acc = 0;
    try {
      draw(performance.now());
    } catch (err) {
      MM3.err = String((err && err.stack) || err);
    }
  };
})();
