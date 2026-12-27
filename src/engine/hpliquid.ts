// @ts-nocheck
/* =====================================================================
   BAR HP CAIR: tabung kaca berisi cairan.
   - Penuh      : cairan tenang, kilau lewat dan bintik cahaya.
   - Di bawah 100%: permukaan bergelombang, gelembung naik lalu pecah, tetesan jatuh.
   - Kena damage : cairan terhempas, tumpahan panas menyusut pelan, angka melayang.
   - Heal        : gelombang pasang dari kiri, percik tanda tambah.
   - Menipis     : warna hijau -> kuning -> merah, detak jantung, mendidih, kaca retak.
   Dipakai untuk bar HP pemain (kiri atas) dan bar lawan (kanan atas, PVP).
   ===================================================================== */
(function () {
  "use strict";
  if (window.HPL) return;
  const HPL = (window.HPL = {});
  const list = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const rgb = (c, a) => "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + "," + (a == null ? 1 : a) + ")";

  /* ukuran dalam satuan desain HUD (.hw diskalakan 0.5) */
  const TW = 300, TH = 42, PX = 14, PT = 28, PB = 14;
  const CW = TW + PX * 2, CH = TH + PT + PB;
  const X0 = PX, Y0 = PT;
  const IX0 = X0 + 15, IX1 = X0 + 293, IY0 = Y0 + 5, IY1 = Y0 + TH - 5, IH = IY1 - IY0, IW = IX1 - IX0;

  /* [dasar, badan, terang, buih] */
  const PAL = {
    hi: [[3, 92, 82], [22, 205, 118], [190, 255, 86], [236, 255, 224]],
    mid: [[128, 52, 0], [242, 150, 14], [255, 229, 84], [255, 247, 214]],
    low: [[88, 0, 30], [228, 24, 60], [255, 112, 92], [255, 218, 214]],
    opp: [[104, 6, 44], [226, 38, 82], [255, 148, 66], [255, 226, 204]],
    oppLow: [[50, 0, 52], [178, 14, 112], [255, 72, 132], [255, 214, 240]],
  };
  const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const blend = (A, B, k) => A.map((c, i) => lerp3(c, B[i], k));
  const stageOf = (r, opp) => {
    if (opp) return blend(PAL.oppLow, PAL.opp, clamp((r - 0.2) / 0.14, 0, 1));
    if (r >= 0.46) return blend(PAL.mid, PAL.hi, clamp((r - 0.46) / 0.16, 0, 1));
    return blend(PAL.low, PAL.mid, clamp((r - 0.24) / 0.1, 0, 1));
  };

  const css = document.createElement("style");
  css.textContent = [
    "html body #hud .chip.hp.gp .hpb{left:150px;top:74px;width:300px;height:42px}",
    "html body #hud .chip.hp.gp .hpt{visibility:hidden}",
    "html body #hud .chip.hp.gp .hpl{left:22px;top:10px;font-size:20px!important;pointer-events:none}",
    "html body #hud .chip.hp.gp .hpn{right:26px;font-size:21px!important;transition:color .3s}",
    "html body #hud .chip.hp.gp .hpb.hpl-hit{animation:hplHit .34s cubic-bezier(.36,.07,.19,.97)}",
    "html body #hud .chip.hp.gp .hpb.hpl-up{animation:hplUp .5s cubic-bezier(.3,1.7,.5,1)}",
    "html body #hud .chip.hp.gp .hpb.hpl-crit{animation:hplBeat 1.05s infinite}",
    "@keyframes hplHit{0%,100%{translate:0 0}15%{translate:-9px 3px}30%{translate:8px -3px}45%{translate:-6px 2px}60%{translate:5px -1px}75%{translate:-3px 0}}",
    "@keyframes hplUp{0%{scale:1}35%{scale:1.05 1.16}100%{scale:1}}",
    "@keyframes hplBeat{0%,42%,100%{scale:1}8%{scale:1.045 1.1}17%{scale:1}26%{scale:1.03 1.07}}",
    "#hplv{position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;background:radial-gradient(ellipse at center,transparent 52%,rgba(200,6,40,.55) 100%)}",
    "#hplv.on{animation:hplVig 1.05s infinite}",
    "@keyframes hplVig{0%{opacity:.25}8%{opacity:.85}17%{opacity:.35}26%{opacity:.65}70%,100%{opacity:.25}}",
    "@media (prefers-reduced-motion:reduce){html body #hud .chip.hp.gp .hpb{animation:none!important}#hplv.on{animation:none;opacity:.45}}",
  ].join("\n");
  document.head.append(css);

  /* garis luar tabung: kapsul bersisi tegak */
  const round = (x, a, b, w, h, r) => {
    x.beginPath();
    x.moveTo(a + r, b);
    x.arcTo(a + w, b, a + w, b + h, r);
    x.arcTo(a + w, b + h, a, b + h, r);
    x.arcTo(a, b + h, a, b, r);
    x.arcTo(a, b, a + w, b, r);
    x.closePath();
  };
  const shell = (x) => round(x, X0, Y0, TW, TH, 14);
  const bore = (x) => round(x, IX0, IY0, IX1 - IX0 + 1, IY1 - IY0, 9);
  const CRACKS = [
    [[212, 0], [204, 11], [215, 17], [201, 27], [207, 42]],
    [[204, 11], [190, 14], [184, 9]],
    [[215, 17], [231, 22], [236, 33]],
    [[118, 42], [124, 30], [114, 22], [119, 12]],
    [[124, 30], [138, 27]],
  ];

  HPL.make = function (tank, o) {
    o = o || {};
    const host = tank.parentElement || tank;
    host.querySelectorAll(".hpl-cv").forEach((e) => e.remove());
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const res = Math.max(1, dpr * 0.5) * 1.15;
    const cv = document.createElement("canvas");
    cv.width = Math.round(CW * res);
    cv.height = Math.round(CH * res);
    cv.className = "hpl-cv";
    cv.style.cssText = "position:absolute;left:" + -PX + "px;top:" + -PT + "px;width:" + CW + "px;height:" + CH + "px;max-width:none;display:block;pointer-events:none";
    host.prepend(cv);
    const x = cv.getContext("2d");
    const opp = o.col === "red";
    const num = host.querySelector(".hpn");
    const L = {
      tank, cv, o, host,
      tg: 1, v: 1, gh: 1, ghAt: 0, vel: 0,
      sl: 0, tilt: 0, tiltV: 0, flash: 0, surge: -1,
      t: Math.random() * 10,
      drops: [], bub: [], rip: [], pops: [], txt: [], plus: [],
      pal: null, acc: 0, accAt: 0, drip: 1, skip: 0, started: false,
    };
    for (let i = 0; i < 22; i++) L.bub.push({ x: Math.random(), y: Math.random(), r: rnd(1.2, 3.4), s: rnd(0.25, 0.8), p: rnd(0, 6) });

    const shake = (cls) => {
      host.classList.remove("hpl-hit", "hpl-up");
      void host.offsetWidth;
      host.classList.add(cls);
    };

    /* tinggi permukaan atas cairan pada posisi px */
    const surf = (px, gap, amp, phase) => {
      let y = IY0 + gap;
      if (gap > 0.1) y += amp * Math.sin(px * 0.052 + L.t * 2.5 + phase) + amp * 0.55 * Math.sin(px * 0.127 - L.t * 3.9 + phase * 2);
      for (const r of L.rip) {
        const d = Math.abs(px - r.x), front = r.age * 150;
        if (d < front) y += r.a * Math.exp(-r.age * 3.2) * Math.sin((front - d) * 0.14) * Math.max(0, 1 - d / 120);
      }
      /* air terhempas: permukaan miring */
      y += L.tilt * ((px - IX0) / IW - 0.5) * 9;
      return clamp(y, IY0 - 1, IY0 + 17);
    };
    const edge = (lx, y, amp, phase) => lx + L.tilt * ((y - IY0) / IH - 0.5) * 20 + amp * Math.sin(y * 0.21 + L.t * 4.6 + phase) + amp * 0.4 * Math.sin(y * 0.47 - L.t * 7 + phase);

    const body = (lx, gap, amp, phase, lift) => {
      const eamp = lx >= IX1 - 0.5 ? 0 : 1.7 + L.sl * 5.5;
      x.beginPath();
      x.moveTo(IX0 - 2, IY1 + 2);
      const sx = Math.max(IX0, lx - 2);
      for (let px = IX0 - 2; px < sx; px += 7) x.lineTo(px, surf(px, gap, amp, phase) - lift);
      const top = surf(sx, gap, amp, phase) - lift;
      x.lineTo(sx, top);
      for (let y = top + 3; y < IY1 + 2; y += 4) x.lineTo(Math.max(IX0 - 2, edge(lx, y, eamp, phase)), y);
      x.lineTo(Math.max(IX0 - 2, edge(lx, IY1 + 2, eamp, phase)), IY1 + 2);
      x.closePath();
    };

    const say = (s, col, at) => {
      if (L.txt.length > 3) L.txt.shift();
      L.txt.push({ s, col, x: clamp(at, IX0 + 16, IX1 - 16), y: Y0 + 4, life: 0.9 });
    };

    function events(dt) {
      const tgt = clamp(o.get ? o.get() : 1, 0, 1);
      if (!L.started) { L.started = true; L.tg = L.v = L.gh = tgt; L.pal = stageOf(tgt, opp); return; }
      const d = tgt - L.tg, max = o.max ? o.max() : 100;
      if (Math.abs(d) < 0.0005) return;
      const atX = IX0 + L.v * IW;
      if (d < 0) {
        L.ghAt = L.t + 0.5;
        L.gh = Math.max(L.gh, L.v);
        L.sl = Math.min(1, L.sl + 0.25 - d * 4);
        L.tiltV += 7 - d * 40;
        L.flash = Math.min(1, 0.5 - d * 3);
        const n = Math.min(22, 5 + ((-d * 110) | 0));
        for (let i = 0; i < n; i++) L.drops.push({ x: atX + rnd(-4, 6), y: rnd(IY0, IY1), vx: rnd(-30, 150), vy: rnd(-190, 30), life: rnd(0.45, 0.95), r: rnd(1.4, i < 4 ? 5 : 3.2), col: 1 + (i % 2) });
        L.rip.push({ x: atX, a: 7, age: 0 });
        shake("hpl-hit");
      } else {
        L.sl = Math.min(1, L.sl + d * 2.2);
        L.tiltV -= Math.min(6, d * 30);
        if (d > 0.03) {
          L.surge = 0;
          shake("hpl-up");
          for (let i = 0; i < 12; i++) L.plus.push({ x: rnd(IX0, IX0 + tgt * IW), y: rnd(IY0 + 8, IY1), vy: rnd(-70, -30), life: rnd(0.5, 1), s: rnd(3, 6) });
        }
      }
      /* angka dikumpulkan supaya regen kecil tidak membanjiri layar */
      if (L.acc && Math.sign(d) !== Math.sign(L.acc)) L.acc = 0;
      L.acc += d * max;
      L.tg = tgt;
    }

    L.draw = function (dt) {
      events(dt);
      const t = L.t;
      if (Math.abs(L.acc) >= 1 && t > L.accAt) {
        say((L.acc > 0 ? "+" : "-") + Math.round(Math.abs(L.acc)), L.acc > 0 ? "#b9ff8a" : "#ff8d7a", IX0 + L.tg * IW);
        L.acc = 0;
        L.accAt = t + 0.35;
      }
      /* fisika */
      L.vel += ((L.tg - L.v) * 95 - L.vel * 12) * dt;
      L.v = clamp(L.v + L.vel * dt, 0, 1.02);
      if (Math.abs(L.tg - L.v) < 0.001 && Math.abs(L.vel) < 0.01) { L.v = L.tg; L.vel = 0; }
      L.tiltV += (-L.tilt * 62 - L.tiltV * 3.1) * dt;
      L.tilt = clamp(L.tilt + L.tiltV * dt, -1.3, 1.3);
      L.sl *= Math.exp(-1.7 * dt);
      L.flash *= Math.exp(-7 * dt);
      if (t > L.ghAt) L.gh = Math.max(L.v, L.gh - 0.34 * dt);
      if (L.gh < L.v) L.gh = L.v;

      const want = stageOf(L.tg, opp), k = 1 - Math.exp(-6 * dt);
      L.pal = blend(L.pal, want, k);
      const [deep, mid, light, foam] = L.pal;
      const low = L.tg > 0 && L.tg < 0.3;
      const beat = low ? Math.max(0, Math.sin(((t % 1.05) / 1.05) * 6.283 * 3)) * ((t % 1.05) < 0.36 ? 1 : 0) : 0;

      const v = L.v, lx = v >= 0.999 ? IX1 + 8 : IX0 + v * IW;
      const notFull = clamp((1 - v) * 14, 0, 1);
      const gap = 6.5 * notFull + L.sl * 3;
      const amp = notFull * (1.7 + (low ? 0.9 : 0)) + L.sl * 3.6;

      x.setTransform(res, 0, 0, res, 0, 0);
      x.clearRect(0, 0, CW, CH);

      /* pendar kritis di luar tabung */
      if (low) {
        x.lineJoin = "round";
        for (let i = 0; i < 3; i++) {
          shell(x);
          x.strokeStyle = "rgba(255,30,70," + (0.12 + beat * 0.2) * (1 - i * 0.28) + ")";
          x.lineWidth = 9 + i * 7;
          x.stroke();
        }
      }
      /* badan kaca */
      shell(x);
      x.fillStyle = "#07090d";
      x.fill();
      x.save();
      bore(x);
      x.clip();
      x.fillStyle = low ? "#22070d" : "#111820";
      x.fillRect(X0, Y0, TW, TH);

      /* tumpahan panas: bagian yang baru hilang */
      if (L.gh > v + 0.004) {
        body(IX0 + L.gh * IW, gap * 0.6, amp + 1, 2.6, 0);
        const hg = x.createLinearGradient(lx, 0, IX0 + L.gh * IW, 0);
        hg.addColorStop(0, "#fff7e0");
        hg.addColorStop(1, t < L.ghAt ? "#ffd166" : "#ff7a30");
        x.fillStyle = hg;
        x.fill();
      }
      /* bayangan tujuan saat heal */
      if (L.tg > v + 0.01) {
        body(IX0 + L.tg * IW, gap, amp, 1, 0);
        x.fillStyle = rgb(light, 0.28 + 0.12 * Math.sin(t * 14));
        x.fill();
      }

      if (v > 0.004) {
        /* lapisan belakang */
        body(lx + 5 * notFull, gap, amp * 1.25, 2.1, 3 * notFull);
        x.fillStyle = rgb(light, 0.42);
        x.fill();
        /* badan cairan */
        body(lx, gap, amp, 0, 0);
        const g = x.createLinearGradient(0, IY0, 0, IY1);
        g.addColorStop(0, rgb(light));
        g.addColorStop(0.42, rgb(mid));
        g.addColorStop(1, rgb(deep));
        x.fillStyle = g;
        x.fill();
        x.save();
        x.clip();
        /* arus dalam dan kaustik */
        x.globalCompositeOperation = "lighter";
        for (let i = 0; i < 6; i++) {
          const cx = IX0 + ((i * 61 + t * (13 + (i % 3) * 9)) % (IW + 80)) - 40;
          const cy = IY0 + IH * (0.62 + 0.24 * Math.sin(t * 1.3 + i * 1.9));
          x.fillStyle = rgb(mid, 0.2);
          x.beginPath();
          x.ellipse(cx, cy, 30 + 8 * Math.sin(t * 2 + i), 5.5 + 2 * Math.sin(t * 2.7 + i * 2), Math.sin(t + i) * 0.22, 0, 6.283);
          x.fill();
        }
        x.lineWidth = 1.6;
        for (let r = 0; r < 2; r++) {
          x.strokeStyle = rgb(light, 0.34 - r * 0.12);
          x.beginPath();
          for (let px = IX0; px <= IX1; px += 8) {
            const yy = IY0 + IH * (0.55 + r * 0.24) + Math.sin(px * 0.047 + t * (2.1 + r) + r * 3) * 3.4 + Math.sin(px * 0.12 - t * 3) * 1.3;
            px === IX0 ? x.moveTo(px, yy) : x.lineTo(px, yy);
          }
          x.stroke();
        }
        /* sapuan kilau */
        const sweep = IX0 - 60 + (((t * 0.42) % 1.35) / 1) * (IW + 120);
        const sg = x.createLinearGradient(sweep - 30, 0, sweep + 30, 0);
        sg.addColorStop(0, "rgba(255,255,255,0)");
        sg.addColorStop(0.5, "rgba(255,255,255," + (notFull ? 0.22 : 0.4) + ")");
        sg.addColorStop(1, "rgba(255,255,255,0)");
        x.fillStyle = sg;
        x.beginPath();
        x.moveTo(sweep - 18, IY0 - 4);
        x.lineTo(sweep + 42, IY0 - 4);
        x.lineTo(sweep + 18, IY1 + 4);
        x.lineTo(sweep - 42, IY1 + 4);
        x.fill();
        x.globalCompositeOperation = "source-over";
        /* gelembung */
        const nb = low ? 22 : notFull ? 11 : 6;
        for (let i = 0; i < nb; i++) {
          const b = L.bub[i];
          b.y -= b.s * dt * (low ? 2.1 : 1) * (1 + L.sl);
          const bx = IX0 + 3 + b.x * Math.max(0, Math.min(lx, IX1) - IX0 - 8) + Math.sin(t * 3 + b.p) * 2.5;
          const top = surf(bx, gap, amp, 0);
          const by = IY0 + b.y * IH;
          if (by < top + b.r) {
            if (notFull) L.pops.push({ x: bx, y: top, r: b.r, life: 0.22 });
            b.y = 1.05;
            b.x = Math.random();
            continue;
          }
          x.strokeStyle = rgb(foam, 0.75);
          x.lineWidth = 1;
          x.fillStyle = rgb(foam, 0.16);
          x.beginPath();
          x.arc(bx, by, b.r, 0, 6.283);
          x.fill();
          x.stroke();
        }
        x.restore();
        /* garis permukaan dan tepi yang menyala */
        if (notFull > 0.05) {
          body(lx, gap, amp, 0, 0);
          x.strokeStyle = rgb(foam, 0.95);
          x.lineWidth = 2;
          x.stroke();
          const fx = edge(lx, (IY0 + IY1) / 2, 1.7 + L.sl * 5.5, 0);
          x.globalCompositeOperation = "lighter";
          const eg = x.createRadialGradient(fx, IY0 + IH * 0.6, 0, fx, IY0 + IH * 0.6, 24);
          eg.addColorStop(0, rgb(light, 0.55));
          eg.addColorStop(1, rgb(light, 0));
          x.fillStyle = eg;
          x.fillRect(fx - 24, IY0, 48, IH);
          x.globalCompositeOperation = "source-over";
        } else {
          /* penuh: bintik cahaya berkelip */
          x.fillStyle = "#ffffff";
          for (let i = 0; i < 4; i++) {
            const ph = (t * 0.7 + i * 0.27) % 1;
            const s = Math.sin(ph * Math.PI) * 4.6;
            const gx = IX0 + 40 + ((i * 89 + Math.floor(t * 0.7 + i * 0.27) * 47) % (IW - 70));
            const gy = IY0 + 7 + ((i * 11) % 18);
            x.beginPath();
            x.moveTo(gx - s, gy);
            x.quadraticCurveTo(gx, gy, gx, gy - s);
            x.quadraticCurveTo(gx, gy, gx + s, gy);
            x.quadraticCurveTo(gx, gy, gx, gy + s);
            x.quadraticCurveTo(gx, gy, gx - s, gy);
            x.fill();
          }
        }
      }
      /* gelombang pasang saat heal */
      if (L.surge >= 0) {
        L.surge += dt * 1.9;
        const sx = IX0 + L.surge * L.tg * IW;
        x.globalCompositeOperation = "lighter";
        const hg = x.createLinearGradient(sx - 60, 0, sx + 8, 0);
        hg.addColorStop(0, "rgba(120,255,200,0)");
        hg.addColorStop(0.85, "rgba(190,255,220,.75)");
        hg.addColorStop(1, "rgba(255,255,255,0)");
        x.fillStyle = hg;
        x.fillRect(sx - 60, IY0, 68, IH);
        x.globalCompositeOperation = "source-over";
        if (L.surge >= 1.1) L.surge = -1;
      }
      /* letupan gelembung */
      for (let i = L.pops.length - 1; i >= 0; i--) {
        const p = L.pops[i];
        p.life -= dt;
        if (p.life <= 0) { L.pops.splice(i, 1); continue; }
        x.strokeStyle = rgb(foam, p.life * 4);
        x.lineWidth = 1;
        x.beginPath();
        x.arc(p.x, p.y, p.r + (0.22 - p.life) * 22, Math.PI, 6.283);
        x.stroke();
      }
      if (L.flash > 0.02) {
        x.fillStyle = "rgba(255,255,255," + L.flash * 0.6 + ")";
        x.fillRect(X0, Y0, TW, TH);
      }
      /* pantulan kaca */
      const gl = x.createLinearGradient(0, IY0, 0, IY0 + 13);
      gl.addColorStop(0, "rgba(255,255,255,.42)");
      gl.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = gl;
      x.fillRect(IX0, IY0, IW + 4, 13);
      x.fillStyle = "rgba(255,255,255,.14)";
      x.fillRect(IX0, IY1 - 4, IW, 2);
      x.restore();

      /* takaran 25 / 50 / 75 */
      x.fillStyle = "rgba(255,255,255,.55)";
      for (let i = 1; i < 4; i++) {
        const gx = IX0 + (IW * i) / 4;
        x.fillRect(gx - 1, IY1 - 7, 2, 7);
      }
      /* bingkai logam */
      shell(x);
      x.lineJoin = "miter";
      x.strokeStyle = "#05060a";
      x.lineWidth = 7;
      x.stroke();
      const rim = x.createLinearGradient(0, Y0, 0, Y0 + TH);
      rim.addColorStop(0, "#f2ead6");
      rim.addColorStop(0.5, "#7d7a72");
      rim.addColorStop(1, "#3b3a37");
      x.strokeStyle = rim;
      x.lineWidth = 2.6;
      x.stroke();
      /* kerah kiri dengan lampu status */
      x.fillStyle = rim;
      x.fillRect(X0 + 2, Y0 + 7, 10, TH - 14);
      x.fillStyle = "#05060a";
      x.fillRect(X0 + 4.5, Y0 + 11, 5, TH - 22);
      x.fillStyle = rgb(light, low ? 0.35 + beat * 0.65 : 0.75 + 0.25 * Math.sin(t * 2.4));
      x.fillRect(X0 + 5.5, Y0 + 12.5 + (1 - v) * (TH - 25), 3, Math.max(0, v * (TH - 25)));
      /* retak kaca */
      if (L.tg > 0 && L.tg < 0.17) {
        x.lineWidth = 1.4;
        x.strokeStyle = "rgba(255,238,240," + (0.65 + beat * 0.35) + ")";
        for (const c of CRACKS) {
          x.beginPath();
          c.forEach((p, i) => (i ? x.lineTo(X0 + p[0], Y0 + p[1]) : x.moveTo(X0 + p[0], Y0 + p[1])));
          x.stroke();
        }
      }
      /* tetesan acak saat tidak penuh */
      if (notFull > 0.5 && v > 0.04) {
        L.drip -= dt;
        if (L.drip <= 0) {
          L.drip = low ? rnd(0.25, 0.7) : rnd(0.9, 2.2);
          const dx = clamp(lx - rnd(4, 46), IX0 + 4, IX1 - 4);
          L.drops.push({ x: dx, y: surf(dx, gap, amp, 0) - 1, vx: rnd(-14, 26), vy: rnd(-105, -60), life: 1.2, r: rnd(1.8, 3), col: 2, home: true });
        }
      }
      for (let i = L.drops.length - 1; i >= 0; i--) {
        const d = L.drops[i];
        d.life -= dt;
        d.vy += 330 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.home && d.vy > 0 && d.y >= surf(d.x, gap, amp, 0)) {
          L.rip.push({ x: d.x, a: 2.6, age: 0 });
          d.life = 0;
        }
        if (d.life <= 0 || d.y > CH + 6) { L.drops.splice(i, 1); continue; }
        const stretch = clamp(Math.abs(d.vy) / 190, 0, 1);
        x.fillStyle = rgb(L.pal[d.col], clamp(d.life * 2.4, 0, 1));
        x.beginPath();
        x.ellipse(d.x, d.y, d.r * (1 - stretch * 0.3), d.r * (1 + stretch * 0.6), Math.atan2(-d.vx, d.vy || 1), 0, 6.283);
        x.fill();
      }
      for (let i = L.rip.length - 1; i >= 0; i--) {
        L.rip[i].age += dt;
        if (L.rip[i].age > 1.3) L.rip.splice(i, 1);
      }
      /* percik tambah */
      for (let i = L.plus.length - 1; i >= 0; i--) {
        const p = L.plus[i];
        p.life -= dt;
        if (p.life <= 0) { L.plus.splice(i, 1); continue; }
        p.y += p.vy * dt;
        x.fillStyle = "rgba(222,255,214," + clamp(p.life * 2, 0, 1) + ")";
        x.fillRect(p.x - p.s, p.y - p.s / 3, p.s * 2, p.s / 1.5);
        x.fillRect(p.x - p.s / 3, p.y - p.s, p.s / 1.5, p.s * 2);
      }
      /* angka melayang */
      x.font = "400 25px Anton, Impact, sans-serif";
      x.textAlign = "center";
      x.lineJoin = "round";
      for (let i = L.txt.length - 1; i >= 0; i--) {
        const f = L.txt[i];
        f.life -= dt;
        if (f.life <= 0) { L.txt.splice(i, 1); continue; }
        f.y -= 24 * dt;
        x.save();
        x.translate(f.x, Math.max(20, f.y));
        const pop = 1 + Math.max(0, f.life - 0.72) * 2.4;
        x.scale(opp ? -pop : pop, pop); /* bar lawan dicerminkan lewat CSS */
        x.globalAlpha = clamp(f.life * 2.5, 0, 1);
        x.strokeStyle = "#05060a";
        x.lineWidth = 5;
        x.strokeText(f.s, 0, 0);
        x.fillStyle = f.col;
        x.fillText(f.s, 0, 0);
        x.restore();
      }
      x.globalAlpha = 1;

      if (num) {
        const c = low ? (beat > 0.3 ? "#ffffff" : "#ffb3bd") : L.tg < 0.5 && !opp ? "#fff0b0" : "#ffffff";
        if (L.numC !== c) num.style.color = L.numC = c;
      }
      if (L.low !== low) {
        L.low = low;
        host.classList.toggle("hpl-crit", low && !opp);
      }
      /* sibuk = perlu 60 fps; diam cukup 30 fps supaya HP tidak cepat panas */
      L.busy = L.sl > 0.05 || Math.abs(L.tilt) > 0.06 || L.gh > v + 0.004 || L.surge >= 0 || L.txt.length > 0 || Math.abs(L.tg - v) > 0.002;
    };

    list.push(L);
    L.destroy = () => {
      const i = list.indexOf(L);
      if (i >= 0) list.splice(i, 1);
      cv.remove();
    };
    return L;
  };

  let last = performance.now();
  const loop = (now) => {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (document.hidden) return;
    for (let i = 0; i < list.length; i++) {
      const L = list[i];
      if (!L.tank.isConnected || !L.host.offsetParent) continue;
      L.t += dt;
      L.skip += dt;
      const hit = L.o.get && Math.abs(L.o.get() - L.tg) > 0.0005;
      if (!hit && !L.busy && L.skip < 0.03) continue;
      const step = Math.min(0.05, L.skip);
      L.skip = 0;
      try {
        L.draw(step);
      } catch (e) {
        HPL.err = String((e && e.stack) || e);
      }
    }
  };
  requestAnimationFrame(loop);

  /* bar HP pemain */
  const mine = () => (typeof P != "undefined" && P && P.mhp ? clamp(P.hp / P.mhp, 0, 1) : 1);
  let me = null;
  let vig = null;
  setInterval(() => {
    const tank = document.querySelector("#hud .chip.hp.gp .hpt");
    if (!tank) return;
    if (!(me && me.tank === tank && me.cv.isConnected)) {
      if (me) me.destroy();
      me = HPL.make(tank, { get: mine, max: () => (typeof P != "undefined" && P && P.mhp) || 100, col: "green" });
    }
    /* tepi layar memerah saat sekarat */
    if (!vig) {
      vig = document.createElement("div");
      vig.id = "hplv";
      document.body.append(vig);
    }
    const r = mine();
    vig.classList.toggle("on", !!me.host.offsetParent && r > 0 && r < 0.22);
  }, 350);
})();
