// @ts-nocheck
(function() {
  "use strict";
  if (typeof THREE === "undefined" || typeof SK === "undefined" || typeof mk !== "function") return;
  const T = THREE,
    PI = Math.PI,
    TAU = PI * 2;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const sst = (a, b, x) => {
    x = clamp((x - a) / (b - a), 0, 1);
    return x * x * (3 - 2 * x);
  };
  const mix = (a, b, k) => a + (b - a) * k;
  const hsh = (n) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const nowS = () => performance.now() / 1000;
  const C3 = (h) => new T.Color(h);
  const lerpC = (a, b, k) => C3(a).lerp(C3(b), k);
  const AR = (window.ARA = window.ARA || {});

  const TX = {};

  function tex(key, w, h, draw) {
    if (TX[key]) return TX[key];
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h || w;
    const x = c.getContext("2d");
    draw(x, c.width, c.height);
    const t = new T.CanvasTexture(c);
    t.anisotropy = 4;
    t.needsUpdate = true;
    return (TX[key] = t);
  }
  const W = "#fff";

  function glow(x, b, col) {
    x.shadowColor = col || "#fff";
    x.shadowBlur = b;
  }

  function circ(x, r, w, dash) {
    x.lineWidth = w;
    x.setLineDash(dash || []);
    x.beginPath();
    x.arc(0, 0, r, 0, TAU);
    x.stroke();
    x.setLineDash([]);
  }

  function ticks(x, n, r0, r1, w, skip) {
    x.lineWidth = w;
    for (let i = 0; i < n; i++) {
      if (skip && i % skip == 0) continue;
      const a = (i / n) * TAU;
      x.beginPath();
      x.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      x.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      x.stroke();
    }
  }

  function star(x, n, step, r, rot, w) {
    x.lineWidth = w;
    x.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = rot + ((i * step) / n) * TAU;
      x[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
    }
    x.closePath();
    x.stroke();
  }

  function dots(x, n, r, sz, rot) {
    for (let i = 0; i < n; i++) {
      const a = (rot || 0) + (i / n) * TAU;
      x.beginPath();
      x.arc(Math.cos(a) * r, Math.sin(a) * r, sz, 0, TAU);
      x.fill();
    }
  }

  function diamond(x, cx, cy, w, h) {
    x.beginPath();
    x.moveTo(cx, cy - h);
    x.lineTo(cx + w, cy);
    x.lineTo(cx, cy + h);
    x.lineTo(cx - w, cy);
    x.closePath();
  }

  function suit(x, k, s) {
    x.beginPath();
    if (k == 1) {
      x.moveTo(0, s * 0.9);
      x.bezierCurveTo(-s * 1.5, -s * 0.1, -s * 0.7, -s * 1.1, 0, -s * 0.45);
      x.bezierCurveTo(s * 0.7, -s * 1.1, s * 1.5, -s * 0.1, 0, s * 0.9);
    } else if (k == 0) {
      x.moveTo(0, -s * 0.95);
      x.bezierCurveTo(s * 1.5, s * 0.1, s * 0.8, s * 1.0, 0, s * 0.35);
      x.bezierCurveTo(-s * 0.8, s * 1.0, -s * 1.5, s * 0.1, 0, -s * 0.95);
      x.moveTo(-s * 0.1, s * 0.3);
      x.lineTo(-s * 0.35, s * 1.05);
      x.lineTo(s * 0.35, s * 1.05);
      x.lineTo(s * 0.1, s * 0.3);
    } else if (k == 2) {
      diamond(x, 0, 0, s * 0.8, s * 1.05);
    } else {
      x.arc(0, -s * 0.5, s * 0.5, 0, TAU);
      x.moveTo(s * 0.9, s * 0.35);
      x.arc(s * 0.45, s * 0.35, s * 0.5, 0, TAU);
      x.moveTo(-s * 0.0, s * 0.35);
      x.arc(-s * 0.45, s * 0.35, s * 0.5, 0, TAU);
      x.moveTo(-s * 0.12, s * 0.2);
      x.lineTo(-s * 0.3, s * 1.05);
      x.lineTo(s * 0.3, s * 1.05);
      x.lineTo(s * 0.12, s * 0.2);
    }
    x.fill();
  }

  AR.tDot = () => tex("dot", 64, 64, (x) => {
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,255,255,.85)");
    g.addColorStop(0.6, "rgba(255,255,255,.2)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
  });
  AR.tStar = () => tex("star", 128, 128, (x) => {
    x.translate(64, 64);
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.1, "rgba(255,255,255,.75)");
    g.addColorStop(0.35, "rgba(255,255,255,.14)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.fillRect(-64, -64, 128, 128);
    for (const a of [0, PI / 2]) {
      x.save();
      x.rotate(a);
      const gg = x.createLinearGradient(-64, 0, 64, 0);
      gg.addColorStop(0, "rgba(255,255,255,0)");
      gg.addColorStop(0.5, "rgba(255,255,255,1)");
      gg.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = gg;
      x.beginPath();
      x.moveTo(-64, 0);
      x.quadraticCurveTo(0, -3.5, 64, 0);
      x.quadraticCurveTo(0, 3.5, -64, 0);
      x.fill();
      x.restore();
    }
  });
  AR.tGlow = () => tex("glow", 256, 256, (x) => {
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.3, "rgba(255,255,255,.5)");
    g.addColorStop(0.65, "rgba(255,255,255,.12)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
  });
  AR.tRingSoft = () => tex("ringsoft", 256, 256, (x) => {
    const g = x.createRadialGradient(128, 128, 70, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.55, "rgba(255,255,255,.9)");
    g.addColorStop(0.75, "rgba(255,255,255,.25)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
  });
  AR.tBeam = () => tex("beam", 64, 256, (x) => {
    const g = x.createLinearGradient(0, 0, 64, 0);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.5, "rgba(255,255,255,1)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 256);
    x.globalCompositeOperation = "destination-in";
    const v = x.createLinearGradient(0, 0, 0, 256);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(0.35, "rgba(0,0,0,1)");
    v.addColorStop(1, "rgba(0,0,0,.0)");
    x.fillStyle = v;
    x.fillRect(0, 0, 64, 256);
  });
  AR.tBeamUp = () => tex("beamup", 64, 256, (x) => {
    const g = x.createLinearGradient(0, 0, 64, 0);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.5, "rgba(255,255,255,1)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 256);
    x.globalCompositeOperation = "destination-in";
    const v = x.createLinearGradient(0, 0, 0, 256);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(0.5, "rgba(0,0,0,.7)");
    v.addColorStop(1, "rgba(0,0,0,1)");
    x.fillStyle = v;
    x.fillRect(0, 0, 64, 256);
  });
  AR.tRays = (n) => tex("rays" + n, 512, 512, (x) => {
    x.translate(256, 256);
    for (let i = 0; i < n; i++) {
      x.save();
      x.rotate((i / n) * TAU);
      const L = i % 2 ? 190 : 250,
        g = x.createLinearGradient(0, 0, L, 0);
      g.addColorStop(0, "rgba(255,255,255,.9)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g;
      x.beginPath();
      x.moveTo(30, -(i % 2 ? 4 : 7));
      x.lineTo(L, 0);
      x.lineTo(30, i % 2 ? 4 : 7);
      x.fill();
      x.restore();
    }
  });
  AR.tHalo = () => tex("halo", 512, 512, (x) => {
    x.translate(256, 256);
    x.strokeStyle = W;
    x.fillStyle = W;
    glow(x, 14, "#fff");
    circ(x, 120, 9);
    circ(x, 138, 2.5);
    circ(x, 104, 2);
    for (let i = 0; i < 36; i++) {
      x.save();
      x.rotate((i / 36) * TAU);
      x.lineWidth = i % 3 ? 2 : 4;
      x.beginPath();
      x.moveTo(0, -150);
      x.lineTo(0, -(i % 3 ? 170 : 215));
      x.stroke();
      x.restore();
    }
    for (let i = 0; i < 12; i++) {
      x.save();
      x.rotate((i / 12) * TAU);
      x.beginPath();
      x.moveTo(0, -226);
      x.lineTo(-7, -244);
      x.lineTo(7, -244);
      x.closePath();
      x.fill();
      x.restore();
    }
    dots(x, 24, 128, 3.2);
  });
  AR.tCorona = () => tex("corona", 512, 512, (x) => {
    const g = x.createRadialGradient(256, 256, 100, 256, 256, 256);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.1, "rgba(255,255,255,.95)");
    g.addColorStop(0.2, "rgba(255,255,255,.5)");
    g.addColorStop(0.45, "rgba(255,255,255,.18)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 512, 512);
  });
  AR.tFlame = () => tex("flame", 128, 256, (x) => {
    const g = x.createLinearGradient(0, 256, 0, 0);
    g.addColorStop(0, "rgba(255,255,255,.95)");
    g.addColorStop(0.5, "rgba(255,255,255,.6)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(64, 0);
    x.bezierCurveTo(100, 90, 128, 150, 100, 215);
    x.quadraticCurveTo(64, 262, 28, 215);
    x.bezierCurveTo(0, 150, 28, 90, 64, 0);
    x.fill();
  });
  AR.tPetal = () => tex("petal", 128, 256, (x) => {
    const g = x.createLinearGradient(0, 256, 0, 0);
    g.addColorStop(0, "rgba(255,255,255,.55)");
    g.addColorStop(0.6, "rgba(255,255,255,.95)");
    g.addColorStop(1, "rgba(255,255,255,.9)");
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(64, 254);
    x.bezierCurveTo(-20, 190, 10, 40, 64, 2);
    x.bezierCurveTo(118, 40, 148, 190, 64, 254);
    x.fill();
    x.strokeStyle = "rgba(255,255,255,1)";
    x.lineWidth = 4;
    x.stroke();
    x.strokeStyle = "rgba(0,0,0,.18)";
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(64, 240);
    x.lineTo(64, 40);
    x.stroke();
  });
  AR.tShard = () => tex("shard", 64, 128, (x) => {
    const g = x.createLinearGradient(0, 0, 64, 0);
    g.addColorStop(0, "rgba(255,255,255,.55)");
    g.addColorStop(0.5, "rgba(255,255,255,1)");
    g.addColorStop(1, "rgba(255,255,255,.35)");
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(32, 0);
    x.lineTo(62, 100);
    x.lineTo(32, 128);
    x.lineTo(2, 100);
    x.closePath();
    x.fill();
  });

  const RING = {};

  function ringTex(kind) {
    return tex("ring_" + kind, 512, 512, (x) => {
      x.translate(256, 256);
      x.strokeStyle = W;
      x.fillStyle = W;
      x.lineCap = "round";
      x.lineJoin = "round";
      glow(x, 6, "#fff");
      (RING[kind] || RING.celestial)(x);
    });
  }
  RING.celestial = (x) => {
    circ(x, 244, 6);
    circ(x, 232, 2);
    ticks(x, 96, 200, 214, 2, 4);
    ticks(x, 24, 196, 222, 3);
    circ(x, 190, 3);
    star(x, 12, 5, 176, -PI / 2, 2.5);
    star(x, 12, 1, 176, -PI / 2, 2);
    for (let i = 0; i < 8; i++) {
      x.save();
      x.rotate((i / 8) * TAU);
      x.beginPath();
      x.ellipse(0, -150, 14, 34, 0, 0, TAU);
      x.lineWidth = 3;
      x.stroke();
      x.restore();
    }
    circ(x, 120, 4);
    circ(x, 108, 1.5);
    dots(x, 16, 90, 3.4);
  };
  RING.clock = (x) => {
    circ(x, 246, 9);
    circ(x, 232, 2.5);
    ticks(x, 60, 206, 226, 2);
    ticks(x, 12, 198, 228, 6);
    x.font = "bold 30px serif";
    x.textAlign = "center";
    x.textBaseline = "middle";
    const R = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU - PI / 2;
      x.save();
      x.translate(Math.cos(a) * 176, Math.sin(a) * 176);
      x.rotate(a + PI / 2);
      x.fillText(R[i], 0, 0);
      x.restore();
    }
    circ(x, 146, 3);
    for (let i = 0; i < 24; i++) {
      x.save();
      x.rotate((i / 24) * TAU);
      x.fillRect(-6, -140, 12, 14);
      x.restore();
    }
    circ(x, 120, 2);
    circ(x, 70, 4);
    ticks(x, 4, 20, 70, 4);
  };
  RING.rune = (x) => {
    circ(x, 244, 5);
    circ(x, 226, 2, [6, 10]);
    const rnd = (k) => hsh(k * 3.17);
    for (let i = 0; i < 28; i++) {
      x.save();
      x.rotate((i / 28) * TAU);
      x.lineWidth = 3;
      x.beginPath();
      const n = 3 + ((rnd(i) * 3) | 0);
      x.moveTo(0, -214);
      for (let k = 0; k < n; k++) x.lineTo((rnd(i * 7 + k) - 0.5) * 22, -214 + ((k + 1) / n) * 30);
      x.stroke();
      x.restore();
    }
    circ(x, 190, 3);
    star(x, 6, 2, 172, -PI / 2, 3);
    star(x, 3, 1, 172, -PI / 2, 2);
    star(x, 3, 1, 172, PI / 2, 2);
    circ(x, 120, 2);
    circ(x, 84, 4);
    dots(x, 6, 150, 5);
  };
  RING.chain = (x) => {
    circ(x, 244, 4);
    for (let i = 0; i < 40; i++) {
      x.save();
      x.rotate((i / 40) * TAU);
      x.translate(0, -222);
      x.lineWidth = 4;
      x.beginPath();
      if (i % 2) x.ellipse(0, 0, 7, 13, 0, 0, TAU);
      else x.ellipse(0, 0, 13, 7, 0, 0, TAU);
      x.stroke();
      x.restore();
    }
    circ(x, 196, 2);
    circ(x, 180, 5);
    RING.rune2(x);
  };
  RING.rune2 = (x) => {
    star(x, 8, 3, 150, 0, 3);
    star(x, 8, 1, 150, 0, 2);
    circ(x, 100, 3);
    ticks(x, 8, 100, 150, 2);
    dots(x, 8, 100, 5);
  };
  RING.petal = (x) => {
    circ(x, 246, 3);
    for (let l = 0; l < 3; l++) {
      const n = 14 - l * 2,
        r0 = 150 + l * 38,
        ln = 70 - l * 6;
      for (let i = 0; i < n; i++) {
        x.save();
        x.rotate((i / n) * TAU + l * 0.2);
        x.lineWidth = 3;
        x.beginPath();
        x.moveTo(0, -r0);
        x.bezierCurveTo(24, -r0 - ln * 0.4, 18, -r0 - ln * 0.8, 0, -r0 - ln);
        x.bezierCurveTo(-18, -r0 - ln * 0.8, -24, -r0 - ln * 0.4, 0, -r0);
        x.stroke();
        x.restore();
      }
    }
    circ(x, 120, 2.5);
    circ(x, 90, 4);
    dots(x, 24, 105, 2.4);
  };
  RING.sun = (x) => {
    circ(x, 242, 12);
    circ(x, 214, 3);
    circ(x, 168, 7);
    circ(x, 132, 2);
    for (let i = 0; i < 64; i++) {
      x.save();
      x.rotate((i / 64) * TAU);
      x.beginPath();
      x.moveTo(-5, -176);
      x.lineTo(0, -(i % 2 ? 198 : 208));
      x.lineTo(5, -176);
      x.closePath();
      x.fill();
      x.restore();
    }
    dots(x, 12, 150, 6);
  };
  RING.gear = (x) => {
    const N = 24;
    x.lineWidth = 4;
    x.beginPath();
    for (let i = 0; i < N * 2; i++) {
      const a = (i / (N * 2)) * TAU,
        r = i % 2 ? 244 : 222,
        a2 = ((i + 0.5) / (N * 2)) * TAU;
      x.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      x.lineTo(Math.cos(a2) * r, Math.sin(a2) * r);
    }
    x.closePath();
    x.stroke();
    circ(x, 196, 3);
    circ(x, 150, 6);
    ticks(x, 12, 90, 150, 3);
    circ(x, 60, 8);
    dots(x, 12, 172, 4);
  };
  RING.hex = (x) => {
    for (const r of [244, 210]) {
      x.lineWidth = r > 230 ? 6 : 2;
      x.beginPath();
      for (let i = 0; i <= 6; i++) {
        const a = (i / 6) * TAU;
        x[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
      }
      x.stroke();
    }
    for (let q = 0; q < 6; q++) {
      x.save();
      x.rotate((q / 6) * TAU);
      x.translate(0, -150);
      x.lineWidth = 3;
      x.beginPath();
      for (let i = 0; i <= 6; i++) {
        const a = (i / 6) * TAU + PI / 6;
        x[i ? "lineTo" : "moveTo"](Math.cos(a) * 50, Math.sin(a) * 50);
      }
      x.stroke();
      x.restore();
    }
    circ(x, 88, 4);
    dots(x, 6, 88, 6);
  };
  RING.web = (x) => {
    x.lineWidth = 2.5;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(Math.cos(a) * 246, Math.sin(a) * 246);
      x.stroke();
    }
    for (let r = 40; r <= 240; r += 40) {
      x.beginPath();
      for (let i = 0; i <= 16; i++) {
        const a = (i / 16) * TAU,
          a2 = ((i - 0.5) / 16) * TAU;
        if (i == 0) x.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else x.quadraticCurveTo(Math.cos(a2) * r * 0.92, Math.sin(a2) * r * 0.92, Math.cos(a) * r, Math.sin(a) * r);
      }
      x.stroke();
    }
  };
  RING.diamond = (x) => {
    circ(x, 244, 6);
    circ(x, 164, 4);
    for (let i = 0; i < 20; i++) {
      x.save();
      x.rotate((i / 20) * TAU);
      if (i % 2) {
        diamond(x, 0, -204, 20, 34);
        x.fill();
      } else {
        diamond(x, 0, -204, 20, 34);
        x.lineWidth = 3;
        x.stroke();
      }
      x.restore();
    }
    dots(x, 40, 244, 3.4);
    circ(x, 120, 3);
    for (let i = 0; i < 8; i++) {
      x.save();
      x.rotate((i / 8) * TAU);
      diamond(x, 0, -92, 10, 20);
      x.fill();
      x.restore();
    }
  };
  RING.suit = (x) => {
    circ(x, 244, 5);
    circ(x, 168, 3);
    for (let i = 0; i < 12; i++) {
      x.save();
      x.rotate((i / 12) * TAU);
      x.translate(0, -206);
      suit(x, i % 4, 17);
      x.restore();
    }
    circ(x, 128, 3);
    star(x, 5, 2, 110, -PI / 2, 3);
    dots(x, 5, 110, 6, -PI / 2);
  };
  RING.circus = (x) => {
    circ(x, 244, 8);
    circ(x, 168, 4);
    for (let i = 0; i < 24; i++) {
      if (i % 2) continue;
      const a0 = (i / 24) * TAU,
        a1 = ((i + 1) / 24) * TAU;
      x.beginPath();
      x.arc(0, 0, 238, a0, a1);
      x.arc(0, 0, 176, a1, a0, true);
      x.closePath();
      x.fill();
    }
    for (let i = 0; i < 12; i++) {
      x.save();
      x.rotate((i / 12) * TAU + 0.26);
      x.translate(0, -140);
      star(x, 5, 2, 18, -PI / 2, 3);
      x.restore();
    }
    circ(x, 100, 3);
    dots(x, 12, 80, 5);
  };
  RING.ink = (x) => {
    circ(x, 244, 4);
    circ(x, 232, 8, [30, 14]);
    x.font = "bold 40px serif";
    x.textAlign = "center";
    x.textBaseline = "middle";
    const L = "ABCDEFGHKLMNPRSTUWYZ";
    for (let i = 0; i < 24; i++) {
      x.save();
      x.rotate((i / 24) * TAU);
      x.translate(0, -196);
      x.fillText(L[(i * 7) % L.length], 0, 0);
      x.restore();
    }
    circ(x, 160, 3);
    x.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      x.beginPath();
      x.moveTo(-100, -40 + i * 22);
      x.lineTo(60 + hsh(i) * 40, -40 + i * 22);
      x.stroke();
    }
    circ(x, 120, 2);
  };
  RING.wave = (x) => {
    for (let a = 0; a < 5; a++) {
      x.save();
      x.rotate((a / 5) * TAU);
      x.lineWidth = 6;
      x.beginPath();
      for (let t = 0; t < 1; t += 0.02) {
        const r = 30 + t * 214,
          an = t * 2.4;
        x[t ? "lineTo" : "moveTo"](Math.cos(an) * r, Math.sin(an) * r);
      }
      x.stroke();
      x.restore();
    }
    circ(x, 244, 5);
    circ(x, 40, 5);
  };
  RING.frost = (x) => {
    circ(x, 244, 5);
    for (let i = 0; i < 6; i++) {
      x.save();
      x.rotate((i / 6) * TAU);
      x.lineWidth = 6;
      x.beginPath();
      x.moveTo(0, -30);
      x.lineTo(0, -236);
      x.stroke();
      for (const r of [90, 140, 190]) {
        x.lineWidth = 3;
        x.beginPath();
        x.moveTo(0, -r);
        x.lineTo(-34 * (1 - r / 360), -r - 34);
        x.moveTo(0, -r);
        x.lineTo(34 * (1 - r / 360), -r - 34);
        x.stroke();
      }
      x.restore();
    }
    circ(x, 56, 4);
  };
  RING.flame = (x) => {
    circ(x, 232, 5);
    for (let i = 0; i < 18; i++) {
      x.save();
      x.rotate((i / 18) * TAU);
      x.beginPath();
      x.moveTo(-14, -226);
      x.bezierCurveTo(-12, -240, 4, -244, 0, -250);
      x.bezierCurveTo(14, -242, 20, -234, 14, -226);
      x.closePath();
      x.fill();
      x.restore();
    }
    circ(x, 180, 3);
    circ(x, 150, 7, [14, 8]);
    star(x, 5, 2, 120, -PI / 2, 4);
  };
  RING.circuit = (x) => {
    circ(x, 244, 5);
    circ(x, 190, 3);
    x.lineWidth = 3;
    for (let i = 0; i < 16; i++) {
      x.save();
      x.rotate((i / 16) * TAU);
      x.beginPath();
      x.moveTo(0, -190);
      x.lineTo(0, -206 - hsh(i) * 10);
      x.lineTo(14 * (i % 2 ? 1 : -1), -222);
      x.lineTo(14 * (i % 2 ? 1 : -1), -236);
      x.stroke();
      x.beginPath();
      x.arc(14 * (i % 2 ? 1 : -1), -238, 5, 0, TAU);
      x.fill();
      x.restore();
    }
    circ(x, 130, 3);
    star(x, 4, 1, 100, PI / 4, 4);
    circ(x, 60, 6);
  };
  RING.leaf = (x) => {
    circ(x, 246, 3);
    for (let l = 0; l < 2; l++) {
      const n = 18 - l * 4,
        r0 = 180 + l * 30;
      for (let i = 0; i < n; i++) {
        x.save();
        x.rotate((i / n) * TAU + l * 0.3);
        x.lineWidth = 3;
        x.beginPath();
        x.moveTo(0, -r0);
        x.quadraticCurveTo(26, -r0 - 36, 0, -r0 - 70);
        x.quadraticCurveTo(-26, -r0 - 36, 0, -r0);
        x.stroke();
        x.beginPath();
        x.moveTo(0, -r0);
        x.lineTo(0, -r0 - 66);
        x.stroke();
        x.restore();
      }
    }
    circ(x, 140, 3);
    circ(x, 100, 6, [20, 12]);
  };
  RING.crystal = (x) => {
    circ(x, 244, 4);
    for (let i = 0; i < 12; i++) {
      x.save();
      x.rotate((i / 12) * TAU);
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(0, -176);
      x.lineTo(14, -208);
      x.lineTo(0, -246);
      x.lineTo(-14, -208);
      x.closePath();
      x.stroke();
      x.beginPath();
      x.moveTo(0, -176);
      x.lineTo(0, -246);
      x.stroke();
      x.restore();
    }
    circ(x, 170, 3);
    star(x, 6, 2, 140, 0, 3);
    circ(x, 70, 5);
  };
  RING.skull = (x) => {
    circ(x, 244, 5);
    circ(x, 226, 2, [4, 9]);
    for (let i = 0; i < 8; i++) {
      x.save();
      x.rotate((i / 8) * TAU);
      x.translate(0, -190);
      x.beginPath();
      x.arc(0, 0, 22, 0, TAU);
      x.fill();
      x.fillStyle = "#000";
      x.globalCompositeOperation = "destination-out";
      x.beginPath();
      x.arc(-8, -2, 5, 0, TAU);
      x.arc(8, -2, 5, 0, TAU);
      x.fill();
      x.globalCompositeOperation = "source-over";
      x.fillStyle = W;
      x.restore();
    }
    circ(x, 150, 3);
    star(x, 5, 2, 120, -PI / 2, 3);
  };

  function featherPath(x, len, wd) {
    x.beginPath();
    x.moveTo(0, 0);
    x.bezierCurveTo(len * 0.25, -wd * 1.1, len * 0.8, -wd * 0.85, len, 0);
    x.bezierCurveTo(len * 0.8, wd * 0.55, len * 0.25, wd * 0.7, 0, 0);
    x.closePath();
  }
  const WING = {};
  AR.wingTex = (kind) => tex("wing_" + kind, 512, 384, (x, w, h) => {
    x.lineCap = "round";
    x.lineJoin = "round";
    (WING[kind] || WING.angel)(x, w, h);
  });
  WING.angel = (x) => {
    const ox = 14,
      oy = 330;
    const tiers = [{
      n: 10,
      a0: -1.34,
      a1: -0.12,
      l0: 360,
      l1: 480,
      wd: 54,
      sh: 0.62
    }, {
      n: 9,
      a0: -1.28,
      a1: -0.08,
      l0: 250,
      l1: 340,
      wd: 46,
      sh: 0.8
    }, {
      n: 8,
      a0: -1.2,
      a1: 0.0,
      l0: 150,
      l1: 200,
      wd: 38,
      sh: 1.0
    }];
    for (const t of tiers)
      for (let i = 0; i < t.n; i++) {
        const u = i / (t.n - 1),
          a = mix(t.a0, t.a1, u),
          ln = mix(t.l0, t.l1, Math.sin(u * PI * 0.5) * 0.35 + u * 0.65);
        x.save();
        x.translate(ox, oy);
        x.rotate(a);
        const g = x.createLinearGradient(0, 0, ln, 0);
        g.addColorStop(0, `rgba(150,150,150,${t.sh})`);
        g.addColorStop(0.45, `rgba(235,235,235,${t.sh})`);
        g.addColorStop(1, `rgba(255,255,255,${t.sh})`);
        x.fillStyle = g;
        featherPath(x, ln, t.wd);
        x.fill();
        const g2 = x.createLinearGradient(0, -t.wd, 0, t.wd);
        g2.addColorStop(0, "rgba(0,0,0,.28)");
        g2.addColorStop(0.5, "rgba(0,0,0,0)");
        g2.addColorStop(1, "rgba(0,0,0,.34)");
        x.fillStyle = g2;
        featherPath(x, ln, t.wd);
        x.fill();
        x.strokeStyle = "rgba(70,70,70,.95)";
        x.lineWidth = 2.2;
        featherPath(x, ln, t.wd);
        x.stroke();
        x.strokeStyle = "rgba(255,255,255,.9)";
        x.lineWidth = 2.4;
        x.beginPath();
        x.moveTo(ln * 0.08, 0);
        x.lineTo(ln * 0.95, 0);
        x.stroke();
        x.restore();
      }
  };
  WING.bat = (x) => {
    const ox = 14,
      oy = 340;
    const tips = [
      [490, 40],
      [430, 120],
      [350, 190],
      [250, 250],
      [150, 300]
    ];
    x.fillStyle = "rgba(255,255,255,.9)";
    x.beginPath();
    x.moveTo(ox, oy);
    x.lineTo(ox + 30, oy - 150);
    x.lineTo(tips[0][0], tips[0][1]);
    for (let i = 0; i < tips.length - 1; i++) {
      const a = tips[i],
        b = tips[i + 1];
      x.quadraticCurveTo((a[0] + b[0]) / 2 - 36, (a[1] + b[1]) / 2 + 38, b[0], b[1]);
    }
    x.lineTo(ox, oy);
    x.closePath();
    x.fill();
    x.strokeStyle = "rgba(0,0,0,.7)";
    x.lineWidth = 7;
    for (const t of tips) {
      x.beginPath();
      x.moveTo(ox + 30, oy - 150);
      x.lineTo(t[0], t[1]);
      x.stroke();
    }
    x.strokeStyle = "rgba(255,255,255,1)";
    x.lineWidth = 3;
    for (const t of tips) {
      x.beginPath();
      x.moveTo(ox + 30, oy - 150);
      x.lineTo(t[0], t[1]);
      x.stroke();
    }
  };
  WING.crystal = (x) => {
    const ox = 14,
      oy = 330;
    for (let i = 0; i < 7; i++) {
      const a = mix(-1.35, -0.05, i / 6),
        ln = 260 + Math.sin(i / 6 * PI) * 210,
        wd = 26 + (i % 2) * 8;
      x.save();
      x.translate(ox, oy);
      x.rotate(a);
      x.fillStyle = "rgba(255,255,255,.95)";
      x.beginPath();
      x.moveTo(0, -wd * 0.4);
      x.lineTo(ln * 0.5, -wd);
      x.lineTo(ln, 0);
      x.lineTo(ln * 0.5, wd * 0.8);
      x.lineTo(0, wd * 0.4);
      x.closePath();
      x.fill();
      x.fillStyle = "rgba(150,150,150,.9)";
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(ln * 0.5, -wd);
      x.lineTo(ln, 0);
      x.closePath();
      x.fill();
      x.strokeStyle = "rgba(255,255,255,1)";
      x.lineWidth = 2;
      x.stroke();
      x.restore();
    }
  };
  WING.flame = (x) => {
    const ox = 14,
      oy = 330;
    for (let i = 0; i < 10; i++) {
      const a = mix(-1.3, -0.05, i / 9),
        ln = 220 + Math.sin(i / 9 * PI) * 240;
      x.save();
      x.translate(ox, oy);
      x.rotate(a);
      const g = x.createLinearGradient(0, 0, ln, 0);
      g.addColorStop(0, "rgba(255,255,255,.95)");
      g.addColorStop(0.7, "rgba(255,255,255,.55)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g;
      x.beginPath();
      x.moveTo(0, 0);
      x.bezierCurveTo(ln * 0.3, -34, ln * 0.6, 20, ln, -6);
      x.bezierCurveTo(ln * 0.6, 40, ln * 0.3, 20, 0, 0);
      x.fill();
      x.restore();
    }
  };
  WING.mech = (x) => {
    const ox = 14,
      oy = 340;
    for (let i = 0; i < 8; i++) {
      const a = mix(-1.25, -0.04, i / 7),
        ln = 300 + i * 22;
      x.save();
      x.translate(ox, oy);
      x.rotate(a);
      x.fillStyle = i % 2 ? "rgba(255,255,255,.95)" : "rgba(190,190,190,.95)";
      x.beginPath();
      x.moveTo(0, -14);
      x.lineTo(ln - 30, -22);
      x.lineTo(ln, 0);
      x.lineTo(ln - 30, 22);
      x.lineTo(0, 14);
      x.closePath();
      x.fill();
      x.strokeStyle = "rgba(255,255,255,1)";
      x.lineWidth = 2;
      x.stroke();
      x.restore();
    }
  };
  WING.feather2 = (x) => {
    const ox = 14,
      oy = 330;
    for (let t = 0; t < 2; t++)
      for (let i = 0; i < 12; i++) {
        const u = i / 11,
          a = mix(-1.35, 0.0, u),
          ln = (t ? 240 : 330) + Math.sin(u * PI) * (t ? 130 : 160);
        x.save();
        x.translate(ox, oy);
        x.rotate(a);
        const g = x.createLinearGradient(0, 0, ln, 0);
        g.addColorStop(0, "rgba(220,220,220,.9)");
        g.addColorStop(1, "rgba(255,255,255,1)");
        x.fillStyle = g;
        featherPath(x, ln, 27);
        x.fill();
        x.strokeStyle = "rgba(90,90,90,.9)";
        x.lineWidth = 1.6;
        x.stroke();
        x.restore();
      }
  };

  AR.tCard = (k) => tex("card" + k, 128, 192, (x) => {
    x.fillStyle = "#f7f4ea";
    x.beginPath();
    x.roundRect ? x.roundRect(4, 4, 120, 184, 12) : x.rect(4, 4, 120, 184);
    x.fill();
    x.strokeStyle = "#222";
    x.lineWidth = 3;
    x.stroke();
    const red = k == 1 || k == 2;
    x.fillStyle = red ? "#d01030" : "#101018";
    x.save();
    x.translate(64, 96);
    suit(x, k, 30);
    x.restore();
    x.save();
    x.translate(22, 26);
    suit(x, k, 9);
    x.restore();
    x.save();
    x.translate(106, 166);
    x.rotate(PI);
    suit(x, k, 9);
    x.restore();
    x.font = "bold 22px serif";
    x.textAlign = "center";
    x.fillText("AKQJ" [k], 22, 56);
  });
  AR.tJokerCard = () => tex("jokercard", 128, 192, (x) => {
    x.fillStyle = "#f7f4ea";
    x.beginPath();
    x.roundRect ? x.roundRect(4, 4, 120, 184, 12) : x.rect(4, 4, 120, 184);
    x.fill();
    x.strokeStyle = "#222";
    x.lineWidth = 3;
    x.stroke();
    x.fillStyle = "#6a1fb0";
    x.beginPath();
    x.moveTo(30, 120);
    x.lineTo(44, 50);
    x.lineTo(64, 90);
    x.lineTo(84, 50);
    x.lineTo(98, 120);
    x.closePath();
    x.fill();
    x.fillStyle = "#ffd23a";
    for (const px of [44, 84]) {
      x.beginPath();
      x.arc(px, 48, 6, 0, TAU);
      x.fill();
    }
    x.beginPath();
    x.arc(64, 108, 24, 0, TAU);
    x.fillStyle = "#fff";
    x.fill();
    x.fillStyle = "#d01030";
    x.beginPath();
    x.arc(64, 118, 12, 0, PI);
    x.fill();
    x.fillStyle = "#101018";
    x.font = "bold 18px serif";
    x.textAlign = "center";
    x.fillText("JOKER", 64, 168);
  });
  AR.tPage = () => tex("page", 128, 176, (x) => {
    x.fillStyle = "#ece6d4";
    x.fillRect(4, 4, 120, 168);
    x.strokeStyle = "#8a7e5e";
    x.lineWidth = 2;
    x.strokeRect(4, 4, 120, 168);
    x.fillStyle = "#2a2418";
    for (let i = 0; i < 12; i++) {
      const wd = 40 + hsh(i * 3.1) * 66;
      x.fillRect(16, 18 + i * 12, wd, 3);
    }
  });
  AR.tNote = () => tex("note", 64, 64, (x) => {
    x.fillStyle = W;
    x.beginPath();
    x.ellipse(22, 46, 11, 8, -0.4, 0, TAU);
    x.fill();
    x.fillRect(30, 10, 4, 36);
    x.beginPath();
    x.moveTo(34, 10);
    x.quadraticCurveTo(52, 16, 46, 34);
    x.quadraticCurveTo(46, 22, 34, 20);
    x.fill();
  });
  AR.tSquare = () => tex("square", 16, 16, (x) => {
    x.fillStyle = W;
    x.fillRect(1, 1, 14, 14);
  });
  AR.tHeart = () => tex("heart", 64, 64, (x) => {
    x.fillStyle = W;
    x.translate(32, 32);
    suit(x, 1, 20);
  });
  AR.tSkull = () => tex("skullface", 128, 128, (x) => {
    x.fillStyle = W;
    x.beginPath();
    x.arc(64, 54, 40, 0, TAU);
    x.fill();
    x.fillRect(40, 80, 48, 30);
    x.globalCompositeOperation = "destination-out";
    x.beginPath();
    x.ellipse(46, 56, 11, 14, 0, 0, TAU);
    x.ellipse(82, 56, 11, 14, 0, 0, TAU);
    x.fill();
    x.beginPath();
    x.moveTo(64, 70);
    x.lineTo(57, 84);
    x.lineTo(71, 84);
    x.fill();
    for (let i = 0; i < 4; i++) x.fillRect(46 + i * 10, 94, 3, 18);
  });
  AR.tGrin = () => tex("grin", 256, 128, (x) => {
    x.fillStyle = W;
    x.beginPath();
    x.moveTo(8, 20);
    x.quadraticCurveTo(128, 150, 248, 20);
    x.quadraticCurveTo(128, 70, 8, 20);
    x.fill();
    x.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 9; i++) {
      const u = (i + 0.5) / 9,
        px = mix(26, 230, u),
        py = 22 + Math.sin(u * PI) * 50;
      x.fillRect(px - 1.2, py - 10, 2.4, 40);
    }
  });
  AR.tHash = () => tex("hash", 8, 8, (x) => {
    x.fillStyle = W;
    x.fillRect(0, 0, 8, 8);
  });

  const PTV = `attribute float aS; attribute vec4 aC; varying vec4 vC; uniform float uK;
void main(){ vC=aC; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=min(aS*uK/max(0.1,-mv.z),160.0); gl_Position=projectionMatrix*mv; }`;
  const PTF = `uniform sampler2D map; varying vec4 vC;
void main(){ vec4 t=texture2D(map,gl_PointCoord); gl_FragColor=vec4(vC.rgb*t.rgb, t.a*vC.a); if(gl_FragColor.a<0.004) discard; }`;
  const _v2 = new T.Vector2();

  function mkPts(n, map, opt) {
    opt = opt || {};
    const geo = new T.BufferGeometry(),
      pos = new Float32Array(n * 3),
      col = new Float32Array(n * 4),
      sz = new Float32Array(n);
    geo.setAttribute("position", new T.BufferAttribute(pos, 3));
    geo.setAttribute("aC", new T.BufferAttribute(col, 4));
    geo.setAttribute("aS", new T.BufferAttribute(sz, 1));
    geo.boundingBox = new T.Box3();
    geo.boundingSphere = new T.Sphere(new T.Vector3(), 1e5);
    const mat = new T.ShaderMaterial({
      uniforms: {
        map: {
          value: map
        },
        uK: {
          value: 400
        }
      },
      vertexShader: PTV,
      fragmentShader: PTF,
      transparent: true,
      depthWrite: false,
      blending: opt.normal ? T.NormalBlending : T.AdditiveBlending,
    });
    const p = new T.Points(geo, mat);
    p.frustumCulled = false;
    p.renderOrder = opt.ro || 6;
    p.userData.upd = (renderer, camera) => {
      const h = renderer.getDrawingBufferSize(_v2).y;
      mat.uniforms.uK.value = h / (2 * Math.tan((camera.fov * PI) / 360));
    };
    p.userData.set = (i, x, y, z, r, g, b, a, s) => {
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      col[i * 4] = r;
      col[i * 4 + 1] = g;
      col[i * 4 + 2] = b;
      col[i * 4 + 3] = a;
      sz[i] = s;
    };
    p.userData.dirty = () => {
      geo.attributes.position.needsUpdate = true;
      geo.attributes.aC.needsUpdate = true;
      geo.attributes.aS.needsUpdate = true;
    };
    p.userData.n = n;
    return p;
  }

  function mkRibbon(nSeg, mat, ro) {
    const nv = (nSeg + 1) * 2,
      geo = new T.BufferGeometry(),
      pos = new Float32Array(nv * 3),
      uv = new Float32Array(nv * 2),
      idx = [];
    for (let i = 0; i <= nSeg; i++) {
      uv[i * 4] = 0;
      uv[i * 4 + 1] = i / nSeg;
      uv[i * 4 + 2] = 1;
      uv[i * 4 + 3] = i / nSeg;
    }
    for (let i = 0; i < nSeg; i++) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    geo.setAttribute("position", new T.BufferAttribute(pos, 3));
    geo.setAttribute("uv", new T.BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.boundingBox = new T.Box3();
    geo.boundingSphere = new T.Sphere(new T.Vector3(), 1e5);
    const m = new T.Mesh(geo, mat);
    m.frustumCulled = false;
    m.renderOrder = ro || 5;
    const cam = new T.Vector3(),
      q = new T.Vector3(),
      tg = new T.Vector3(),
      sd = new T.Vector3();
    m.userData.setPath = (pts, wf, camLocal) => {
      for (let i = 0; i <= nSeg; i++) {
        const a = pts[Math.max(0, i - 1)],
          b = pts[Math.min(nSeg, i + 1)],
          p = pts[i];
        tg.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        q.set(camLocal.x - p[0], camLocal.y - p[1], camLocal.z - p[2]);
        sd.crossVectors(tg, q).normalize().multiplyScalar(wf(i / nSeg) * 0.5);
        pos[i * 6] = p[0] - sd.x;
        pos[i * 6 + 1] = p[1] - sd.y;
        pos[i * 6 + 2] = p[2] - sd.z;
        pos[i * 6 + 3] = p[0] + sd.x;
        pos[i * 6 + 4] = p[1] + sd.y;
        pos[i * 6 + 5] = p[2] + sd.z;
      }
      geo.attributes.position.needsUpdate = true;
    };
    return m;
  }

  AR.T = T;
  AR.PI = PI;
  AR.TAU = TAU;
  AR.clamp = clamp;
  AR.sst = sst;
  AR.mix = mix;
  AR.hsh = hsh;
  AR.nowS = nowS;
  AR.C3 = C3;
  AR.lerpC = lerpC;
  AR.tex = tex;
  AR.ringTex = ringTex;
  AR.mkPts = mkPts;
  AR.mkRibbon = mkRibbon;
  AR.suit = suit;
  AR.RING = RING;
  AR.WING = WING;
})();
(function() {
  "use strict";
  const AR = window.ARA;
  if (!AR) return;
  const {
    T,
    PI,
    TAU,
    clamp,
    sst,
    mix,
    hsh,
    C3,
    lerpC,
    tex,
    mkPts,
    mkRibbon
  } = AR;
  const MOTIF = (AR.MOTIF = {});
  const EMPTY = () => new T.Box3();

  const shareG = (g) => {
    g.boundingBox = EMPTY();
    g.boundingSphere = new T.Sphere(new T.Vector3(), 1e5);
    return g;
  };
  const PLN = shareG(new T.PlaneGeometry(1, 1));
  const CIR = shareG(new T.CircleGeometry(1, 48));
  const SPH = shareG(new T.SphereGeometry(1, 14, 10));
  const OCT = shareG(new T.OctahedronGeometry(1, 0));
  const ICO = shareG(new T.IcosahedronGeometry(1, 0));
  const BOX = shareG(new T.BoxGeometry(1, 1, 1));
  const CYL = shareG(new T.CylinderGeometry(1, 1, 1, 12));
  const CYLO = shareG(new T.CylinderGeometry(1, 1, 1, 24, 1, true));
  const TOR = shareG(new T.TorusGeometry(1, 0.06, 8, 48));
  const PLN_UP = shareG(new T.PlaneGeometry(1, 1).translate(0, 0.5, 0));
  const PLN_R = shareG(new T.PlaneGeometry(1, 1).translate(0.5, 0, 0));
  /* geometri pengganti kerucut: jarum cekung, duri melengkung, kristal bersisi, bilah pipih */
  const lathe = (pts, seg) => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), seg);
  const taper = (pw, n) => Array.from({
    length: n + 1
  }, (_, i) => {
    const t = i / n;
    return [Math.pow(1 - t, pw), t - 0.5];
  });
  const NEEDLE = shareG(lathe(taper(1.9, 8), 6));
  const THORN = (() => {
    const g = lathe(taper(2.1, 12), 7),
      q = g.attributes.position;
    for (let i = 0; i < q.count; i++) {
      const t = q.getY(i) + 0.5;
      q.setX(i, q.getX(i) + 3 * t * t);
    }
    g.computeVertexNormals();
    return shareG(g);
  })();
  const CRYSTAL = (() => {
    const pos = [],
      R6 = 6,
      ring = (y, k) => {
        const a = (k / R6) * Math.PI * 2 + 0.26,
          r = 0.86 + 0.14 * Math.abs(Math.sin(k * 12.9));
        return [Math.cos(a) * r, y, Math.sin(a) * r];
      };
    const tri = (a, b, c) => pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    for (let k = 0; k < R6; k++) {
      const k2 = (k + 1) % R6,
        b1 = ring(-0.2, k),
        b2 = ring(-0.2, k2),
        t1 = ring(0.22, k),
        t2 = ring(0.22, k2);
      tri(b1, b2, t2);
      tri(b1, t2, t1);
      tri(t1, t2, [0, 0.5, 0.05]);
      tri(b2, b1, [0, -0.5, -0.04]);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    return shareG(g);
  })();
  const BLADE = shareG(lathe([
    [0.55, -0.5],
    [1, -0.32],
    [0.82, 0],
    [0.5, 0.25],
    [0.2, 0.42],
    [0, 0.5]
  ], 4));
  const CONE = CRYSTAL,
    CONE4 = NEEDLE;
  AR.G = {
    PLN,
    CIR,
    SPH,
    OCT,
    ICO,
    BOX,
    CONE,
    CONE4,
    NEEDLE,
    THORN,
    CRYSTAL,
    BLADE,
    CYL,
    CYLO,
    TOR,
    PLN_UP,
    PLN_R
  };

  const mAdd = (map, col, op) => new T.MeshBasicMaterial({
    map,
    color: col,
    transparent: true,
    opacity: op == null ? 1 : op,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: 2,
    fog: false
  });
  const mNrm = (map, col, op) => new T.MeshBasicMaterial({
    map,
    color: col,
    transparent: true,
    opacity: op == null ? 1 : op,
    depthWrite: false,
    side: 2,
    fog: false
  });
  const mSol = (col, em, ei, met, rou) => new T.MeshStandardMaterial({
    color: col,
    emissive: em == null ? 0 : em,
    emissiveIntensity: ei == null ? 0.6 : ei,
    metalness: met == null ? 0.35 : met,
    roughness: rou == null ? 0.35 : rou,
    side: 2
  });
  AR.mAdd = mAdd;
  AR.mNrm = mNrm;
  AR.mSol = mSol;

  const _cam = new T.Vector3(),
    _t = new T.Vector3();
  AR.mkRig = function(s, o, i, rec) {
    const root = new T.Group();
    root.name = "arAura";
    const u = Math.max(0.62, (o.bw + o.bd) / 2.4);
    const col = C3(s.g),
      body = C3(s.c).lerp(C3(0xffffff), 0.35);
    const X = {
      root,
      o,
      i,
      s,
      u,
      ticks: [],
      bbs: [],
      disp: [],
      c: {
        a: col.getHex(),
        b: body.getHex(),
        w: 0xffffff,
        k: 0x050508
      },
      yT: o.Y + o.bh,
      yM: o.Y,
      yB: o.Y + o.bh * 0.5,
    };
    X.add = (ob, par) => {
      (par || root).add(ob);
      return ob;
    };
    X.on = (f) => X.ticks.push(f);
    X.pl = (geo, mat, sx, sy, par) => {
      const m = new T.Mesh(geo, mat);
      m.scale.set(sx, sy == null ? sx : sy, 1);
      m.frustumCulled = false;
      (par || root).add(m);
      return m;
    };
    X.bb = (ob) => {
      X.bbs.push(ob);
      return ob;
    };
    X.cl = (v, d) => (v == null ? d : v);
    const host = new T.Mesh(PLN, new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false
    }));
    host.scale.setScalar(0.001);
    host.frustumCulled = false;
    host.name = "arHost";
    root.add(host);
    const camL = new T.Vector3();
    host.onBeforeRender = (renderer, scene, camera) => {
      const t = AR.nowS();
      if (X.bloomT != null) {
        const k = sst(0, X.bloomD, t - X.bloomT);
        root.scale.setScalar(Math.max(0.001, k));
        if (k >= 1) X.bloomT = null;
      }
      root.updateWorldMatrix(true, false);
      camL.copy(camera.position);
      root.worldToLocal(camL);
      for (const b of X.bbs) {
        const p = b.parent === root ? b.position : _t.copy(b.position).add(b.parent.position);
        b.rotation.y = Math.atan2(camL.x - p.x, camL.z - p.z);
      }
      for (const f of X.ticks) f(t, camL, renderer, camera);
    };
    X.camL = camL;
    return X;
  };

  MOTIF.ground = function(X, p) {
    const r = X.cl(p.r, 3.7) * X.u,
      ca = X.cl(p.col, X.c.a),
      cb = X.cl(p.col2, 0xffffff),
      g = new T.Group();
    g.position.y = 0.07;
    X.add(g);
    const glow = X.pl(PLN, mAdd(AR.tGlow(), ca, 0.55), r * 2.9, r * 2.9, g);
    glow.rotation.x = -PI / 2;
    glow.renderOrder = 1;
    const A = new T.Group(),
      B = new T.Group();
    g.add(A, B);
    const a = X.pl(PLN, mAdd(AR.ringTex(p.kind || "celestial"), ca, 0.95), r * 2, r * 2, A);
    a.rotation.x = -PI / 2;
    a.renderOrder = 2;
    const b = X.pl(PLN, mAdd(AR.ringTex(p.kind2 || p.kind || "celestial"), cb, 0.55), r * 1.5, r * 1.5, B);
    b.rotation.x = -PI / 2;
    b.position.y = 0.01;
    b.renderOrder = 3;
    const rp = [0, 1].map(() => {
      const m = X.pl(PLN, mAdd(AR.tRingSoft(), ca, 0), r * 2, r * 2, g);
      m.rotation.x = -PI / 2;
      m.renderOrder = 4;
      return m;
    });
    const sp = X.cl(p.spd, 0.35);
    X.on((t) => {
      A.rotation.y = t * sp;
      B.rotation.y = -t * sp * 1.6;
      a.material.opacity = 0.82 + Math.sin(t * 2.2) * 0.12;
      glow.material.opacity = 0.42 + Math.sin(t * 1.7) * 0.1;
      rp.forEach((m, k) => {
        const q = ((t * 0.42 + k * 0.5) % 1);
        m.scale.set(r * (0.5 + q * 1.5), r * (0.5 + q * 1.5), 1);
        m.material.opacity = 0.7 * (1 - q) * sst(0, 0.1, q);
      });
    });
  };

  const WGEO = new T.PlaneGeometry(1, 0.75, 10, 6).translate(0.4727, 0.2695, 0);
  {
    const pa = WGEO.attributes.position;
    for (let k = 0; k < pa.count; k++) {
      const x = pa.getX(k);
      pa.setZ(k, -0.16 * x * x);
    }
    shareG(WGEO);
  }
  MOTIF.wings = function(X, p) {
    const o = X.o,
      span = X.cl(p.span, 4.4) * X.u,
      col = X.cl(p.col, X.c.a),
      col2 = X.cl(p.col2, 0xffffff),
      kind = p.kind || "angel";
    const T0 = AR.wingTex(kind),
      ws = [];
    for (const sd of [-1, 1]) {
      const piv = new T.Group();
      piv.position.set(sd * o.bw * 0.34, X.cl(p.y, o.Y + o.bh * 0.85), o.bd * X.cl(p.z, 0.15));
      X.add(piv);
      const hold = new T.Group();
      piv.add(hold);
      hold.scale.x = sd;
      const back = X.pl(WGEO, mAdd(T0, col, 0.32), span * 1.1, span * 1.12, hold);
      back.position.z = -0.04;
      back.renderOrder = 3;
      const front = X.pl(WGEO, (p.add ? mAdd : mNrm)(T0, col2 == 0xffffff ? lerpC(col, 0xffffff, 0.3) : col2, 1), span, span, hold);
      front.renderOrder = 4;
      if (!p.add) {
        const tint = X.pl(WGEO, mAdd(T0, col, 0.22), span, span, hold);
        tint.position.z = 0.02;
        tint.renderOrder = 5;
      }
      ws.push([piv, sd]);
    }
    const flap = X.cl(p.flap, 1);
    X.on((t) => {
      for (const [piv, sd] of ws) {
        const f = Math.sin(t * 1.6 * flap + 0.5) * 0.12 * flap;
        piv.rotation.z = sd * (X.cl(p.lift, -0.05) + f);
        piv.rotation.y = sd * (X.cl(p.sweep, -0.3) + Math.sin(t * 1.6 * flap) * 0.08 * flap);
      }
    });
  };

  MOTIF.halo = function(X, p) {
    const g = new T.Group(),
      r = X.cl(p.r, 1.5) * X.u,
      col = X.cl(p.col, X.c.a);
    g.position.set(0, X.cl(p.y, X.yT + 1.5 * X.u), X.cl(p.z, 0.6 * X.u));
    X.add(g);
    X.bb(g);
    const gl = X.pl(PLN, mAdd(AR.tGlow(), col, 0.4), r * 3.4, r * 3.4, g);
    gl.position.z = -0.03;
    gl.renderOrder = 4;
    const h = X.pl(PLN, mAdd(AR.tHalo(), 0xffffff, 0.75), r * 2.4, r * 2.4, g);
    h.renderOrder = 6;
    const h2 = X.pl(PLN, mAdd(AR.tHalo(), col, 0.5), r * 3.4, r * 3.4, g);
    h2.renderOrder = 5;
    const rays = p.rays === false ? null : X.pl(PLN, mAdd(AR.tRays(X.cl(p.n, 20)), col, 0.6), r * 5.2, r * 5.2, g);
    if (rays) rays.renderOrder = 4;
    X.on((t) => {
      h.rotation.z = t * 0.5;
      h2.rotation.z = -t * 0.3;
      if (rays) rays.rotation.z = t * 0.18;
      gl.material.opacity = 0.32 + Math.sin(t * 2.4) * 0.1;
    });
  };

  MOTIF.sun = function(X, p) {
    const g = new T.Group(),
      r = X.cl(p.r, 1.7) * X.u,
      ca = X.cl(p.col, 0xff7a1a),
      cb = X.cl(p.col2, 0xffd98a);
    g.position.set(0, X.cl(p.y, X.yT + 3.2 * X.u), X.cl(p.z, 0.8 * X.u));
    X.add(g);
    X.bb(g);
    const c1 = X.pl(PLN, mAdd(AR.tCorona(), ca, 1), r * 6.2, r * 6.2, g);
    c1.renderOrder = 4;
    const c2 = X.pl(PLN, mAdd(AR.tCorona(), cb, 0.95), r * 3.6, r * 3.6, g);
    c2.renderOrder = 5;
    const rays = X.pl(PLN, mAdd(AR.tRays(36), ca, 0.55), r * 8, r * 8, g);
    rays.renderOrder = 4;
    const rim = new T.Mesh(shareG(new T.RingGeometry(0.96, 1.07, 64)), new T.MeshBasicMaterial({
      color: 0xfff1c0,
      transparent: true,
      opacity: 0.95,
      blending: T.AdditiveBlending,
      depthWrite: false,
      fog: false
    }));
    rim.scale.setScalar(r);
    rim.position.z = 0.03;
    rim.renderOrder = 7;
    rim.frustumCulled = false;
    g.add(rim);
    const rim2 = new T.Mesh(PLN, mAdd(AR.tRingSoft(), cb, 0.9));
    rim2.scale.set(r * 3.3, r * 3.3, 1);
    rim2.position.z = 0.02;
    rim2.renderOrder = 6;
    g.add(rim2);
    const disc = new T.Mesh(CIR, new T.MeshBasicMaterial({
      color: 0x000000,
      fog: false
    }));
    disc.scale.setScalar(r);
    disc.position.z = 0.06;
    disc.renderOrder = 8;
    disc.frustumCulled = false;
    g.add(disc);
    const flames = [];
    for (let k = 0; k < 9; k++) {
      const f = X.pl(PLN_UP, mAdd(AR.tFlame(), k % 2 ? ca : cb, 0.9), r * 0.5, r * 0.9, g);
      f.position.z = 0.01;
      f.renderOrder = 5;
      flames.push(f);
    }
    const beads = [];
    for (let k = 0; k < 12; k++) {
      const b = X.pl(PLN, mAdd(AR.tDot(), k % 2 ? 0xffe9a0 : 0xffc040, 1), r * 0.3, r * 0.3, g);
      b.renderOrder = 9;
      beads.push(b);
    }
    X.on((t) => {
      rays.rotation.z = t * 0.12;
      c1.material.opacity = 0.85 + Math.sin(t * 2.1) * 0.15;
      c2.scale.setScalar(r * (3.5 + Math.sin(t * 3.1) * 0.15));
      flames.forEach((f, k) => {
        const a = (k / 9) * TAU + Math.sin(t * 0.6 + k) * 0.3 + t * 0.15;
        f.position.set(Math.cos(a) * r * 1.0, Math.sin(a) * r * 1.0, 0.01);
        f.rotation.z = a - PI / 2;
        const q = 0.75 + Math.sin(t * 5 + k * 1.7) * 0.3;
        f.scale.set(r * 0.5 * q, r * 1.0 * q, 1);
      });
      beads.forEach((b, k) => {
        const a = -t * 0.5 + (k / 12) * TAU,
          rr = r * (1.2 + (k % 2) * 0.15);
        b.position.set(Math.cos(a) * rr, Math.sin(a) * rr, 0.09);
        const q = 0.5 + 0.5 * Math.sin(t * 4 + k * 2);
        b.scale.setScalar(r * (0.16 + q * 0.18));
        b.material.opacity = 0.5 + q * 0.5;
      });
    });
  };

  MOTIF.lotus = function(X, p) {
    const g = new T.Group(),
      r = X.cl(p.r, 1.5) * X.u,
      ca = X.cl(p.col, 0xff5ad0),
      cb = X.cl(p.col2, 0xffc8f0),
      pet = [];
    g.position.set(0, X.cl(p.y, X.yT + 0.2 * X.u), X.cl(p.z, 0.3 * X.u));
    X.add(g);
    const gl = X.pl(PLN, mAdd(AR.tGlow(), ca, 0.8), r * 4.2, r * 4.2, g);
    gl.rotation.x = -PI / 2;
    gl.renderOrder = 4;
    gl.position.y = 0.1;
    const layers = [
      [10, 0.95, 1.0, 0.15],
      [8, 0.8, 0.88, 0.5],
      [6, 0.62, 0.75, 0.85],
      [5, 0.42, 0.62, 1.1]
    ];
    layers.forEach(([n, len, wd, tilt0], li) => {
      for (let k = 0; k < n; k++) {
        const gy = new T.Group();
        gy.rotation.y = (k / n) * TAU + li * 0.4;
        g.add(gy);
        const gp = new T.Group();
        gy.add(gp);
        const m = X.pl(PLN_UP, mNrm(AR.tPetal(), lerpC(ca, cb, li / 3.2).multiplyScalar(0.85), 0.95), r * 0.62 * wd, r * len * 1.2, gp);
        m.position.z = r * 0.05;
        m.renderOrder = 4 + li;
        const m2 = X.pl(PLN_UP, mAdd(AR.tPetal(), ca, 0.2), r * 0.7 * wd, r * len * 1.28, gp);
        m2.position.z = r * 0.04;
        m2.renderOrder = 5 + li;
        pet.push([gp, tilt0, li, k]);
      }
    });
    const core = X.pl(PLN, mAdd(AR.tStar(), 0xffffff, 1), r * 1.1, r * 1.1, g);
    core.position.y = r * 0.5;
    core.renderOrder = 12;
    X.bb(core);
    X.on((t) => {
      const br = 0.5 + 0.5 * Math.sin(t * 1.2);
      for (const [gp, t0, li, k] of pet) gp.rotation.x = t0 + (0.3 + li * 0.1) * br + Math.sin(t * 2 + k) * 0.03;
      g.position.y = X.cl(p.y, X.yT + 0.2 * X.u) + Math.sin(t * 1.4) * 0.08;
      core.scale.setScalar(r * (0.5 + br * 0.25));
      gl.material.opacity = 0.35 + br * 0.2;
    });
  };

  MOTIF.spears = function(X, p) {
    const n = X.cl(p.n, 14),
      R = X.cl(p.r, 3.4) * X.u,
      L = X.cl(p.len, 2.6) * X.u,
      ca = X.cl(p.col, X.c.a),
      arr = [];
    for (let k = 0; k < n; k++) {
      const g = new T.Group();
      X.add(g);
      const core = new T.Mesh(NEEDLE, mAdd(null, 0xffffff, 0.98));
      core.scale.set(0.05 * X.u, L, 0.05 * X.u);
      core.position.y = L * 0.5;
      core.frustumCulled = false;
      g.add(core);
      const halo = new T.Mesh(NEEDLE, mAdd(null, ca, 0.45));
      halo.scale.set(0.13 * X.u, L * 1.04, 0.13 * X.u);
      halo.position.y = L * 0.5;
      halo.frustumCulled = false;
      g.add(halo);
      const tr = X.pl(PLN_UP, mAdd(AR.tBeam(), ca, 0.5), 0.3 * X.u, L * 1.6, g);
      tr.position.y = -L * 1.5;
      tr.rotation.y = 0;
      X.bb(tr);
      arr.push([g, k, tr]);
    }
    X.on((t) => {
      arr.forEach(([g, k, tr]) => {
        const a = (k / n) * TAU + t * 0.1 * X.cl(p.spin, 1),
          rr = R * (0.86 + 0.14 * hsh(k * 2.3)),
          up = (hsh(k * 5.1) * 0.4 + Math.sin(t * 1.2 + k * 1.9) * 0.2) * L;
        g.position.set(Math.cos(a) * rr, 0.2 + up + X.cl(p.y0, 0.2), Math.sin(a) * rr);
        g.rotation.set(Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22);
      });
    });
  };

  MOTIF.orbit = function(X, p) {
    const n = X.cl(p.n, 6),
      R = X.cl(p.r, 3) * X.u,
      ca = X.cl(p.col, X.c.a),
      kind = p.shape || "gem",
      sz = X.cl(p.size, 0.34) * X.u,
      arr = [];
    const cols = p.cols || [ca, 0xffffff];
    for (let k = 0; k < n; k++) {
      let m;
      const c = cols[k % cols.length];
      if (kind == "card") {
        m = new T.Mesh(PLN, mNrm(p.cardTex ? p.cardTex(k) : AR.tCard(k % 4), 0xffffff, 1));
        m.scale.set(sz * 1.2, sz * 1.8, 1);
      } else if (kind == "page") {
        m = new T.Mesh(PLN, mNrm(AR.tPage(), 0xffffff, 1));
        m.scale.set(sz * 1.5, sz * 2.1, 1);
      } else if (kind == "heart") {
        m = new T.Mesh(PLN, mAdd(AR.tHeart(), c, 0.95));
        m.scale.set(sz * 1.6, sz * 1.6, 1);
      } else if (kind == "note") {
        m = new T.Mesh(PLN, mAdd(AR.tNote(), c, 0.95));
        m.scale.set(sz * 1.5, sz * 1.5, 1);
      } else if (kind == "suit") {
        m = new T.Mesh(PLN, mAdd(tex("suitt" + (k % 4), 64, 64, (x) => {
          x.fillStyle = "#fff";
          x.translate(32, 32);
          AR.suit(x, k % 4, 20);
        }), c, 0.95));
        m.scale.set(sz * 2, sz * 2, 1);
      } else if (kind == "orb") {
        m = new T.Mesh(SPH, mAdd(AR.tDot(), c, 0.95));
        m.geometry = PLN;
        m.scale.set(sz * 2.6, sz * 2.6, 1);
        X.bb(m);
      } else if (kind == "star") {
        m = new T.Mesh(PLN, mAdd(AR.tStar(), c, 1));
        m.scale.set(sz * 3, sz * 3, 1);
        X.bb(m);
      } else {
        const geo = kind == "box" ? BOX : kind == "ico" ? ICO : kind == "cone" ? CRYSTAL : kind == "coin" ? CYL : OCT;
        m = new T.Mesh(geo, mSol(c, c, 0.7, 0.3, 0.3));
        const sc = kind == "gem" ? [0.55, 1.5, 0.55] : kind == "coin" ? [1, 0.18, 1] : [1, 1, 1];
        m.scale.set(sz * sc[0], sz * sc[1], sz * sc[2]);
      }
      m.frustumCulled = false;
      X.add(m);
      arr.push([m, k]);
    }
    const sp = X.cl(p.spd, 0.6),
      tilt = X.cl(p.tilt, 0.25),
      y0 = X.cl(p.y, X.yM + X.o.bh * 0.5),
      bob = X.cl(p.bob, 0.4),
      spin = X.cl(p.spin, 1.4);
    X.on((t) => {
      arr.forEach(([m, k]) => {
        const a = (k / n) * TAU + t * sp * (p.rev ? -1 : 1),
          rr = R * (1 + 0.06 * Math.sin(t * 2 + k));
        m.position.set(Math.cos(a) * rr, y0 + Math.sin(a) * rr * tilt + Math.sin(t * 1.3 + k * 2) * bob, Math.sin(a) * rr);
        if (!X.bbs.includes(m)) {
          if (kind == "card" || kind == "page" || kind == "heart" || kind == "suit" || kind == "note") {
            m.rotation.y = -a + PI / 2;
            m.rotation.z = Math.sin(t * 1.5 + k) * 0.35;
          } else m.rotation.set(t * spin * 0.7 + k, t * spin, 0);
        }
      });
    });
  };

  MOTIF.beam = function(X, p) {
    const h = X.cl(p.h, 14) * X.u,
      r = X.cl(p.r, 0.9) * X.u,
      ca = X.cl(p.col, X.c.a),
      g = new T.Group();
    X.add(g);
    g.position.y = X.cl(p.y, 0);
    const a = new T.Mesh(CYLO, mAdd(AR.tBeamUp(), ca, 0.28));
    a.scale.set(r, h, r);
    a.position.y = h / 2;
    a.renderOrder = 3;
    a.frustumCulled = false;
    g.add(a);
    const b = new T.Mesh(CYLO, mAdd(AR.tBeamUp(), 0xffffff, 0.22));
    b.scale.set(r * 0.32, h, r * 0.32);
    b.position.y = h / 2;
    b.renderOrder = 4;
    b.frustumCulled = false;
    g.add(b);
    X.on((t) => {
      a.rotation.y = t * 0.6;
      a.material.opacity = 0.26 + Math.sin(t * 2.1) * 0.07;
      b.material.opacity = 0.2 + Math.sin(t * 3.3) * 0.06;
      const k = 1 + Math.sin(t * 1.5) * 0.08;
      a.scale.x = a.scale.z = r * k;
    });
  };

  MOTIF.crown = function(X, p) {
    const n = X.cl(p.n, 9),
      r = X.cl(p.r, 1.1) * X.u,
      h = X.cl(p.h, 1.1) * X.u,
      ca = X.cl(p.col, X.c.a),
      g = new T.Group();
    g.position.set(0, X.cl(p.y, X.yT + 0.5 * X.u), X.cl(p.z, -0.3 * X.u));
    X.add(g);
    const sp = [];
    for (let k = 0; k < n; k++) {
      const m = new T.Mesh(THORN, mSol(0xffffff, ca, 0.9, 0.6, 0.2));
      m.scale.set(0.13 * X.u, h * (0.8 + 0.5 * (k % 2)), 0.13 * X.u);
      m.frustumCulled = false;
      const a = (k / n) * TAU;
      m.position.set(Math.cos(a) * r, h * 0.45, Math.sin(a) * r);
      m.rotation.set(Math.sin(a) * 0.2, -a, -Math.cos(a) * 0.2);
      g.add(m);
      sp.push(m);
    }
    const gl = X.pl(PLN, mAdd(AR.tGlow(), ca, 0.6), r * 3.4, r * 3.4, g);
    gl.rotation.x = -PI / 2;
    gl.position.y = h * 0.3;
    X.on((t) => {
      g.rotation.y = t * 0.5;
      g.position.y = X.cl(p.y, X.yT + 0.5 * X.u) + Math.sin(t * 1.6) * 0.07;
      gl.material.opacity = 0.5 + Math.sin(t * 3) * 0.15;
    });
  };

  MOTIF.flames = function(X, p) {
    const n = X.cl(p.n, 10),
      R = X.cl(p.r, 3) * X.u,
      h = X.cl(p.h, 2.4) * X.u,
      ca = X.cl(p.col, X.c.a),
      cb = X.cl(p.col2, 0xffffff),
      arr = [];
    for (let k = 0; k < n; k++) {
      const f = X.pl(PLN_UP, mAdd(AR.tFlame(), k % 2 ? ca : cb, 0.85), h * 0.5, h, root0(X));
      X.bb(f);
      f.renderOrder = 6;
      arr.push(f);
    }
    X.on((t) => arr.forEach((f, k) => {
      const a = (k / n) * TAU + t * 0.25 * X.cl(p.spin, 1),
        q = 0.75 + Math.sin(t * 6 + k * 2.1) * 0.25 + Math.sin(t * 9.3 + k) * 0.1;
      f.position.set(Math.cos(a) * R, 0.1, Math.sin(a) * R);
      f.scale.set(h * 0.5 * q, h * (0.8 + 0.4 * hsh(k)) * q, 1);
    }));
  };
  const root0 = (X) => X.root;

  MOTIF.chains = function(X, p) {
    const nc = X.cl(p.n, 3),
      nl = X.cl(p.links, 26),
      R = X.cl(p.r, 3) * X.u,
      ca = X.cl(p.col, 0xffffff);
    const lg = shareG(new T.TorusGeometry(0.16, 0.05, 6, 12).scale(1.5, 1, 1));
    const im = new T.InstancedMesh(lg, mSol(0xe8eef8, ca, 0.5, 0.8, 0.25), nc * nl);
    im.frustumCulled = false;
    X.add(im);
    const d = new T.Object3D(),
      pa = new T.Vector3(),
      pb = new T.Vector3(),
      ev = new T.Euler();
    const path = (c, s, t) => {
      const a = (c / nc) * TAU + t * 0.5 + s * 5.2,
        rr = R * (0.85 + 0.25 * Math.sin(s * 6 + t + c));
      return pa.set(Math.cos(a) * rr, X.yM * 0.5 + s * (X.yT + 2.4 * X.u) + Math.sin(t * 1.3 + s * 4) * 0.2, Math.sin(a) * rr);
    };
    X.on((t) => {
      for (let c = 0; c < nc; c++)
        for (let l = 0; l < nl; l++) {
          const s = l / (nl - 1) * 0.85 + 0.05;
          path(c, s, t);
          pb.copy(pa);
          path(c, s + 0.012, t);
          d.position.copy(pb);
          d.lookAt(pa);
          d.rotateZ((l % 2) * PI / 2);
          d.scale.setScalar(X.u * 0.75);
          d.updateMatrix();
          im.setMatrixAt(c * nl + l, d.matrix);
        }
      im.instanceMatrix.needsUpdate = true;
    });
  };

  MOTIF.gyro = function(X, p) {
    const n = X.cl(p.n, 3),
      R = X.cl(p.r, 2.6) * X.u,
      ca = X.cl(p.col, X.c.a),
      g = new T.Group();
    g.position.y = X.cl(p.y, X.yM + X.o.bh * 0.8);
    X.add(g);
    const rings = [];
    for (let k = 0; k < n; k++) {
      const m = new T.Mesh(TOR, mAdd(null, k % 2 ? ca : 0xffffff, 0.9));
      m.scale.setScalar(R * (0.75 + k * 0.2));
      m.geometry = shareG(new T.TorusGeometry(1, 0.012 + 0.008 * (k % 2), 6, 80));
      m.frustumCulled = false;
      g.add(m);
      const tk = new T.Mesh(OCT, mAdd(null, 0xffffff, 1));
      tk.scale.setScalar(0.07 * X.u);
      tk.frustumCulled = false;
      m.add(tk);
      rings.push([m, tk, k]);
    }
    X.on((t) => rings.forEach(([m, tk, k]) => {
      m.rotation.set(t * (0.5 + k * 0.22) * (k % 2 ? 1 : -1), t * (0.3 + k * 0.17), k * 1.05);
      const a = t * (1.4 + k * 0.4);
      tk.position.set(Math.cos(a), Math.sin(a), 0);
    }));
  };

  MOTIF.clock = function(X, p) {
    const g = new T.Group(),
      r = X.cl(p.r, 2.3) * X.u,
      ca = X.cl(p.col, 0xb46aff),
      cg = X.cl(p.gold, 0xffd070);
    g.position.set(0, X.cl(p.y, X.yT + 2.2 * X.u), X.cl(p.z, 0.9 * X.u));
    X.add(g);
    X.bb(g);
    const gl = X.pl(PLN, mAdd(AR.tGlow(), ca, 0.55), r * 4.2, r * 4.2, g);
    gl.renderOrder = 3;
    const face = X.pl(PLN, mAdd(AR.ringTex("clock"), cg, 0.95), r * 2, r * 2, g);
    face.renderOrder = 5;
    const sp = new T.Group();
    g.add(sp);
    sp.position.z = 0.02;
    const spokes = [];
    for (let k = 0; k < 12; k++) {
      const gy = new T.Group();
      gy.rotation.z = (k / 12) * TAU;
      sp.add(gy);
      const ln = r * (k % 3 == 0 ? 2.3 : 1.7);
      const rod = new T.Mesh(NEEDLE, mSol(cg, cg, 0.5, 0.8, 0.25));
      rod.scale.set(0.05 * X.u, ln * 0.5, 0.05 * X.u);
      rod.position.y = r * 1.05 + ln * 0.25;
      rod.frustumCulled = false;
      gy.add(rod);
      const gem = new T.Mesh(OCT, mSol(ca, ca, 1.1, 0.2, 0.2));
      gem.scale.set(0.1 * X.u, 0.26 * X.u, 0.1 * X.u);
      gem.position.y = r * 1.05 + ln * 0.5 + 0.1;
      gem.frustumCulled = false;
      gy.add(gem);
      spokes.push(gem);
    }
    const hm = new T.Mesh(BOX, mAdd(null, 0xffffff, 1));
    hm.scale.set(0.05 * X.u, r * 0.6, 0.02);
    hm.position.set(0, r * 0.3, 0.05);
    hm.frustumCulled = false;
    const hmg = new T.Group();
    hmg.add(hm);
    g.add(hmg);
    const mm = new T.Mesh(BOX, mAdd(null, cg, 1));
    mm.scale.set(0.03 * X.u, r * 0.85, 0.02);
    mm.position.set(0, r * 0.42, 0.06);
    mm.frustumCulled = false;
    const mmg = new T.Group();
    mmg.add(mm);
    g.add(mmg);
    X.on((t) => {
      sp.rotation.z = t * 0.16;
      face.rotation.z = -t * 0.08;
      hmg.rotation.z = -t * 0.5;
      mmg.rotation.z = -t * 2.4;
      spokes.forEach((s0, k) => {
        s0.rotation.y = t * 2 + k;
      });
      gl.material.opacity = 0.45 + Math.sin(t * 2) * 0.1;
    });
  };

  MOTIF.fan = function(X, p) {
    const n = X.cl(p.n, 7),
      L = X.cl(p.len, 4) * X.u,
      ca = X.cl(p.col, X.c.a),
      g = new T.Group(),
      arr = [];
    g.position.set(0, X.cl(p.y, X.yM + X.o.bh), X.cl(p.z, X.o.bd * 0.5));
    X.add(g);
    for (let k = 0; k < n; k++) {
      const a = mix(-1.15, 1.15, k / (n - 1));
      const gy = new T.Group();
      gy.rotation.z = a;
      g.add(gy);
      const bl = new T.Mesh(BLADE, mSol(0xeef4ff, ca, 0.6, 0.9, 0.2));
      bl.scale.set(0.12 * X.u, L * (1 - Math.abs(a) * 0.18), 0.04 * X.u);
      bl.position.y = L * 0.5 + 0.5 * X.u;
      bl.frustumCulled = false;
      gy.add(bl);
      const gd = new T.Mesh(BOX, mSol(0xffcf6a, ca, 0.4, 0.9, 0.2));
      gd.scale.set(0.4 * X.u, 0.06 * X.u, 0.1 * X.u);
      gd.position.y = 0.5 * X.u;
      gd.frustumCulled = false;
      gy.add(gd);
      const gl = X.pl(PLN_UP, mAdd(AR.tBeam(), ca, 0.4), 0.5 * X.u, L * 1.1, gy);
      gl.position.y = 0.5 * X.u;
      arr.push(gy);
    }
    X.on((t) => arr.forEach((gy, k) => {
      gy.position.z = Math.sin(t * 1.5 + k) * 0.05;
      gy.scale.setScalar(1 + Math.sin(t * 2 + k * 0.8) * 0.03);
    }));
  };

  MOTIF.storm = function(X, p) {
    const ca = X.cl(p.col, 0x9fe8ff),
      R = X.cl(p.r, 3.2) * X.u,
      yH = X.cl(p.y, X.yT + 3.8 * X.u),
      cl = [],
      g = new T.Group();
    X.add(g);
    for (let k = 0; k < 12; k++) {
      const m = X.pl(PLN, mNrm(AR.tGlow(), lerpC(0x151c2c, 0x3a4660, hsh(k)), 0.97), 4.4 * X.u, 3 * X.u, g);
      X.bb(m);
      m.renderOrder = 6;
      cl.push(m);
    }
    const flash = X.pl(PLN, mAdd(AR.tGlow(), ca, 0), 9 * X.u, 5 * X.u, g);
    X.bb(flash);
    flash.renderOrder = 7;
    const bolts = [];
    for (let k = 0; k < 2; k++) {
      const rb = mkRibbon(14, mAdd(AR.tBeam(), k ? 0xffffff : ca, 1), 8);
      X.add(rb);
      bolts.push(rb);
    }
    X.on((t, cam) => {
      cl.forEach((m, k) => {
        const a = (k / 12) * TAU + t * 0.25;
        m.position.set(Math.cos(a) * R, yH + Math.sin(k * 3.1 + t * 0.7) * 0.25, Math.sin(a) * R);
      });
      const ph = (t * 1.3) % 1.0,
        ev = Math.floor(t * 1.3),
        on = ph < 0.28 ? 1 - ph / 0.28 : 0;
      flash.position.set(Math.cos(ev * 2.3) * R, yH, Math.sin(ev * 2.3) * R);
      flash.material.opacity = on * 0.6;
      bolts.forEach((rb, bi) => {
        const a = ev * 2.3 + bi * 0.3,
          x0 = Math.cos(a) * R,
          z0 = Math.sin(a) * R,
          pts = [],
          sd = Math.floor(t * 24) * 1.7 + bi;
        for (let k = 0; k <= 14; k++) {
          const u = k / 14;
          pts.push([x0 + Math.sin(sd + k * 2.1) * 0.5 * (k && k < 14 ? 1 : 0) * X.u, mix(yH, 0.1, u), z0 + Math.cos(sd * 1.3 + k * 1.7) * 0.5 * (k && k < 14 ? 1 : 0) * X.u]);
        }
        rb.userData.setPath(pts, (u) => (bi ? 0.12 : 0.42) * X.u, cam);
        rb.visible = on > 0.02;
        rb.material.opacity = on;
      });
    });
  };

  MOTIF.tentacles = function(X, p) {
    const n = X.cl(p.n, 6),
      L = X.cl(p.len, 4.4) * X.u,
      ca = X.cl(p.col, X.c.a),
      arr = [];
    for (let k = 0; k < n; k++) {
      const rb = mkRibbon(16, mAdd(AR.tBeam(), k % 2 ? 0xffffff : ca, 0.85), 5);
      X.add(rb);
      arr.push(rb);
    }
    X.on((t, cam) => arr.forEach((rb, k) => {
      const a0 = (k / n) * TAU + X.cl(p.rot, 0),
        pts = [];
      for (let j = 0; j <= 16; j++) {
        const u = j / 16,
          a = a0 + Math.sin(t * 1.3 + k * 1.7 + u * 3) * 0.5,
          r = (X.o.bw * 0.7 + u * L * 0.75);
        pts.push([Math.cos(a) * r, X.cl(p.y0, 0.3) + Math.sin(u * 2.6) * L * 0.5 + Math.sin(t * 2 + k + u * 5) * 0.25, Math.sin(a) * r]);
      }
      rb.userData.setPath(pts, (u) => (0.5 - 0.42 * u) * X.u, cam);
    }));
  };

  MOTIF.streamers = function(X, p) {
    const cols = p.cols || [0xff3a5a, 0xffd23a, 0x3ad0ff, 0x7aff5a],
      n = cols.length,
      arr = [],
      L = X.cl(p.len, 4) * X.u;
    for (let k = 0; k < n; k++) {
      const rb = mkRibbon(18, mNrm(AR.tHash(), cols[k], 0.95), 6);
      X.add(rb);
      arr.push(rb);
    }
    X.on((t, cam) => arr.forEach((rb, k) => {
      const pts = [],
        a0 = (k / n) * TAU + t * 0.6;
      for (let j = 0; j <= 18; j++) {
        const u = j / 18,
          a = a0 + u * 5.5,
          r = X.o.bw * 0.9 + u * 2.2 * X.u;
        pts.push([Math.cos(a) * r, X.yT + 1.4 * X.u - u * L * 0.9 + Math.sin(t * 3 + k + u * 8) * 0.12, Math.sin(a) * r]);
      }
      rb.userData.setPath(pts, (u) => (0.26 - 0.16 * u) * X.u, cam);
    }));
  };

  MOTIF.balloons = function(X, p) {
    const cols = p.cols || [0xff3a5a, 0xffd23a, 0x3ad0ff, 0x7aff5a, 0xff7ad8, 0xff9a2a],
      n = X.cl(p.n, 6),
      arr = [];
    for (let k = 0; k < n; k++) {
      const g = new T.Group();
      X.add(g);
      const b = new T.Mesh(SPH, mSol(cols[k % cols.length], cols[k % cols.length], 0.35, 0.1, 0.25));
      b.scale.set(0.5 * X.u, 0.62 * X.u, 0.5 * X.u);
      b.frustumCulled = false;
      g.add(b);
      const kn = new T.Mesh(SPH, mSol(cols[k % cols.length], 0, 0, 0.1, 0.4));
      kn.scale.set(0.09 * X.u, 0.09 * X.u, 0.09 * X.u);
      kn.position.y = -0.64 * X.u;
      kn.frustumCulled = false;
      g.add(kn);
      const hl = X.pl(PLN, mAdd(AR.tDot(), 0xffffff, 0.8), 0.18 * X.u, 0.18 * X.u, g);
      hl.position.set(-0.17 * X.u, 0.2 * X.u, 0.44 * X.u);
      const rb = mkRibbon(8, mNrm(AR.tHash(), 0xf4f4f4, 0.95), 5);
      X.add(rb);
      arr.push([g, k, rb]);
    }
    X.on((t, cam) => arr.forEach(([g, k, rb]) => {
      const a = (k / n) * TAU + 0.5,
        rr = (1.5 + 0.45 * hsh(k * 3)) * X.u + X.o.bw * 0.5,
        hgt = X.yT + (1.9 + 1.0 * hsh(k)) * X.u + Math.sin(t * 1.1 + k * 2) * 0.22;
      g.position.set(Math.cos(a) * rr + Math.sin(t * 0.9 + k) * 0.15, hgt, Math.sin(a) * rr * 0.8 + X.o.bd * 0.4);
      g.rotation.z = Math.sin(t * 1.3 + k) * 0.12;
      const pts = [];
      for (let j = 0; j <= 8; j++) {
        const u = j / 8;
        pts.push([mix(g.position.x, Math.cos(a) * X.o.bw * 0.5, u) + Math.sin(u * 5 + t * 2 + k) * 0.1, mix(hgt - 0.65 * X.u, X.yT - 0.1, u), mix(g.position.z, X.o.bd * 0.5, u)]);
      }
      rb.userData.setPath(pts, () => 0.03 * X.u, cam);
    }));
  };

  MOTIF.bells = function(X, p) {
    const n = X.cl(p.n, 5),
      arr = [],
      R = X.cl(p.r, 1.4) * X.u;
    for (let k = 0; k < n; k++) {
      const b = new T.Mesh(SPH, mSol(0xffd23a, 0xffa000, 0.6, 0.9, 0.2));
      b.scale.setScalar(0.13 * X.u);
      b.frustumCulled = false;
      X.add(b);
      const gl = X.pl(PLN, mAdd(AR.tStar(), 0xfff2b0, 0), 0.7 * X.u, 0.7 * X.u);
      X.bb(gl);
      arr.push([b, gl, k]);
    }
    X.on((t) => arr.forEach(([b, gl, k]) => {
      const a = (k / n) * TAU + Math.sin(t * 0.7) * 0.4;
      b.position.set(Math.cos(a) * R, X.yT + 1.7 * X.u + Math.sin(t * 6 + k * 2) * 0.1, Math.sin(a) * R - 0.2 * X.u);
      gl.position.copy(b.position);
      const f = Math.max(0, Math.sin(t * 6 + k * 2));
      gl.material.opacity = f * f;
    }));
  };

  MOTIF.scythe = function(X, p) {
    const g = new T.Group(),
      ca = X.cl(p.col, 0x55ffb0),
      s = X.u * X.cl(p.size, 1);
    g.position.set(X.cl(p.x, X.o.bw * 1.9), X.cl(p.y, X.yM + 0.9 * X.u), X.cl(p.z, X.o.bd * 0.55));
    X.add(g);
    const h = new T.Mesh(CYL, mSol(0x2a2024, ca, 0.15, 0.4, 0.5));
    h.scale.set(0.05 * s, 4.2 * s, 0.05 * s);
    h.frustumCulled = false;
    g.add(h);
    const sh = new T.Shape();
    sh.moveTo(0, 0);
    sh.bezierCurveTo(-0.6, 0.55, -1.8, 0.7, -2.3, -0.1);
    sh.bezierCurveTo(-1.8, 0.28, -0.7, 0.2, 0, -0.18);
    sh.closePath();
    const bg = shareG(new T.ExtrudeGeometry(sh, {
      depth: 0.05,
      bevelEnabled: false
    }));
    const bl = new T.Mesh(bg, mSol(0xcfd8e0, ca, 0.5, 0.9, 0.2));
    bl.scale.setScalar(s * 1.1);
    bl.position.set(0, 2.1 * s, -0.02);
    bl.frustumCulled = false;
    g.add(bl);
    const bl2 = new T.Mesh(bg, mAdd(null, ca, 0.55));
    bl2.scale.setScalar(s * 1.2);
    bl2.position.set(0, 2.1 * s, -0.04);
    bl2.frustumCulled = false;
    g.add(bl2);
    const gl = X.pl(PLN, mAdd(AR.tGlow(), ca, 0.6), 4.6 * s, 4.6 * s, g);
    gl.position.set(-1.1 * s, 2.2 * s, 0);
    X.bb(gl);
    X.on((t) => {
      g.position.y = X.cl(p.y, X.yM + 0.9 * X.u) + Math.sin(t * 1.2) * 0.18;
      g.rotation.set(0.1, Math.sin(t * 0.5) * 0.2, X.cl(p.tilt, -0.35) + Math.sin(t * 0.9) * 0.05);
      gl.material.opacity = 0.45 + Math.sin(t * 2.3) * 0.15;
    });
  };

  MOTIF.grin = function(X, p) {
    const g = new T.Group(),
      r = X.cl(p.r, 2.6) * X.u,
      ca = X.cl(p.col, 0x7dff3a);
    g.position.set(0, X.cl(p.y, X.yT + 2.4 * X.u), X.cl(p.z, 0.9 * X.u));
    X.add(g);
    X.bb(g);
    const gl = X.pl(PLN, mAdd(AR.tGlow(), ca, 0.5), r * 3, r * 2.3, g);
    gl.renderOrder = 4;
    const m = X.pl(PLN, mAdd(AR.tGrin(), 0xffffff, 0.98), r * 2, r, g);
    m.renderOrder = 6;
    const e = X.pl(PLN, mAdd(AR.tGrin(), ca, 0.8), r * 2.18, r * 1.1, g);
    e.renderOrder = 5;
    e.position.y = 0.02;
    const eyes = [-1, 1].map((sd) => {
      const q = X.pl(PLN, mAdd(AR.tStar(), ca, 1), r * 0.7, r * 0.7, g);
      q.position.set(sd * r * 0.62, r * 0.78, 0);
      q.renderOrder = 7;
      return q;
    });
    X.on((t) => {
      const sq = 1 + Math.sin(t * 2.4) * 0.05;
      m.scale.set(r * 2 * sq, r * (1 + Math.sin(t * 2.4) * 0.07), 1);
      eyes.forEach((q, k) => {
        q.rotation.z = t * (k ? 1 : -1);
        q.scale.setScalar(r * (0.55 + 0.25 * Math.sin(t * 3 + k * 2)));
      });
      gl.material.opacity = 0.4 + Math.sin(t * 2) * 0.12;
    });
  };

  MOTIF.smoke = function(X, p) {
    const n = X.cl(p.n, 10),
      R = X.cl(p.r, 2.8) * X.u,
      ca = X.cl(p.col, 0x7a3aff),
      arr = [],
      dark = p.dark;
    for (let k = 0; k < n; k++) {
      const m = X.pl(PLN, (dark ? mNrm : mAdd)(AR.tGlow(), dark ? lerpC(0x000000, ca, 0.15) : ca, 0), 2.4 * X.u, 2.4 * X.u);
      X.bb(m);
      m.renderOrder = 4;
      arr.push([m, k]);
    }
    X.on((t) => arr.forEach(([m, k]) => {
      const q = (t * 0.16 + k / n) % 1,
        a = (k / n) * TAU * 2.3 + t * 0.2,
        r = R * (0.5 + 0.7 * hsh(k * 4.1)) * (0.7 + q * 0.5);
      m.position.set(Math.cos(a) * r, 0.2 + q * (X.yT + 1.8 * X.u), Math.sin(a) * r);
      const sz = (1.5 + q * 2.6) * X.u;
      m.scale.set(sz, sz, 1);
      m.material.opacity = (dark ? 0.5 : 0.28) * Math.sin(q * PI);
    }));
  };

  MOTIF.gears = function(X, p) {
    const n = X.cl(p.n, 3),
      ca = X.cl(p.col, X.c.a),
      arr = [];
    for (let k = 0; k < n; k++) {
      const g = new T.Group();
      X.add(g);
      const m = X.pl(PLN, mAdd(AR.ringTex("gear"), k % 2 ? 0xffffff : ca, 0.85), (1.9 - k * 0.35) * X.u, (1.9 - k * 0.35) * X.u, g);
      m.renderOrder = 5;
      arr.push([g, m, k]);
    }
    X.on((t) => arr.forEach(([g, m, k]) => {
      const a = (k / n) * TAU + t * 0.3;
      g.position.set(Math.cos(a) * 2.4 * X.u, X.yT + (0.6 + k * 0.7) * X.u, Math.sin(a) * 2.4 * X.u * 0.8 + 0.3);
      g.rotation.y = -a + PI / 2;
      m.rotation.z = t * (k % 2 ? 1 : -1) * 0.9;
    }));
  };

  MOTIF.crystals = function(X, p) {
    const n = X.cl(p.n, 8),
      R = X.cl(p.r, 3.2) * X.u,
      ca = X.cl(p.col, X.c.a),
      arr = [];
    for (let k = 0; k < n; k++) {
      const g = new T.Group();
      X.add(g);
      const h = (0.9 + hsh(k * 7.3) * 1.5) * X.u,
        a = (k / n) * TAU + hsh(k) * 0.3;
      const mk = (sc, hh, ox, tz, c) => {
        const m = new T.Mesh(CRYSTAL, mSol(c, ca, 0.8, 0.2, 0.15));
        m.scale.set(sc * X.u, hh, sc * X.u);
        m.position.set(ox, hh * 0.42, 0);
        m.rotation.z = tz;
        m.frustumCulled = false;
        g.add(m);
        return m;
      };
      const m = mk(0.3, h, 0, 0, lerpC(ca, 0xffffff, 0.25 * (k % 3)));
      mk(0.18, h * 0.55, 0.28 * X.u, -0.42, lerpC(ca, 0xffffff, 0.4));
      mk(0.15, h * 0.4, -0.26 * X.u, 0.5, ca);
      g.position.set(Math.cos(a) * R, 0, Math.sin(a) * R);
      g.rotation.set(Math.sin(a) * 0.35, a, -Math.cos(a) * 0.35);
      arr.push([g, m, k]);
    }
    X.on((t) => arr.forEach(([g, m, k]) => {
      m.material.emissiveIntensity = 0.55 + 0.4 * Math.sin(t * 2 + k * 1.3);
    }));
  };

  MOTIF.vortex = function(X, p) {
    const n = X.cl(p.n, 70),
      ca = X.cl(p.col, X.c.a),
      R = X.cl(p.r, 2.6) * X.u,
      H = X.cl(p.h, 5) * X.u,
      P = mkPts(n, AR.tDot(), {});
    X.add(P);
    const c1 = C3(ca),
      c2 = C3(0xffffff);
    X.on((t, cam, r, camera) => {
      P.userData.upd(r, camera);
      for (let k = 0; k < n; k++) {
        const q = ((t * 0.28 + k / n) % 1),
          a = k * 2.399 + q * 7 + t * 1.2,
          rr = R * (0.35 + q * 0.9);
        const cc = k % 4 ? c1 : c2;
        P.userData.set(k, Math.cos(a) * rr, q * H, Math.sin(a) * rr, cc.r, cc.g, cc.b, Math.sin(q * PI) * 0.85, (0.12 + 0.22 * hsh(k)) * X.u * 2.4);
      }
      P.userData.dirty();
    });
  };

  MOTIF.inkring = function(X, p) {
    const g = new T.Group(),
      R = X.cl(p.r, 3.2) * X.u;
    g.position.set(0, X.cl(p.y, X.yT + 1.2 * X.u), X.cl(p.z, 1.0 * X.u));
    X.add(g);
    X.bb(g);
    const geo = shareG(new T.TorusGeometry(1, 0.075, 10, 72, 4.6));
    const dk = new T.Mesh(geo, new T.MeshBasicMaterial({
      color: 0x000000,
      fog: false
    }));
    dk.scale.setScalar(R);
    dk.frustumCulled = false;
    dk.renderOrder = 6;
    g.add(dk);
    const ed = new T.Mesh(shareG(new T.TorusGeometry(1, 0.1, 6, 72, 4.6)), mAdd(null, 0xffffff, 0.55));
    ed.scale.setScalar(R * 1.002);
    ed.frustumCulled = false;
    ed.position.z = -0.01;
    g.add(ed);
    const dk2 = new T.Mesh(shareG(new T.TorusGeometry(1, 0.03, 8, 72, 3.2)), new T.MeshBasicMaterial({
      color: 0x000000,
      fog: false
    }));
    dk2.scale.setScalar(R * 0.82);
    dk2.frustumCulled = false;
    dk2.renderOrder = 6;
    g.add(dk2);
    X.on((t) => {
      dk.rotation.z = t * 0.22;
      ed.rotation.z = t * 0.22;
      dk2.rotation.z = -t * 0.4;
    });
  };

  AR.motifs = MOTIF;
  AR.WGEO = WGEO;
})();
(function() {
  "use strict";
  const AR = window.ARA;
  if (!AR || !AR.MOTIF) return;
  const {
    T,
    PI,
    TAU,
    clamp,
    sst,
    mix,
    hsh,
    C3,
    lerpC,
    mkPts
  } = AR;
  const MOTIF = AR.MOTIF;

  const PT = {
    sparkle: {
      tex: "star",
      n: 34,
      f: (i, t, X) => {
        const a = hsh(i * 1.7) * TAU,
          r = (0.25 + hsh(i * 2.9) * 1.1) * 3.5 * X.u,
          y = hsh(i * 5.3) * (X.yT + 3.6 * X.u) + 0.2,
          tw = Math.max(0, Math.sin(t * (1.2 + hsh(i) * 2.2) + i * 3.1));
        return [Math.cos(a + t * 0.05) * r, y + Math.sin(t * 0.6 + i) * 0.15, Math.sin(a + t * 0.05) * r, tw * tw * tw, (0.28 + 0.4 * hsh(i * 9.1)) * X.u * 2.2];
      }
    },
    rise: {
      tex: "dot",
      n: 46,
      f: (i, t, X) => {
        const q = (t * (0.18 + 0.22 * hsh(i * 3)) + hsh(i * 7.7)) % 1,
          a = hsh(i * 4.1) * TAU + q * 2.2,
          r = (0.35 + hsh(i * 2.3) * 0.95) * 3.1 * X.u * (1 - q * 0.35);
        return [Math.cos(a) * r, q * (X.yT + 3.2 * X.u), Math.sin(a) * r, Math.sin(q * PI) * 0.9, (0.12 + 0.16 * hsh(i * 6.1)) * X.u * 2.4 * (1 - q * 0.4)];
      }
    },
    fall: {
      tex: "dot",
      n: 40,
      f: (i, t, X) => {
        const q = (t * (0.1 + 0.1 * hsh(i * 3)) + hsh(i * 7.7)) % 1,
          a = hsh(i * 4.1) * TAU,
          r = (0.2 + hsh(i * 2.3) * 1.2) * 3.4 * X.u;
        return [Math.cos(a) * r + Math.sin(t * 1.3 + i) * 0.35, (1 - q) * (X.yT + 5 * X.u), Math.sin(a) * r + Math.cos(t * 1.1 + i * 2) * 0.3, Math.sin(q * PI) * 0.95, (0.14 + 0.2 * hsh(i * 6.1)) * X.u * 2.2];
      }
    },
    orbit: {
      tex: "dot",
      n: 22,
      f: (i, t, X) => {
        const a = hsh(i * 3.3) * TAU + t * (0.3 + hsh(i) * 0.5) * (i % 2 ? 1 : -1),
          r = (0.9 + hsh(i * 2.1) * 0.8) * 3.2 * X.u,
          y = X.yM * 0.5 + (0.3 + hsh(i * 5) * 1.2) * X.u + Math.sin(t * 1.3 + i * 2) * 0.35;
        return [Math.cos(a) * r, y, Math.sin(a) * r, 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7), (0.16 + 0.2 * hsh(i * 8)) * X.u * 2.4];
      }
    },
    burst: {
      tex: "star",
      n: 36,
      f: (i, t, X) => {
        const grp = i % 3,
          ph = (t * 0.45 + grp / 3) % 1,
          a = hsh(i * 2.9) * TAU,
          el = hsh(i * 5.1) * 1.2,
          sp = (2.2 + hsh(i * 7) * 2.6) * X.u;
        return [Math.cos(a) * ph * sp, X.yM + Math.sin(el) * ph * sp * 0.8 + ph * 0.8, Math.sin(a) * ph * sp, (1 - ph) * (1 - ph), (0.2 + 0.3 * hsh(i * 3)) * X.u * 2.4];
      }
    },
    rain: {
      tex: "dot",
      n: 60,
      f: (i, t, X) => {
        const q = (t * (0.8 + 0.5 * hsh(i * 3)) + hsh(i * 7.7)) % 1,
          a = hsh(i * 4.1) * TAU,
          r = (0.1 + hsh(i * 2.3) * 1.3) * 3.6 * X.u;
        return [Math.cos(a) * r - q * 0.6, (1 - q) * (X.yT + 6 * X.u), Math.sin(a) * r, 0.7, 0.12 * X.u * 2.4];
      }
    },
    souls: {
      tex: "dot",
      n: 18,
      f: (i, t, X) => {
        const q = (t * (0.12 + 0.1 * hsh(i * 3)) + hsh(i * 7.7)) % 1,
          a = hsh(i * 4.1) * TAU + Math.sin(q * 6 + i) * 0.5,
          r = (0.5 + hsh(i * 2.3) * 0.9) * 3 * X.u;
        return [Math.cos(a) * r, q * (X.yT + 4.5 * X.u), Math.sin(a) * r, Math.sin(q * PI), (0.4 + 0.3 * hsh(i * 6.1)) * X.u * 2.2];
      }
    },
    swirl: {
      tex: "star",
      n: 30,
      f: (i, t, X) => {
        const q = (t * 0.2 + i / 30) % 1,
          a = i * 2.4 + t * 1.3 + q * 4,
          r = (0.5 + q * 1.4) * 2.4 * X.u;
        return [Math.cos(a) * r, 0.3 + q * 2.6 * X.u, Math.sin(a) * r, Math.sin(q * PI), (0.2 + 0.3 * hsh(i)) * X.u * 2.4];
      }
    },
  };
  const PT_TEX = {
    star: () => AR.tStar(),
    dot: () => AR.tDot(),
    square: () => AR.tSquare(),
    heart: () => AR.tHeart(),
    note: () => AR.tNote(),
    skull: () => AR.tSkull(),
    petal: () => AR.tPetal()
  };

  function addPart(X, kind, cols, nn, opt) {
    const d = PT[kind] || PT.sparkle,
      texKey = (opt && opt.tex) || d.tex,
      q = AR.QSCALE ? AR.QSCALE() : 1,
      n = Math.max(6, Math.round((nn || d.n) * q));
    const P = mkPts(n, PT_TEX[texKey](), opt);
    X.add(P);
    const cc = cols.map((c) => C3(c)),
      sz = (opt && opt.size) || 1,
      al = (opt && opt.alpha) || 1;
    X.on((t, cam, r, camera) => {
      P.userData.upd(r, camera);
      for (let i = 0; i < n; i++) {
        const o = d.f(i, t, X),
          c = cc[i % cc.length];
        P.userData.set(i, o[0], o[1], o[2], c.r, c.g, c.b, o[3] * al, o[4] * sz);
      }
      P.userData.dirty();
    });
  }

  const R = {};
  const G_ = (kind, col, col2, kind2) => ({
    kind,
    col,
    col2,
    kind2
  });
  R.Celestial = {
    g: G_("celestial", 0xffc83a, 0xfff2c0, "rune"),
    m: [
      ["wings", {
        kind: "angel",
        span: 5.0,
        col: 0xffb020,
        col2: 0xffd35a,
        lift: 0.34,
        sweep: -0.22
      }],
      ["halo", {
        col: 0xffc83a,
        r: 1.15,
        n: 24,
        y: 4.3
      }],
      ["beam", {
        col: 0xffd870,
        h: 16,
        r: 0.6
      }],
      ["orbit", {
        shape: "gem",
        n: 5,
        r: 2.6,
        col: 0xffe39a,
        cols: [0xffe39a, 0xffffff],
        size: 0.22,
        y: 3
      }]
    ],
    p: [
      ["sparkle", [0xffffff, 0xffe39a], 46],
      ["fall", [0xffd870, 0xffffff], 26, {
        tex: "petal",
        size: 0.8
      }],
      ["rise", [0xffe39a], 26]
    ]
  };
  R.Lotus = {
    g: G_("petal", 0xff4fc8, 0xffd0f4, "celestial"),
    m: [
      ["lotus", {
        r: 1.6,
        col: 0xff4fc8,
        col2: 0xffd0f4
      }],
      ["spears", {
        n: 18,
        r: 3.5,
        len: 2.8,
        col: 0xff9ae6
      }],
      ["orbit", {
        shape: "orb",
        n: 6,
        r: 2.9,
        col: 0xff8ae0,
        size: 0.22,
        y: 3
      }]
    ],
    p: [
      ["fall", [0xff7ad8, 0xffd0f4, 0xffffff], 34, {
        tex: "petal",
        size: 0.9
      }],
      ["sparkle", [0xffffff, 0xffa0ec], 40],
      ["rise", [0xff7ad8], 24]
    ]
  };
  R.Eclipse = {
    g: G_("sun", 0xff3a10, 0xffb040, "celestial"),
    m: [
      ["sun", {
        r: 1.05,
        y: 3.9,
        z: 1.4,
        col: 0xff5a10,
        col2: 0xffc060
      }],
      ["flames", {
        n: 12,
        r: 3.4,
        h: 2.2,
        col: 0xff4a10,
        col2: 0xffb040
      }],
      ["crown", {
        n: 11,
        col: 0xffa030,
        r: 1.2
      }]
    ],
    p: [
      ["rise", [0xff7a20, 0xffc060, 0xff3a10], 50],
      ["sparkle", [0xffe0a0, 0xffffff], 28],
      ["burst", [0xffb040], 30]
    ]
  };
  R.Unbound = {
    g: G_("chain", 0xffffff, 0xcfe0ff, "rune"),
    m: [
      ["chains", {
        n: 3,
        r: 3.1
      }],
      ["gyro", {
        n: 3,
        r: 2.7,
        col: 0xcfe0ff
      }],
      ["orbit", {
        shape: "star",
        n: 6,
        r: 3.1,
        col: 0xffffff,
        size: 0.2,
        y: 2.4
      }]
    ],
    p: [
      ["sparkle", [0xffffff, 0xcfe0ff], 52],
      ["swirl", [0xffffff], 28],
      ["rise", [0xe6efff], 20]
    ]
  };
  R.Chronos = {
    g: G_("clock", 0xb46aff, 0xffd070, "rune"),
    m: [
      ["clock", {
        r: 2.0,
        y: 4.6,
        col: 0xb46aff,
        gold: 0xffd070
      }],
      ["orbit", {
        shape: "gem",
        n: 8,
        r: 3.3,
        col: 0xb46aff,
        cols: [0xb46aff, 0xffd070],
        size: 0.2,
        y: 3.0,
        tilt: 0.55
      }],
      ["gears", {
        n: 3,
        col: 0xffd070
      }]
    ],
    p: [
      ["sparkle", [0xffffff, 0xd8a8ff, 0xffd070], 44],
      ["swirl", [0xffd070, 0xb46aff], 26],
      ["rise", [0xb46aff], 20]
    ]
  };
  R.Unwritten = {
    g: G_("ink", 0xffffff, 0x9aa0b0, "rune"),
    m: [
      ["inkring", {
        r: 3.4
      }],
      ["orbit", {
        shape: "page",
        n: 8,
        r: 3.2,
        size: 0.3,
        y: 2.6,
        tilt: 0.45
      }],
      ["tentacles", {
        n: 4,
        len: 4.6,
        col: 0xffffff,
        dark: true
      }]
    ],
    p: [
      ["sparkle", [0xffffff], 36],
      ["rise", [0x101018, 0x20202a], 36, {
        normal: true,
        size: 1.2
      }],
      ["fall", [0xffffff, 0xcfd2da], 20, {
        tex: "square",
        size: 0.6
      }]
    ]
  };
  R.Jester = {
    g: G_("diamond", 0xffcf3d, 0xa05aff, "suit"),
    m: [
      ["bells", {
        n: 6
      }],
      ["orbit", {
        shape: "suit",
        n: 8,
        r: 3.0,
        cols: [0xffcf3d, 0xb870ff, 0x3ad8d0, 0xff5a9a],
        size: 0.3,
        y: 2.6,
        tilt: 0.4
      }],
      ["streamers", {
        cols: [0xffcf3d, 0xa05aff, 0x3ad8d0, 0xff5a9a],
        len: 4.6
      }],
      ["orbit", {
        shape: "card",
        n: 3,
        r: 2.2,
        size: 0.34,
        y: 3.6,
        spd: -0.8
      }]
    ],
    p: [
      ["fall", [0xffcf3d, 0xb870ff, 0x3ad8d0, 0xff5a9a, 0xffffff], 54, {
        tex: "square",
        size: 0.8
      }],
      ["sparkle", [0xfff0a0, 0xffffff], 30]
    ]
  };
  R.Joker = {
    g: G_("suit", 0x7dff3a, 0xb060ff, "diamond"),
    m: [
      ["grin", {
        r: 2.7,
        col: 0x7dff3a
      }],
      ["orbit", {
        shape: "card",
        n: 8,
        r: 3.2,
        size: 0.34,
        y: 2.5,
        tilt: 0.5,
        cardTex: (k) => (k % 4 == 0 ? AR.tJokerCard() : AR.tCard(k % 4))
      }],
      ["smoke", {
        n: 12,
        col: 0x7dff3a
      }],
      ["smoke", {
        n: 8,
        col: 0x7a3aff,
        r: 2.2
      }]
    ],
    p: [
      ["rise", [0x7dff3a, 0xb8ff7a], 40],
      ["sparkle", [0xffffff, 0xc080ff], 26],
      ["fall", [0xb060ff, 0x7dff3a], 20, {
        tex: "heart",
        size: 0.9
      }]
    ]
  };
  R.Badut = {
    g: G_("circus", 0xff3a5a, 0xffe23a, "diamond"),
    m: [
      ["balloons", {
        n: 6
      }],
      ["streamers", {
        cols: [0xff3a5a, 0xffe23a, 0x3ad0ff, 0x7aff5a, 0xff7ad8],
        len: 4.4
      }],
      ["orbit", {
        shape: "orb",
        n: 6,
        r: 2.7,
        cols: [0xff3a5a, 0xffe23a, 0x3ad0ff, 0x7aff5a, 0xff7ad8, 0xff9a2a],
        size: 0.28,
        y: 1.5,
        tilt: 0.1,
        spd: 0.9
      }],
      ["orbit", {
        shape: "star",
        n: 5,
        r: 3.1,
        col: 0xffffff,
        size: 0.2,
        y: 3.2,
        tilt: 0.4
      }]
    ],
    p: [
      ["fall", [0xff3a5a, 0xffe23a, 0x3ad0ff, 0x7aff5a, 0xff7ad8, 0xffffff], 64, {
        tex: "square",
        size: 0.9
      }],
      ["burst", [0xffe23a, 0xff3a5a, 0x3ad0ff], 36],
      ["sparkle", [0xffffff, 0xffe23a], 24]
    ]
  };
  R.Valkyrie = {
    g: G_("celestial", 0x6ad0ff, 0xffe6a0, "frost"),
    m: [
      ["wings", {
        kind: "feather2",
        span: 5.8,
        col: 0x7ad8ff,
        col2: 0xdff2ff,
        lift: 0.3,
        sweep: -0.2
      }],
      ["fan", {
        n: 7,
        len: 4.2,
        col: 0x7ad8ff
      }],
      ["halo", {
        col: 0xffd870,
        r: 1.2,
        n: 16
      }],
      ["orbit", {
        shape: "gem",
        n: 4,
        r: 2.4,
        col: 0xffe6a0,
        size: 0.2,
        y: 3.2
      }]
    ],
    p: [
      ["fall", [0xffffff, 0xcfeaff], 28, {
        tex: "petal",
        size: 0.8
      }],
      ["sparkle", [0xffffff, 0x9ae6ff, 0xffe6a0], 40]
    ]
  };
  R.Reaper = {
    g: G_("skull", 0x55ffb0, 0xb8ffe0, "rune"),
    m: [
      ["scythe", {
        col: 0x55ffb0,
        size: 1.45,
        x: 2.6
      }],
      ["smoke", {
        n: 12,
        col: 0x55ffb0,
        dark: true,
        r: 3
      }],
      ["orbit", {
        shape: "orb",
        n: 5,
        r: 3.0,
        col: 0x55ffb0,
        size: 0.34,
        y: 2.3,
        tilt: 0.3
      }]
    ],
    p: [
      ["souls", [0x55ffb0, 0xb8ffe0], 16, {
        tex: "skull",
        size: 0.45,
        alpha: 0.7
      }],
      ["rise", [0x55ffb0, 0x22cc88], 40],
      ["sparkle", [0xb8ffe0], 20]
    ]
  };
  R.Tempest = {
    g: G_("wave", 0x9fe8ff, 0xffffff, "rune"),
    m: [
      ["storm", {
        col: 0x9fe8ff
      }],
      ["vortex", {
        n: 80,
        col: 0x9fe8ff,
        r: 3,
        h: 6
      }],
      ["orbit", {
        shape: "star",
        n: 5,
        r: 3,
        col: 0xffffff,
        size: 0.2,
        y: 2.4
      }]
    ],
    p: [
      ["rain", [0x9fe8ff, 0xffffff], 70],
      ["sparkle", [0xffffff, 0x9fe8ff], 30]
    ]
  };
  const S = (g, m, p) => ({
    g,
    m,
    p
  });
  R.Scrapper = S(G_("gear", 0x9fd3ff, 0xffb04a), [
    ["gears", {
      n: 3
    }],
    ["orbit", {
      shape: "box",
      n: 5,
      r: 3,
      size: 0.28,
      cols: [0x9fd3ff, 0xc8d4e0]
    }]
  ], [
    ["rise", [0xffb04a, 0x9fd3ff], 30],
    ["sparkle", [0xffffff], 20]
  ]);
  R.Copperline = S(G_("circuit", 0xffcf6b, 0xff9a3a), [
    ["gyro", {
      n: 3,
      col: 0xffa040
    }],
    ["orbit", {
      shape: "coin",
      n: 6,
      r: 3,
      col: 0xffcf6b,
      size: 0.3,
      y: 2
    }]
  ], [
    ["sparkle", [0xffe9a0, 0xffffff], 34],
    ["rise", [0xffa040], 20]
  ]);
  R.Rustfang = S(G_("flame", 0xff7a3d, 0xffb06a, "gear"), [
    ["crystals", {
      n: 9,
      col: 0xff7a3d
    }],
    ["flames", {
      n: 8,
      r: 3.1,
      h: 1.7,
      col: 0xff7a3d
    }]
  ], [
    ["rise", [0xff9a4a, 0xff5a1a], 44],
    ["burst", [0xffb06a], 24]
  ]);
  R.Steelweave = S(G_("web", 0xe8f4ff, 0xa0c0e0), [
    ["chains", {
      n: 2,
      r: 2.8
    }],
    ["orbit", {
      shape: "gem",
      n: 6,
      r: 3,
      col: 0xe8f4ff,
      size: 0.22,
      y: 2.4
    }]
  ], [
    ["sparkle", [0xffffff, 0xcfe4ff], 40],
    ["swirl", [0xe8f4ff], 20]
  ]);
  R.Cobalt = S(G_("wave", 0x4aa8ff, 0x9ad4ff), [
    ["gyro", {
      n: 3,
      col: 0x4aa8ff
    }],
    ["orbit", {
      shape: "orb",
      n: 6,
      r: 3,
      col: 0x9ad4ff,
      size: 0.2,
      y: 2.2
    }]
  ], [
    ["rise", [0x4aa8ff, 0xbfe4ff], 46, {
      size: 0.9
    }],
    ["sparkle", [0xffffff], 22]
  ]);
  R.Verdant = S(G_("leaf", 0x5dff9a, 0xc8ffd8), [
    ["tentacles", {
      n: 6,
      col: 0x5dff9a,
      len: 4
    }],
    ["crown", {
      n: 7,
      col: 0x5dff9a,
      r: 1.2
    }]
  ], [
    ["fall", [0x5dff9a, 0xc8ffd8, 0x9aff5a], 36, {
      tex: "petal",
      size: 0.9
    }],
    ["sparkle", [0xeaffd8], 24]
  ]);
  R.Obsidian = S(G_("crystal", 0xc08aff, 0x7a3aff), [
    ["crystals", {
      n: 11,
      col: 0x9a5aff,
      r: 3.4
    }],
    ["orbit", {
      shape: "gem",
      n: 6,
      r: 2.9,
      col: 0xc08aff,
      size: 0.24,
      y: 2.8
    }]
  ], [
    ["sparkle", [0xe0c8ff, 0xffffff], 36],
    ["rise", [0x9a5aff], 24]
  ]);
  R.Crimson = S(G_("rune", 0xff5468, 0xffa0a8, "web"), [
    ["wings", {
      kind: "bat",
      span: 4.6,
      col: 0xff3a4e,
      col2: 0x300008,
      add: false,
      y: 0,
      lift: 0.3
    }],
    ["smoke", {
      n: 9,
      col: 0xff3a4e,
      r: 3
    }]
  ], [
    ["rise", [0xff5468, 0x8a0018], 44],
    ["souls", [0xff8a98], 14]
  ]);
  R.Cryo = S(G_("frost", 0xd8f6ff, 0x7ad0ff), [
    ["crystals", {
      n: 9,
      col: 0xa8e6ff,
      r: 3.3
    }],
    ["halo", {
      col: 0xbfeaff,
      r: 1.1,
      n: 12
    }]
  ], [
    ["fall", [0xffffff, 0xd8f6ff], 52, {
      size: 0.9
    }],
    ["sparkle", [0xffffff, 0xa8e6ff], 28]
  ]);
  R.Toxin = S(G_("hex", 0xc8ff2e, 0x7aff3a), [
    ["smoke", {
      n: 12,
      col: 0xa8ff20,
      r: 3
    }],
    ["orbit", {
      shape: "orb",
      n: 7,
      r: 3,
      col: 0xc8ff2e,
      size: 0.24,
      y: 1.9
    }]
  ], [
    ["rise", [0xc8ff2e, 0x7aff3a], 52, {
      size: 1.1
    }]
  ]);
  R.Solar = S(G_("sun", 0xfff07a, 0xffb02e, "celestial"), [
    ["halo", {
      col: 0xfff07a,
      r: 2,
      n: 30
    }],
    ["flames", {
      n: 12,
      col: 0xffd02e,
      col2: 0xfff0a0,
      r: 3.3,
      h: 2.3
    }]
  ], [
    ["rise", [0xfff07a, 0xffd02e], 46],
    ["burst", [0xfff7c0], 26]
  ]);
  R.Magma = S(G_("flame", 0xff5a1a, 0xffc06a, "sun"), [
    ["flames", {
      n: 13,
      r: 3.2,
      h: 2.6,
      col: 0xff4a10,
      col2: 0xffb040
    }],
    ["crystals", {
      n: 7,
      col: 0x40100a,
      r: 3.5
    }]
  ], [
    ["rise", [0xff7a2a, 0xffc060, 0xff3a10], 56],
    ["burst", [0xffa040], 24]
  ]);
  R.Voltra = S(G_("circuit", 0x38f2ff, 0xffffff), [
    ["gyro", {
      n: 4,
      r: 2.7,
      col: 0x38f2ff
    }],
    ["spears", {
      n: 10,
      r: 3.2,
      len: 2,
      col: 0x38f2ff
    }]
  ], [
    ["burst", [0x38f2ff, 0xffffff], 40],
    ["sparkle", [0xbffaff], 32]
  ]);
  R.Phantom = S(G_("rune", 0x9bf0e0, 0xeafff8), [
    ["wings", {
      kind: "bat",
      span: 4.4,
      col: 0x9bf0e0,
      col2: 0x1a2a30,
      y: 0,
      lift: 0.3
    }],
    ["smoke", {
      n: 10,
      col: 0x9bf0e0,
      r: 3
    }]
  ], [
    ["souls", [0x9bf0e0, 0xffffff], 20, {
      tex: "skull",
      size: 0.8
    }],
    ["rise", [0x9bf0e0], 30]
  ]);
  R.Titan = S(G_("hex", 0xffb02e, 0xffe08a, "gear"), [
    ["gears", {
      n: 3,
      col: 0xffb02e
    }],
    ["crystals", {
      n: 8,
      col: 0xffb02e,
      r: 3.5
    }],
    ["orbit", {
      shape: "box",
      n: 4,
      r: 3.2,
      col: 0xc08a20,
      size: 0.4,
      y: 2.2
    }]
  ], [
    ["rise", [0xffb02e, 0xffe08a], 36],
    ["sparkle", [0xffffff], 18]
  ]);
  R.Aurum = S(G_("celestial", 0xfff3b0, 0xffc83a, "gear"), [
    ["halo", {
      col: 0xfff3b0,
      r: 1.5,
      n: 22
    }],
    ["crown", {
      n: 9,
      col: 0xffe27a,
      r: 1.2
    }],
    ["orbit", {
      shape: "coin",
      n: 7,
      r: 3.1,
      col: 0xffd24a,
      size: 0.34,
      y: 2.4
    }]
  ], [
    ["sparkle", [0xfff7c8, 0xffffff], 48],
    ["fall", [0xffd24a], 24, {
      tex: "star",
      size: 0.7
    }]
  ]);
  R.Plasma = S(G_("circuit", 0x3dffd8, 0xffffff), [
    ["gyro", {
      n: 3,
      r: 2.6,
      col: 0x3dffd8
    }],
    ["vortex", {
      n: 60,
      col: 0x3dffd8,
      r: 2.4,
      h: 4
    }]
  ], [
    ["sparkle", [0xbffff2, 0xffffff], 34],
    ["swirl", [0x3dffd8], 24]
  ]);
  R.Hydra = S(G_("wave", 0x7dffb0, 0xe0ffe8, "web"), [
    ["tentacles", {
      n: 8,
      len: 4.8,
      col: 0x7dffb0
    }],
    ["smoke", {
      n: 8,
      col: 0x7dffb0,
      r: 3
    }]
  ], [
    ["rise", [0x7dffb0, 0xe0ffe8], 40, {
      size: 1.1
    }],
    ["sparkle", [0xffffff], 18]
  ]);
  R.Omega = S(G_("hex", 0x3de8ff, 0xffffff, "clock"), [
    ["halo", {
      col: 0x3de8ff,
      r: 1.8,
      n: 30
    }],
    ["gyro", {
      n: 4,
      r: 3,
      col: 0x3de8ff
    }],
    ["fan", {
      n: 5,
      len: 3.6,
      col: 0x3de8ff
    }]
  ], [
    ["sparkle", [0xffffff, 0x9ff4ff], 50],
    ["swirl", [0x3de8ff], 24]
  ]);
  R.Ember = S(G_("flame", 0xff8a3d, 0xffd08a), [
    ["flames", {
      n: 9,
      r: 2.9,
      h: 1.8,
      col: 0xff6a2a
    }],
    ["orbit", {
      shape: "orb",
      n: 5,
      r: 2.8,
      col: 0xffb06a,
      size: 0.2,
      y: 2
    }]
  ], [
    ["rise", [0xff8a3d, 0xffd08a], 50]
  ]);
  R.Glacier = S(G_("frost", 0xe0f8ff, 0x7ad0ff), [
    ["crystals", {
      n: 10,
      col: 0x9adcff,
      r: 3.5
    }],
    ["spears", {
      n: 10,
      r: 3.3,
      col: 0xbfeaff,
      len: 2.4
    }]
  ], [
    ["fall", [0xffffff, 0xcfeeff], 46, {
      size: 0.9
    }],
    ["sparkle", [0xffffff], 22]
  ]);
  R.Mossback = S(G_("leaf", 0xa8ff6a, 0x5a8a30), [
    ["orbit", {
      shape: "ico",
      n: 5,
      r: 3,
      col: 0x6a8a3a,
      size: 0.42,
      y: 1.6,
      tilt: 0.1
    }],
    ["tentacles", {
      n: 5,
      col: 0x8aff4a,
      len: 3.8
    }]
  ], [
    ["fall", [0xa8ff6a, 0x5a8a30, 0xd8ff9a], 38, {
      tex: "petal",
      size: 0.9
    }],
    ["sparkle", [0xeaffc8], 16]
  ]);
  R.Sandstorm = S(G_("wave", 0xffe08a, 0xc8a040), [
    ["vortex", {
      n: 90,
      col: 0xe8c070,
      r: 3.2,
      h: 6.2
    }],
    ["smoke", {
      n: 8,
      col: 0xd8b060,
      r: 3.2
    }]
  ], [
    ["rise", [0xffe08a, 0xc8a040], 50, {
      size: 0.9
    }],
    ["sparkle", [0xfff0c0], 18]
  ]);
  R.Amethyst = S(G_("crystal", 0xd8a0ff, 0x8a40d0), [
    ["crystals", {
      n: 10,
      col: 0xb070ff,
      r: 3.3
    }],
    ["orbit", {
      shape: "gem",
      n: 7,
      r: 3,
      col: 0xe8c0ff,
      size: 0.22,
      y: 2.6
    }]
  ], [
    ["sparkle", [0xf0d8ff, 0xffffff], 42],
    ["rise", [0xb070ff], 22]
  ]);
  R.Neon = S(G_("circuit", 0xff2ee6, 0x00f5ff), [
    ["gyro", {
      n: 3,
      col: 0x00f5ff,
      r: 2.7
    }],
    ["spears", {
      n: 12,
      r: 3.3,
      col: 0xff2ee6,
      len: 2.3
    }]
  ], [
    ["sparkle", [0xff2ee6, 0x00f5ff, 0xffffff], 46],
    ["burst", [0x00f5ff, 0xff2ee6], 30]
  ]);
  R.Coral = S(G_("petal", 0xffd0c0, 0xff7a8a, "web"), [
    ["tentacles", {
      n: 7,
      col: 0xff8a9a,
      len: 4.2
    }],
    ["orbit", {
      shape: "orb",
      n: 7,
      r: 3,
      col: 0xffd0c0,
      size: 0.2,
      y: 2
    }]
  ], [
    ["rise", [0xffd0c0, 0xff8a9a], 44, {
      size: 1
    }],
    ["sparkle", [0xffffff], 22]
  ]);
  R.Ivory = S(G_("celestial", 0xfff0d0, 0xffcf6b), [
    ["wings", {
      kind: "feather2",
      span: 4.6,
      col: 0xffe8b0,
      col2: 0xfffaf0,
      y: 0
    }],
    ["halo", {
      col: 0xffe8b0,
      r: 1.15,
      n: 14
    }]
  ], [
    ["fall", [0xffffff, 0xffe8b0], 30, {
      tex: "petal",
      size: 0.8
    }],
    ["sparkle", [0xffffff], 32]
  ]);
  R.Midnight = S(G_("rune", 0x6a8cff, 0xc0d0ff, "wave"), [
    ["orbit", {
      shape: "star",
      n: 9,
      r: 3.2,
      col: 0xc0d0ff,
      size: 0.2,
      y: 2.8,
      tilt: 0.5
    }],
    ["smoke", {
      n: 10,
      col: 0x4a60d0,
      r: 3.1
    }]
  ], [
    ["sparkle", [0xffffff, 0x9ab0ff], 56],
    ["fall", [0x9ab0ff], 22, {
      tex: "star",
      size: 0.7
    }]
  ]);
  R.Rosegold = S(G_("petal", 0xffd8d0, 0xe89a90), [
    ["lotus", {
      r: 1.1,
      col: 0xe89a90,
      col2: 0xffe8e0,
      y: 4
    }],
    ["halo", {
      col: 0xffd8d0,
      r: 1.0,
      n: 14
    }]
  ], [
    ["fall", [0xffd8d0, 0xe89a90, 0xffffff], 40, {
      tex: "petal",
      size: 0.9
    }],
    ["sparkle", [0xffe8e0], 30]
  ]);
  R.Tundra = S(G_("frost", 0xffffff, 0x8ac8e8), [
    ["vortex", {
      n: 80,
      col: 0xe8f8ff,
      r: 3.1,
      h: 5.8
    }],
    ["crystals", {
      n: 6,
      col: 0xbfeaff,
      r: 3.4
    }]
  ], [
    ["fall", [0xffffff], 60, {
      size: 1
    }],
    ["sparkle", [0xcfeeff], 20]
  ]);
  R.Thunder = S(G_("circuit", 0xfff23d, 0xffffff), [
    ["storm", {
      col: 0xfff23d,
      r: 3
    }],
    ["spears", {
      n: 8,
      col: 0xfff23d,
      r: 3.2,
      len: 2.2
    }]
  ], [
    ["burst", [0xfff23d, 0xffffff], 38],
    ["sparkle", [0xfffbb0], 30]
  ]);
  R.Jade = S(G_("leaf", 0x9dffd8, 0x2aa87a, "hex"), [
    ["orbit", {
      shape: "coin",
      n: 6,
      r: 3,
      col: 0x6affc0,
      size: 0.34,
      y: 2.3
    }],
    ["tentacles", {
      n: 5,
      col: 0x6affc0,
      len: 3.6
    }]
  ], [
    ["sparkle", [0xeafff6, 0x9dffd8], 40],
    ["rise", [0x9dffd8], 26]
  ]);
  R.Onyx = S(G_("hex", 0xb0b0ff, 0x30304a, "rune"), [
    ["smoke", {
      n: 12,
      col: 0x8888c0,
      dark: true,
      r: 3.1
    }],
    ["crystals", {
      n: 9,
      col: 0x6a6ad0,
      r: 3.4
    }]
  ], [
    ["rise", [0x8888ff, 0x30304a], 36],
    ["sparkle", [0xd0d0ff], 24]
  ]);
  R.Ruby = S(G_("crystal", 0xff4060, 0xffb0c0), [
    ["crystals", {
      n: 10,
      col: 0xff3050,
      r: 3.3
    }],
    ["halo", {
      col: 0xff4060,
      r: 1.2,
      n: 16
    }],
    ["orbit", {
      shape: "gem",
      n: 5,
      r: 2.8,
      col: 0xff8098,
      size: 0.22,
      y: 3
    }]
  ], [
    ["sparkle", [0xffd0d8, 0xffffff], 40],
    ["rise", [0xff4060], 20]
  ]);
  R.Sapphire = S(G_("crystal", 0x6aa0ff, 0xc0d8ff), [
    ["crystals", {
      n: 10,
      col: 0x4a80ff,
      r: 3.3
    }],
    ["gyro", {
      n: 2,
      col: 0x9ac0ff,
      r: 2.8
    }]
  ], [
    ["sparkle", [0xd8e8ff, 0xffffff], 42],
    ["rise", [0x6aa0ff], 20]
  ]);
  R.Emerald = S(G_("crystal", 0x3dff8a, 0xc0ffd8), [
    ["crystals", {
      n: 10,
      col: 0x2ae070,
      r: 3.3
    }],
    ["orbit", {
      shape: "gem",
      n: 6,
      r: 2.9,
      col: 0x8affb8,
      size: 0.22,
      y: 2.8
    }]
  ], [
    ["sparkle", [0xd8ffe8, 0xffffff], 40],
    ["rise", [0x3dff8a], 22]
  ]);
  R.Citrine = S(G_("sun", 0xfff08a, 0xffc010, "crystal"), [
    ["crystals", {
      n: 9,
      col: 0xffd020,
      r: 3.3
    }],
    ["halo", {
      col: 0xfff08a,
      r: 1.5,
      n: 22
    }]
  ], [
    ["sparkle", [0xfffbd0, 0xffffff], 44],
    ["rise", [0xffd020], 22]
  ]);
  R.Quartz = S(G_("crystal", 0xff9ad8, 0xffe0f4), [
    ["crystals", {
      n: 10,
      col: 0xffb0e0,
      r: 3.3
    }],
    ["orbit", {
      shape: "gem",
      n: 6,
      r: 3,
      col: 0xffd0f0,
      size: 0.22,
      y: 2.6
    }]
  ], [
    ["sparkle", [0xffffff, 0xffc8ee], 46],
    ["fall", [0xffc8ee], 18, {
      tex: "star",
      size: 0.7
    }]
  ]);
  R.Void = S(G_("rune", 0xa040ff, 0x1a0030, "wave"), [
    ["inkring", {
      r: 3.2
    }],
    ["vortex", {
      n: 70,
      col: 0xa040ff,
      r: 2.8,
      h: 5
    }],
    ["smoke", {
      n: 8,
      col: 0x6a20c0,
      dark: true
    }]
  ], [
    ["rise", [0xa040ff, 0x300060], 40],
    ["sparkle", [0xe0b8ff], 22]
  ]);
  R.Blaze = S(G_("flame", 0xffd02a, 0xff4a10, "sun"), [
    ["wings", {
      kind: "flame",
      span: 4.8,
      col: 0xff7a1a,
      col2: 0xffe08a,
      add: true,
      y: 0,
      lift: 0.25
    }],
    ["flames", {
      n: 14,
      r: 3.2,
      h: 2.8,
      col: 0xff4a10,
      col2: 0xffd02a
    }]
  ], [
    ["rise", [0xff7a2a, 0xffd02a, 0xff3a10], 60],
    ["burst", [0xffe08a], 24]
  ]);
  R.Frostbite = S(G_("frost", 0x8af0ff, 0xffffff), [
    ["spears", {
      n: 14,
      r: 3.4,
      len: 2.8,
      col: 0x8af0ff
    }],
    ["crystals", {
      n: 7,
      col: 0x7ad0ff,
      r: 3.5
    }]
  ], [
    ["fall", [0xffffff, 0xbfeaff], 52, {
      size: 0.9
    }],
    ["sparkle", [0xffffff, 0x8af0ff], 26]
  ]);
  R.Venom = S(G_("hex", 0xd0ff2a, 0x5a8a0a, "web"), [
    ["tentacles", {
      n: 6,
      col: 0xd0ff2a,
      len: 4.2
    }],
    ["smoke", {
      n: 12,
      col: 0xa8ff20,
      r: 3
    }]
  ], [
    ["rise", [0xd0ff2a, 0x7aff3a], 50, {
      size: 1.1
    }]
  ]);
  R.Zenith = S(G_("celestial", 0x2affd8, 0xffffff, "clock"), [
    ["halo", {
      col: 0x2affd8,
      r: 1.9,
      n: 32
    }],
    ["beam", {
      col: 0x7affee,
      h: 18
    }],
    ["fan", {
      n: 5,
      len: 3.8,
      col: 0x2affd8
    }]
  ], [
    ["sparkle", [0xffffff, 0x7affee], 52],
    ["rise", [0x2affd8], 24]
  ]);
  R.Nebula = S(G_("wave", 0xff6ad8, 0x7a3aff, "rune"), [
    ["vortex", {
      n: 90,
      col: 0xff6ad8,
      r: 3.2,
      h: 6
    }],
    ["orbit", {
      shape: "star",
      n: 8,
      r: 3.1,
      col: 0xd0a0ff,
      size: 0.22,
      y: 2.6,
      tilt: 0.55
    }],
    ["smoke", {
      n: 8,
      col: 0x7a3aff,
      r: 3.2
    }]
  ], [
    ["sparkle", [0xffffff, 0xff9ae6, 0xa080ff], 60],
    ["swirl", [0xff6ad8, 0x7a3aff], 28]
  ]);
  R.Apex = S(G_("gear", 0xff8a2a, 0xffd08a, "hex"), [
    ["fan", {
      n: 7,
      len: 3.8,
      col: 0xff8a2a
    }],
    ["gears", {
      n: 3,
      col: 0xff8a2a
    }]
  ], [
    ["burst", [0xff8a2a, 0xffd08a], 36],
    ["rise", [0xff8a2a], 26]
  ]);
  R.Pharaoh = S(G_("celestial", 0x2adcff, 0xffd070, "sun"), [
    ["wings", {
      kind: "angel",
      span: 4.4,
      col: 0x2adcff,
      col2: 0xffd070,
      y: 0,
      lift: 0.1
    }],
    ["crown", {
      n: 7,
      col: 0xffd070,
      r: 1
    }],
    ["orbit", {
      shape: "coin",
      n: 5,
      r: 2.9,
      col: 0xffd070,
      size: 0.3,
      y: 2.4
    }]
  ], [
    ["rise", [0xffd070, 0x2adcff], 40, {
      size: 0.9
    }],
    ["sparkle", [0xfff0c0], 28]
  ]);
  R.Wraith = S(G_("rune", 0x7affc8, 0x1a3a30, "web"), [
    ["wings", {
      kind: "bat",
      span: 4.4,
      col: 0x7affc8,
      col2: 0x0a1a18,
      y: 0,
      lift: 0.28
    }],
    ["smoke", {
      n: 12,
      col: 0x7affc8,
      dark: true,
      r: 3
    }]
  ], [
    ["souls", [0x7affc8, 0xffffff], 22, {
      tex: "skull",
      size: 0.8
    }],
    ["rise", [0x7affc8], 30]
  ]);
  R.Netherlord = S(G_("flame", 0xff5a1a, 0xff1a1a, "skull"), [
    ["wings", {
      kind: "bat",
      span: 5,
      col: 0xff4a10,
      col2: 0x200404,
      y: 0,
      lift: 0.28
    }],
    ["crown", {
      n: 9,
      col: 0xff5a1a,
      r: 1.3,
      h: 1.5
    }],
    ["flames", {
      n: 12,
      r: 3.3,
      h: 2.5,
      col: 0xff3a10,
      col2: 0xffb040
    }]
  ], [
    ["rise", [0xff5a1a, 0xff1a1a, 0xffb040], 60],
    ["souls", [0xff8a4a], 14, {
      tex: "skull"
    }]
  ]);

  function build(X, rec) {
    if (rec.g) MOTIF.ground(X, {
      kind: rec.g.kind,
      kind2: rec.g.kind2,
      col: rec.g.col,
      col2: rec.g.col2
    });
    for (const [name, prm] of rec.m || []) {
      try {
        if (MOTIF[name]) MOTIF[name](X, prm || {});
      } catch (e) {
        console.error("aura motif", name, e);
      }
    }
    for (const [kind, cols, n, opt] of rec.p || []) {
      try {
        addPart(X, kind, cols, n, opt);
      } catch (e) {
        console.error("aura part", kind, e);
      }
    }
  }

  function fallback(s) {
    return S(G_("celestial", C3(s.g).getHex(), 0xffffff), [
      ["halo", {
        col: C3(s.g).getHex()
      }]
    ], [
      ["sparkle", [C3(s.g).getHex(), 0xffffff], 30]
    ]);
  }
  AR.RECIPES = R;
  AR.PT = PT;
  AR.PT_TEX = PT_TEX;
  AR.addPart = addPart;
  AR.attach = function(g, s, plan, o) {
    const i = SK.indexOf(s),
      rec = R[s.n] || fallback(s),
      X = AR.mkRig(s, o, i, rec);
    build(X, rec);
    g.add(X.root);
    g.userData.aura = X;
    return X;
  };

  /* ---- pasang ke skAura: tambahkan rig di atas aura bawaan ---- */
  const skAura0 = skAura;
  skAura = function(g, s, plan, o) {
    const r = skAura0.apply(this, arguments);
    try {
      AR.attach(g, s, plan, o);
    } catch (e) {
      if (!AR.__err) {
        AR.__err = 1;
        console.error("aura", e);
      }
    }
    return r;
  };
  /* matahari gerhana bawaan diganti motif 'sun' baru */
  try {
    if (typeof skEclipseFx === "function") skEclipseFx = function() {
      return null;
    };
  } catch (e) {
    /* binding const: biarkan */ }
  AR.QSCALE = () => {
    try {
      return typeof QT !== "undefined" && QT && QT.l != null ? [1, 0.85, 0.7][QT.l] || 1 : 1; /* aura cuma satu (pemain), jadi detail tidak dipangkas sampai polos */
    } catch (e) {
      return 1;
    }
  };
})();
/* ---------- bagian 6: lapisan elit - shader api/kolom, petir, ular cahaya, komet, sayap berlapis, lubang hitam, kubah heksa ---------- */
(function() {
  "use strict";
  const AR = window.ARA;
  if (!AR || !AR.MOTIF || !AR.RECIPES || !AR.PT) return;
  const {
    T,
    PI,
    TAU,
    clamp,
    sst,
    mix,
    hsh,
    C3,
    tex,
    mkRibbon,
    mAdd,
    mNrm
  } = AR;
  const G = AR.G,
    MOTIF = AR.MOTIF,
    R = AR.RECIPES,
    PT = AR.PT;
  const Q = () => (AR.QSCALE ? AR.QSCALE() : 1);
  const cnt = (n, lo) => Math.max(lo == null ? 1 : lo, Math.round(n * Q()));
  const shG = (g) => {
    g.boundingBox = new T.Box3();
    g.boundingSphere = new T.Sphere(new T.Vector3(), 1e5);
    return g;
  };
  const mkPath = (n) => Array.from({
    length: n + 1
  }, () => [0, 0, 0]);

  /* ================= tekstur baru ================= */
  AR.tBolt = () => tex("bolt", 32, 128, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.36, "rgba(255,255,255,.8)");
    g.addColorStop(0.5, "rgba(255,255,255,1)");
    g.addColorStop(0.64, "rgba(255,255,255,.8)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = "destination-in";
    const v = x.createLinearGradient(0, 0, 0, h);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(0.07, "rgba(0,0,0,1)");
    v.addColorStop(0.93, "rgba(0,0,0,1)");
    v.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = v;
    x.fillRect(0, 0, w, h);
  });
  /* jejak komet: kepala (v=0) terang, ekor (v=1) menghilang */
  AR.tTrail = () => tex("trail", 32, 128, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.32, "rgba(255,255,255,.7)");
    g.addColorStop(0.5, "rgba(255,255,255,1)");
    g.addColorStop(0.68, "rgba(255,255,255,.7)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = "destination-in";
    const v = x.createLinearGradient(0, 0, 0, h);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(0.55, "rgba(0,0,0,.45)");
    v.addColorStop(1, "rgba(0,0,0,1)");
    x.fillStyle = v;
    x.fillRect(0, 0, w, h);
  });
  AR.tScale = () => {
    const t = tex("scale", 64, 64, (x) => {
      x.strokeStyle = "#fff";
      x.lineWidth = 3;
      x.shadowColor = "#fff";
      x.shadowBlur = 4;
      for (let r = 0; r < 2; r++)
        for (let c = -1; c < 3; c++) {
          x.beginPath();
          x.arc(c * 32 + (r ? 16 : 0), r * 32 + 16, 16, 0, PI);
          x.stroke();
        }
      x.fillStyle = "rgba(255,255,255,.16)";
      x.fillRect(0, 0, 64, 64);
    });
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(1, 9);
    return t;
  };
  AR.tCrescent = () => tex("crescent", 256, 256, (x) => {
    x.translate(128, 128);
    x.shadowColor = "#fff";
    x.shadowBlur = 16;
    const g = x.createLinearGradient(-110, 0, 110, 0);
    g.addColorStop(0, "rgba(255,255,255,.15)");
    g.addColorStop(0.7, "rgba(255,255,255,.9)");
    g.addColorStop(1, "rgba(255,255,255,1)");
    x.fillStyle = g;
    x.beginPath();
    x.arc(0, 0, 112, -2.0, 2.0, false);
    x.arc(-24.23, 0, 104.23, 1.79, -1.79, true);
    x.closePath();
    x.fill();
  });
  AR.tRune = (k) => tex("rune" + k, 64, 64, (x) => {
    x.translate(32, 32);
    x.strokeStyle = "#fff";
    x.lineWidth = 4;
    x.lineCap = "round";
    x.lineJoin = "round";
    x.shadowColor = "#fff";
    x.shadowBlur = 8;
    x.beginPath();
    x.moveTo(0, -22);
    x.lineTo(0, 22);
    const n = 2 + ((hsh(k * 3.1) * 3) | 0);
    for (let i = 0; i < n; i++) {
      const y0 = -20 + hsh(k * 7 + i) * 30,
        s = hsh(k * 5 + i * 2) > 0.5 ? 1 : -1,
        dy = (hsh(k * 9 + i) - 0.5) * 30;
      x.moveTo(0, y0);
      x.lineTo(s * (8 + hsh(k + i * 3) * 10), y0 + dy);
    }
    x.stroke();
  });
  AR.tCrack = () => tex("crack", 512, 512, (x) => {
    x.translate(256, 256);
    x.strokeStyle = "#fff";
    x.lineCap = "round";
    x.shadowColor = "#fff";
    x.shadowBlur = 10;
    for (let i = 0; i < 16; i++) {
      let a = (i / 16) * TAU + (hsh(i * 1.7) - 0.5) * 0.3,
        px = 0,
        py = 0;
      const L = 70 + hsh(i * 3.3) * 170,
        N = 7;
      for (let s = 1; s <= N; s++) {
        a += (hsh(i * 11 + s) - 0.5) * 0.55;
        const d = L / N;
        x.lineWidth = Math.max(1.2, 5 * (1 - s / N));
        x.beginPath();
        x.moveTo(px, py);
        px += Math.cos(a) * d;
        py += Math.sin(a) * d;
        x.lineTo(px, py);
        x.stroke();
      }
    }
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 90);
    g.addColorStop(0, "rgba(255,255,255,.9)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.fillRect(-256, -256, 512, 512);
  });

  /* ================= shader ================= */
  const VS = `varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying vec3 vP;
void main(){ vUv=uv; vP=position; vec4 mv=modelViewMatrix*vec4(position,1.0); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`;
  const HDR = `uniform float uT,uO,uF,uQ; uniform vec3 uA,uB; varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying vec3 vP;
float h21(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1.0,0.0)),f.x),mix(h21(i+vec2(0.0,1.0)),h21(i+vec2(1.0,1.0)),f.x),f.y); }
float fbm(vec2 p){ float a=0.5,s=0.0; for(int i=0;i<3;i++){ s+=a*vn(p); p=p*2.03+vec2(17.3,9.1); a*=0.5; } return s*1.14; }
`;
  const FR = {};
  /* kolom api/energi: noise bergulir ke atas, tepi menyala */
  FR.column = `void main(){
  float y=vUv.y, s=uT*uF;
  float n=fbm(vec2((vP.x+vP.z)*2.4+vP.z*1.3, y*3.2-s*1.6));
  float fr=pow(1.0-abs(dot(normalize(vN),normalize(vV))),1.3);
  float body=smoothstep(0.2,0.8,n+(1.0-y)*0.5-0.26);
  float a=body*smoothstep(1.0,0.5,y)*smoothstep(0.0,0.05,y)*(0.4+0.9*fr);
  vec3 c=mix(uB,uA,smoothstep(0.25,0.85,n))*(1.0+body*0.7);
  gl_FragColor=vec4(c,a*uO);
}`;
  /* cakram akresi lubang hitam */
  FR.disc = `void main(){
  vec2 p=vUv*2.0-1.0; float r=length(p); float an=atan(p.y,p.x);
  float tw=an+2.4/(r+0.12)-uT*1.3;
  float arms=0.5+0.5*sin(tw*3.0+vn(vec2(an*1.3,r*3.0-uT*0.4))*3.0);
  float ring=smoothstep(1.0,0.78,r)*smoothstep(0.14,0.34,r);
  float hot=smoothstep(0.5,0.14,r);
  float a=ring*(0.25+0.75*arms)+hot*0.9;
  vec3 c=mix(uA,uB,smoothstep(0.9,0.2,r));
  gl_FragColor=vec4(c*(1.0+hot),a*uO);
}`;
  /* gelombang kejut di tanah */
  FR.shock = `void main(){
  vec2 p=vUv*2.0-1.0; float r=length(p); if(r>1.0) discard;
  float an=atan(p.y,p.x);
  float n=vn(vec2(an*2.5+uT*0.5,uQ*4.0));
  float rr=uQ*0.96+(n-0.5)*0.07*uQ;
  float d=abs(r-rr); float w=0.04+0.05*(1.0-uQ);
  float line=smoothstep(w,0.0,d);
  float tail=exp(-(rr-r)*9.0)*step(r,rr);
  float a=(line+tail*0.35)*pow(1.0-uQ,1.4)*smoothstep(1.0,0.9,r);
  vec3 c=mix(uA,uB,clamp(line,0.0,1.0));
  gl_FragColor=vec4(c*1.2,a*uO);
}`;
  /* kubah heksagon holografik */
  FR.hex = `float hexd(vec2 p){ return max(dot(abs(p),vec2(0.5,0.866)),abs(p.x)); }
void main(){
  float an=atan(vP.z,vP.x)/6.2831853*14.0;
  vec2 p=vec2(an,vP.y*4.2); vec2 rr=vec2(1.0,1.7320508), h=rr*0.5;
  vec2 a=mod(p,rr)-h, b=mod(p-h,rr)-h; vec2 gv=dot(a,a)<dot(b,b)?a:b;
  float e=smoothstep(0.38,0.47,hexd(gv));
  float fr=pow(1.0-abs(dot(normalize(vN),normalize(vV))),2.0);
  float sc=smoothstep(0.9,1.0,sin(vP.y*7.0-uT*2.4)*0.5+0.5);
  float pulse=0.6+0.4*sin(uT*2.0+vP.y*4.0);
  float al=(fr*0.7+e*(0.14+fr*0.7)+sc*fr*0.5)*pulse;
  vec3 c=mix(uA,uB,clamp(fr+sc*0.6,0.0,1.0));
  gl_FragColor=vec4(c*1.2,al*uO);
}`;

  function shMat(frag, ca, cb, op) {
    const m = new T.ShaderMaterial({
      uniforms: {
        uT: {
          value: 0
        },
        uO: {
          value: op == null ? 1 : op
        },
        uF: {
          value: 1
        },
        uQ: {
          value: 0
        },
        uA: {
          value: C3(ca)
        },
        uB: {
          value: C3(cb)
        }
      },
      vertexShader: VS,
      fragmentShader: HDR + frag,
      transparent: true,
      depthWrite: false,
      side: 2,
      blending: T.AdditiveBlending,
    });
    m.fog = false;
    return m;
  }
  const CYLT = shG(new T.CylinderGeometry(0.42, 1, 1, 28, 1, true));
  const SPHH = shG(new T.SphereGeometry(1, 28, 18));
  const RING_G = shG(new T.RingGeometry(0.97, 1.07, 72));

  /* ================= motif: kolom api/energi ================= */
  MOTIF.pillar = function(X, p) {
    const u = X.u,
      h = X.cl(p.h, 12) * u,
      r = X.cl(p.r, 1.1) * u,
      ca = X.cl(p.col, X.c.a),
      cb = X.cl(p.col2, 0xffffff),
      g = new T.Group(),
      mats = [];
    g.position.y = X.cl(p.y, 0);
    X.add(g);
    const geo = p.taper ? CYLT : G.CYLO;
    const layers = Q() < 0.6 ? [
      [1, 1, ca, cb, 0.95]
    ] : [
      [1.7, 0.55, ca, ca, 0.5],
      [1, 1, ca, cb, 0.95],
      [0.46, 1, cb, 0xffffff, 0.9]
    ];
    layers.forEach(([k, hk, c1, c2, op], i) => {
      const m = shMat(FR.column, c1, c2, op);
      m.uniforms.uF.value = 1 + i * 0.3;
      mats.push(m);
      const me = new T.Mesh(geo, m);
      me.scale.set(r * k, h * hk, r * k);
      me.position.y = h * hk * 0.5;
      me.frustumCulled = false;
      me.renderOrder = 3 + i;
      g.add(me);
    });
    const base = X.pl(G.PLN, mAdd(AR.tGlow(), ca, 0.7), r * 5, r * 5, g);
    base.rotation.x = -PI / 2;
    base.position.y = 0.06;
    base.renderOrder = 2;
    X.on((t) => {
      for (const m of mats) m.uniforms.uT.value = t;
      base.material.opacity = 0.55 + Math.sin(t * 3.1) * 0.15;
    });
  };

  /* ================= motif: kubah heksa ================= */
  MOTIF.shell = function(X, p) {
    const r0 = X.cl(p.r, 1.9) * X.u,
      m = shMat(FR.hex, X.cl(p.col, X.c.a), X.cl(p.col2, 0xffffff), X.cl(p.op, 0.85));
    const me = new T.Mesh(SPHH, m);
    me.position.y = X.cl(p.y, X.yB);
    me.frustumCulled = false;
    me.renderOrder = 10;
    X.add(me);
    X.on((t) => {
      m.uniforms.uT.value = t;
      me.rotation.y = t * 0.25;
      const k = 1 + Math.sin(t * 2.2) * 0.025;
      me.scale.set(r0 * k, r0 * 1.12 * k, r0 * k);
    });
  };

  /* ================= motif: lubang hitam ================= */
  MOTIF.blackhole = function(X, p) {
    const g = new T.Group(),
      r = X.cl(p.r, 1.0) * X.u,
      ca = X.cl(p.col, 0xa040ff),
      cb = X.cl(p.col2, 0xffffff);
    g.position.set(0, X.cl(p.y, X.yT + 3.4 * X.u), X.cl(p.z, 0.8 * X.u));
    X.add(g);
    X.bb(g);
    const m = shMat(FR.disc, ca, cb, 1),
      disc = new T.Mesh(G.PLN, m);
    disc.scale.set(r * 5.4, r * 5.4, 1);
    disc.rotation.x = -1.1;
    disc.frustumCulled = false;
    disc.renderOrder = 6;
    g.add(disc);
    const gl = X.pl(G.PLN, mAdd(AR.tGlow(), ca, 0.55), r * 6.5, r * 6.5, g);
    gl.renderOrder = 4;
    const ring = new T.Mesh(RING_G, mAdd(null, cb, 0.95));
    ring.scale.setScalar(r * 1.12);
    ring.position.z = 0.04;
    ring.frustumCulled = false;
    ring.renderOrder = 7;
    g.add(ring);
    const core = new T.Mesh(G.CIR, new T.MeshBasicMaterial({
      color: 0x000000,
      fog: false
    }));
    core.scale.setScalar(r);
    core.position.z = 0.08;
    core.frustumCulled = false;
    core.renderOrder = 8;
    g.add(core);
    const n = cnt(30, 10),
      P = AR.mkPts(n, AR.tDot(), {});
    g.add(P);
    const c1 = C3(ca),
      c2 = C3(cb);
    X.on((t, cam, rr, camera) => {
      m.uniforms.uT.value = t;
      ring.rotation.z = t * 0.6;
      gl.material.opacity = 0.45 + Math.sin(t * 2.2) * 0.12;
      P.userData.upd(rr, camera);
      for (let i = 0; i < n; i++) {
        const q = (t * 0.3 + i / n) % 1,
          a = i * 2.4 + t * (1.0 + 3.0 * q),
          d = r * (3.3 - 2.3 * Math.pow(q, 1.2)),
          cc = i % 3 ? c1 : c2;
        P.userData.set(i, Math.cos(a) * d, Math.sin(a) * d * 0.4, 0.02, cc.r, cc.g, cc.b, Math.sin(q * PI) * 0.9, (0.1 + 0.16 * hsh(i)) * X.u * 2.4 * (1 - q * 0.6));
      }
      P.userData.dirty();
    });
  };

  /* ================= motif: petir mengitari badan ================= */
  MOTIF.arcs = function(X, p) {
    const n = cnt(X.cl(p.n, 3), 1),
      ca = X.cl(p.col, X.c.a),
      R0 = X.cl(p.r, 1.8) * X.u,
      y0 = X.cl(p.y, X.yB),
      rate = X.cl(p.rate, 3.2),
      SEG = 11,
      arr = [];
    const wg = (q) => 0.34 * X.u * (0.25 + Math.sin(q * PI) * 0.75),
      wc = (q) => 0.1 * X.u * (0.25 + Math.sin(q * PI) * 0.75);
    for (let k = 0; k < n; k++) {
      const glow = mkRibbon(SEG, mAdd(AR.tBolt(), ca, 1), 8),
        core = mkRibbon(SEG, mAdd(AR.tBolt(), 0xffffff, 1), 9);
      X.add(glow);
      X.add(core);
      arr.push({
        glow,
        core,
        pts: mkPath(SEG),
        k
      });
    }
    const A = [0, 0, 0],
      B = [0, 0, 0];
    const sph = (th, el, rr, o) => {
      const ce = Math.cos(el);
      o[0] = Math.cos(th) * ce * rr;
      o[1] = Math.max(0.12, y0 + Math.sin(el) * rr * 0.9);
      o[2] = Math.sin(th) * ce * rr;
    };
    X.on((t, cam) => arr.forEach((a) => {
      const f = t * rate + a.k * 0.37,
        ev = Math.floor(f),
        ph = f - ev,
        life = ph < 0.55 ? 1 - ph / 0.55 : 0;
      a.glow.visible = a.core.visible = life > 0.02;
      if (life <= 0.02) return;
      const s = ev * 7.31 + a.k * 13.7,
        jt = Math.floor(t * 30) * 0.17,
        amp = R0 * 0.5;
      sph(hsh(s) * TAU, (hsh(s + 1.3) - 0.3) * 1.6, R0 * (0.7 + 0.5 * hsh(s + 2.1)), A);
      sph(hsh(s + 3.7) * TAU, (hsh(s + 4.9) - 0.3) * 1.6, R0 * (0.7 + 0.5 * hsh(s + 5.3)), B);
      for (let j = 0; j <= SEG; j++) {
        const q = j / SEG,
          e = Math.sin(q * PI),
          pt = a.pts[j],
          sd = s + j * 1.91 + jt;
        pt[0] = mix(A[0], B[0], q) + (hsh(sd) - 0.5) * amp * e;
        pt[1] = mix(A[1], B[1], q) + (hsh(sd + 7.7) - 0.5) * amp * e;
        pt[2] = mix(A[2], B[2], q) + (hsh(sd + 15.1) - 0.5) * amp * e;
      }
      const fl = (0.55 + 0.45 * Math.sin(t * 90 + a.k)) * life;
      a.glow.userData.setPath(a.pts, wg, cam);
      a.core.userData.setPath(a.pts, wc, cam);
      a.glow.material.opacity = fl;
      a.core.material.opacity = Math.min(1, fl * 1.3);
    }));
  };

  /* ================= motif: ular cahaya melilit ================= */
  MOTIF.serpent = function(X, p) {
    const SEG = Q() < 0.6 ? 22 : 38,
      n = cnt(X.cl(p.n, 1), 1),
      ca = X.cl(p.col, X.c.a),
      cb = X.cl(p.col2, 0xffffff),
      R0 = X.cl(p.r, 2.4) * X.u,
      H = X.cl(p.h, 4.2) * X.u,
      spd = X.cl(p.spd, 0.9),
      dt = X.cl(p.dt, 0.075),
      pw = X.cl(p.w, 0.55),
      arr = [];
    const wf = (q) => X.u * pw * (Math.pow(1 - q, 0.8) * 0.9 + 0.05);
    for (let k = 0; k < n; k++) {
      const body = mkRibbon(SEG, mAdd(AR.tBolt(), ca, 0.85), 6),
        sc = mkRibbon(SEG, mAdd(AR.tScale(), cb, 0.55), 7);
      X.add(body);
      X.add(sc);
      const head = X.pl(G.PLN, mAdd(AR.tStar(), cb, 1), 0.95 * X.u, 0.95 * X.u);
      X.bb(head);
      head.renderOrder = 9;
      arr.push({
        body,
        sc,
        head,
        k,
        pts: mkPath(SEG)
      });
    }
    const hp = (k, tau, o) => {
      const a = tau * spd * (k % 2 ? -1 : 1) + k * 2.4,
        r = R0 * (1 + 0.18 * Math.sin(tau * 1.7 + k));
      o[0] = Math.cos(a) * r;
      o[1] = Math.max(0.15, X.yB + H * 0.3 + Math.sin(tau * 0.8 + k * 1.9) * H * 0.5);
      o[2] = Math.sin(a) * r;
    };
    X.on((t, cam) => arr.forEach((a) => {
      for (let j = 0; j <= SEG; j++) hp(a.k, t - j * dt, a.pts[j]);
      a.body.userData.setPath(a.pts, wf, cam);
      a.sc.userData.setPath(a.pts, wf, cam);
      const h0 = a.pts[0];
      a.head.position.set(h0[0], h0[1], h0[2]);
      const s = X.u * (0.9 + 0.2 * Math.sin(t * 7 + a.k));
      a.head.scale.set(s, s, 1);
    }));
  };

  /* ================= motif: komet mengorbit dengan ekor ================= */
  MOTIF.comets = function(X, p) {
    const n = cnt(X.cl(p.n, 5), 2),
      R0 = X.cl(p.r, 3) * X.u,
      ca = X.cl(p.col, X.c.a),
      cb = X.cl(p.col2, 0xffffff),
      SEG = 12,
      dt = X.cl(p.dt, 0.05),
      sp = X.cl(p.spd, 0.9),
      y0 = X.cl(p.y, X.yM + X.o.bh * 0.55),
      hw = X.cl(p.w, 0.42) * X.u,
      arr = [];
    const wf = (q) => hw * (1 - q) * 0.95 + 0.01;
    for (let k = 0; k < n; k++) {
      const rb = mkRibbon(SEG, mAdd(AR.tTrail(), k % 2 ? cb : ca, 0.95), 7);
      X.add(rb);
      const hd = X.pl(G.PLN, mAdd(AR.tStar(), cb, 1), 0.7 * X.u, 0.7 * X.u);
      X.bb(hd);
      hd.renderOrder = 9;
      arr.push({
        rb,
        hd,
        k,
        pts: mkPath(SEG)
      });
    }
    const pos = (k, t, o) => {
      const a = (k / n) * TAU + t * sp * (k % 2 ? -1 : 1),
        incl = 0.45 + 0.9 * hsh(k * 3.7),
        psi = hsh(k * 5.1) * TAU,
        r = R0 * (0.85 + 0.3 * hsh(k * 9.9)) * (1 + 0.08 * Math.sin(t * 1.6 + k));
      const cx = Math.cos(a) * r,
        cz0 = Math.sin(a) * r,
        cy = cz0 * Math.sin(incl),
        cz = cz0 * Math.cos(incl);
      o[0] = cx * Math.cos(psi) - cz * Math.sin(psi);
      o[1] = Math.max(0.15, y0 + cy * 0.6 + Math.sin(t * 1.3 + k * 2) * 0.2);
      o[2] = cx * Math.sin(psi) + cz * Math.cos(psi);
    };
    X.on((t, cam) => arr.forEach((a) => {
      for (let j = 0; j <= SEG; j++) pos(a.k, t - j * dt, a.pts[j]);
      a.rb.userData.setPath(a.pts, wf, cam);
      const h0 = a.pts[0];
      a.hd.position.set(h0[0], h0[1], h0[2]);
      const s = X.u * (0.7 + 0.2 * Math.sin(t * 8 + a.k * 2));
      a.hd.scale.set(s, s, 1);
    }));
  };

  /* ================= motif: bilah sabit melayang (efek tebasan) ================= */
  MOTIF.slashes = function(X, p) {
    const n = cnt(X.cl(p.n, 3), 1),
      R0 = X.cl(p.r, 3.1) * X.u,
      ca = X.cl(p.col, X.c.a),
      sz = X.cl(p.size, 1.9) * X.u,
      y0 = X.cl(p.y, X.yM + X.o.bh * 0.7),
      sp = X.cl(p.spd, 1.3),
      arr = [];
    for (let k = 0; k < n; k++) {
      const dir = k % 2 ? -1 : 1;
      for (let j = 0; j < 3; j++) {
        const gy = new T.Group();
        X.add(gy);
        const m = new T.Mesh(G.PLN, mAdd(AR.tCrescent(), j ? ca : 0xffffff, [0.95, 0.5, 0.25][j]));
        const s = sz * (1 - j * 0.08);
        m.scale.set(s, s, 1);
        m.position.x = R0;
        m.rotation.set(0, dir * (PI / 2), dir * (0.35 + 0.2 * k));
        m.frustumCulled = false;
        m.renderOrder = 7 - j;
        gy.add(m);
        arr.push([gy, k, j, dir]);
      }
    }
    X.on((t) => arr.forEach(([gy, k, j, dir]) => {
      gy.rotation.y = t * sp * dir + (k / n) * TAU - j * 0.22 * dir;
      gy.position.y = y0 + Math.sin(t * 1.7 + k * 2) * 0.35 + k * 0.4 - 0.4;
    }));
  };

  /* ================= motif: rune melayang naik ================= */
  MOTIF.runes = function(X, p) {
    const n = cnt(X.cl(p.n, 9), 4),
      R0 = X.cl(p.r, 2.8) * X.u,
      H = X.cl(p.h, 5) * X.u,
      ca = X.cl(p.col, X.c.a),
      arr = [];
    for (let k = 0; k < n; k++) {
      const m = X.pl(G.PLN, mAdd(AR.tRune(k % 6), k % 3 ? ca : 0xffffff, 0), 0.7 * X.u, 0.7 * X.u);
      X.bb(m);
      m.renderOrder = 8;
      arr.push([m, k]);
    }
    X.on((t) => arr.forEach(([m, k]) => {
      const q = (t * 0.13 + k / n) % 1,
        a = k * 2.4 + t * 0.6 + q * 2,
        r = R0 * (1 + 0.15 * Math.sin(t + k * 3)),
        s = 0.62 * X.u * (0.8 + 0.4 * Math.sin(t * 3 + k));
      m.position.set(Math.cos(a) * r, 0.3 + q * H, Math.sin(a) * r);
      m.scale.set(s, s, 1);
      m.material.opacity = Math.sin(q * PI) * 0.9;
    }));
  };

  /* ================= motif: cincin ukiran naik dari tanah ================= */
  MOTIF.risers = function(X, p) {
    const n = cnt(X.cl(p.n, 4), 2),
      r = X.cl(p.r, 2.6) * X.u,
      H = X.cl(p.h, 5) * X.u,
      ca = X.cl(p.col, X.c.a),
      kind = p.kind || "celestial",
      arr = [];
    for (let k = 0; k < n; k++) {
      const m = X.pl(G.PLN, mAdd(AR.ringTex(kind), k % 2 ? 0xffffff : ca, 0), r * 2, r * 2);
      m.rotation.x = -PI / 2;
      m.renderOrder = 3;
      arr.push([m, k]);
    }
    X.on((t) => arr.forEach(([m, k]) => {
      const q = (t * 0.3 + k / n) % 1,
        sc = r * (1 - 0.45 * q);
      m.position.y = 0.12 + q * H;
      m.scale.set(sc * 2, sc * 2, 1);
      m.rotation.z = t * 0.8 * (k % 2 ? 1 : -1);
      m.material.opacity = Math.sin(q * PI) * 0.75;
    }));
  };

  /* ================= motif: gelombang kejut + retakan tanah ================= */
  MOTIF.shock = function(X, p) {
    const n = cnt(X.cl(p.n, 3), 1),
      r = X.cl(p.r, 5.4) * X.u,
      ca = X.cl(p.col, X.c.a),
      cb = X.cl(p.col2, 0xffffff),
      per = X.cl(p.per, 2.6),
      rings = [];
    for (let k = 0; k < n; k++) {
      const m = shMat(FR.shock, ca, cb, 1),
        me = new T.Mesh(G.PLN, m);
      me.scale.set(r * 2, r * 2, 1);
      me.rotation.x = -PI / 2;
      me.position.y = 0.08 + k * 0.004;
      me.frustumCulled = false;
      me.renderOrder = 2;
      X.add(me);
      rings.push([m, k]);
    }
    const crack = X.pl(G.PLN, mAdd(AR.tCrack(), ca, 0), r * 1.1, r * 1.1);
    crack.rotation.x = -PI / 2;
    crack.position.y = 0.09;
    crack.renderOrder = 3;
    X.on((t) => {
      for (const [m, k] of rings) {
        m.uniforms.uT.value = t;
        m.uniforms.uQ.value = (t / per + k / n) % 1;
      }
      const f = t / per,
        ph = f - Math.floor(f);
      crack.material.opacity = Math.pow(1 - ph, 2) * 0.85;
      crack.rotation.z = Math.floor(f) * 1.3;
    });
  };

  /* ================= motif: meteor jatuh menghantam tanah ================= */
  MOTIF.meteors = function(X, p) {
    const n = cnt(X.cl(p.n, 4), 2),
      SEG = 10,
      R0 = X.cl(p.r, 3.6) * X.u,
      H = X.cl(p.h, 9) * X.u,
      per = X.cl(p.per, 2.1),
      ca = X.cl(p.col, X.c.a),
      cb = X.cl(p.col2, 0xffffff),
      hw = X.cl(p.w, 0.5) * X.u,
      arr = [];
    const wf = (q) => hw * (1 - q) * 0.95 + 0.01,
      S = [0, 0, 0],
      E = [0, 0, 0];
    for (let k = 0; k < n; k++) {
      const rb = mkRibbon(SEG, mAdd(AR.tTrail(), ca, 1), 8);
      X.add(rb);
      const hd = X.pl(G.PLN, mAdd(AR.tStar(), cb, 1), 0.9 * X.u, 0.9 * X.u);
      X.bb(hd);
      hd.renderOrder = 9;
      const fl = X.pl(G.PLN, mAdd(AR.tGlow(), ca, 0), 1, 1);
      fl.rotation.x = -PI / 2;
      fl.position.y = 0.1;
      fl.renderOrder = 5;
      arr.push({
        rb,
        hd,
        fl,
        k,
        pts: mkPath(SEG)
      });
    }
    X.on((t, cam) => arr.forEach((a) => {
      const f = t / per + a.k / n,
        ev = Math.floor(f),
        ph = f - ev,
        s0 = ev * 5.17 + a.k * 11.3;
      E[0] = Math.cos(hsh(s0) * TAU) * R0 * (0.35 + 0.75 * hsh(s0 + 1));
      E[1] = 0.1;
      E[2] = Math.sin(hsh(s0) * TAU) * R0 * (0.35 + 0.75 * hsh(s0 + 1));
      S[0] = E[0] + (hsh(s0 + 2) - 0.5) * H * 0.9;
      S[1] = H;
      S[2] = E[2] + (hsh(s0 + 3) - 0.5) * H * 0.9;
      if (ph < 0.75) {
        const fp = ph / 0.75;
        for (let j = 0; j <= SEG; j++) {
          const sj = Math.max(0, fp - j * 0.045),
            pt = a.pts[j];
          pt[0] = mix(S[0], E[0], sj);
          pt[1] = mix(S[1], E[1], sj);
          pt[2] = mix(S[2], E[2], sj);
        }
        a.rb.visible = true;
        a.rb.userData.setPath(a.pts, wf, cam);
        a.hd.visible = true;
        const h0 = a.pts[0];
        a.hd.position.set(h0[0], h0[1], h0[2]);
        const sc = X.u * 0.9;
        a.hd.scale.set(sc, sc, 1);
        a.fl.visible = false;
      } else {
        const q = (ph - 0.75) / 0.25;
        a.rb.visible = false;
        a.hd.visible = false;
        a.fl.visible = true;
        a.fl.position.x = E[0];
        a.fl.position.z = E[2];
        const sc = X.u * (1 + q * 3.4);
        a.fl.scale.set(sc, sc, 1);
        a.fl.material.opacity = (1 - q) * 0.9;
      }
    }));
  };

  /* ================= motif: sayap berlapis (3 lapis: utama, bayangan besar, sayap bawah) ================= */
  MOTIF.wingsX = function(X, p) {
    const o = X.o,
      span = X.cl(p.span, 4.4) * X.u,
      col = X.cl(p.col, X.c.a),
      col2 = X.cl(p.col2, 0xffffff),
      T0 = AR.wingTex(p.kind || "angel"),
      flap = X.cl(p.flap, 1),
      y0 = X.cl(p.y, o.Y + o.bh * 0.85),
      lift0 = X.cl(p.lift, -0.05),
      sw0 = X.cl(p.sweep, -0.3),
      ws = [];
    const layers = [{
        s: 1,
        a: 1,
        dl: 0,
        ds: 0,
        ph: 0,
        dy: 0,
        z: 0.15,
        main: 1
      },
      {
        s: 1.4,
        a: 0.36,
        dl: 0.2,
        ds: -0.42,
        ph: 0.8,
        dy: 0.1,
        z: 0.1
      },
      {
        s: 0.64,
        a: 0.6,
        dl: -0.62,
        ds: 0.28,
        ph: 1.6,
        dy: -0.35,
        z: 0.2
      },
    ].slice(0, Q() < 0.6 ? 2 : 3);
    for (const L of layers)
      for (const sd of [-1, 1]) {
        const piv = new T.Group();
        piv.position.set(sd * o.bw * 0.34, y0 + o.bh * L.dy, o.bd * (L.main ? X.cl(p.z, L.z) : L.z));
        X.add(piv);
        const hold = new T.Group();
        piv.add(hold);
        hold.scale.x = sd;
        const sp = span * L.s,
          back = X.pl(AR.WGEO, mAdd(T0, col, 0.32 * L.a), sp * 1.1, sp * 1.12, hold);
        back.position.z = -0.04;
        back.renderOrder = 3;
        if (L.main) {
          const front = X.pl(AR.WGEO, (p.add ? mAdd : mNrm)(T0, col2 == 0xffffff ? C3(col).lerp(C3(0xffffff), 0.3) : col2, 1), sp, sp, hold);
          front.renderOrder = 4;
          if (!p.add) {
            const tint = X.pl(AR.WGEO, mAdd(T0, col, 0.22), sp, sp, hold);
            tint.position.z = 0.02;
            tint.renderOrder = 5;
          }
          const rim = X.pl(AR.WGEO, mAdd(T0, 0xffffff, 0.2), sp * 1.03, sp * 1.03, hold);
          rim.position.z = 0.04;
          rim.renderOrder = 6;
        } else {
          const gh = X.pl(AR.WGEO, mAdd(T0, C3(col).lerp(C3(col2), 0.4), 0.8 * L.a), sp, sp, hold);
          gh.renderOrder = 4;
        }
        ws.push([piv, sd, L]);
      }
    X.on((t) => {
      for (const [piv, sd, L] of ws) {
        const f = Math.sin(t * 1.6 * flap + 0.5 + L.ph) * 0.12 * flap;
        piv.rotation.z = sd * (lift0 + L.dl + f);
        piv.rotation.y = sd * (sw0 + L.ds + Math.sin(t * 1.6 * flap + L.ph) * 0.08 * flap);
      }
    });
  };

  /* ================= preset partikel baru ================= */
  PT.ember = {
    tex: "dot",
    n: 54,
    f: (i, t, X) => {
      const q = (t * (0.25 + 0.35 * hsh(i * 3)) + hsh(i * 7.7)) % 1,
        a = hsh(i * 4.1) * TAU + q * 1.5 + Math.sin(t + i) * 0.3,
        r = (0.3 + hsh(i * 2.3) * 0.9) * 2.6 * X.u * (1 - q * 0.4);
      return [Math.cos(a) * r + Math.sin(t * 2 + i) * 0.2, q * (X.yT + 4 * X.u), Math.sin(a) * r, Math.sin(q * PI) * (0.6 + 0.4 * Math.sin(t * 14 + i * 5)), (0.08 + 0.12 * hsh(i * 6.1)) * X.u * 2.4 * (1 - q * 0.6)];
    }
  };
  PT.spiral = {
    tex: "star",
    n: 34,
    f: (i, t, X) => {
      const q = (t * 0.22 + i / 34) % 1,
        a = q * TAU * 3 + (i % 2) * PI + t * 1.1,
        r = (2.4 - q * 0.9) * X.u;
      return [Math.cos(a) * r, q * (X.yT + 4 * X.u), Math.sin(a) * r, Math.sin(q * PI), (0.2 + 0.25 * hsh(i)) * X.u * 2.2];
    }
  };
  PT.motes = {
    tex: "dot",
    n: 30,
    f: (i, t, X) => {
      const a = hsh(i * 3.1) * TAU + t * 0.12 * (i % 2 ? 1 : -1),
        r = (0.8 + hsh(i * 2.2) * 1.4) * 2.4 * X.u,
        y = X.yM * 0.5 + 0.4 + hsh(i * 5.7) * (X.yT + 2.6 * X.u) + Math.sin(t * 0.8 + i) * 0.25;
      return [Math.cos(a) * r, y, Math.sin(a) * r, 0.35 + 0.65 * Math.max(0, Math.sin(t * 1.4 + i * 2.3)), (0.12 + 0.18 * hsh(i * 8)) * X.u * 2.2];
    }
  };
  PT.ash = {
    tex: "dot",
    n: 28,
    f: (i, t, X) => {
      const q = (t * (0.07 + 0.06 * hsh(i * 3)) + hsh(i * 7.7)) % 1,
        a = hsh(i * 4.1) * TAU,
        r = (0.3 + hsh(i * 2.3) * 1.2) * 3.2 * X.u;
      return [Math.cos(a) * r + Math.sin(t * 0.9 + i) * 0.4, (1 - q) * (X.yT + 5 * X.u), Math.sin(a) * r, Math.sin(q * PI) * 0.8, (0.2 + 0.25 * hsh(i * 6.1)) * X.u * 2.4];
    }
  };
  PT.spark = {
    tex: "star",
    n: 36,
    f: (i, t, X) => {
      const grp = i % 4,
        ph = (t * 0.9 + grp / 4) % 1,
        a = hsh(i * 2.9) * TAU,
        sp = (1.2 + hsh(i * 7) * 2.4) * X.u;
      return [Math.cos(a) * ph * sp, X.yM + ph * (1 - ph) * 3.2 * X.u * hsh(i * 3.3) + 0.2, Math.sin(a) * ph * sp, (1 - ph) * (1 - ph), (0.14 + 0.22 * hsh(i * 3)) * X.u * 2.2];
    }
  };

  /* ================= peningkatan resep: arketipe elemen ================= */
  const pick = (v, a) => a[v % a.length];
  const ARCH = {
    fire: {
      b: (a, c) => [
        ["pillar", {
          col: a,
          col2: c,
          h: 13,
          r: 1.15,
          taper: 1
        }],
        ["shock", {
          col: a,
          col2: c,
          n: 3
        }]
      ],
      o: (a, c) => [
        ["meteors", {
          col: a,
          col2: c,
          n: 3
        }],
        ["serpent", {
          col: a,
          col2: c,
          r: 2.6,
          h: 3.8
        }],
        ["risers", {
          col: a,
          kind: "flame",
          n: 4,
          h: 5
        }]
      ],
      p: (a, c) => [
        ["ember", [a, c, 0xffffff], 54]
      ]
    },
    ice: {
      b: (a, c) => [
        ["shell", {
          col: a,
          col2: c,
          r: 2.0
        }],
        ["shock", {
          col: a,
          col2: 0xffffff,
          n: 2
        }]
      ],
      o: (a, c) => [
        ["comets", {
          col: a,
          col2: 0xffffff,
          n: 5
        }],
        ["meteors", {
          col: a,
          col2: 0xffffff,
          n: 3
        }],
        ["risers", {
          col: a,
          kind: "frost",
          n: 4,
          h: 5
        }]
      ],
      p: (a, c) => [
        ["spiral", [a, 0xffffff], 34],
        ["motes", [0xffffff, a], 26]
      ]
    },
    volt: {
      b: (a, c) => [
        ["arcs", {
          col: a,
          n: 4,
          r: 2
        }],
        ["shock", {
          col: a,
          col2: 0xffffff,
          n: 3,
          per: 1.8
        }]
      ],
      o: (a, c) => [
        ["comets", {
          col: a,
          col2: 0xffffff,
          n: 5,
          spd: 1.4
        }],
        ["pillar", {
          col: a,
          col2: 0xffffff,
          h: 18,
          r: 0.55
        }],
        ["meteors", {
          col: a,
          col2: 0xffffff,
          n: 4,
          per: 1.5
        }]
      ],
      p: (a, c) => [
        ["spark", [a, 0xffffff], 36]
      ]
    },
    nature: {
      b: (a, c) => [
        ["serpent", {
          col: a,
          col2: c,
          r: 2.6,
          h: 3.8
        }],
        ["risers", {
          col: a,
          kind: "leaf",
          n: 4,
          h: 5
        }]
      ],
      o: (a, c) => [
        ["pillar", {
          col: a,
          col2: c,
          h: 9,
          r: 1.2,
          taper: 1
        }],
        ["comets", {
          col: a,
          col2: c,
          n: 5
        }],
        ["shock", {
          col: a,
          col2: c,
          n: 2
        }]
      ],
      p: (a, c) => [
        ["motes", [a, c, 0xffffff], 34]
      ]
    },
    void: {
      b: (a, c) => [
        ["blackhole", {
          col: a,
          col2: c,
          r: 0.95,
          y: 5.2
        }],
        ["runes", {
          col: a,
          n: 9
        }]
      ],
      o: (a, c) => [
        ["serpent", {
          col: a,
          col2: c,
          r: 2.7,
          h: 4.4
        }],
        ["shock", {
          col: a,
          col2: c,
          n: 3
        }],
        ["arcs", {
          col: a,
          n: 3,
          r: 2.1
        }]
      ],
      p: (a, c) => [
        ["ash", [a, 0x101018], 30, {
          normal: true
        }],
        ["spiral", [a, c], 26]
      ]
    },
    holy: {
      b: (a, c) => [
        ["pillar", {
          col: a,
          col2: 0xffffff,
          h: 20,
          r: 0.7
        }],
        ["risers", {
          col: a,
          kind: "celestial",
          n: 4,
          h: 5
        }]
      ],
      o: (a, c) => [
        ["WINGS", {
          kind: "angel",
          span: 5,
          col: a,
          col2: c
        }],
        ["runes", {
          col: a,
          n: 10
        }],
        ["comets", {
          col: a,
          col2: 0xffffff,
          n: 5
        }]
      ],
      p: (a, c) => [
        ["motes", [a, 0xffffff], 34],
        ["spiral", [a, 0xffffff], 22]
      ]
    },
    gem: {
      b: (a, c) => [
        ["shell", {
          col: a,
          col2: c,
          r: 1.9
        }],
        ["comets", {
          col: a,
          col2: c,
          n: 5
        }]
      ],
      o: (a, c) => [
        ["risers", {
          col: a,
          kind: "crystal",
          n: 4,
          h: 5
        }],
        ["shock", {
          col: a,
          col2: c,
          n: 3
        }],
        ["slashes", {
          col: a,
          n: 3
        }]
      ],
      p: (a, c) => [
        ["spiral", [a, c, 0xffffff], 34]
      ]
    },
    metal: {
      b: (a, c) => [
        ["slashes", {
          col: a,
          n: 3
        }],
        ["risers", {
          col: a,
          kind: "gear",
          n: 3,
          h: 4
        }]
      ],
      o: (a, c) => [
        ["arcs", {
          col: a,
          n: 3,
          r: 2.2
        }],
        ["shell", {
          col: a,
          col2: c,
          r: 2.0
        }],
        ["comets", {
          col: a,
          col2: c,
          n: 5
        }]
      ],
      p: (a, c) => [
        ["spark", [a, c, 0xffffff], 32]
      ]
    },
  };
  const ARCH_OF = {};
  const reg = (k, names) => names.split(" ").forEach((n) => (ARCH_OF[n] = k));
  reg("fire", "Rustfang Solar Magma Ember Blaze Netherlord Apex Sandstorm");
  reg("ice", "Cryo Glacier Tundra Frostbite Cobalt");
  reg("volt", "Voltra Plasma Neon Thunder Copperline");
  reg("nature", "Verdant Mossback Jade Toxin Venom Hydra Coral");
  reg("void", "Obsidian Onyx Void Phantom Wraith Midnight Nebula Crimson");
  reg("holy", "Aurum Ivory Zenith Pharaoh Rosegold Citrine");
  reg("gem", "Amethyst Ruby Sapphire Emerald Quartz");
  reg("metal", "Scrapper Steelweave Titan Omega");
  const archByHue = (hex) => {
    const hsl = {};
    C3(hex).getHSL(hsl);
    const h = hsl.h;
    if (hsl.s < 0.18) return hsl.l > 0.5 ? "holy" : "metal";
    if (h < 0.05 || h > 0.95) return "fire";
    if (h < 0.13) return "fire";
    if (h < 0.2) return "holy";
    if (h < 0.45) return "nature";
    if (h < 0.7) return "ice";
    if (h < 0.85) return "void";
    return "gem";
  };
  const strHash = (s) => {
    let h = 7;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i) * (i + 1)) % 9973;
    return h;
  };

  /* peningkatan khusus 11 skin utama */
  const HERO = {
    Celestial: {
      m: [
        ["runes", {
          col: 0xffe39a,
          n: 10
        }],
        ["risers", {
          col: 0xffd870,
          kind: "celestial",
          n: 4,
          h: 5
        }],
        ["comets", {
          col: 0xffe39a,
          col2: 0xffffff,
          n: 5,
          r: 3.0
        }],
        ["shock", {
          col: 0xffc83a,
          col2: 0xfff2c0,
          n: 3
        }]
      ],
      p: [
        ["spiral", [0xffe39a, 0xffffff], 30]
      ]
    },
    Lotus: {
      m: [
        ["pillar", {
          col: 0xff4fc8,
          col2: 0xffd0f4,
          h: 9,
          r: 1.0,
          taper: 1
        }],
        ["risers", {
          col: 0xff7ad8,
          kind: "petal",
          n: 4,
          h: 4
        }],
        ["serpent", {
          col: 0xff7ad8,
          col2: 0xffd0f4,
          r: 2.6,
          h: 3.4
        }],
        ["shock", {
          col: 0xff7ad8,
          col2: 0xffd0f4,
          n: 2
        }]
      ],
      p: [
        ["motes", [0xffd0f4, 0xff7ad8], 30]
      ]
    },
    Eclipse: {
      m: [
        ["pillar", {
          col: 0xff4a10,
          col2: 0xffb040,
          h: 14,
          r: 1.3,
          taper: 1
        }],
        ["meteors", {
          col: 0xff5a10,
          col2: 0xffd080,
          n: 4
        }],
        ["shock", {
          col: 0xff5a10,
          col2: 0xffd080,
          n: 3
        }],
        ["arcs", {
          col: 0xffb040,
          n: 2,
          r: 2.2
        }]
      ],
      p: [
        ["ember", [0xff7a20, 0xffd080, 0xffffff], 50]
      ]
    },
    Unbound: {
      m: [
        ["shell", {
          col: 0xcfe0ff,
          col2: 0xffffff,
          r: 2.1
        }],
        ["arcs", {
          col: 0xcfe0ff,
          n: 3
        }],
        ["comets", {
          col: 0xffffff,
          col2: 0xcfe0ff,
          n: 5
        }],
        ["shock", {
          col: 0xffffff,
          col2: 0xcfe0ff,
          n: 3
        }]
      ],
      p: [
        ["spark", [0xffffff, 0xcfe0ff], 30]
      ]
    },
    Chronos: {
      m: [
        ["risers", {
          col: 0xb46aff,
          kind: "clock",
          n: 3,
          h: 5
        }],
        ["runes", {
          col: 0xffd070,
          n: 9
        }],
        ["serpent", {
          col: 0xb46aff,
          col2: 0xffd070,
          r: 2.9,
          h: 4.2
        }],
        ["shock", {
          col: 0xffd070,
          col2: 0xb46aff,
          n: 3
        }]
      ],
      p: [
        ["spiral", [0xffd070, 0xb46aff], 30]
      ]
    },
    Unwritten: {
      m: [
        ["serpent", {
          col: 0xffffff,
          col2: 0x9aa0b0,
          r: 2.5,
          h: 4,
          n: 2
        }],
        ["runes", {
          col: 0xffffff,
          n: 10
        }],
        ["shock", {
          col: 0xffffff,
          col2: 0x9aa0b0,
          n: 2
        }],
        ["blackhole", {
          col: 0xffffff,
          col2: 0x9aa0b0,
          r: 0.9,
          y: 5.4
        }]
      ],
      p: [
        ["ash", [0x101018, 0x20202a], 26, {
          normal: true
        }]
      ]
    },
    Jester: {
      m: [
        ["comets", {
          col: 0xffcf3d,
          col2: 0xb870ff,
          n: 6
        }],
        ["risers", {
          col: 0xa05aff,
          kind: "suit",
          n: 3,
          h: 4
        }],
        ["shock", {
          col: 0xff5a9a,
          col2: 0x3ad8d0,
          n: 3
        }],
        ["arcs", {
          col: 0x3ad8d0,
          n: 2
        }]
      ],
      p: [
        ["spark", [0xffcf3d, 0xb870ff, 0x3ad8d0, 0xff5a9a], 30]
      ]
    },
    Joker: {
      m: [
        ["arcs", {
          col: 0x7dff3a,
          n: 4,
          r: 2
        }],
        ["serpent", {
          col: 0x7dff3a,
          col2: 0xb060ff,
          r: 2.6,
          h: 4
        }],
        ["pillar", {
          col: 0x7dff3a,
          col2: 0xb060ff,
          h: 11,
          r: 1.2,
          taper: 1
        }],
        ["shock", {
          col: 0x7dff3a,
          col2: 0xb060ff,
          n: 3
        }]
      ],
      p: [
        ["spark", [0x7dff3a, 0xb060ff], 30]
      ]
    },
    Badut: {
      m: [
        ["comets", {
          col: 0xff3a5a,
          col2: 0xffe23a,
          n: 6
        }],
        ["risers", {
          col: 0xffe23a,
          kind: "circus",
          n: 3,
          h: 4
        }],
        ["shock", {
          col: 0xff3a5a,
          col2: 0x3ad0ff,
          n: 3
        }],
        ["meteors", {
          col: 0xffe23a,
          col2: 0xff3a5a,
          n: 3
        }]
      ],
      p: [
        ["spark", [0xff3a5a, 0xffe23a, 0x3ad0ff, 0x7aff5a], 34]
      ]
    },
    Valkyrie: {
      m: [
        ["slashes", {
          col: 0x7ad8ff,
          n: 3
        }],
        ["pillar", {
          col: 0x7ad8ff,
          col2: 0xffe6a0,
          h: 20,
          r: 0.6
        }],
        ["meteors", {
          col: 0xffe6a0,
          col2: 0xffffff,
          n: 4
        }],
        ["risers", {
          col: 0xffd870,
          kind: "celestial",
          n: 3,
          h: 5
        }],
        ["shock", {
          col: 0x7ad8ff,
          col2: 0xffe6a0,
          n: 3
        }]
      ],
      p: [
        ["spiral", [0xffffff, 0xffe6a0, 0x7ad8ff], 30]
      ]
    },
    Reaper: {
      m: [
        ["serpent", {
          col: 0x55ffb0,
          col2: 0xb8ffe0,
          r: 2.6,
          h: 4.6
        }],
        ["slashes", {
          col: 0x55ffb0,
          n: 2,
          r: 2.8
        }],
        ["shock", {
          col: 0x55ffb0,
          col2: 0xb8ffe0,
          n: 3
        }],
        ["blackhole", {
          col: 0x55ffb0,
          col2: 0xb8ffe0,
          r: 0.9,
          y: 5.4
        }]
      ],
      p: [
        ["ash", [0x55ffb0, 0x0a1a14], 26, {
          normal: true
        }]
      ]
    },
    Tempest: {
      m: [
        ["arcs", {
          col: 0x9fe8ff,
          n: 5,
          r: 2.6,
          rate: 4.4
        }],
        ["meteors", {
          col: 0x9fe8ff,
          col2: 0xffffff,
          n: 4
        }],
        ["shell", {
          col: 0x9fe8ff,
          col2: 0xffffff,
          r: 2.3,
          op: 0.55
        }],
        ["shock", {
          col: 0x9fe8ff,
          col2: 0xffffff,
          n: 3
        }]
      ],
      p: [
        ["spark", [0x9fe8ff, 0xffffff], 34]
      ]
    },
  };
  const HEAVY = {
    shell: 1,
    blackhole: 1,
    meteors: 1,
    serpent: 1
  };

  /* ================= motif baru: ciri khas per skin (menggantikan resep yang terlalu mirip) ================= */
  const mSol = AR.mSol,
    lerpC = AR.lerpC;
  const bbPl = (X, geo, mat, sx, sy, par) => {
    const m = X.pl(geo, mat, sx, sy, par);
    X.bb(m);
    return m;
  };
  const RS = (g, m, p) => ({
    g,
    m,
    p
  });
  const GK = (kind, col, col2, kind2) => ({
    kind,
    col,
    col2,
    kind2
  });

  /* pusaran api berputar naik (Blaze) */
  MOTIF.tornado = function(X, p) {
    const n = cnt(X.cl(p.n, 24), 10),
      H = X.cl(p.h, 7.5) * X.u,
      R0 = X.cl(p.r, 2.3) * X.u,
      ca = X.cl(p.col, X.c.a),
      cb = X.cl(p.col2, 0xffffff),
      arr = [];
    for (let k = 0; k < n; k++) {
      const f = bbPl(X, G.PLN_UP, mAdd(AR.tFlame(), k % 3 ? ca : cb, 0.8), 1, 1, X.root);
      f.renderOrder = 6;
      arr.push(f);
    }
    X.on((t) => arr.forEach((f, k) => {
      const q = (k / n + t * 0.18) % 1,
        a = q * TAU * 3 + t * 2.4 + (k % 2) * PI,
        r = R0 * (1 - q * 0.55) * (0.88 + 0.12 * Math.sin(t * 3 + k)),
        s2 = (1 - q * 0.6) * X.u * (1.2 + 0.4 * Math.sin(t * 7 + k));
      f.position.set(Math.cos(a) * r, q * H, Math.sin(a) * r);
      f.scale.set(s2 * 0.9, s2 * 1.6, 1);
      f.material.opacity = 0.85 * Math.sin(q * PI);
    }));
  };
  /* cakram sinar matahari di belakang badan */
  MOTIF.rays = function(X, p) {
    const r = X.cl(p.r, 4.2) * X.u,
      ca = X.cl(p.col, X.c.a),
      y = X.cl(p.y, X.yM + X.o.bh * 1.1);
    const a = bbPl(X, G.PLN, mAdd(AR.tRays(X.cl(p.n, 14)), ca, 0.8), r * 2, r * 2, X.root),
      b = bbPl(X, G.PLN, mAdd(AR.tGlow(), 0xffffff, 0.5), r * 1.1, r * 1.1, X.root);
    a.position.set(0, y, -0.5 * X.u);
    b.position.set(0, y, -0.45 * X.u);
    a.renderOrder = 2;
    b.renderOrder = 3;
    X.on((t) => {
      a.rotation.z = t * 0.25 * X.cl(p.spin, 1);
      a.material.opacity = 0.65 + Math.sin(t * 2.3) * 0.15;
      b.material.opacity = 0.4 + Math.sin(t * 3.1) * 0.15;
    });
  };
  /* sepasang tanduk iblis melengkung dengan ujung menyala (Netherlord) */
  MOTIF.horns = function(X, p) {
    const w = X.cl(p.w, 0.36) * X.u,
      h = X.cl(p.h, 2.3) * X.u,
      ca = X.cl(p.col, X.c.a),
      ticks = [];
    for (const sd of [-1, 1]) {
      const g = new T.Group();
      g.position.set(sd * 0.55 * X.u, X.yT + 0.15 * X.u, 0.1 * X.u);
      g.rotation.z = -sd * 0.28;
      X.add(g);
      const m = new T.Mesh(G.THORN, mSol(0x1a0508, ca, 0.28, 0.7, 0.3));
      m.scale.set(sd * w, h, w);
      m.position.y = h / 2;
      m.frustumCulled = false;
      g.add(m);
      const ring = new T.Mesh(G.TOR, mSol(0x3a0a10, ca, 0.6, 0.6, 0.3));
      ring.scale.set(w * 1.5, w * 1.5, w * 1.5);
      ring.rotation.x = PI / 2;
      ring.position.y = h * 0.12;
      g.add(ring);
      const tip = X.pl(G.PLN, mAdd(AR.tGlow(), ca, 0.9), w * 6, w * 6, g);
      X.bb(tip);
      tip.position.set(sd * 3 * w, h, 0);
      ticks.push(tip);
    }
    X.on((t) => ticks.forEach((m, k) => {
      m.material.opacity = 0.65 + 0.3 * Math.sin(t * 4 + k * 2);
    }));
  };
  /* api hitam berinti merah */
  MOTIF.darkflames = function(X, p) {
    const n = cnt(X.cl(p.n, 12), 6),
      R0 = X.cl(p.r, 3.1) * X.u,
      h = X.cl(p.h, 2.8) * X.u,
      ca = X.cl(p.col, 0xff2a10),
      cd = X.cl(p.dark, 0x12000a),
      arr = [];
    for (let k = 0; k < n; k++) {
      const d = bbPl(X, G.PLN_UP, mNrm(AR.tFlame(), cd, 0.92), 1, 1, X.root),
        f = bbPl(X, G.PLN_UP, mAdd(AR.tFlame(), ca, 0.9), 1, 1, X.root);
      d.renderOrder = 5;
      f.renderOrder = 6;
      arr.push([d, f, k]);
    }
    X.on((t) => arr.forEach(([d, f, k]) => {
      const a = (k / n) * TAU - t * 0.3,
        q = 0.75 + Math.sin(t * 5 + k * 2.1) * 0.25,
        hh = h * (0.8 + 0.5 * hsh(k)) * q,
        x = Math.cos(a) * R0,
        z = Math.sin(a) * R0;
      d.position.set(x, 0.1, z);
      f.position.set(x, 0.1, z);
      d.scale.set(h * 0.62 * q, hh * 1.1, 1);
      f.scale.set(h * 0.34 * q, hh * 0.78, 1);
    }));
  };
  /* retakan lava di tanah */
  MOTIF.cracks = function(X, p) {
    const r = X.cl(p.r, 4.2) * X.u,
      ca = X.cl(p.col, X.c.a),
      g = new T.Group();
    g.position.y = 0.09;
    X.add(g);
    const a = X.pl(G.PLN, mAdd(AR.tCrack(), ca, 0.9), r * 2, r * 2, g),
      b = X.pl(G.PLN, mAdd(AR.tCrack(), 0xffd070, 0.5), r * 1.3, r * 1.3, g);
    a.rotation.x = b.rotation.x = -PI / 2;
    b.rotation.z = 1.1;
    a.renderOrder = 2;
    b.renderOrder = 3;
    X.on((t) => {
      a.material.opacity = 0.7 + Math.sin(t * 2.4) * 0.25;
      b.material.opacity = 0.35 + Math.sin(t * 3.7 + 1) * 0.2;
    });
  };
  /* kawanan kelelawar mengitari badan */
  const tBat = () => tex("bat2", 128, 64, (x) => {
    x.fillStyle = "#fff";
    x.beginPath();
    x.moveTo(64, 20);
    x.quadraticCurveTo(84, 6, 120, 14);
    x.quadraticCurveTo(108, 26, 112, 40);
    x.quadraticCurveTo(96, 34, 90, 46);
    x.quadraticCurveTo(78, 36, 64, 52);
    x.quadraticCurveTo(50, 36, 38, 46);
    x.quadraticCurveTo(32, 34, 16, 40);
    x.quadraticCurveTo(20, 26, 8, 14);
    x.quadraticCurveTo(44, 6, 64, 20);
    x.fill();
    x.beginPath();
    x.moveTo(58, 22);
    x.lineTo(54, 8);
    x.lineTo(64, 16);
    x.lineTo(74, 8);
    x.lineTo(70, 22);
    x.fill();
  });
  MOTIF.bats = function(X, p) {
    const n = cnt(X.cl(p.n, 8), 4),
      R0 = X.cl(p.r, 3) * X.u,
      ca = X.cl(p.col, X.c.a),
      arr = [];
    for (let k = 0; k < n; k++) {
      const m = bbPl(X, G.PLN, mAdd(tBat(), ca, 0.9), 1, 1, X.root);
      m.renderOrder = 6;
      arr.push(m);
    }
    X.on((t) => arr.forEach((m, k) => {
      const a = (k / n) * TAU + t * (0.5 + 0.15 * (k % 3)) * (k % 2 ? 1 : -1),
        r = R0 * (0.7 + 0.4 * hsh(k * 3.1)),
        fl = Math.sin(t * 11 + k * 1.7),
        s2 = X.u * 0.95;
      m.position.set(Math.cos(a) * r, X.yM + (1 + 2.6 * hsh(k * 5.3)) * X.u + Math.sin(t * 1.4 + k) * 0.4, Math.sin(a) * r);
      m.scale.set(s2 * (1.6 + 0.5 * fl), s2 * (0.9 - 0.2 * fl), 1);
    }));
  };
  /* kain tipis melayang dari bahu (Phantom) */
  MOTIF.veil = function(X, p) {
    const n = cnt(X.cl(p.n, 4), 2),
      L = X.cl(p.len, 4.2) * X.u,
      ca = X.cl(p.col, X.c.a),
      SEG = 14,
      arr = [];
    for (let k = 0; k < n; k++) {
      const rb = mkRibbon(SEG, mAdd(AR.tTrail(), ca, 0.55), 4);
      X.add(rb);
      arr.push({
        rb,
        k,
        pts: Array.from({
          length: SEG + 1
        }, () => [0, 0, 0])
      });
    }
    const wf = (q) => X.u * 1.5 * (0.25 + Math.sin(q * PI) * 0.75);
    X.on((t, cam) => arr.forEach((a) => {
      const sd = a.k % 2 ? 1 : -1,
        y0 = X.yT - 0.1 * X.u * a.k,
        ph = a.k * 1.7;
      for (let j = 0; j <= SEG; j++) {
        const q = j / SEG,
          pt = a.pts[j];
        pt[0] = sd * (0.5 + q * 1.6 + 0.1 * a.k) * X.u + Math.sin(t * 1.4 + q * 5 + ph) * 0.35 * q * X.u;
        pt[1] = y0 - q * L * 0.65 + Math.sin(t * 1.1 + ph) * 0.2;
        pt[2] = -0.3 * X.u - q * 1.4 * X.u + Math.cos(t * 1.6 + q * 4 + ph) * 0.4 * q * X.u;
      }
      a.rb.userData.setPath(a.pts, wf, cam);
    }));
  };
  /* gerombolan kristal geode (Amethyst) */
  MOTIF.cluster = function(X, p) {
    const n = cnt(X.cl(p.n, 14), 7),
      R0 = X.cl(p.r, 2.9) * X.u,
      ca = X.cl(p.col, X.c.a),
      arr = [];
    for (let k = 0; k < n; k++) {
      const g = new T.Group(),
        inner = k >= n * 0.6,
        a = (k / n) * TAU + hsh(k) * 0.5,
        r = R0 * (inner ? 0.45 : 1) * (0.8 + 0.3 * hsh(k * 3)),
        h = (0.9 + 1.5 * hsh(k * 7.3)) * X.u * (inner ? 1.25 : 1);
      X.add(g);
      const m = new T.Mesh(G.CRYSTAL, mSol(lerpC(ca, 0xffffff, 0.22 * (k % 3)), ca, 0.85, 0.15, 0.12));
      m.scale.set(0.32 * X.u, h, 0.32 * X.u);
      m.position.y = h * 0.42;
      m.frustumCulled = false;
      g.add(m);
      g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      g.rotation.set(Math.sin(a) * (inner ? 0.2 : 0.55), hsh(k) * 3, -Math.cos(a) * (inner ? 0.2 : 0.55));
      arr.push([m, k]);
    }
    const core = X.pl(G.PLN, mAdd(AR.tGlow(), ca, 0.6), R0 * 2.4, R0 * 2.4);
    core.rotation.x = -PI / 2;
    core.position.y = 0.12;
    X.on((t) => {
      arr.forEach(([m, k]) => {
        m.material.emissiveIntensity = 0.5 + 0.45 * Math.sin(t * 2.2 + k * 1.1);
      });
      core.material.opacity = 0.45 + 0.2 * Math.sin(t * 2);
    });
  };
  /* pecahan kaca obsidian mengorbit (Obsidian) */
  MOTIF.shardring = function(X, p) {
    const n = cnt(X.cl(p.n, 8), 4),
      R0 = X.cl(p.r, 2.9) * X.u,
      ca = X.cl(p.col, X.c.a),
      arr = [];
    for (let k = 0; k < n; k++) {
      const m = new T.Mesh(G.CRYSTAL, mSol(0x0a0612, ca, 0.5 + 0.3 * (k % 2), 0.9, 0.1));
      m.scale.set(0.22 * X.u, (1.2 + 0.8 * hsh(k * 2.7)) * X.u, 0.16 * X.u);
      m.frustumCulled = false;
      X.add(m);
      arr.push([m, k]);
    }
    X.on((t) => arr.forEach(([m, k]) => {
      const a = (k / n) * TAU + t * 0.45,
        rr = R0 * (1 + 0.08 * Math.sin(t * 1.3 + k));
      m.position.set(Math.cos(a) * rr, X.yM + (1.2 + 1.8 * ((k % 3) / 2)) * X.u + Math.sin(t * 1.5 + k * 1.3) * 0.3, Math.sin(a) * rr);
      m.rotation.set(0.35 * Math.sin(t + k), -a, 0.9 + 0.2 * Math.sin(t * 1.7 + k));
    }));
  };
  /* permata prisma berputar di atas kepala (Emerald) */
  MOTIF.prism = function(X, p) {
    const r = X.cl(p.r, 0.95) * X.u,
      ca = X.cl(p.col, X.c.a),
      y = X.cl(p.y, X.yT + 2.8 * X.u),
      g = new T.Group();
    g.position.y = y;
    X.add(g);
    const gem = new T.Mesh(G.OCT, mSol(ca, ca, 0.9, 0.2, 0.08));
    gem.scale.set(r * 0.7, r * 1.15, r * 0.7);
    gem.frustumCulled = false;
    g.add(gem);
    const wire = new T.Mesh(G.OCT, mAdd(null, 0xffffff, 0.3));
    wire.material.wireframe = true;
    wire.scale.set(r * 0.82, r * 1.34, r * 0.82);
    wire.frustumCulled = false;
    g.add(wire);
    const rays = X.pl(G.PLN, mAdd(AR.tRays(12), ca, 0.7), r * 6, r * 6, g),
      glow = X.pl(G.PLN, mAdd(AR.tGlow(), ca, 0.8), r * 4, r * 4, g);
    X.bb(rays);
    X.bb(glow);
    X.on((t) => {
      gem.rotation.y = t * 1.1;
      wire.rotation.y = -t * 0.8;
      g.position.y = y + Math.sin(t * 1.6) * 0.15 * X.u;
      rays.rotation.z = t * 0.3;
    });
  };
  /* cincin neon melebar naik + batang equalizer (Neon) */
  MOTIF.rings = function(X, p) {
    const n = cnt(X.cl(p.n, 5), 3),
      ca = X.cl(p.col, X.c.a),
      cb = X.cl(p.col2, 0xffffff),
      arr = [];
    for (let k = 0; k < n; k++) {
      const m = new T.Mesh(G.TOR, mAdd(null, k % 2 ? ca : cb, 0.9));
      m.rotation.x = PI / 2;
      m.frustumCulled = false;
      X.add(m);
      arr.push([m, k]);
    }
    X.on((t) => arr.forEach(([m, k]) => {
      const q = (t * 0.35 + k / n) % 1,
        s2 = X.u * (1.6 + 1.4 * Math.sin(q * PI));
      m.position.y = q * (X.yT + 3 * X.u);
      m.scale.set(s2, s2, s2 * 2.2);
      m.material.opacity = Math.sin(q * PI) * 0.9;
    }));
  };
  MOTIF.bars = function(X, p) {
    const n = cnt(X.cl(p.n, 18), 8),
      R0 = X.cl(p.r, 3.2) * X.u,
      ca = X.cl(p.col, X.c.a),
      cb = X.cl(p.col2, 0xffffff),
      arr = [];
    for (let k = 0; k < n; k++) {
      const m = new T.Mesh(G.BOX, mSol(0x08040f, k % 2 ? ca : cb, 1.2, 0.3, 0.3));
      m.frustumCulled = false;
      X.add(m);
      const a = (k / n) * TAU;
      m.position.set(Math.cos(a) * R0, 0, Math.sin(a) * R0);
      m.rotation.y = -a;
      arr.push([m, k]);
    }
    X.on((t) => arr.forEach(([m, k]) => {
      const h = (0.4 + 1.6 * Math.abs(Math.sin(t * 3.2 + k * 0.9) * Math.sin(t * 1.3 + k * 0.4))) * X.u;
      m.scale.set(0.2 * X.u, h, 0.2 * X.u);
      m.position.y = h / 2 + 0.1;
    }));
  };

  /* resep baru: tiap skin kembar diberi siluet, ground, dan palet yang jelas berbeda */
  Object.assign(R, {
    Blaze: RS(GK("flame", 0xffc02a, 0xff6a10, "sun"), [
      ["wings", {
        kind: "flame",
        span: 4.8,
        col: 0xff8a1a,
        col2: 0xffe08a,
        add: true,
        y: 0,
        lift: 0.25
      }],
      ["tornado", {
        n: 24,
        h: 7.5,
        r: 2.3,
        col: 0xff6a12,
        col2: 0xffe89a
      }],
      ["rays", {
        r: 4.4,
        col: 0xffb02a,
        n: 16
      }]
    ], [
      ["rise", [0xffd02a, 0xff8a1a, 0xffffff], 50],
      ["burst", [0xffe08a], 24]
    ]),
    Netherlord: RS(GK("skull", 0xff1a24, 0x3a0010, "rune2"), [
      ["horns", {
        col: 0xff2a1a
      }],
      ["darkflames", {
        n: 12,
        r: 3.3,
        h: 2.8,
        col: 0xff2a10
      }],
      ["cracks", {
        r: 4.4,
        col: 0xff3a10
      }]
    ], [
      ["souls", [0xff5a3a, 0xffffff], 16, {
        tex: "skull",
        size: 0.6
      }],
      ["ash", [0xff3a1a, 0x120006], 30, {
        normal: true
      }]
    ]),
    Obsidian: RS(GK("rune", 0x9a5aff, 0x1a0a30, "crystal"), [
      ["shardring", {
        n: 9,
        r: 3,
        col: 0x9a5aff
      }],
      ["smoke", {
        n: 10,
        col: 0x4a2a80,
        dark: true,
        r: 3
      }]
    ], [
      ["sparkle", [0xe0c8ff, 0xffffff], 30],
      ["ash", [0x9a5aff, 0x101018], 26, {
        normal: true
      }]
    ]),
    Amethyst: RS(GK("crystal", 0xd8a0ff, 0x8a40d0), [
      ["cluster", {
        n: 14,
        r: 2.9,
        col: 0xb070ff
      }],
      ["orbit", {
        shape: "gem",
        n: 7,
        r: 3,
        col: 0xe8c0ff,
        size: 0.22,
        y: 2.6
      }]
    ], [
      ["sparkle", [0xf0d8ff, 0xffffff], 42],
      ["rise", [0xb070ff], 22]
    ]),
    Emerald: RS(GK("leaf", 0x3dff8a, 0xc0ffd8, "crystal"), [
      ["prism", {
        col: 0x2ae070
      }],
      ["crystals", {
        n: 8,
        col: 0x2ae070,
        r: 3.3
      }],
      ["halo", {
        col: 0x8affb8,
        r: 1.2,
        n: 16
      }]
    ], [
      ["sparkle", [0xd8ffe8, 0xffffff], 40],
      ["rise", [0x3dff8a], 22]
    ]),
    Quartz: RS(GK("petal", 0xff9ad8, 0xffe0f4, "crystal"), [
      ["fan", {
        n: 7,
        len: 4,
        col: 0xffb0e0
      }],
      ["rays", {
        r: 3.4,
        col: 0xff9ad8,
        n: 12,
        y: 3
      }]
    ], [
      ["sparkle", [0xffffff, 0xffc8ee], 46],
      ["fall", [0xffc8ee], 18, {
        tex: "star",
        size: 0.7
      }]
    ]),
    Crimson: RS(GK("rune", 0xff5468, 0xffa0a8, "web"), [
      ["wings", {
        kind: "bat",
        span: 4.6,
        col: 0xff3a4e,
        col2: 0x300008,
        add: false,
        y: 0,
        lift: 0.3
      }],
      ["slashes", {
        col: 0xff3a4e,
        n: 3
      }]
    ], [
      ["rise", [0xff5468, 0x8a0018], 44],
      ["souls", [0xff8a98], 14]
    ]),
    Phantom: RS(GK("wave", 0x9bf0e0, 0xeafff8, "rune"), [
      ["veil", {
        n: 4,
        col: 0x9bf0e0
      }],
      ["smoke", {
        n: 10,
        col: 0x9bf0e0,
        r: 3
      }]
    ], [
      ["souls", [0x9bf0e0, 0xffffff], 20, {
        tex: "skull",
        size: 0.8
      }],
      ["rise", [0x9bf0e0], 30]
    ]),
    Wraith: RS(GK("web", 0x7affc8, 0x1a3a30, "rune"), [
      ["bats", {
        n: 9,
        col: 0x7affc8,
        r: 3
      }],
      ["smoke", {
        n: 12,
        col: 0x7affc8,
        dark: true,
        r: 3
      }]
    ], [
      ["souls", [0x7affc8, 0xffffff], 22, {
        tex: "skull",
        size: 0.8
      }],
      ["rise", [0x7affc8], 30]
    ]),
    Neon: RS(GK("circuit", 0xff2ee6, 0x00f5ff), [
      ["rings", {
        n: 5,
        col: 0xff2ee6,
        col2: 0x00f5ff
      }],
      ["bars", {
        n: 18,
        r: 3.2,
        col: 0xff2ee6,
        col2: 0x00f5ff
      }]
    ], [
      ["sparkle", [0xff2ee6, 0x00f5ff, 0xffffff], 46],
      ["burst", [0x00f5ff, 0xff2ee6], 30]
    ]),
    Jade: RS(GK("hex", 0x9dffd8, 0x2aa87a, "leaf"), [
      ["gyro", {
        n: 2,
        r: 2.7,
        col: 0x6affc0
      }],
      ["orbit", {
        shape: "coin",
        n: 6,
        r: 3,
        col: 0x6affc0,
        size: 0.34,
        y: 2.3
      }],
      ["halo", {
        col: 0x9dffd8,
        r: 1.3,
        n: 18
      }]
    ], [
      ["sparkle", [0xeafff6, 0x9dffd8], 40],
      ["rise", [0x9dffd8], 26]
    ]),
  });
  Object.assign(HERO, {
    Blaze: {
      m: [
        ["meteors", {
          col: 0xffb030,
          col2: 0xffffff,
          n: 4
        }],
        ["shock", {
          col: 0xffb030,
          col2: 0xfff0a0,
          n: 3
        }]
      ],
      p: [
        ["ember", [0xffd02a, 0xff7a1a, 0xffffff], 50]
      ]
    },
    Netherlord: {
      m: [
        ["shock", {
          col: 0xff2a1a,
          col2: 0x400010,
          n: 3
        }],
        ["blackhole", {
          col: 0xff2a1a,
          col2: 0x200008,
          r: 0.9,
          y: 5.6
        }]
      ],
      p: []
    },
    Obsidian: {
      m: [
        ["blackhole", {
          col: 0x9a5aff,
          col2: 0x1a0a30,
          r: 0.8,
          y: 5.2
        }]
      ],
      p: []
    },
    Amethyst: {
      m: [
        ["pillar", {
          col: 0xb070ff,
          col2: 0xffffff,
          h: 10,
          r: 0.8,
          taper: 1
        }]
      ],
      p: [
        ["spiral", [0xe8c0ff, 0xffffff], 26]
      ]
    },
    Emerald: {
      m: [
        ["shell", {
          col: 0x2ae070,
          col2: 0xc0ffd8,
          r: 1.9
        }]
      ],
      p: [
        ["motes", [0x8affb8, 0xffffff], 26]
      ]
    },
    Quartz: {
      m: [
        ["slashes", {
          col: 0xffc8ee,
          n: 3
        }]
      ],
      p: []
    },
    Crimson: {
      m: [
        ["shock", {
          col: 0xff3a4e,
          col2: 0x300008,
          n: 3
        }]
      ],
      p: []
    },
    Phantom: {
      m: [
        ["runes", {
          col: 0x9bf0e0,
          n: 8
        }]
      ],
      p: []
    },
    Wraith: {
      m: [
        ["arcs", {
          col: 0x7affc8,
          n: 3,
          r: 2.2
        }]
      ],
      p: []
    },
    Neon: {
      m: [
        ["comets", {
          col: 0xff2ee6,
          col2: 0x00f5ff,
          n: 5,
          spd: 1.3
        }]
      ],
      p: [
        ["spark", [0xff2ee6, 0x00f5ff], 34]
      ]
    },
    Jade: {
      m: [
        ["risers", {
          col: 0x6affc0,
          kind: "leaf",
          n: 3,
          h: 4
        }]
      ],
      p: []
    },
  });

  function elevate(rec, name, lite) {
    if (rec.__e) return rec;
    rec.__e = 1;
    rec.m = (rec.m || []).map(([n, pr]) => (n === "wings" ? ["wingsX", pr] : [n, pr]));
    rec.p = rec.p || [];
    const hero = HERO[name];
    if (hero) {
      rec.m = rec.m.concat(lite ? hero.m.filter(([n]) => !HEAVY[n]) : hero.m);
      rec.p = rec.p.concat(hero.p || []);
      return rec;
    }
    const a = rec.g ? rec.g.col : 0xffffff,
      c = rec.g && rec.g.col2 != null ? rec.g.col2 : 0xffffff,
      ar = ARCH[ARCH_OF[name] || archByHue(a)],
      v = Math.floor(hsh(strHash(name || "x")) * 3) % 3;
    const hasWings = rec.m.some(([n]) => n === "wingsX");
    let base = ar.b(a, c),
      opt = pick(v, ar.o(a, c));
    if (opt[0] === "WINGS") opt = hasWings ? ["runes", {
      col: a,
      n: 10
    }] : ["wingsX", opt[1]];
    if (lite) base = base.filter(([n]) => !HEAVY[n]);
    rec.m = rec.m.concat(base, lite ? [] : [opt]);
    rec.p = rec.p.concat(ar.p(a, c));
    return rec;
  }

  /* skin yang belum punya resep otomatis dibuatkan dari warna dasarnya */
  const attach0 = AR.attach;
  AR.attach = function(g, s, plan, o) {
    try {
      const nm = s && s.n;
      let rec = R[nm];
      if (!rec) {
        const a = C3(s.g).getHex(),
          b = C3(s.c).getHex();
        rec = R[nm] = {
          g: {
            kind: "celestial",
            col: a,
            col2: b,
            kind2: "rune"
          },
          m: [
            ["halo", {
              col: a
            }]
          ],
          p: [
            ["sparkle", [a, 0xffffff], 34]
          ]
        };
      }
      elevate(rec, nm, false); /* selalu detail penuh */
    } catch (e) {
      console.error("aura elevate", e);
    }
    return attach0.apply(this, arguments);
  };
  AR.elevate = elevate;
})();
/* ---------- bagian 5: kit badan (zirah + hiasan khas) dan mekar aura saat bangkit ---------- */
(function() {
  "use strict";
  const AR = window.ARA;
  if (!AR || typeof skBody !== "function" || typeof SKU === "undefined" || typeof skMerge !== "function") return;
  const T = AR.T,
    PI = Math.PI;
  const U = SKU;

  /* tiap entri: [geo, x, y, z, sx, sy, sz, rx, ry, rz] */
  const sp = (p, d, l, r) => skSpike(p, d, l, r);

  function ring(list, geo, n, R, y, z, sx, sy, sz, tiltOut) {
    for (let k = 0; k < n; k++) {
      const a = (k / n) * PI * 2;
      list.push([geo, Math.cos(a) * R, y + Math.sin(a) * R * 0, z + Math.sin(a) * R, sx, sy, sz, Math.sin(a) * (tiltOut || 0), 0, -Math.cos(a) * (tiltOut || 0)]);
    }
  }

  /* kit umum: bahu berlapis, punggung bergerigi, mahkota kepala kecil */
  function generic(o, th) {
    const {
      bw,
      bh,
      bd,
      H,
      Y,
      hz
    } = o, B = {
      sh: [],
      tr: [],
      gl: [],
      dk: [],
      hd: []
    }, A = {
      sh: [],
      tr: [],
      gl: [],
      dk: []
    };
    for (const x of [-1, 1]) {
      B.tr.push([U.D, x * bw * 0.92, Y + bh * 0.62, -bd * 0.18, bw * 0.38, bh * 0.3, bd * 0.34, 0, 0, x * 0.18]);
      B.sh.push([U.D, x * bw * 1.0, Y + bh * 0.78, -bd * 0.18, bw * 0.28, bh * 0.22, bd * 0.26, 0, 0, x * 0.26]);
      B.gl.push([U.O, x * bw * 1.12, Y + bh * 0.78, -bd * 0.18, bw * 0.08, bw * 0.11, bw * 0.08]);
      B.tr.push(sp([x * bw * 1.0, Y + bh * 0.8, -bd * 0.1], [x * 0.9, 0.55, 0.45], bw * 0.95, bw * 0.1));
    }
    /* punggung bergerigi di atas badan */
    for (let k = 0; k < 5; k++) {
      const z = -bd * 0.45 + k * bd * 0.28,
        h = bh * (0.55 - Math.abs(k - 2) * 0.1);
      B.tr.push(sp([0, Y + bh * 0.82, z], [0, 1, 0.45], h, bw * 0.12));
    }
    for (const x of [-1, 0, 1]) B.gl.push(sp([x * H * 0.28, Y + 0.04 + H * 0.78, hz - H * 0.1], [x * 0.35, 1, -0.55], H * (x ? 0.6 : 0.8), H * 0.09));
    return {
      body: B,
      abd: A
    };
  }

  const KIT = {};
  KIT.Jester = (o) => {
    const {
      bw,
      bh,
      bd,
      H,
      Y,
      hz
    } = o, B = {
      sh: [],
      tr: [],
      gl: [],
      dk: [],
      hd: []
    };
    const y0 = Y + 0.04 + H * 0.82;
    const prongs = [
      [-1, 0.35],
      [0, 0.15],
      [1, 0.35]
    ];
    for (const [x, sw] of prongs) {
      const L = H * (x ? 1.7 : 2.1);
      B[x ? "sh" : "tr"].push(sp([x * H * 0.25, y0, hz + H * 0.05], [x * 0.85, 1.0, 0.55 + sw], L, H * 0.3));
      B.tr.push([U.T, x * H * 0.25, y0 + H * 0.05, hz + H * 0.05, H * 0.34, H * 0.34, H * 0.34, PI / 2, 0, 0]);
      const dx = x * 0.85,
        dy = 1.0,
        dz = 0.55 + sw,
        ln = Math.hypot(dx, dy, dz);
      B.gl.push([U.S, x * H * 0.25 + (dx / ln) * L, y0 + (dy / ln) * L, hz + H * 0.05 + (dz / ln) * L, H * 0.2, H * 0.2, H * 0.2]);
    }
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * PI * 2;
      B[k % 2 ? "tr" : "sh"].push([U.O, Math.cos(a) * H * 0.95, Y + 0.04 - H * 0.2, hz + H * 0.7 + Math.sin(a) * H * 0.95, H * 0.2, H * 0.32, H * 0.2, 0, a, 0]);
    }
    return {
      body: B
    };
  };
  KIT.Joker = (o) => {
    const {
      bw,
      bh,
      bd,
      H,
      Y,
      hz
    } = o, B = {
      sh: [],
      tr: [],
      gl: [],
      dk: [],
      hd: []
    };
    for (let k = 0; k < 7; k++) {
      const x = (k - 3) * H * 0.2;
      B.gl.push(sp([x, Y + 0.04 + H * 0.8, hz + H * 0.15], [x * 0.9, 1, 0.9 + Math.abs(k - 3) * 0.1], H * (1.5 - Math.abs(k - 3) * 0.12), H * 0.15));
    }
    B.tr.push([U.O, -H * 0.5, Y + 0.04 - H * 0.35, hz + H * 0.95, H * 0.5, H * 0.3, H * 0.2, 0, 0, 0.25]);
    B.tr.push([U.O, H * 0.5, Y + 0.04 - H * 0.35, hz + H * 0.95, H * 0.5, H * 0.3, H * 0.2, 0, 0, -0.25]);
    B.gl.push([U.S, 0, Y + 0.04 - H * 0.35, hz + H * 0.95, H * 0.18, H * 0.18, H * 0.18]);
    for (let k = -3; k <= 3; k++) B.hd.push([U.B, k * H * 0.13, Y + 0.04 - H * 0.28, hz - H * 0.78 + Math.abs(k) * H * 0.03, H * 0.08, H * 0.2, H * 0.06]);
    return {
      body: B
    };
  };
  KIT.Badut = (o) => {
    const {
      bw,
      bh,
      bd,
      H,
      Y,
      hz
    } = o, B = {
      sh: [],
      tr: [],
      gl: [],
      dk: [],
      hd: []
    }, A = {
      sh: [],
      tr: [],
      gl: [],
      dk: []
    };
    B.sh.push([U.S, 0, Y + 0.04, hz - H * 0.95, H * 0.34, H * 0.34, H * 0.34]);
    B.gl.push([U.S, -H * 0.1, Y + 0.04 + H * 0.1, hz - H * 1.18, H * 0.08, H * 0.08, H * 0.08]);
    for (const x of [-1, 1])
      for (let k = 0; k < 4; k++) B.gl.push([U.S, x * (H * 0.95 + k * H * 0.12), Y + 0.04 + H * 0.4 + k * H * 0.22, hz + H * 0.2, H * 0.36, H * 0.36, H * 0.36]);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * PI * 2;
      B.tr.push([U.S, Math.cos(a) * H * 1.0, Y + 0.04 - H * 0.25, hz + H * 0.75 + Math.sin(a) * H * 1.0, H * 0.26, H * 0.26, H * 0.26]);
    }
    for (let k = 0; k < 3; k++) B.gl.push([U.S, 0, Y + bh * 0.92, -bd * 0.2 + k * bd * 0.4, bw * 0.16, bw * 0.16, bw * 0.16]);
    return {
      body: B,
      abd: A
    };
  };
  KIT.Celestial = (o) => {
    const {
      bw,
      bh,
      bd,
      H,
      Y,
      hz
    } = o, B = {
      sh: [],
      tr: [],
      gl: [],
      dk: [],
      hd: []
    };
    for (const x of [-1, 1])
      for (let k = 0; k < 3; k++) B.tr.push(sp([x * bw * 0.9, Y + bh * 0.7 + k * 0.1, bd * 0.0 + k * bd * 0.12], [x * 1.0, 0.7 - k * 0.25, 0.8], bw * (1.7 - k * 0.3), bw * 0.14));
    B.gl.push([U.T, 0, Y + 0.04 + H * 0.2, hz - H * 0.88, H * 0.5, H * 0.5, H * 0.5]);
    return {
      body: B
    };
  };
  KIT.Lotus = (o) => {
    const {
      bw,
      bh,
      bd,
      H,
      Y,
      hz,
      ay
    } = o, B = {
      sh: [],
      tr: [],
      gl: [],
      dk: [],
      hd: []
    };
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * PI * 2;
      B.tr.push(sp([Math.cos(a) * bw * 0.45, Y + bh * 0.85, Math.sin(a) * bd * 0.45], [Math.cos(a) * 0.8, 1, Math.sin(a) * 0.8], bh * 1.2, bw * 0.2));
    }
    B.gl.push([U.S, 0, Y + bh * 0.9, 0, bw * 0.22, bw * 0.22, bw * 0.22]);
    return {
      body: B
    };
  };
  KIT.Chronos = (o) => {
    const {
      bw,
      bh,
      bd,
      H,
      Y,
      hz
    } = o, B = {
      sh: [],
      tr: [],
      gl: [],
      dk: [],
      hd: []
    };
    B.gl.push([U.T, 0, Y + bh * 0.95, -bd * 0.1, bw * 0.62, bw * 0.62, bw * 0.62, PI / 2, 0, 0]);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * PI * 2;
      B.tr.push([U.B, Math.cos(a) * bw * 0.52, Y + bh * 0.98, -bd * 0.1 + Math.sin(a) * bw * 0.52, bw * 0.05, bw * 0.06, bw * (k % 3 ? 0.1 : 0.2), 0, -a, 0]);
    }
    for (const x of [-1, 1]) B.tr.push(sp([x * bw * 0.9, Y + bh * 0.7, -bd * 0.2], [x * 1.1, 0.6, 0.2], bw * 1.4, bw * 0.12));
    return {
      body: B
    };
  };
  KIT.Unbound = (o) => {
    const {
      bw,
      bh,
      bd,
      H,
      Y,
      hz
    } = o, B = {
      sh: [],
      tr: [],
      gl: [],
      dk: [],
      hd: []
    };
    for (const z of [-bd * 0.5, -bd * 0.05, bd * 0.4]) {
      B.tr.push([U.T, 0, Y + bh * 0.1, z, bw * 1.12, bh * 0.9, bw * 1.12, 0, 0, 0]);
    }
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * PI * 2;
      B.gl.push([U.O, Math.cos(a) * bw * 1.0, Y + bh * 0.1 + Math.sin(a) * bh * 0.9, -bd * 0.05, bw * 0.08, bw * 0.12, bw * 0.08]);
    }
    return {
      body: B
    };
  };
  KIT.Unwritten = (o) => {
    const {
      bw,
      bh,
      bd,
      H,
      Y,
      hz
    } = o, B = {
      sh: [],
      tr: [],
      gl: [],
      dk: [],
      hd: []
    };
    for (let k = 0; k < 7; k++) B.dk.push(sp([(k - 3) * bw * 0.22, Y + bh * 0.85, bd * 0.1], [(k - 3) * 0.18, 1, 0.9], bh * (1.8 - Math.abs(k - 3) * 0.2), bw * 0.07));
    B.gl.push([U.S, 0, Y + 0.04 + H * 0.2, hz - H * 0.9, H * 0.16, H * 0.16, H * 0.16]);
    return {
      body: B
    };
  };
  KIT.Valkyrie = (o) => {
    const {
      bw,
      bh,
      bd,
      H,
      Y,
      hz
    } = o, B = {
      sh: [],
      tr: [],
      gl: [],
      dk: [],
      hd: []
    };
    for (const x of [-1, 1]) {
      B.tr.push(sp([x * H * 0.55, Y + 0.04 + H * 0.45, hz + H * 0.1], [x * 0.8, 0.9, 1.0], H * 2.0, H * 0.14));
      B.tr.push(sp([x * H * 0.55, Y + 0.04 + H * 0.35, hz + H * 0.2], [x * 0.9, 0.4, 1.0], H * 1.5, H * 0.12));
    }
    B.gl.push(sp([0, Y + 0.04 + H * 0.85, hz - H * 0.1], [0, 1, 0.2], H * 1.0, H * 0.12));
    return {
      body: B
    };
  };
  KIT.Reaper = (o) => {
    const {
      bw,
      bh,
      bd,
      H,
      Y,
      hz
    } = o, B = {
      sh: [],
      tr: [],
      gl: [],
      dk: [],
      hd: []
    };
    B.dk.push([U.D, 0, Y + 0.04 - H * 0.2, hz + H * 0.35, H * 1.18, H * 1.3, H * 1.25]);
    B.dk.push(sp([0, Y + 0.04 + H * 0.9, hz + H * 0.6], [0, 0.55, 1], H * 1.4, H * 0.5));
    for (const x of [-1, 1]) B.gl.push([U.S, x * H * 0.32, Y + 0.04 + H * 0.12, hz - H * 0.78, H * 0.12, H * 0.12, H * 0.12]);
    for (const x of [-1, 1])
      for (let k = 0; k < 4; k++) B.tr.push(sp([x * bw * 0.85, Y + bh * 0.55, -bd * 0.5 + k * bd * 0.32], [x * 1, -0.35, 0], bw * 0.85, bw * 0.07));
    return {
      body: B
    };
  };
  KIT.Tempest = (o) => {
    const {
      bw,
      bh,
      bd,
      H,
      Y,
      hz
    } = o, B = {
      sh: [],
      tr: [],
      gl: [],
      dk: [],
      hd: []
    };
    for (const x of [-1, 1]) {
      B.tr.push(sp([x * bw * 0.5, Y + bh * 0.8, bd * 0.2], [x * 0.4, 1, 0.5], bh * 2.1, bw * 0.09));
      B.gl.push([U.S, x * bw * 0.5 + x * 0.4 * bh * 0.8, Y + bh * 0.8 + bh * 1.8, bd * 0.2 + 0.5 * bh * 0.8, bw * 0.13, bw * 0.13, bw * 0.13]);
    }
    B.tr.push([U.B, 0, Y + bh * 1.0, bd * 0.35, bw * 0.06, bh * 0.9, bd * 0.7]);
    return {
      body: B
    };
  };

  const done = new WeakSet();
  const skBody0 = skBody;
  skBody = function(s, lo, o) {
    const r = skBody0.apply(this, arguments);
    if (lo || !r || !r.c || done.has(r.c)) return r;
    done.add(r.c);
    try {
      const kit = (KIT[s.n] || ((oo) => ({
          body: {},
          abd: {}
        })))(o),
        gen = generic(o);
      for (const part of ["body", "abd"]) {
        const target = r.c[part];
        for (const src of [gen[part], (kit && kit[part]) || {}])
          for (const k in src)
            if (src[k].length) target.push([k, skMerge(src[k])]);
      }
    } catch (e) {
      console.error("body kit", s.n, e);
    }
    return r;
  };

  AR.bloom = function(X, d) {
    X.bloomT = AR.nowS();
    X.bloomD = d || 2.2;
  };
  const wrapRise = (n) => {
    const f0 = window[n];
    if (typeof f0 != "function") return;
    window[n] = function() {
      const r = f0.apply(this, arguments);
      try {
        if (r !== false && P && P.g && P.g.userData.aura) AR.bloom(P.g.userData.aura, 2.6);
      } catch (e) {}
      return r;
    };
  };
  wrapRise("arLobby");
  wrapRise("arDeath");
})();
(function() {
  try {
    if (window.ARA && typeof setSkin === "function" && typeof S !== "undefined" && P && P.g) setSkin(S.eq);
  } catch (e) {
    console.error("aura reload", e);
  }
})();