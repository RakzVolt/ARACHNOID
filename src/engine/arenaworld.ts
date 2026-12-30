// @ts-nocheck
/* =====================================================================
   DUNIA ARENA "ELYSIUM" (skala besar)
   Lembah air toska: panggung rune, pulau batu, tebing menara dengan candi
   dan air terjun, pohon raksasa berkanopi datar, pegunungan runcing, awan.
   Semua geometri prosedural; benda berulang memakai instancing.
   ===================================================================== */
window.ARENA_BUILD = function (ROOT, seed, mirror) {
  "use strict";
  const WY = -0.6; /* tinggi permukaan air */
  let s0 = seed | 0;
  const rnd = () => {
    s0 = (s0 + 0x6d2b79f5) | 0;
    let t = Math.imul(s0 ^ (s0 >>> 15), 1 | s0);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const RN = (a, b) => a + rnd() * (b - a), pick = (a) => a[(rnd() * a.length) | 0];
  const TAU = Math.PI * 2, C = (h) => new T.Color(h), V3 = (x, y, z) => new T.Vector3(x, y, z);
  const low = GFX.i === 2 || QT.l >= 1;
  const G = new T.Group();
  ROOT.add(G);
  const anim = [];

  /* ---------- alat instancing ---------- */
  const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P3 = new T.Vector3(), S3 = new T.Vector3();
  const mat4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new T.Matrix4().compose(P3.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S3.set(sx, sy, sz));
  let instances = 0;
  const inst = (geo, mat, list, shadow) => {
    const im = new T.InstancedMesh(geo, mat, Math.max(1, list.length));
    list.forEach((d, i) => {
      im.setMatrixAt(i, d.m);
      im.setColorAt(i, C(d.c != null ? d.c : 0xffffff)); /* r128: material bersama wajib konsisten punya warna instans */
    });
    im.count = list.length;
    im.frustumCulled = false;
    im.receiveShadow = !!shadow;
    G.add(im);
    instances += list.length;
    return im;
  };
  const std = (o) => new T.MeshStandardMaterial(Object.assign({ roughness: 0.85, metalness: 0.02 }, o));
  /* warna per titik + geser titik supaya tidak polos */
  const paint = (g, f) => {
    g = g.index ? g.toNonIndexed() : g;
    g.computeVertexNormals();
    const p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3), v = V3(0, 0, 0), nn = V3(0, 0, 0);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      nn.fromBufferAttribute(n, i);
      const k = f(v, nn);
      c[i * 3] = k.r; c[i * 3 + 1] = k.g; c[i * 3 + 2] = k.b;
    }
    g.setAttribute("color", new T.BufferAttribute(c, 3));
    return g;
  };
  const h3 = (x, y, z) => { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return s - Math.floor(s); };
  const jitter = (g, amt) => {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), rx = Math.round(x * 50) / 50, ry = Math.round(y * 50) / 50, rz = Math.round(z * 50) / 50;
      p.setXYZ(i, x + (h3(rx, ry, rz) - 0.5) * amt, y + (h3(rz, rx, ry) - 0.5) * amt, z + (h3(ry, rz, rx) - 0.5) * amt);
    }
    return g;
  };
  const merge = (parts) => {
    const out = new T.BufferGeometry();
    for (const k of ["position", "normal", "color"]) {
      const arr = [];
      parts.forEach((g) => { const a = g.attributes[k].array; for (let i = 0; i < a.length; i++) arr.push(a[i]); });
      out.setAttribute(k, new T.Float32BufferAttribute(arr, 3));
    }
    parts.forEach((g) => g.dispose());
    return out;
  };
  const VC = std({ vertexColors: true, flatShading: true });

  /* ---------- batu ---------- */
  const rockGeo = [0, 1, 2].map(() => paint(jitter(new T.IcosahedronGeometry(1, 1), 0.34), (v, n) => (n.y > 0.72 ? C(0x97a3ad) : C(0x5f6d7c).lerp(C(0x7b8996), Math.max(0, n.y)))));
  const mossGeo = [0, 1, 2].map(() => paint(jitter(new T.IcosahedronGeometry(1, 1), 0.3), (v, n) => (n.y > 0.55 ? C(0x5f9a48).lerp(C(0x8cc255), h3(v.x, v.y, v.z) * 0.7) : C(0x566676).lerp(C(0x6f8190), Math.max(0, n.y)))));
  const rocks = [[], [], []], mossy = [[], [], []];
  const rock = (list, x, y, z, sx, sy, sz) => list[(rnd() * 3) | 0].push({ m: mat4(x, y, z, RN(-0.12, 0.12), RN(0, TAU), RN(-0.12, 0.12), sx, sy, sz) });

  /* ---------- panggung rune ---------- */
  {
    const cv = document.createElement("canvas"), N = 1024;
    cv.width = cv.height = N;
    const x = cv.getContext("2d"), c = N / 2;
    const gr = x.createRadialGradient(c, c, 0, c, c, c);
    gr.addColorStop(0, "#343f4e"); gr.addColorStop(1, "#4a5563");
    x.fillStyle = gr; x.fillRect(0, 0, N, N);
    x.translate(c, c);
    x.strokeStyle = "rgba(8,12,18,.55)";
    const radii = [0.36, 0.47, 0.6, 0.73, 0.87, 1];
    radii.forEach((r, i) => {
      x.lineWidth = 4; x.beginPath(); x.arc(0, 0, r * c, 0, TAU); x.stroke();
      const next = radii[i + 1];
      if (!next) return;
      const n = Math.round(r * 38);
      for (let k = 0; k < n; k++) {
        const a = (k / n) * TAU + i * 0.3;
        x.fillStyle = `rgba(${rnd() < 0.5 ? "190,210,230" : "0,0,0"},${rnd() * 0.1})`;
        x.beginPath(); x.arc(0, 0, next * c - 3, a, a + TAU / n); x.arc(0, 0, r * c + 3, a + TAU / n, a, true); x.fill();
        x.beginPath(); x.moveTo(Math.cos(a) * r * c, Math.sin(a) * r * c); x.lineTo(Math.cos(a) * next * c, Math.sin(a) * next * c); x.stroke();
      }
    });
    const cvE = document.createElement("canvas");
    cvE.width = cvE.height = N;
    const e = cvE.getContext("2d");
    e.translate(c, c);
    e.strokeStyle = e.fillStyle = "#fff";
    const ring = (r, w) => { e.lineWidth = w; e.beginPath(); e.arc(0, 0, r * c, 0, TAU); e.stroke(); };
    ring(0.33, 9); ring(0.27, 4); ring(0.2, 3); ring(0.54, 6); ring(0.8, 5);
    for (let k = 0; k < 44; k++) { const a = (k / 44) * TAU; e.beginPath(); e.arc(Math.cos(a) * 0.3 * c, Math.sin(a) * 0.3 * c, 6, 0, TAU); e.fill(); }
    for (let k = 0; k < 4; k++) {
      e.save(); e.rotate((k * Math.PI) / 2);
      e.fillRect(-4, -0.94 * c, 8, 0.6 * c);
      e.fillRect(-36, -0.73 * c, 72, 9);
      e.beginPath(); e.moveTo(0, -0.985 * c); e.lineTo(15, -0.93 * c); e.lineTo(-15, -0.93 * c); e.fill();
      e.restore();
    }
    const star = (n, r1, r2, col) => {
      e.fillStyle = col; e.beginPath();
      for (let i = 0; i < n * 2; i++) { const a = (i * Math.PI) / n, r = (i % 2 ? r2 : r1) * c; e[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
      e.fill();
    };
    star(8, 0.19, 0.075, "#ffd978"); star(8, 0.11, 0.05, "#394454"); star(4, 0.1, 0.025, "#fff0bd");
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalAlpha = 0.78; x.drawImage(cvE, 0, 0); x.globalAlpha = 1;
    const map = new T.CanvasTexture(cv), glow = new T.CanvasTexture(cvE);
    map.anisotropy = glow.anisotropy = 8;
    const top = new T.Mesh(new T.CircleGeometry(32, 96).rotateX(-Math.PI / 2), std({ map, emissive: C(0xbfe9ff), emissiveMap: glow, emissiveIntensity: 0.55, roughness: 0.55, metalness: 0.08 }));
    top.position.y = 0.04;
    top.receiveShadow = true;
    G.add(top);
    anim.push((t) => (top.material.emissiveIntensity = 0.5 + Math.sin(t * 1.6) * 0.12));
    const side = new T.Mesh(new T.CylinderGeometry(32, 35, 4, 96, 1, true), std({ color: 0x3b4553 }));
    side.position.y = -1.96;
    G.add(side);
    /* bata melingkar dua tingkat */
    const brick = paint(jitter(new T.BoxGeometry(1, 1, 1, 2, 1, 2), 0.07), (v, n) => (n.y > 0.5 ? C(0x66717f) : C(0x434d5a)));
    const bricks = [];
    [[32.9, 0.02, 1.7], [34.7, -0.3, 1.8]].forEach(([r, y, w]) => {
      const n = Math.round((TAU * r) / 2.6);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        bricks.push({ m: mat4(Math.cos(a) * r, y - 0.42 + RN(-0.05, 0.03), Math.sin(a) * r, 0, -a, 0, w, 0.9, (TAU * r) / n - 0.12), c: pick([0xffffff, 0xe6ecf2, 0xcfd8e2]) });
      }
    });
    inst(brick, VC, bricks, true);
  }
  /* batu pipih besar di tepi panggung */
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * TAU + RN(-0.05, 0.05), r = RN(36.5, 42);
    rock(rocks, Math.cos(a) * r, RN(-1.1, -0.5), Math.sin(a) * r, RN(2, 4.6), RN(0.5, 1.2), RN(2, 4.6));
  }
  for (let i = 0; i < 70; i++) {
    const a = RN(0, TAU), r = RN(43, 56), s = RN(0.3, 1.1);
    rock(rocks, Math.cos(a) * r, WY, Math.sin(a) * r, s, s * 0.6, s);
  }

  /* ---------- semak, rumput, bunga ---------- */
  const leafGeo = paint(jitter(new T.IcosahedronGeometry(1, 1), 0.42), (v, n) => C(0x1f6b52).lerp(C(0x63b85a), Math.max(0, n.y * 0.75 + v.y * 0.35)).lerp(C(0xb8e27a), Math.max(0, n.y - 0.72) * 1.8));
  const farLeafGeo = paint(jitter(new T.IcosahedronGeometry(1, 0), 0.3), (v, n) => C(0x2a7668).lerp(C(0x8acb7a), Math.max(0, n.y)));
  const cardGeo = paint(new T.OctahedronGeometry(1, 0).scale(1, 0.16, 0.55), (v, n) => (n.y > 0 ? C(0x7ecb5e) : C(0x2e7c56)));
  const leaves = [], farLeaves = [], cards = [], tufts = [], flowers = [];
  const bush = (x, y, z, s) => {
    for (let k = 0; k < 4; k++) leaves.push({ m: mat4(x + RN(-s, s), y + RN(0, s * 0.4), z + RN(-s, s), 0, RN(0, TAU), 0, s * RN(0.6, 1), s * RN(0.45, 0.7), s * RN(0.6, 1)), c: pick([0xffffff, 0xd8f5d0, 0xf0ffc8]) });
  };
  const grass = (x, y, z, spread, n) => {
    for (let k = 0; k < n; k++) {
      const gx = x + RN(-spread, spread), gz = z + RN(-spread, spread);
      tufts.push({ m: mat4(gx, y + 0.45, gz, RN(-0.2, 0.2), RN(0, TAU), RN(-0.2, 0.2), RN(0.7, 1.4), RN(0.7, 1.6), RN(0.7, 1.4)), c: pick([0x6fb556, 0x8fd065, 0x4f9a5c]) });
      if (rnd() < 0.22) flowers.push({ m: mat4(gx + RN(-0.5, 0.5), y + 0.55, gz + RN(-0.5, 0.5), 0, 0, 0, 0.14, 0.14, 0.14), c: pick([0xffd1e4, 0xfff2b0, 0xbdf4ff]) });
    }
  };

  /* ---------- candi ---------- */
  const stone = [], dark = [], glowWin = [];
  const box = (x, y, z, sx, sy, sz, ry, list, c) => (list || stone).push({ m: mat4(x, y, z, 0, ry || 0, 0, sx, sy, sz), c: c != null ? c : pick([0xffffff, 0xe8eef0, 0xd6e2dc]) });
  const spire = [];
  const temple = (x, y, z, s, ry) => {
    let w = 11 * s, hy = y;
    const c = Math.cos(ry), si = Math.sin(ry), at = (u, v) => [x + u * c + v * si, z - u * si + v * c];
    box(x, hy + 0.7 * s, z, w * 1.35, 1.4 * s, w, ry); hy += 1.4 * s;
    for (let tier = 0; tier < 4; tier++) {
      const h = (6.2 - tier * 0.9) * s;
      box(x, hy + h / 2, z, w, h, w * 0.66, ry);
      box(x, hy + h + 0.35 * s, z, w * 1.22, 0.7 * s, w * 0.86, ry);
      box(x, hy + h + 0.95 * s, z, w * 1.05, 0.5 * s, w * 0.74, ry);
      /* pintu gelap bercahaya dan pilaster di muka depan */
      const d = at(0, w * 0.335);
      box(d[0], hy + h * 0.38, d[1], w * 0.2, h * 0.76, 0.3 * s, ry, dark, 0xffffff);
      box(d[0], hy + h * 0.34, d[1], w * 0.1, h * 0.55, 0.36 * s, ry, glowWin, 0xffffff);
      [-0.42, -0.2, 0.2, 0.42].forEach((u) => { const p = at(u * w, w * 0.345); box(p[0], hy + h / 2, p[1], w * 0.055, h, 0.5 * s, ry); });
      [[-0.56, 0.38], [0.56, 0.38], [-0.56, -0.38], [0.56, -0.38]].forEach(([u, v]) => { const p = at(u * w, v * w); spire.push({ m: mat4(p[0], hy + h + 2.2 * s, p[1], 0, ry, 0, 0.55 * s, 2.6 * s, 0.55 * s) }); });
      hy += h + 1.2 * s;
      w *= 0.74;
    }
    spire.push({ m: mat4(x, hy + 4 * s, z, 0, ry, 0, 1.5 * s, 8.5 * s, 1.5 * s) });
    const a = at(-8.6 * s, 2 * s), b = at(8.6 * s, 2 * s);
    [a, b].forEach((p) => { box(p[0], y + 5.5 * s, p[1], 2 * s, 11 * s, 2 * s, ry); box(p[0], y + 11.3 * s, p[1], 2.8 * s, 0.7 * s, 2.8 * s, ry); spire.push({ m: mat4(p[0], y + 13.6 * s, p[1], 0, ry, 0, 1 * s, 4 * s, 1 * s) }); });
  };
  const column = (x, y, z, h) => {
    box(x, y + 0.3, z, 1.7, 0.6, 1.7, RN(0, 1));
    spire.push({ m: mat4(x, y + h / 2, z, 0, 0, 0, 0.62, -0.001, 0.62) });
    box(x, y + h / 2, z, 1, h, 1, RN(0, 1));
    box(x, y + h + 0.25, z, 1.6, 0.5, 1.6, 0);
  };

  /* ---------- pulau rendah di sekitar ---------- */
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * TAU + RN(-0.1, 0.1), r = RN(56, 74), x = Math.cos(a) * r, z = Math.sin(a) * r, s = RN(3, 7);
    rock(mossy, x, WY - 0.3, z, s, RN(1, 1.9), s * RN(0.7, 1.1));
    bush(x + RN(-2, 2), WY + 1.1, z + RN(-2, 2), RN(0.8, 1.6));
    grass(x, WY + 0.8, z, s * 0.55, 14);
    if (i % 5 === 0) column(x, WY + 0.9, z, RN(3, 4.6));
    for (let k = 0; k < 3; k++) rock(rocks, x + RN(-s, s) * 1.4, WY, z + RN(-s, s) * 1.4, RN(0.5, 1.6), RN(0.4, 1), RN(0.5, 1.6));
  }

  /* ---------- tebing menara ---------- */
  const cliffGeo = [0, 1, 2].map((k) => {
    const g = new T.CylinderGeometry(0.82, 1.12, 1, 13, 7).translate(0, 0.5, 0);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z);
      if (r < 0.1) continue;
      const step = Math.floor(y * 5 + k);
      const f = 1 + 0.2 * Math.sin(a * 3 + k * 2 + step) + 0.14 * Math.sin(a * 7 + step * 2.3) + (h3(step, Math.round(a * 4), k) - 0.5) * 0.24;
      p.setXYZ(i, x * f, y + (y > 0.02 && y < 0.98 ? (h3(Math.round(a * 9), step, k) - 0.5) * 0.08 : 0), z * f);
    }
    return paint(g, (v, n) => {
      if (v.y > 0.965 && n.y > 0.5) return C(0x4d8a3e);
      const band = h3(Math.floor(v.y * 9), k, 1);
      const c = C(0x405770).lerp(C(0x74889a), band * 0.8).lerp(C(0x8fa4b0), n.y > 0.45 ? 0.5 : 0);
      return v.y > 0.86 ? c.lerp(C(0x4f8c50), (v.y - 0.86) * 6) : v.y < 0.08 ? c.lerp(C(0x2f6470), 0.6) : c;
    });
  });
  const cliffs = [[], [], []], falls = [], tops = [];
  const cliff = (x, z, rad, h) => {
    cliffs[(rnd() * 3) | 0].push({ m: mat4(x, WY - 1, z, 0, RN(0, TAU), 0, rad, h + 1, rad) });
    for (let k = 0; k < 7; k++) { const a = RN(0, TAU); rock(rocks, x + Math.cos(a) * rad * 1.2, WY, z + Math.sin(a) * rad * 1.2, RN(1, rad * 0.35), RN(0.8, 3), RN(1, rad * 0.35)); }
    for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU + RN(-0.2, 0.2); bush(x + Math.cos(a) * rad * 0.82, WY + h - 0.2, z + Math.sin(a) * rad * 0.82, RN(1, 2.4)); }
    /* sulur menggantung */
    for (let k = 0; k < 14; k++) {
      const a = RN(0, TAU), len = RN(3, h * 0.55);
      for (let j = 0; j < len; j += 1.5) cards.push({ m: mat4(x + Math.cos(a) * rad * 1.03, WY + h - j, z + Math.sin(a) * rad * 1.03, RN(-1, 1), RN(0, TAU), RN(0.8, 1.6), RN(0.7, 1.1), 1, RN(0.7, 1.1)), c: pick([0xbfe8a0, 0x8fd0a0]) });
    }
    grass(x, WY + h, z, rad * 0.6, 20);
    tops.push({ x, z, y: WY + h, rad });
  };
  const toCenter = (x, z) => { const l = Math.hypot(x, z) || 1; return [-x / l, -z / l]; };
  const fall = (x, z, rad, h, w) => {
    const [dx, dz] = toCenter(x, z);
    falls.push({ x: x + dx * rad * 1.08, z: z + dz * rad * 1.08, h, w, ry: Math.atan2(dx, dz) });
    for (let k = -1; k <= 1; k += 2) rock(mossy, x + dx * rad * 1.05 + dz * k * (w / 2 + 1.4), WY + h - 1.2, z + dz * rad * 1.05 - dx * k * (w / 2 + 1.4), 2.4, 1.8, 2.4);
  };
  /* candi utama di utara: tebing lebar, candi tinggi, air terjun besar bertingkat */
  cliff(0, -128, 27, 17);
  temple(0, WY + 17, -133, 1.75, 0);
  fall(0, -128, 27, 17, 17);
  cliff(-33, -112, 12, 27); temple(-33, WY + 27, -112, 0.75, 0.35); fall(-33, -112, 12, 27, 5);
  cliff(36, -115, 13, 34); temple(36, WY + 34, -115, 0.8, -0.35); fall(36, -115, 13, 34, 6);
  cliff(-13, -97, 7, 7); fall(-13, -97, 7, 7, 7);
  cliff(16, -95, 6, 5); column(16, WY + 5, -95, 7);
  /* cincin tebing keliling */
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * TAU + RN(-0.1, 0.1);
    const north = Math.sin(a) < -0.8;
    if (north) continue;
    const r = RN(96, 140), x = Math.cos(a) * r, z = Math.sin(a) * r, rad = RN(7, 15), h = RN(10, 40);
    cliff(x, z, rad, h);
    if (i % 3 === 0) temple(x, WY + h, z, RN(0.55, 0.85), Math.atan2(-x, -z));
    if (i % 2 === 0) fall(x, z, rad, h, RN(3.5, 7));
  }
  for (let i = 0; i < 26; i++) {
    const a = RN(0, TAU), r = RN(150, 205), x = Math.cos(a) * r, z = Math.sin(a) * r;
    cliff(x, z, RN(10, 24), RN(8, 30));
    if (i % 7 === 0) temple(x, tops[tops.length - 1].y, z, RN(0.7, 1), Math.atan2(-x, -z));
  }

  /* ---------- pohon raksasa ---------- */
  const tube = (pts, r0, r1, radial, seg) => {
    const path = new T.CatmullRomCurve3(pts), fr = path.computeFrenetFrames(seg, false), pos = [], idx = [];
    for (let i = 0; i <= seg; i++) {
      const t = i / seg, c = path.getPointAt(t);
      let r = r0 + (r1 - r0) * Math.pow(t, 0.75);
      if (t < 0.18) r *= 1 + (0.18 - t) * 5;
      for (let j = 0; j <= radial; j++) {
        const a = (j / radial) * TAU, rr = r * (1 + 0.16 * Math.sin(a * 5 + i * 1.7));
        pos.push(c.x + (fr.normals[i].x * Math.cos(a) + fr.binormals[i].x * Math.sin(a)) * rr, c.y + (fr.normals[i].y * Math.cos(a) + fr.binormals[i].y * Math.sin(a)) * rr, c.z + (fr.normals[i].z * Math.cos(a) + fr.binormals[i].z * Math.sin(a)) * rr);
      }
    }
    for (let i = 0; i < seg; i++) for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j, b = a + radial + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    return paint(g, (v, n) => C(0x4a3a36).lerp(C(0x9a7657), Math.max(0, n.x * 0.5 + n.y * 0.6)).lerp(C(0x4f7a46), n.y > 0.75 ? 0.45 : 0));
  };
  const species = [0, 1, 2].map((k) => {
    const bend = [-4, 4.5, 2][k], H = [30, 34, 27][k];
    const trunk = [V3(0, -1, 0), V3(bend * 0.6, H * 0.28, 0.8), V3(-bend * 0.25, H * 0.55, -0.6), V3(bend * 0.55, H * 0.8, 0.4), V3(bend * 0.2, H, 0)];
    const parts = [tube(trunk, 2.5, 0.5, 9, 18)], pads = [{ p: trunk[4], r: 9.5 }];
    const path = new T.CatmullRomCurve3(trunk);
    [[0.42, 0.3], [0.55, 3.4], [0.68, 1.8], [0.78, 5], [0.34, 4.3]].forEach(([t, a], i) => {
      const s = path.getPointAt(t), L = RN(8, 13) * (i === 4 ? 0.75 : 1);
      const e = V3(s.x + Math.cos(a + k) * L, s.y + RN(1.5, 5), s.z + Math.sin(a + k) * L);
      parts.push(tube([s, s.clone().lerp(e, 0.5).add(V3(0, -1.2, 0)), e], 1.05, 0.22, 6, 8));
      pads.push({ p: e, r: RN(5, 7.8) });
    });
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; parts.push(tube([V3(0, 2.6, 0), V3(Math.cos(a) * 3.4, 0.7, Math.sin(a) * 3.4), V3(Math.cos(a) * 6.2, -0.8, Math.sin(a) * 6.2)], 1.1, 0.18, 5, 6)); }
    return { geo: merge(parts), pads };
  });
  const trunks = [[], [], []];
  const tree = (x, y, z, s, far) => {
    const k = (rnd() * 3) | 0, ry = RN(0, TAU), m = mat4(x, y, z, 0, ry, 0, s, s, s);
    trunks[k].push({ m });
    const tint = pick([0xffffff, 0xe4ffdc, 0xcdeee0, 0xfaffd0]);
    species[k].pads.forEach((pad) => {
      const c = pad.p.clone().applyMatrix4(m), R0 = pad.r * s;
      const n = far ? 4 : low ? 9 : 17;
      for (let i = 0; i < n; i++) {
        const a = i * 2.4, d = Math.sqrt(i / n) * R0 * 0.82, sz = R0 * (far ? 0.62 : 0.34) * RN(0.75, 1.15);
        (far ? farLeaves : leaves).push({ m: mat4(c.x + Math.cos(a) * d, c.y + (1 - d / R0) * R0 * 0.22 + RN(-0.3, 0.3) * s, c.z + Math.sin(a) * d, RN(-0.15, 0.15), RN(0, TAU), RN(-0.15, 0.15), sz, sz * 0.42, sz), c: tint });
      }
      if (far) return;
      const q = low ? 14 : 44;
      for (let i = 0; i < q; i++) {
        const a = RN(0, TAU), d = R0 * RN(0.55, 1.08);
        cards.push({ m: mat4(c.x + Math.cos(a) * d, c.y + (1.1 - d / R0) * R0 * 0.3 + RN(-0.9, 0.6) * s, c.z + Math.sin(a) * d, RN(-0.5, 0.5), RN(0, TAU), RN(-0.5, 0.5), RN(0.6, 1.3) * s, RN(0.6, 1.3) * s, RN(0.6, 1.3) * s), c: tint });
      }
    });
  };
  /* pohon dekat: besar, membingkai arena */
  [[-58, -40, 1.75], [60, -44, 1.6], [-70, 16, 1.5], [72, 22, 1.7], [-46, -74, 1.35], [50, -78, 1.45], [-56, 58, 1.1], [58, 62, 1.2]].forEach(([x, z, s]) => {
    rock(mossy, x, WY, z, 9 * s, 3, 9 * s);
    tree(x, WY + 1.6, z, s);
    for (let k = 0; k < 4; k++) bush(x + RN(-7, 7), WY + 2.4, z + RN(-7, 7), RN(1, 2));
    grass(x, WY + 2.6, z, 5, 24);
  });
  tops.forEach((t, i) => {
    if (Math.hypot(t.x, t.z) < 150) { if (i % 2 === 1) tree(t.x + RN(-3, 3), t.y, t.z + RN(-3, 3), RN(0.5, 0.95)); }
    else tree(t.x, t.y, t.z, RN(0.7, 1.2), true);
  });
  /* hutan jauh */
  for (let i = 0; i < (low ? 50 : 100); i++) {
    const a = RN(0, TAU), r = RN(175, 240), x = Math.cos(a) * r, z = Math.sin(a) * r;
    rock(mossy, x, WY, z, RN(7, 14), RN(3, 9), RN(7, 14));
    tree(x, WY + 3, z, RN(0.45, 0.85), true);
  }

  /* ---------- pasang semua instans ---------- */
  rocks.forEach((l, i) => inst(rockGeo[i], VC, l, true));
  mossy.forEach((l, i) => inst(mossGeo[i], VC, l, true));
  cliffs.forEach((l, i) => inst(cliffGeo[i], VC, l, true));
  const bark = std({ vertexColors: true, roughness: 0.92 });
  trunks.forEach((l, i) => inst(species[i].geo, bark, l, true));
  const foliage = std({ vertexColors: true, flatShading: true, roughness: 0.7, emissive: C(0x0d2f22) });
  inst(leafGeo, foliage, leaves);
  inst(farLeafGeo, foliage, farLeaves);
  inst(cardGeo, foliage, cards);
  inst(paint(new T.ConeGeometry(0.34, 1, 5), (v) => C(0x4f8f55).lerp(C(0xffffff), v.y + 0.5)), std({ vertexColors: true }), tufts);
  inst(new T.DodecahedronGeometry(1, 0), new T.MeshBasicMaterial(), flowers);
  const block = paint(new T.BoxGeometry(1, 1, 1), (v, n) => (n.y > 0.5 ? C(0x9fb4a6) : C(0x6d7f88).lerp(C(0x9aa9ab), v.y + 0.5)));
  inst(block, VC, stone, true);
  inst(block.clone(), std({ color: 0x1b2833 }), dark);
  inst(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: C(0x3fbfc4).multiplyScalar(1.5) }), glowWin);
  inst(paint(new T.ConeGeometry(0.8, 1, 8, 3), (v) => C(0x66777f).lerp(C(0xb9c8c4), v.y + 0.5)), VC, spire);

  /* ---------- air terjun ---------- */
  const time = { value: 0 };
  const fogU = { fc: { value: C(0x8fc9dc) }, fn: { value: 115 }, ff: { value: 660 } };
  const FOGF = "uniform vec3 fc;uniform float fn,ff;varying float vD;";
  const fallMat = new T.ShaderMaterial({
    uniforms: Object.assign({ t: time }, fogU), transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: "varying vec2 v;varying float vD;void main(){v=uv;vec3 p=position;float k=1.-uv.y;p.z+=k*k*.16;p.x*=1.+k*.35;vec4 mv=modelViewMatrix*instanceMatrix*vec4(p,1.);vD=-mv.z;gl_Position=projectionMatrix*mv;}",
    fragmentShader: "uniform float t;varying vec2 v;" + FOGF +
      "float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}" +
      "void main(){float s=n(vec2(v.x*22.,v.y*3.+t*2.6))*.6+n(vec2(v.x*55.,v.y*7.+t*4.4))*.4;float foam=smoothstep(.22,0.,v.y)+smoothstep(.93,1.,v.y);vec3 c=mix(vec3(.3,.72,.82),vec3(1.04),smoothstep(.34,.8,s)+foam);float e=smoothstep(0.,.13,v.x)*smoothstep(1.,.87,v.x);gl_FragColor=vec4(mix(c,fc,smoothstep(fn,ff,vD)),e*clamp(.55+s*.55+foam,0.,.96));}"
  });
  inst(new T.PlaneGeometry(1, 1, 8, 14).translate(0, 0.5, 0), fallMat, falls.map((f) => ({ m: mat4(f.x, WY, f.z, 0, f.ry, 0, f.w, f.h, f.h * 0.8) }))).renderOrder = 4;

  /* buih dan kabut air */
  const soft = (() => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 128;
    const x = cv.getContext("2d");
    for (let i = 0; i < 26; i++) {
      const px = 64 + RN(-32, 32), py = 64 + RN(-24, 24), r = RN(10, 30), g = x.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, "rgba(255,255,255,.34)"); g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    }
    return new T.CanvasTexture(cv);
  })();
  const puffs = [];
  const puff = (x, y, z, sx, sy, op, color) => {
    const sp = new T.Sprite(new T.SpriteMaterial({ map: soft, color: color || 0xdff6fa, transparent: true, opacity: op, depthWrite: false }));
    sp.position.set(x, y, z);
    sp.scale.set(sx, sy, 1);
    sp.userData = { x, y, z, sx, sy, p: RN(0, 6) };
    G.add(sp);
    puffs.push(sp);
  };
  falls.forEach((f) => {
    const x = f.x + Math.sin(f.ry) * f.h * 0.13, z = f.z + Math.cos(f.ry) * f.h * 0.13;
    puff(x, WY + 1.0, z, f.w * 1.7, f.w * 0.6, 0.6, 0xffffff);
    puff(x, WY + 2.6, z, f.w * 2.4, f.w * 1.1, 0.2);
  });
  for (let i = 0; i < 26; i++) { const a = RN(0, TAU), r = RN(110, 190); puff(Math.cos(a) * r, WY + RN(1, 5), Math.sin(a) * r, RN(30, 62), RN(8, 14), 0.13); }
  anim.push((t) => puffs.forEach((s) => {
    const d = s.userData, k = 1 + Math.sin(t * 1.3 + d.p) * 0.08;
    s.scale.set(d.sx * k, d.sy * k, 1);
    s.position.x = d.x + Math.sin(t * 0.14 + d.p) * 1.6;
  }));

  /* ---------- obor api biru ---------- */
  {
    const posts = [], bowls = [], flames = [], cores = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + TAU / 16, x = Math.cos(a) * 37.4, z = Math.sin(a) * 37.4;
      posts.push({ m: mat4(x, 1.2, z, 0, -a, 0, 1, 3.6, 1) });
      bowls.push({ m: mat4(x, 3.2, z, 0, -a, 0, 1, 1, 1) });
      flames.push({ x, z, p: i });
      puff(x, 4.2, z, 3.4, 3.8, 0.55, 0x57e6ff);
    }
    inst(paint(new T.CylinderGeometry(0.45, 0.75, 1, 8), (v) => C(0x55636f).lerp(C(0x8c9ca4), v.y + 0.5)), VC, posts, true);
    inst(paint(new T.CylinderGeometry(1.1, 0.55, 0.65, 10), () => C(0x46525d)), VC, bowls, true);
    const fm = inst(new T.ConeGeometry(0.6, 1.9, 7).translate(0, 0.95, 0), new T.MeshBasicMaterial({ color: C(0x35c8ff).multiplyScalar(1.7), transparent: true, opacity: 0.85, depthWrite: false }), flames.map((f) => ({ m: mat4(f.x, 3.4, f.z, 0, 0, 0, 1, 1, 1) })));
    anim.push((t) => {
      flames.forEach((f, i) => fm.setMatrixAt(i, mat4(f.x, 3.4, f.z, Math.sin(t * 7 + f.p) * 0.08, t * 3 + f.p, Math.cos(t * 6 + f.p) * 0.08, 1 + Math.sin(t * 11 + f.p) * 0.12, 1 + Math.sin(t * 9 + f.p * 2) * 0.28, 1)));
      fm.instanceMatrix.needsUpdate = true;
    });
  }

  /* ---------- pegunungan ---------- */
  {
    const mount = [0, 1, 2].map((k) => {
      const g = new T.ConeGeometry(1, 1, 15, 9).translate(0, 0.5, 0), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x);
        const f = (1 - y) * 0.6 + 0.4 + (h3(Math.round(a * 6), Math.round(y * 9), k) - 0.5) * 0.7 + Math.sin(a * 4 + k) * 0.16;
        const lean = Math.sin(y * 4 + k * 2) * 0.12 * y;
        p.setXYZ(i, x * f * 1.25 + lean, y + (h3(Math.round(a * 8), k, Math.round(y * 9)) - 0.5) * 0.07 * (y < 0.98 ? 1 : 0), z * f * 1.25);
      }
      return paint(g, (v, n) => C(0xffffff).multiplyScalar(0.72 + Math.max(0, n.x * 0.5 + n.z * 0.35) * 0.5 + (h3(Math.round(v.y * 12), k, 3) - 0.5) * 0.12));
    });
    const lists = [[], [], []];
    const ringM = (r0, r1, n, h0, h1, col) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + RN(-0.08, 0.08), r = RN(r0, r1), h = RN(h0, h1);
        lists[(rnd() * 3) | 0].push({ m: mat4(Math.cos(a) * r, WY - 4, Math.sin(a) * r, 0, RN(0, TAU), 0, h * RN(0.3, 0.46), h, h * RN(0.3, 0.46)), c: col });
      }
    };
    ringM(285, 310, 30, 48, 98, 0x3f7496);
    ringM(355, 385, 36, 80, 140, 0x74a8c4);
    ringM(248, 268, 34, 20, 44, 0x2f6a70);
    lists.forEach((l, i) => inst(mount[i], new T.MeshBasicMaterial({ vertexColors: true, fog: false }), l));
  }

  /* ---------- air dengan refleksi planar ---------- */
  const waterU = Object.assign({ t: time, tRef: { value: mirror ? mirror.rt.texture : null }, texM: { value: mirror ? mirror.texM : new T.Matrix4() }, hasRef: { value: 0 }, center: { value: V3(0, 0, 0) } }, fogU);
  const water = new T.Mesh(new T.CircleGeometry(520, 72).rotateX(-Math.PI / 2), new T.ShaderMaterial({
    uniforms: waterU,
    vertexShader: "uniform mat4 texM;varying vec4 vR;varying vec3 vW;varying float vD;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vR=texM*w;vec4 mv=viewMatrix*w;vD=-mv.z;gl_Position=projectionMatrix*mv;}",
    fragmentShader: "uniform sampler2D tRef;uniform float t,hasRef;uniform vec3 center;varying vec4 vR;varying vec3 vW;" + FOGF +
      "float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}" +
      "float wv(vec2 p){return n(p*.34+vec2(t*.3,t*.16))*.6+n(p*.9-vec2(t*.42,t*.25))*.4;}" +
      "void main(){vec2 p=vW.xz-center.xz;float a=wv(p);vec2 g=vec2(wv(p+vec2(.5,0.))-a,wv(p+vec2(0.,.5))-a);vec3 N=normalize(vec3(-g.x*1.3,1.,-g.y*1.3));vec3 V=normalize(cameraPosition-vW);" +
      "float f=.04+.96*pow(1.-max(dot(N,V),0.),4.);float d=length(p);float shallow=smoothstep(52.,34.,d)+smoothstep(.55,.8,n(p*.045))*.55;" +
      "vec3 base=mix(vec3(.04,.30,.46),vec3(.24,.76,.76),clamp(shallow,0.,1.));" +
      "float cau=pow(max(0.,1.-abs(n(p*.55+g*3.+t*.22)-n(p*.55-t*.18))*1.6),9.);base+=vec3(.22,.38,.34)*cau*(.25+shallow);" +
      "vec3 sky=mix(vec3(.66,.87,.94),vec3(.2,.5,.86),clamp(V.y*1.6,0.,1.));vec3 ref=hasRef>.5?texture2D(tRef,vR.xy/vR.w+g*.09).rgb:sky;" +
      "vec3 c=mix(base,ref*vec3(.88,.98,1.02),clamp(.16+f*.8,0.,.9));" +
      "float ring=(sin((d-35.)*2.1-t*2.2)*.5+.5)*smoothstep(43.,35.5,d)*smoothstep(33.5,35.5,d);c=mix(c,vec3(.94,1.,1.),smoothstep(.45,.95,ring*(.45+n(p*1.6+t*.4))));" +
      "float sp=pow(max(dot(reflect(-V,N),normalize(vec3(.4,.5,-.75))),0.),120.);c+=vec3(1.,.94,.75)*sp*1.8;" +
      "gl_FragColor=vec4(mix(c,fc,smoothstep(fn,ff,vD)),1.);}"
  }));
  water.position.y = WY;
  G.add(water);

  /* ---------- langit dan awan ---------- */
  const sky = new T.Mesh(new T.SphereGeometry(640, 48, 24), new T.ShaderMaterial({
    uniforms: { t: time }, side: T.BackSide, depthWrite: false,
    vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "uniform float t;varying vec3 d;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}" +
      "float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=n(p)*a;p=p*2.07+vec2(17.1,9.3);a*=.5;}return s;}" +
      "void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(vec3(.71,.89,.92),vec3(.27,.72,.9),smoothstep(.02,.2,y));c=mix(c,vec3(.05,.3,.78),smoothstep(.2,.75,y));" +
      "float az=atan(v.z,v.x);vec2 q=vec2(az*3.2+t*.006,v.y*7.);float tower=fb(q*.9)+.34*(1.-smoothstep(.05,.62,v.y))*smoothstep(.45,.7,n(vec2(az*2.2,3.)));" +
      "float cl=smoothstep(.62,.8,tower)*smoothstep(0.,.1,v.y)*(1.-smoothstep(.55,.85,v.y));float lit=clamp((fb(q*.9+vec2(-.12,.2))-fb(q*.9+vec2(.12,-.2)))*2.4+.62,0.,1.);" +
      "c=mix(c,mix(vec3(.66,.76,.9),vec3(1.04,1.01,.98),lit),cl);" +
      "vec2 w=v.xz/(v.y+.18);float hi=smoothstep(.52,.86,fb(w*1.5+t*.008));c=mix(c,vec3(.97,.99,1.),hi*.7*smoothstep(.06,.3,v.y));" +
      "float sd=max(dot(v,normalize(vec3(.4,.5,-.75))),0.);c+=vec3(1.,.86,.55)*(pow(sd,600.)*2.+pow(sd,14.)*.22);gl_FragColor=vec4(c,1.);}"
  }));
  sky.renderOrder = -10;
  sky.frustumCulled = false;
  G.add(sky);

  /* ---------- cahaya volumetrik ---------- */
  {
    const mat = new T.ShaderMaterial({
      uniforms: { t: time }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
      vertexShader: "varying vec3 vN,vV,vP;void main(){vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);vN=normalize(normalMatrix*mat3(instanceMatrix)*normal);vV=-mv.xyz;vP=position;gl_Position=projectionMatrix*mv;}",
      fragmentShader: "uniform float t;varying vec3 vN,vV,vP;void main(){float e=pow(abs(dot(normalize(vN),normalize(vV))),2.6);float y=vP.y+.5;float a=atan(vP.z,vP.x);float d=.62+.38*sin(a*6.+t*.4)*sin(vP.y*14.-t*1.1+a*3.);gl_FragColor=vec4(vec3(1.,.9,.64),e*d*smoothstep(0.,.3,y)*smoothstep(1.,.5,y)*.055);}"
    });
    const list = [[-50, -60, 6], [28, -82, 8], [-18, -110, 9], [70, -20, 6], [-74, 0, 7], [48, -44, 4], [-30, 60, 5], [95, -90, 11]].map(([x, z, r]) => ({ m: mat4(x + 12, 34, z - 16, -0.32, 0, -0.3, r, 84, r) }));
    inst(new T.CylinderGeometry(0.35, 1.15, 1, 20, 1, true), mat, list).renderOrder = 8;
  }

  /* ---------- serpihan melayang, kelopak, rune, burung ---------- */
  {
    const dyn = (geo, mat, n, seedf, step) => {
      const data = Array.from({ length: n }, seedf), im = inst(geo, mat, data.map((d) => ({ m: new T.Matrix4(), c: d.c })));
      anim.push((t) => {
        data.forEach((d, i) => { step(d, i, t); im.setMatrixAt(i, M); });
        im.instanceMatrix.needsUpdate = true;
      });
    };
    const set = (x, y, z, rx, ry, rz, sx, sy, sz) => M.compose(P3.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S3.set(sx, sy, sz));
    dyn(new T.CircleGeometry(0.2, 5), new T.MeshBasicMaterial({ side: T.DoubleSide }), low ? 90 : 220, () => ({ a: RN(0, TAU), r: RN(4, 55), y: RN(0, 14), v: RN(0.3, 0.9), c: pick([0xffc4da, 0xff9fc0, 0xfff2c8]) }), (d, i, t) =>
      set(Math.cos(d.a) * d.r + Math.sin(t * 0.6 + i) * 1.6, ((((d.y - t * d.v) % 14) + 14) % 14) + 0.1, Math.sin(d.a) * d.r + Math.cos(t * 0.5 + i) * 1.6, t * d.v * 2 + i, i, t, 1, 1, 1));
    dyn(new T.OctahedronGeometry(1, 0), std({ flatShading: true, roughness: 0.4, metalness: 0.2 }), 46, () => ({ a: RN(0, TAU), r: RN(52, 100), y: RN(14, 44), s: RN(0.5, 2.1), v: RN(0.008, 0.03), c: pick([0x6b7c8a, 0x7f909a, 0x5a8c86]) }), (d, i, t) =>
      set(Math.cos(d.a + t * d.v) * d.r, d.y + Math.sin(t * 0.6 + i) * 1.4, Math.sin(d.a + t * d.v) * d.r, t * d.v * 5 + i, t * 0.2, 0.3, d.s, d.s * 2.1, d.s));
    dyn(new T.OctahedronGeometry(1, 0), new T.MeshBasicMaterial({ color: C(0x46e8d8).multiplyScalar(1.8) }), 32, (_, i) => ({}), (d, i, t) => {
      const a = (i / 32) * TAU + t * 0.04;
      set(Math.cos(a) * 45, 1.6 + Math.sin(t * 1.8 + i * 0.6) * 0.45, Math.sin(a) * 45, 0, t * 1.4 + i, 0, 0.22, 0.66, 0.22);
    });
    dyn(new T.BoxGeometry(1.5, 0.08, 0.34), new T.MeshBasicMaterial({ color: 0xf4fbff }), 26, () => ({ a: RN(0, TAU), r: RN(70, 150), y: RN(30, 62), v: RN(0.03, 0.07) }), (d, i, t) => {
      const a = d.a + t * d.v, flap = Math.sin(t * 6 + i);
      set(Math.cos(a) * d.r, d.y + Math.sin(t + i) * 2, Math.sin(a) * d.r, 0, -a, flap * 0.45, 1, 1, 1);
    });
  }

  return {
    water, sky, time, waterU, fogU, instances,
    tick(t) {
      time.value = t;
      anim.forEach((f) => f(t));
    }
  };
};
