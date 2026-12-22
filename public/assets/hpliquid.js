/* =====================================================================
   BAR HP CAIR
   Isi bar HP digambar di kanvas: cairan bergelombang, tepi berombak, gelembung,
   cipratan saat terkena serangan, dan jejak putih saat HP turun.
   Dipakai untuk bar HP pemain (kiri atas) dan bar lawan (kanan atas, PVP).
   ===================================================================== */
(function() {
  "use strict";
  if (window.HPL) return;
  const HPL = (window.HPL = {});
  const list = [];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const PAL = {
    green: [
      [18, 216, 106],
      [126, 245, 29],
      [217, 255, 0]
    ],
    red: [
      [214, 28, 58],
      [255, 96, 42],
      [255, 198, 70]
    ]
  };
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const rgb = (c, a) => "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + "," + (a == null ? 1 : a) + ")";
  const W = 300,
    H = 30;

  HPL.make = function(tank, o) {
    o = o || {};
    const cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    cv.className = "hpl-cv";
    cv.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;display:block";
    tank.append(cv);
    const x = cv.getContext("2d");
    const L = {
      tank,
      cv,
      o,
      tg: 1,
      v: 1,
      gh: 1,
      ghAt: 0,
      sl: 0,
      t: Math.random() * 10,
      drops: [],
      bub: [],
      pal: PAL[o.col] || PAL.green,
      pulse: 0
    };
    for (let i = 0; i < 9; i++) L.bub.push({
      x: Math.random(),
      y: Math.random(),
      r: 1 + Math.random() * 2.4,
      s: 0.18 + Math.random() * 0.35,
      p: Math.random() * 6
    });
    L.draw = function(dt) {
      const tgt = clamp(o.get ? o.get() : 1, 0, 1);
      if (tgt < L.tg - 0.0005) {
        const d = L.tg - tgt;
        L.sl = Math.min(1, L.sl + d * 3.2);
        L.ghAt = L.t + 0.45;
        const n = Math.min(16, 2 + (d * 90) | 0);
        for (let i = 0; i < n; i++) L.drops.push({
          x: L.v * W,
          y: Math.random() * H,
          vx: 30 + Math.random() * 120,
          vy: -80 + Math.random() * 120,
          life: 0.5 + Math.random() * 0.4,
          r: 1 + Math.random() * 2.3
        });
      } else if (tgt > L.tg + 0.0005) L.sl = Math.min(1, L.sl + (tgt - L.tg) * 1.6);
      L.tg = tgt;
      /* level: pegas teredam supaya ada sedikit meluap */
      const k = 90,
        c = 11;
      L.vel = (L.vel || 0) + ((L.tg - L.v) * k - (L.vel || 0) * c) * dt;
      L.v = clamp(L.v + L.vel * dt, 0, 1.03);
      L.sl *= Math.exp(-1.9 * dt);
      if (L.t > L.ghAt) L.gh = Math.max(L.v, L.gh - 0.32 * dt);
      if (L.tg > L.gh) L.gh = L.tg;
      const t = L.t;
      const low = L.tg < 0.28 ? 1 - L.tg / 0.28 : 0;
      L.pulse = low ? 0.5 + 0.5 * Math.sin(t * 8) : 0;
      let c0 = L.pal[0],
        c1 = L.pal[1],
        c2 = L.pal[2];
      if (low && o.col != "red") {
        const rd = PAL.red;
        c0 = mix(c0, rd[0], low);
        c1 = mix(c1, rd[1], low);
        c2 = mix(c2, rd[2], low * 0.8);
      }
      x.clearRect(0, 0, W, H);
      const amp = 1.6 + L.sl * 9;
      const edge = (px, y) => px + amp * Math.sin(y * 0.55 + t * 7.5) + amp * 0.55 * Math.sin(y * 1.1 - t * 5.1);
      /* jejak putih */
      if (L.gh > L.v + 0.002) {
        const gx = L.gh * W;
        x.fillStyle = "rgba(255,255,255,.92)";
        x.beginPath();
        x.moveTo(0, 0);
        for (let y = 0; y <= H; y += 3) x.lineTo(edge(gx, y * 1.7) * 1, y);
        x.lineTo(0, H);
        x.closePath();
        x.fill();
      }
      const ex = L.v * W;
      if (ex > 0.5) {
        x.save();
        x.beginPath();
        x.moveTo(0, 0);
        for (let y = 0; y <= H; y += 2) x.lineTo(Math.max(0, edge(ex, y)), y);
        x.lineTo(0, H);
        x.closePath();
        x.clip();
        const g = x.createLinearGradient(0, 0, W, 0);
        g.addColorStop(0, rgb(c0));
        g.addColorStop(0.55, rgb(c1));
        g.addColorStop(1, rgb(c2));
        x.fillStyle = g;
        x.fillRect(0, 0, W, H);
        /* kedalaman: bagian bawah lebih gelap */
        const dg = x.createLinearGradient(0, 0, 0, H);
        dg.addColorStop(0, "rgba(255,255,255,.22)");
        dg.addColorStop(0.35, "rgba(255,255,255,0)");
        dg.addColorStop(1, "rgba(0,40,10,.38)");
        x.fillStyle = dg;
        x.fillRect(0, 0, W, H);
        /* dua riak sinus yang bergeser */
        x.lineWidth = 2.2;
        for (let r = 0; r < 3; r++) {
          x.strokeStyle = "rgba(255,255,255," + (0.28 - r * 0.06) + ")";
          x.beginPath();
          for (let px = 0; px <= W; px += 6) {
            const yy = H * (0.28 + r * 0.26) + Math.sin(px * 0.045 + t * (2.4 + r * 0.9) + r * 2) * (3.4 - r * 0.6) + Math.sin(px * 0.11 - t * 3.3) * 1.2;
            if (px == 0) x.moveTo(px, yy);
            else x.lineTo(px, yy);
          }
          x.stroke();
        }
        /* pita kilau diagonal yang bergerak */
        const sx = ((t * 70) % (W + 120)) - 60;
        const sg = x.createLinearGradient(sx - 28, 0, sx + 28, 0);
        sg.addColorStop(0, "rgba(255,255,255,0)");
        sg.addColorStop(0.5, "rgba(255,255,255,.34)");
        sg.addColorStop(1, "rgba(255,255,255,0)");
        x.fillStyle = sg;
        x.beginPath();
        x.moveTo(sx - 28, 0);
        x.lineTo(sx + 38, 0);
        x.lineTo(sx + 10, H);
        x.lineTo(sx - 56, H);
        x.closePath();
        x.fill();
        /* gelembung naik */
        for (const b of L.bub) {
          b.y -= b.s * dt * 0.9;
          if (b.y < -0.1) {
            b.y = 1.1;
            b.x = Math.random();
          }
          const bx = b.x * ex,
            by = b.y * H + Math.sin(t * 2 + b.p) * 2;
          x.fillStyle = "rgba(255,255,255,.26)";
          x.beginPath();
          x.arc(bx, by, b.r, 0, 6.283);
          x.fill();
          x.fillStyle = "rgba(255,255,255,.7)";
          x.beginPath();
          x.arc(bx - b.r * 0.3, by - b.r * 0.3, b.r * 0.32, 0, 6.283);
          x.fill();
        }
        /* busa di tepi cairan */
        x.fillStyle = "rgba(255,255,255,.75)";
        for (let y = 2; y < H; y += 5) {
          const fx = edge(ex, y) - 1.5 - 1.2 * Math.sin(t * 6 + y);
          x.beginPath();
          x.arc(fx, y, 1.5 + (L.sl * 1.6) + 0.5 * Math.sin(t * 5 + y * 2), 0, 6.283);
          x.fill();
        }
        /* kilap atas */
        const tg = x.createLinearGradient(0, 0, 0, H * 0.45);
        tg.addColorStop(0, "rgba(255,255,255,.5)");
        tg.addColorStop(1, "rgba(255,255,255,0)");
        x.fillStyle = tg;
        x.fillRect(0, 0, W, H * 0.45);
        x.restore();
        if (low) {
          x.fillStyle = "rgba(255,40,40," + 0.22 * L.pulse + ")";
          x.fillRect(0, 0, ex, H);
        }
      }
      /* cipratan */
      for (let i = L.drops.length - 1; i >= 0; i--) {
        const d = L.drops[i];
        d.life -= dt;
        if (d.life <= 0) {
          L.drops.splice(i, 1);
          continue;
        }
        d.vy += 260 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        x.fillStyle = rgb(c1, clamp(d.life * 1.6, 0, 1));
        x.beginPath();
        x.arc(d.x, d.y, d.r, 0, 6.283);
        x.fill();
      }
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
      if (!L.tank.isConnected || !L.tank.offsetParent) continue;
      L.t += dt;
      try {
        L.draw(dt);
      } catch (e) {}
    }
  };
  requestAnimationFrame(loop);

  /* bar HP pemain */
  const mine = () => (typeof P != "undefined" && P && P.mhp ? P.hp / P.mhp : 1);
  let me = null;
  setInterval(() => {
    const tank = document.querySelector("#hud .chip.hp.gp .hpt");
    if (!tank) return;
    if (me && me.tank === tank && tank.contains(me.cv)) return;
    if (me) me.destroy();
    me = HPL.make(tank, {
      get: mine,
      col: "green"
    });
    me.v = me.gh = me.tg = mine();
  }, 700);
})();
