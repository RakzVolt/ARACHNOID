// @ts-nocheck
(function() {
  "use strict";
  if (window.ARN) return;
  const ARN = (window.ARN = {});
  const PI = Math.PI,
    TAU = PI * 2;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  } [c]));
  const hex2 = (h) => {
    h = String(h).replace("#", "");
    if (h.length == 3) h = h.replace(/(.)/g, "$1$1");
    const n = parseInt(h, 16) || 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const mixc = (a, b, k) => {
    const x = hex2(a),
      y = hex2(b);
    return "#" + [0, 1, 2].map((i) => Math.round(x[i] + (y[i] - x[i]) * k).toString(16).padStart(2, "0")).join("");
  };
  const light = (c, k) => mixc(c, "#ffffff", k);
  const hsh = (n) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const fr = (v) => v - Math.floor(v);
  const qi = () => {
    try {
      return typeof QT !== "undefined" && QT && QT.l != null ? QT.l | 0 : 0;
    } catch (e) {
      return 0;
    }
  };

  const FAM = {
    Scrapper: "chain",
    Copperline: "neon",
    Rustfang: "fire",
    Steelweave: "chain",
    Cobalt: "wave",
    Verdant: "toxic",
    Obsidian: "glitch",
    Crimson: "fire",
    Cryo: "ice",
    Toxin: "toxic",
    Solar: "gold",
    Magma: "fire",
    Voltra: "storm",
    Phantom: "ghost",
    Titan: "gold",
    Aurum: "gold",
    Plasma: "rgb",
    Eclipse: "eclipse",
    Hydra: "wave",
    Omega: "neon",
    Ember: "fire",
    Glacier: "ice",
    Mossback: "toxic",
    Sandstorm: "wave",
    Amethyst: "gem",
    Neon: "rgb",
    Coral: "wave",
    Ivory: "gold",
    Midnight: "ink",
    Rosegold: "gold",
    Tundra: "ice",
    Thunder: "storm",
    Jade: "gem",
    Onyx: "glitch",
    Ruby: "gem",
    Sapphire: "gem",
    Emerald: "gem",
    Citrine: "gold",
    Quartz: "gem",
    Void: "glitch",
    Blaze: "fire",
    Frostbite: "ice",
    Venom: "toxic",
    Zenith: "neon",
    Nebula: "rgb",
    Apex: "neon",
    Pharaoh: "gold",
    Wraith: "ghost",
    Netherlord: "fire",
    Jester: "bounce",
    Joker: "glitch",
    Badut: "bounce",
    Celestial: "gold",
    Lotus: "lotus",
    Chronos: "chrono",
    Unbound: "chain",
    Unwritten: "ink",
    Valkyrie: "ice",
    Reaper: "ghost",
    Tempest: "storm",
  };
  const PAL = {
    Jester: ["#ffcf3d", "#a05aff", "#3ad8d0", "#ff5a9a"],
    Badut: ["#ff3a5a", "#ffe23a", "#3ad0ff", "#7aff5a", "#ff7ad8"],
    Joker: ["#7dff3a", "#b060ff", "#ffffff"],
    Celestial: ["#ffb020", "#fff2c0", "#ffd35a"],
    Lotus: ["#ff4fc8", "#ffd0f4", "#ff9ae6"],
    Chronos: ["#b46aff", "#ffd070", "#ffffff"],
    Unbound: ["#9aa6b8", "#ffffff", "#cfe0ff"],
    Unwritten: ["#ffffff", "#9aa0b0", "#ffffff"],
    Valkyrie: ["#6ad0ff", "#ffffff", "#ffe6a0"],
    Reaper: ["#55ffb0", "#b8ffe0", "#22cc88"],
    Tempest: ["#9fe8ff", "#ffffff", "#4a80ff"],
    Eclipse: ["#ff5a10", "#ffc060", "#ffffff"],
    Neon: ["#ff2ee6", "#00f5ff", "#ffffff"],
    Plasma: ["#3dffd8", "#7a5cff", "#ffffff"],
    Nebula: ["#ff6ad8", "#7a3aff", "#6ad8ff"],
  };
  const cache = {};

  function spec(sk) {
    sk = sk | 0;
    if (cache[sk]) return cache[sk];
    const s = (typeof SK != "undefined" && SK[sk]) || {
        n: "Scrapper",
        g: "#9fd3ff",
        c: "#6b7785"
      },
      fam = FAM[s.n] || "pulse";
    let p = PAL[s.n];
    if (!p) {
      const g = s.g || "#9fd3ff",
        c = s.c || "#556";
      p = [g, light(g, 0.55), mixc(g, c, 0.45)];
      if (fam == "gold" || fam == "chain" || fam == "ice") p = [mixc(g, "#000000", 0.18), light(g, 0.7), g];
    }
    return (cache[sk] = {
      fam,
      p,
      g: p[0],
      sp: 2.2 + ((sk * 37) % 17) / 10,
      n: s.n
    });
  }
  ARN.spec = spec;
  const pal = (p, u) => {
    u = ((u % 1) + 1) % 1;
    const n = p.length,
      f = u * n,
      i = Math.floor(f),
      k = f - i;
    return mixc(p[i % n], p[(i + 1) % n], k * k * (3 - 2 * k));
  };

  function css() {}
  const PER = {
    wave: 1,
    bounce: 1,
    ghost: 1,
    ink: 1,
    chrono: 1,
    fire: 1,
    toxic: 1,
    neon: 1
  };
  const GRAD = {
    chain: 1,
    ice: 1,
    gold: 1,
    gem: 1,
    rgb: 1,
    lotus: 1
  };
  const SHINE = {
    chain: 1,
    ice: 1,
    gold: 1,
    gem: 1
  };
  ARN.html = function(name, sk) {
    css();
    name = String(name == null ? "" : name);
    if (sk == null || sk < 0 || isNaN(sk)) return esc(name);
    const sp = spec(sk),
      p = sp.p,
      fam = sp.fam;
    let g = "linear-gradient(90deg," + [].concat(p, p[0]).join(",") + ")";
    if (fam == "rgb") g = "linear-gradient(90deg,#ff3b5c,#ffd23f,#2fd07a,#27b4ff,#9b5de5,#ff3b5c)";
    const st = "--g:" + g + ";--c0:" + p[0] + ";--c1:" + (p[1] || p[0]) + ";--c2:" + (p[2] || "#fff") + ";--sp:" + sp.sp.toFixed(1) + "s";
    const cls = "arn arn-" + fam + (GRAD[fam] ? " arn-g" : "") + (SHINE[fam] ? " arn-shine" : "");
    let inner = esc(name);
    if (PER[fam]) inner = [...name].map((ch, i) => '<i style="--i:' + i + ";--c:" + p[i % p.length] + '">' + esc(ch) + "</i>").join("");
    return '<span class="' + cls + '" data-t="' + esc(name) + '" style="' + st + '">' + inner + "</span>";
  };
  ARN.paint = function(node, name, sk) {
    if (!node) return;
    const key = name + "|" + sk;
    if (node.dataset.arn == key) return;
    node.dataset.arn = key;
    node.innerHTML = ARN.html(name, sk);
  };
  ARN.lite = function(on) {
    ARN.forceLite = !!on;
    applyLite();
  };

  function applyLite() {
    try {
      document.documentElement.classList.toggle("arn-lite", !!ARN.forceLite || qi() >= 2);
    } catch (e) {}
  }

  function star4(x, cx, cy, r, col, a) {
    if (r <= 0.2 || a <= 0.01) return;
    x.save();
    x.globalAlpha = Math.min(1, a);
    x.fillStyle = col;
    x.shadowColor = col;
    x.shadowBlur = 8;
    x.beginPath();
    x.moveTo(cx, cy - r);
    x.lineTo(cx + r * 0.22, cy - r * 0.22);
    x.lineTo(cx + r, cy);
    x.lineTo(cx + r * 0.22, cy + r * 0.22);
    x.lineTo(cx, cy + r);
    x.lineTo(cx - r * 0.22, cy + r * 0.22);
    x.lineTo(cx - r, cy);
    x.lineTo(cx - r * 0.22, cy - r * 0.22);
    x.closePath();
    x.fill();
    x.restore();
  }

  function dot(x, cx, cy, r, col, a) {
    if (r <= 0.1 || a <= 0.01) return;
    x.save();
    x.globalAlpha = Math.min(1, a);
    x.fillStyle = col;
    x.shadowColor = col;
    x.shadowBlur = 6;
    x.beginPath();
    x.arc(cx, cy, r, 0, TAU);
    x.fill();
    x.restore();
  }
  const fade = (q) => (q < 0.12 ? q / 0.12 : 1) * (1 - q);

  function fxBack(x, fam, p, t, L, TW, cx, cy) {
    if (fam == "eclipse") {
      const g = x.createRadialGradient(cx, cy, 4, cx, cy, TW * 0.62 + 16);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(0.35, p[0] + "99");
      g.addColorStop(0.65, p[1] + "44");
      g.addColorStop(1, "rgba(0,0,0,0)");
      x.save();
      x.translate(cx, cy);
      x.scale(1, 0.42 + 0.04 * Math.sin(t * 2.4));
      x.translate(-cx, -cy);
      x.globalAlpha = 0.75 + 0.2 * Math.sin(t * 2.4);
      x.fillStyle = g;
      x.fillRect(cx - TW, cy - TW, TW * 2, TW * 2);
      x.restore();
    } else if (fam == "neon") {
      const fl = Math.sin(t * 1.7) > 0.95 ? 0.4 : 1;
      x.save();
      x.globalAlpha = fl;
      x.strokeStyle = "#fff";
      x.lineWidth = 2.5;
      x.lineCap = "round";
      x.shadowColor = p[0];
      x.shadowBlur = 14;
      x.beginPath();
      x.moveTo(L - 4, cy + 22);
      x.lineTo(L + TW + 4, cy + 22);
      x.stroke();
      x.restore();
    } else if (fam == "rgb") {
      const g = x.createLinearGradient(L, 0, L + TW, 0);
      for (let k = 0; k <= 5; k++) g.addColorStop(k / 5, "hsl(" + ((k * 60 - t * 90) % 360) + ",95%,62%)");
      x.save();
      x.strokeStyle = g;
      x.lineWidth = 3;
      x.lineCap = "round";
      x.shadowColor = p[0];
      x.shadowBlur = 10;
      x.beginPath();
      x.moveTo(L - 2, cy + 22);
      x.lineTo(L + TW + 2, cy + 22);
      x.stroke();
      x.restore();
    } else if (fam == "wave") {
      x.save();
      x.strokeStyle = p[1];
      x.lineWidth = 2.4;
      x.lineCap = "round";
      x.shadowColor = p[0];
      x.shadowBlur = 8;
      x.beginPath();
      for (let px = L - 4; px <= L + TW + 4; px += 4) {
        const y = cy + 22 + Math.sin(px * 0.09 - t * 5) * 3;
        if (px == L - 4) x.moveTo(px, y);
        else x.lineTo(px, y);
      }
      x.stroke();
      x.restore();
    } else if (fam == "chain") {
      x.save();
      x.strokeStyle = p[1];
      x.lineWidth = 1.8;
      x.shadowColor = p[0];
      x.shadowBlur = 5;
      const n = Math.max(4, Math.floor(TW / 13));
      for (let k = 0; k < n; k++) {
        const px = L + ((k + 0.5) / n) * TW,
          sw = Math.sin(t * 2 + k) * 1.4;
        x.beginPath();
        if (k % 2) x.ellipse(px, cy + 22 + sw, 4.5, 7, 0, 0, TAU);
        else x.ellipse(px, cy + 22 + sw, 7, 4.5, 0, 0, TAU);
        x.stroke();
      }
      x.restore();
    } else if (fam == "chrono") {
      const n = 24,
        on = Math.floor(t * 8) % n;
      x.save();
      x.lineWidth = 2;
      x.lineCap = "round";
      for (let k = 0; k < n; k++) {
        const px = L + ((k + 0.5) / n) * TW;
        x.strokeStyle = k == on ? "#fff" : p[1];
        x.globalAlpha = k == on ? 1 : 0.35;
        x.shadowColor = p[0];
        x.shadowBlur = k == on ? 10 : 0;
        x.beginPath();
        x.moveTo(px, cy + 20);
        x.lineTo(px, cy + (k % 6 == 0 ? 28 : 25));
        x.stroke();
      }
      x.restore();
    }
  }

  function fxFront(x, fam, p, t, L, TW, cx, cy) {
    const R = (i, s) => hsh(i * s + 3.7);
    if (fam == "fire") {
      for (let i = 0; i < 14; i++) {
        const q = fr(t * (0.5 + R(i, 1.3) * 0.5) + R(i, 7.1));
        dot(x, L + R(i, 3.1) * TW + Math.sin(t * 3 + i) * 4, cy + 12 - q * 38, 2.4 * (1 - q * 0.6), pal([p[1], p[0], p[2]], q), fade(q));
      }
    } else if (fam == "ice") {
      for (let i = 0; i < 10; i++) {
        const q = fr(t * (0.25 + R(i, 1.7) * 0.2) + R(i, 7.1));
        star4(x, L + R(i, 3.1) * TW, cy - 28 + q * 56, 2.5 + R(i, 5.3) * 2.5, i % 2 ? p[1] : "#ffffff", Math.sin(q * PI));
      }
    } else if (fam == "gold" || fam == "gem") {
      for (let i = 0; i < 5; i++) {
        const q = fr(t * 0.8 + i * 0.21),
          k = Math.floor(t * 0.8 + i * 0.21);
        star4(x, L + fr(R(k + i * 9, 2.9)) * TW, cy - 14 + R(k + i * 5, 4.1) * 28, Math.sin(q * PI) * 7, i % 2 ? "#ffffff" : p[1], 1);
      }
    } else if (fam == "storm") {
      const k = Math.floor(t * 0.9),
        ph = t * 0.9 - k;
      if (ph < 0.14 && hsh(k * 3.3) > 0.3) {
        x.save();
        x.strokeStyle = "#fff";
        x.lineWidth = 2.4;
        x.lineJoin = "round";
        x.shadowColor = p[0];
        x.shadowBlur = 14;
        x.globalAlpha = 1 - ph / 0.14;
        x.beginPath();
        let px = L + hsh(k * 1.9) * TW,
          py = cy - 32;
        x.moveTo(px, py);
        for (let j = 1; j <= 6; j++) {
          px += (hsh(k * 7 + j) - 0.5) * 18;
          py += 10.5;
          x.lineTo(px, py);
        }
        x.stroke();
        x.restore();
      }
    } else if (fam == "toxic") {
      for (let i = 0; i < 8; i++) {
        const q = fr(t * (0.3 + R(i, 1.7) * 0.2) + R(i, 7.1));
        x.save();
        x.globalAlpha = Math.sin(q * PI) * 0.85;
        x.strokeStyle = i % 2 ? p[1] : p[0];
        x.lineWidth = 1.4;
        x.shadowColor = p[0];
        x.shadowBlur = 6;
        x.beginPath();
        x.arc(L + R(i, 3.1) * TW, cy + 20 - q * 42, 2 + R(i, 5.3) * 3, 0, TAU);
        x.stroke();
        x.restore();
      }
      for (let i = 0; i < 4; i++) {
        const q = fr(t * 0.45 + i * 0.27 + R(i, 2.2)),
          px = L + (0.12 + 0.76 * R(i, 6.1)) * TW;
        dot(x, px, cy + 16 + q * q * 20, 2.6 * (1 - q * 0.4), p[0], 1 - q);
      }
    } else if (fam == "ghost") {
      for (let i = 0; i < 6; i++) {
        const q = fr(t * 0.22 + R(i, 7.1)),
          px = L + R(i, 3.1) * TW + Math.sin(t + i) * 6,
          py = cy + 14 - q * 44,
          g = x.createRadialGradient(px, py, 0, px, py, 12);
        g.addColorStop(0, p[1] + "88");
        g.addColorStop(1, p[1] + "00");
        x.save();
        x.globalAlpha = Math.sin(q * PI);
        x.fillStyle = g;
        x.fillRect(px - 12, py - 12, 24, 24);
        x.restore();
      }
    } else if (fam == "bounce") {
      for (let i = 0; i < 14; i++) {
        const q = fr(t * (0.35 + R(i, 1.7) * 0.25) + R(i, 7.1));
        x.save();
        x.globalAlpha = Math.sin(q * PI);
        x.translate(L - 6 + R(i, 3.1) * (TW + 12), cy - 32 + q * 62);
        x.rotate(t * 3 + i);
        x.fillStyle = p[i % p.length];
        x.fillRect(-2.6, -1.6, 5.2, 3.2);
        x.restore();
      }
    } else if (fam == "ink") {
      for (let i = 0; i < 4; i++) {
        const q = fr(t * 0.32 + i * 0.25 + R(i, 2.2)),
          px = L + (0.08 + 0.84 * R(i, 6.1)) * TW;
        x.save();
        x.globalAlpha = 1 - q;
        x.fillStyle = p[0];
        x.shadowColor = p[1];
        x.shadowBlur = 5;
        x.beginPath();
        x.ellipse(px, cy + 16 + q * q * 24, 2.2, 2.2 + q * 5, 0, 0, TAU);
        x.fill();
        x.restore();
      }
    } else if (fam == "eclipse") {
      x.save();
      x.strokeStyle = p[1];
      x.lineWidth = 1.6;
      x.globalAlpha = 0.7;
      x.shadowColor = p[0];
      x.shadowBlur = 10;
      x.setLineDash([7, 11]);
      x.lineDashOffset = -t * 22;
      x.beginPath();
      x.ellipse(cx, cy, TW / 2 + 16, 25, 0, 0, TAU);
      x.stroke();
      x.restore();
      for (let i = 0; i < 6; i++) {
        const q = fr(t * 0.6 + R(i, 7.1));
        dot(x, L + R(i, 3.1) * TW, cy - 14 - q * 20, 2 * (1 - q), pal([p[1], p[0]], q), fade(q));
      }
    } else if (fam == "lotus") {
      for (let i = 0; i < 8; i++) {
        const q = fr(t * (0.2 + R(i, 1.7) * 0.15) + R(i, 7.1));
        x.save();
        x.globalAlpha = Math.sin(q * PI) * 0.9;
        x.translate(L - 6 + R(i, 3.1) * (TW + 12) + Math.sin(t + i) * 5, cy - 30 + q * 60);
        x.rotate(t * 1.2 + i);
        x.fillStyle = i % 2 ? p[1] : p[0];
        x.shadowColor = p[0];
        x.shadowBlur = 6;
        x.beginPath();
        x.ellipse(0, 0, 4.2, 2.1, 0, 0, TAU);
        x.fill();
        x.restore();
      }
    } else if (fam == "glitch") {
      for (let k = 0; k < 2; k++) {
        const s = Math.floor(t * 12 + k * 5),
          on = hsh(s * 1.7 + k) > 0.8;
        if (!on) continue;
        x.save();
        x.globalCompositeOperation = "lighter";
        x.globalAlpha = 0.35;
        x.fillStyle = k ? p[1] : p[2] || "#fff";
        x.fillRect(L - 6, cy - 18 + hsh(s + k * 9) * 30, TW + 12, 2 + hsh(s * 2.1) * 4);
        x.restore();
      }
    }
  }

  function drawName(x, text, cx, cy, sp, t, font) {
    const fam = sp.fam,
      p = sp.p,
      ch = [...text];
    x.font = font;
    x.textAlign = "left";
    x.textBaseline = "middle";
    const ws = ch.map((c) => x.measureText(c).width),
      W = ws.reduce((a, b) => a + b, 0);
    let px = cx - W / 2;
    const n = ch.length,
      speed = 0.18 + 0.05 * sp.sp,
      L = cx - W / 2;
    fxBack(x, fam, p, t, L, W, cx, cy);
    x.font = font;
    x.textAlign = "left";
    x.textBaseline = "middle";
    for (let i = 0; i < n; i++) {
      const u = i / Math.max(1, n - 1);
      let col = pal(p, u * 0.8 - t * speed),
        y = cy,
        a = 1,
        sc = 1,
        glow = 6,
        gc = p[0],
        rot = 0;
      if (fam == "rgb") col = "hsl(" + ((u * 300 - t * 90) % 360) + ",95%,62%)";
      else if (fam == "fire") {
        col = pal([p[2], p[0], p[1], p[0]], (1 - Math.abs(Math.sin(t * 3 + i))) * 0.6 + 0.2);
        y -= Math.abs(Math.sin(t * 6 + i * 1.3)) * 2.5;
        sc = 1 + 0.06 * Math.sin(t * 8 + i);
        glow = 9 + 5 * Math.sin(t * 9 + i);
      } else if (fam == "wave") y += Math.sin(t * 4 + i * 0.7) * 4;
      else if (fam == "bounce") {
        col = p[i % p.length];
        const q = Math.max(0, Math.sin(t * 6 + i * 0.6));
        y -= q * 6;
        sc = 1 + q * 0.2;
        rot = Math.sin(t * 6 + i * 0.6) * 0.1;
      } else if (fam == "ghost") {
        a = 0.65 + 0.35 * Math.sin(t * 2.4 + i * 0.8);
        y += Math.sin(t * 2 + i) * 2.5;
        col = p[0];
        glow = 10;
      } else if (fam == "ink") {
        const q = (((t * 0.5 - i * 0.09) % 1) + 1) % 1;
        a = q < 0.1 ? q / 0.1 : q < 0.7 ? 1 : Math.max(0, 1 - (q - 0.7) / 0.2);
        col = p[0];
      } else if (fam == "chrono") {
        y += ((Math.floor(t * 4 + i) % 3) - 1) * 1.5;
      } else if (fam == "toxic") {
        sc = 1 + 0.07 * Math.sin(t * 3.3 + i * 0.9);
        y += Math.sin(t * 2.6 + i) * 1.2;
        glow = 9;
      } else if (fam == "neon") {
        col = "#ffffff";
        gc = p[i % p.length];
        glow = 14 + 6 * Math.sin(t * 5 + i);
        a = Math.sin(t * 1.7 + i * 2.3) > 0.96 ? 0.5 : 1;
      } else if (fam == "eclipse") {
        col = "#060606";
        glow = 12 + 6 * Math.sin(t * 2.4);
      } else if (fam == "storm") {
        const f = Math.sin(t * 2.2) > 0.96 || Math.sin(t * 5.1) > 0.985;
        col = f ? "#ffffff" : p[2];
        glow = f ? 20 : 7;
      } else if (fam == "glitch") {
        col = p[0];
      } else if (fam == "gold") {
        glow = 8 + 3 * Math.sin(t * 2.4 + i * 0.5);
      }
      if (SHINE[fam]) {
        const sw = (t * 0.55) % 1.6 - 0.3,
          d = Math.abs(u - sw);
        if (d < 0.14) col = mixc(col.startsWith("#") ? col : "#ffffff", "#ffffff", 1 - d / 0.14);
      }
      x.save();
      x.globalAlpha = a;
      x.translate(px + ws[i] / 2, y);
      if (rot) x.rotate(rot);
      x.scale(sc, sc);
      if (fam != "eclipse") {
        x.shadowBlur = 0;
        x.lineJoin = "round";
        x.lineWidth = 5;
        x.strokeStyle = "rgba(6,4,14,.72)";
        x.strokeText(ch[i], -ws[i] / 2, 0);
      }
      x.shadowColor = gc;
      x.shadowBlur = glow;
      if (fam == "glitch") {
        const j = Math.sin(t * 17) > 0.8 ? 3 : 0.9;
        x.fillStyle = p[1];
        x.fillText(ch[i], -ws[i] / 2 - j, -1);
        x.fillStyle = p[2] || "#fff";
        x.fillText(ch[i], -ws[i] / 2 + j, 1);
      }
      if (fam == "eclipse") {
        x.lineJoin = "round";
        x.lineWidth = 3.2;
        x.strokeStyle = p[2];
        x.strokeText(ch[i], -ws[i] / 2, 0);
      }
      x.fillStyle = col;
      x.fillText(ch[i], -ws[i] / 2, 0);
      x.restore();
      px += ws[i];
    }
    fxFront(x, fam, p, t, L, W, cx, cy);
  }

  function plate(x, w, H, sp, t, mate) {
    const p = sp.p,
      top = 20,
      bot = H - 8,
      sk = 14;
    const path = () => {
      x.beginPath();
      x.moveTo(sk + 4, top);
      x.lineTo(w - 4, top);
      x.lineTo(w - 4 - sk, bot);
      x.lineTo(4, bot);
      x.closePath();
    };
    x.save();
    path();
    const bg = x.createLinearGradient(0, top, 0, bot);
    bg.addColorStop(0, "rgba(16,13,28,.82)");
    bg.addColorStop(1, "rgba(6,5,12,.9)");
    x.fillStyle = bg;
    x.fill();
    x.clip();
    const tint = x.createLinearGradient(0, 0, w, 0);
    const o = fr(t * 0.12);
    tint.addColorStop(0, p[0] + "40");
    tint.addColorStop(0.5, "rgba(0,0,0,0)");
    tint.addColorStop(1, (p[1] || p[0]) + "33");
    x.fillStyle = tint;
    x.fillRect(0, top, w, bot - top);
    const sx = (fr(t * 0.33) * 1.6 - 0.3) * w,
      sg = x.createLinearGradient(sx - 30, 0, sx + 30, 0);
    sg.addColorStop(0, "rgba(255,255,255,0)");
    sg.addColorStop(0.5, "rgba(255,255,255,.22)");
    sg.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = sg;
    x.fillRect(sx - 30, top, 60, bot - top);
    x.fillStyle = "rgba(255,255,255,.1)";
    x.fillRect(0, top, w, 1.5);
    x.restore();
    x.save();
    path();
    const bd = x.createLinearGradient(0, 0, w, 0);
    for (let k = 0; k <= 4; k++) bd.addColorStop(k / 4, pal(p, k / 4 - t * 0.18 + o * 0));
    x.lineWidth = 2.4;
    x.strokeStyle = bd;
    x.shadowColor = p[0];
    x.shadowBlur = 9;
    x.lineJoin = "round";
    x.stroke();
    if (mate) {
      x.shadowBlur = 0;
      x.lineWidth = 1.6;
      x.strokeStyle = "#7dffb0";
      x.stroke();
    }
    x.shadowBlur = 0;
    x.fillStyle = mate ? "#7dffb0" : p[1] || "#fff";
    x.fillRect(sk + 4, top - 2, 14, 3);
    x.fillRect(w - 18 - sk, bot - 1, 14, 3);
    x.restore();
  }

  ARN.sprite = function(text, sk, mate, size) {
    const T = THREE,
      sp = spec(sk),
      c = document.createElement("canvas"),
      x = c.getContext("2d"),
      f = "700 46px " + (typeof FONT_B != "undefined" ? FONT_B : "'Chakra Petch',sans-serif");
    text = String(text == null ? "" : text);
    x.font = f;
    const TW = Math.ceil(x.measureText(text).width),
      w = TW + 96,
      H = 96,
      Qs = qi() >= 2 ? 1 : 1.5;
    c.width = Math.ceil(w * Qs);
    c.height = Math.ceil(H * Qs);
    const tex = new T.CanvasTexture(c);
    tex.minFilter = T.LinearFilter;
    tex.generateMipmaps = false;
    const s = new T.Sprite(new T.SpriteMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      fog: false
    }));
    size = size || 0.75;
    s.scale.set((size * w) / 72, (size * H) / 72, 1);
    s.renderOrder = 20;
    let last = -1;
    s.userData.upd = (now) => {
      if (now - last < [50, 70, 110][Math.min(2, qi())]) return;
      last = now;
      const t = now / 1000;
      x.setTransform(Qs, 0, 0, Qs, 0, 0);
      x.clearRect(0, 0, w, H);
      plate(x, w, H, sp, t, mate);
      drawName(x, text, w / 2, 54, sp, t, f);
      tex.needsUpdate = true;
    };
    s.userData.dispose = () => {
      try {
        tex.dispose();
        s.material.dispose();
      } catch (e) {}
    };
    s.userData.upd(performance.now() + 100);
    return s;
  };

  setInterval(() => {
    try {
      applyLite();
      const h = document.getElementById("gpn");
      if (h && typeof S != "undefined") {
        const sk = S.eq | 0,
          nm = String(S.nick || "Robot");
        if (h.dataset.arn != nm + "|" + sk) {
          h.dataset.arn = nm + "|" + sk;
          h.innerHTML = ARN.html(nm, sk);
        }
      }
    } catch (e) {}
  }, 800);
})();