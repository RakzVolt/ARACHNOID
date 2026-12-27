// @ts-nocheck
/* ARACHNOID - aura3: aura ulang untuk 60 skin, tiap skin punya bentuk sendiri.
   Rantai bersambung (link berpasangan 90 derajat, jarak = panjang dalam link), sabit besar bermodel. */
(function () {
  "use strict";
  const AR = window.ARA;
  if (!AR || !AR.T || !AR.mkRig || typeof SK === "undefined" || window.ARA3) return;
  const T = AR.T, PI = Math.PI, TAU = PI * 2;
  const A3 = (window.ARA3 = { F: {}, SK: {} });
  const Q = () => (AR.QSCALE ? AR.QSCALE() : 1);
  const C = (h) => new T.Color(h);
  const lerpC = (a, b, k) => C(a).lerp(C(b), k).getHex();
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const sst = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  const hsh = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const strHash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };

  /* ---------- tekstur kanvas ---------- */
  const TX = {};
  function ctex(key, sz, fn, w, h) {
    if (TX[key]) return TX[key];
    const c = document.createElement("canvas");
    c.width = w || sz; c.height = h || sz;
    fn(c.getContext("2d"), c.width, c.height);
    const t = new T.CanvasTexture(c);
    t.anisotropy = 2;
    return (TX[key] = t);
  }
  const radial = (g, sz, stops) => { const r = g.createRadialGradient(sz / 2, sz / 2, 0, sz / 2, sz / 2, sz / 2); stops.forEach(([o, c]) => r.addColorStop(o, c)); g.fillStyle = r; g.fillRect(0, 0, sz, sz); };
  const tGlow = () => ctex("glow", 128, (g, s) => radial(g, s, [[0, "rgba(255,255,255,1)"], [0.25, "rgba(255,255,255,.55)"], [0.6, "rgba(255,255,255,.12)"], [1, "rgba(255,255,255,0)"]]));
  const tCore = () => ctex("core", 128, (g, s) => radial(g, s, [[0, "rgba(255,255,255,1)"], [0.12, "rgba(255,255,255,.95)"], [0.35, "rgba(255,255,255,.25)"], [1, "rgba(255,255,255,0)"]]));
  const tRay = () => ctex("ray", 256, (g, s) => {
    g.translate(s / 2, s / 2);
    for (let i = 0; i < 16; i++) {
      g.save(); g.rotate((i / 16) * TAU);
      const L = (i % 2 ? 0.55 : 0.98) * s / 2, w = (i % 2 ? 0.05 : 0.09) * s / 2;
      const gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, "rgba(255,255,255,.95)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, -w); g.lineTo(L, 0); g.lineTo(0, w); g.fill(); g.restore();
    }
    g.setTransform(1, 0, 0, 1, 0, 0); radial(g, s, [[0, "rgba(255,255,255,.9)"], [0.2, "rgba(255,255,255,.3)"], [1, "rgba(255,255,255,0)"]]);
  });
  const tSlash = () => ctex("slash", 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.55, "rgba(255,255,255,.35)"); gr.addColorStop(0.92, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, "rgba(0,0,0,1)"); v.addColorStop(0.5, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,1)");
    g.globalCompositeOperation = "destination-out"; g.fillStyle = v; g.fillRect(0, 0, w, h);
  }, 256, 64);
  const tEdge = () => ctex("edge", 64, (g, s) => {
    g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(0, 0, s, s);
    g.strokeStyle = "#fff"; g.lineWidth = 7; g.strokeRect(3, 3, s - 6, s - 6);
    g.lineWidth = 2; g.beginPath(); g.moveTo(3, 3); g.lineTo(s - 3, s - 3); g.stroke();
  });
  const tCard = () => ctex("card", 128, (g, w, h) => {
    g.fillStyle = "#f6f2e8"; g.fillRect(0, 0, w, h); g.strokeStyle = "#444"; g.lineWidth = 6; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = "#c01835"; g.beginPath(); g.moveTo(w / 2, h * 0.28); g.lineTo(w * 0.7, h / 2); g.lineTo(w / 2, h * 0.72); g.lineTo(w * 0.3, h / 2); g.fill();
    g.fillRect(12, 12, 12, 12); g.fillRect(w - 24, h - 24, 12, 12);
  }, 128, 180);
  const tNoise = () => ctex("noise", 128, (g, s) => {
    const d = g.createImageData(s, s);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      const v = 0.5 + 0.5 * Math.sin(x * 0.31 + Math.sin(y * 0.17) * 2.4) * Math.sin(y * 0.23 + Math.cos(x * 0.11) * 2.1);
      const q = (y * s + x) * 4; d.data[q] = d.data[q + 1] = d.data[q + 2] = 255; d.data[q + 3] = Math.floor(clamp(v * v * 255 + (hsh(x * 7 + y * 131) - 0.5) * 60, 0, 255));
    }
    g.putImageData(d, 0, 0);
  });
  /* atlas sprite 4x4 */
  const ATL = () => ctex("atlas", 512, (g, S) => {
    const c = S / 4;
    const cell = (i, fn) => { g.save(); g.translate((i % 4) * c + c / 2, Math.floor(i / 4) * c + c / 2); g.fillStyle = g.strokeStyle = "#fff"; fn(c / 2); g.restore(); };
    const rg = (r, st) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); st.forEach(([o, col]) => q.addColorStop(o, col)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); };
    cell(0, (r) => rg(r, [[0, "rgba(255,255,255,1)"], [0.3, "rgba(255,255,255,.5)"], [1, "rgba(255,255,255,0)"]]));
    cell(1, (r) => { rg(r * 0.4, [[0, "#fff"], [1, "rgba(255,255,255,0)"]]); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, l = i % 2 ? r * 0.35 : r * 0.95; g.lineTo(Math.cos(a) * l, Math.sin(a) * l); g.lineTo(Math.cos(a + PI / 8) * r * 0.12, Math.sin(a + PI / 8) * r * 0.12); } g.fill(); });
    cell(2, (r) => { g.beginPath(); g.moveTo(0, -r * 0.95); g.bezierCurveTo(r * 0.9, -r * 0.4, r * 0.7, r * 0.5, 0, r * 0.95); g.bezierCurveTo(-r * 0.7, r * 0.5, -r * 0.9, -r * 0.4, 0, -r * 0.95); g.fill(); g.strokeStyle = "rgba(0,0,0,.45)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -r * 0.9); g.lineTo(0, r * 0.9); g.stroke(); });
    cell(3, (r) => { g.beginPath(); g.moveTo(0, -r * 0.9); g.bezierCurveTo(r * 0.95, -r * 0.6, r * 0.8, r * 0.7, 0, r * 0.9); g.bezierCurveTo(-r * 0.8, r * 0.7, -r * 0.95, -r * 0.6, 0, -r * 0.9); g.fill(); });
    cell(4, (r) => { g.lineWidth = r * 0.12; g.lineCap = "round"; for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r * 0.92); g.moveTo(0, -r * 0.5); g.lineTo(r * 0.24, -r * 0.72); g.moveTo(0, -r * 0.5); g.lineTo(-r * 0.24, -r * 0.72); g.stroke(); g.restore(); } });
    cell(5, (r) => { g.beginPath(); g.moveTo(0, -r * 0.95); g.bezierCurveTo(r * 0.8, -r * 0.1, r * 0.7, r * 0.9, 0, r * 0.9); g.bezierCurveTo(-r * 0.7, r * 0.9, -r * 0.8, -r * 0.1, 0, -r * 0.95); g.fill(); });
    cell(6, (r) => { g.beginPath(); g.moveTo(0, -r); g.lineTo(r * 0.6, 0); g.lineTo(0, r); g.lineTo(-r * 0.6, 0); g.fill(); });
    cell(7, (r) => { g.fillRect(-r * 0.6, -r * 0.6, r * 1.2, r * 1.2); });
    cell(8, (r) => { g.lineWidth = r * 0.16; g.beginPath(); g.arc(0, 0, r * 0.78, 0, TAU); g.stroke(); });
    cell(9, (r) => rg(r, [[0, "rgba(255,255,255,1)"], [0.18, "rgba(255,255,255,.95)"], [0.4, "rgba(255,255,255,.3)"], [1, "rgba(255,255,255,0)"]]));
    cell(10, (r) => { g.fillRect(-r * 0.16, -r * 0.9, r * 0.32, r * 1.8); g.fillRect(-r * 0.9, -r * 0.16, r * 1.8, r * 0.32); });
    cell(11, (r) => { g.beginPath(); g.moveTo(0, r * 0.8); g.bezierCurveTo(-r * 1.3, -r * 0.1, -r * 0.5, -r * 1, 0, -r * 0.3); g.bezierCurveTo(r * 0.5, -r * 1, r * 1.3, -r * 0.1, 0, r * 0.8); g.fill(); });
    cell(12, (r) => { g.fillRect(-r * 0.5, -r * 0.9, r * 1, r * 1.8); });
    cell(13, (r) => { rg(r * 0.9, [[0, "rgba(255,255,255,.55)"], [0.8, "rgba(255,255,255,.9)"], [0.92, "#fff"], [1, "rgba(255,255,255,0)"]]); });
    cell(14, (r) => { g.font = "bold " + Math.floor(r * 1.5) + "px monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("01", 0, 0); });
    cell(15, (r) => { g.beginPath(); g.moveTo(0, -r * 0.9); g.lineTo(r * 0.85, r * 0.7); g.lineTo(-r * 0.85, r * 0.7); g.fill(); });
  });

  /* ---------- material dan helper ---------- */
  const ADD = { transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide };
  const mAdd = (map, col, op) => new T.MeshBasicMaterial(Object.assign({ map, color: col, opacity: op == null ? 1 : op }, ADD));
  /* poles: cahaya tepi, kilau yang menyapu, dan pendar mengikuti terang warna titik */
  const TIME = { value: 0 };
  A3.TIME = TIME;
  function polishShader(sh, rim) {
    sh.uniforms.uRim = { value: rim };
    sh.uniforms.uTm = TIME;
    sh.fragmentShader = "uniform vec3 uRim;uniform float uTm;\n" + sh.fragmentShader.replace("#include <emissivemap_fragment>", [
      "#include <emissivemap_fragment>",
      "#ifdef USE_COLOR",
      "{ float lm = max(vColor.r, max(vColor.g, vColor.b)); totalEmissiveRadiance *= 0.3 + min(lm * lm, 3.2) * 0.8; }",
      "#endif",
      "{ float fr = pow(1.0 - clamp(abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0), 3.0);",
      "  float gl = pow(max(0.0, sin(dot(vViewPosition.xy, vec2(2.1, 2.9)) - uTm * 2.4)), 40.0);",
      "  totalEmissiveRadiance += uRim * (fr * 0.85 + gl * 0.6); }",
    ].join("\n"));
  }
  function polish(m, col) {
    const rim = C(col).lerp(C(0xffffff), 0.45);
    m.onBeforeCompile = (sh) => polishShader(sh, rim);
    m.customProgramCacheKey = () => "a3polish";
    return m;
  }
  const mSteel = (col, em, metal, rough) => polish(new T.MeshStandardMaterial({ color: col, emissive: em == null ? lerpC(col, 0x000000, 0.55) : em, emissiveIntensity: 0.9, metalness: metal == null ? 0.65 : metal, roughness: rough == null ? 0.38 : rough, flatShading: true }), col);
  const sprite = (map, col, sz, op) => {
    const m = new T.Sprite(new T.SpriteMaterial({ map, color: col, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: op == null ? 1 : op }));
    m.scale.set(sz, sz, 1); m.frustumCulled = false; return m;
  };
  function merge(list) {
    let n = 0; const gs = list.map((g) => (g.index ? g.toNonIndexed() : g));
    gs.forEach((g) => (n += g.attributes.position.count));
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), K = gs.some((g) => g.attributes.color) ? new Float32Array(n * 3).fill(1) : null; let o = 0;
    gs.forEach((g) => { if (!g.attributes.normal) g.computeVertexNormals(); P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); if (K && g.attributes.color) K.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; });
    const r = new T.BufferGeometry(); r.setAttribute("position", new T.BufferAttribute(P, 3)); r.setAttribute("normal", new T.BufferAttribute(N, 3)); if (K) r.setAttribute("color", new T.BufferAttribute(K, 3)); return r;
  }
  const xf = (g, x, y, z, rx, ry, rz, sx, sy, sz) => {
    const m = new T.Matrix4().compose(new T.Vector3(x || 0, y || 0, z || 0), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)), new T.Vector3(sx == null ? 1 : sx, sy == null ? 1 : sy, sz == null ? 1 : sz));
    g.applyMatrix4(m); return g;
  };
  const ext = (shape, d, bev) => new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: !!bev, bevelThickness: bev || 0, bevelSize: bev || 0, bevelSegments: 1, curveSegments: 10 }).translate(0, 0, -d / 2);
  const _m4 = new T.Matrix4(), _q = new T.Quaternion(), _p = new T.Vector3(), _s = new T.Vector3(), _e = new T.Euler(), _up = new T.Vector3(0, 1, 0), _d = new T.Vector3(), _q2 = new T.Quaternion();
  function put(m, i, x, y, z, rx, ry, rz, sx, sy, sz) {
    _e.set(rx || 0, ry || 0, rz || 0); _q.setFromEuler(_e);
    _p.set(x, y, z); _s.set(sx, sy == null ? sx : sy, sz == null ? sx : sz);
    _m4.compose(_p, _q, _s); m.setMatrixAt(i, _m4);
  }
  function inst(X, geo, mat, n, par) {
    const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    for (let i = 0; i < n; i++) m.setColorAt(i, new T.Color(1, 1, 1));
    (par || X.root).add(m); return m;
  }

  /* ---------- pustaka bentuk (sumbu panjang = Y) ----------
     Tiap model membawa warna titik (gradasi pangkal ke ujung, tepi terang, alur menyala)
     yang dikalikan dengan warna skin, jadi bentuknya terbaca tanpa tambahan draw call. */
  const PR = {};
  const shp = (pts) => { const s = new T.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s; };
  const _v = new T.Vector3();
  /* warnai seluruh geometri: fn(x, y, z) -> terang (angka) */
  function tone(g, fn) {
    if (g.index) g = g.toNonIndexed();
    const p = g.attributes.position, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const k = typeof fn === "number" ? fn : fn(p.getX(i), p.getY(i), p.getZ(i), i);
      c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k;
    }
    g.setAttribute("color", new T.BufferAttribute(c, 3));
    return g;
  }
  const circle = (n, k) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, r = k ? k(i) : 1; return [Math.cos(a) * r, Math.sin(a) * r]; });
  /* loft: cincin [y, jariX, terang, geserX, geserZ, putar, jariZ] disambung mengikuti penampang cross */
  function loft(rings, cross, sideTone) {
    const P = [], K = [], n = cross.length;
    const R = rings.map(([y, rx, s, dx, dz, tw, rz]) => cross.map(([cx, cz], i) => {
      const c = Math.cos(tw || 0), sn = Math.sin(tw || 0), x = cx * rx, z = cz * (rz == null ? rx : rz);
      return [x * c - z * sn + (dx || 0), y, x * sn + z * c + (dz || 0), (s == null ? 1 : s) * (sideTone ? sideTone(i) : 1)];
    }));
    const push = (v) => { P.push(v[0], v[1], v[2]); K.push(v[3], v[3], v[3]); };
    const tri = (a, b, c) => { push(a); push(b); push(c); };
    for (let r = 0; r < R.length - 1; r++) for (let i = 0; i < n; i++) {
      const a = R[r][i], b = R[r][(i + 1) % n], c = R[r + 1][(i + 1) % n], d = R[r + 1][i];
      if (rings[r][1] > 0.001) tri(a, c, b);
      if (rings[r + 1][1] > 0.001) tri(a, d, c);
    }
    [0, R.length - 1].forEach((r) => {
      if (rings[r][1] <= 0.001) return;
      const m = [rings[r][3] || 0, rings[r][0], rings[r][4] || 0, (rings[r][2] == null ? 1 : rings[r][2]) * 0.8];
      for (let i = 0; i < n; i++) { const a = R[r][i], b = R[r][(i + 1) % n]; r ? tri(m, b, a) : tri(m, a, b); }
    });
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(new Float32Array(P), 3));
    g.setAttribute("color", new T.BufferAttribute(new Float32Array(K), 3));
    g.computeVertexNormals();
    return g;
  }
  const flute = (k, dep) => circle(k * 2, (i) => (i % 2 ? dep : 1));
  const altT = (hi, lo) => (i) => (i % 2 ? lo : hi);
  const DIAMOND = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const edgeT = (i) => (i % 2 ? 0.72 : 1.45);
  /* permata kecil dipakai sebagai hiasan */
  const jewel = (r, h, k) => loft([[-h, 0, k], [0, r, k * 0.8], [h, 0, k * 1.3]], circle(6), altT(1.2, 0.8));
  /* bilah pipih bermata dua: titik [y, lebar, terang] */
  const blade = (pts, th, dx) => loft(pts.map(([y, w, s]) => [y, w, s, dx ? dx(y) : 0, 0, 0, w > 0.001 ? th : 0]), DIAMOND, edgeT);
  /* lembaran dua sisi: fn(u, v) -> [x, y, z, terang], u 0..1 sepanjang, v -1..1 melintang */
  function sheet(nu, nv, fn) {
    const P = [], K = [];
    const at = (i, j) => fn(i / nu, (j / nv) * 2 - 1);
    const push = (v) => { P.push(v[0], v[1], v[2]); K.push(v[3], v[3], v[3]); };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = at(i, j), b = at(i, j + 1), c = at(i + 1, j + 1), d = at(i + 1, j);
      [a, b, c, a, c, d, a, c, b, a, d, c].forEach(push);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(new Float32Array(P), 3));
    g.setAttribute("color", new T.BufferAttribute(new Float32Array(K), 3));
    g.computeVertexNormals();
    return g;
  }

  /* belati: bilah bertulang tengah, pelindung melengkung, gagang berlilit, batu di pangkal */
  PR.dagger = () => merge([
    blade([[-0.24, 0.1, 0.8], [-0.12, 0.15, 0.9], [0.3, 0.12, 1], [0.45, 0.17, 1.1], [1.05, 0, 1.7]], 0.045),
    loft([[-0.2, 0.015, 2.2], [0.62, 0.012, 2.2]], DIAMOND.map(([x, z]) => [x, z * 4])),
    ...[-1, 1].map((s) => xf(loft([[0, 0.07, 1], [0.22, 0.05, 1.1], [0.4, 0, 1.6]], circle(5)), 0, -0.29, 0, 0, 0, -s * 1.25)),
    xf(jewel(0.1, 0.11, 2), 0, -0.29, 0),
    loft([[-0.66, 0.05, 0.5], [-0.6, 0.07, 0.9], [-0.54, 0.05, 0.4], [-0.48, 0.07, 0.9], [-0.42, 0.05, 0.4], [-0.36, 0.07, 0.9], [-0.32, 0.055, 0.5]], circle(8)),
    xf(jewel(0.1, 0.12, 1.7), 0, -0.76, 0),
  ]);
  /* pecahan: kristal runcing dua ujung tak simetris dengan dua serpih menempel */
  PR.shard = () => merge([
    loft([[-1, 0, 0.45], [-0.35, 0.3, 0.6, 0.02], [-0.1, 0.34, 0.95], [0.42, 0.27, 1.05, -0.03, 0, 0.35], [1.05, 0, 1.9, 0.09]], circle(6), altT(1.25, 0.7)),
    xf(loft([[-0.5, 0, 0.6], [-0.1, 0.11, 0.9], [0.45, 0, 1.8]], circle(5), altT(1.2, 0.75)), 0.3, -0.3, 0.05, 0, 0, -0.45),
    xf(loft([[-0.4, 0, 0.6], [-0.1, 0.09, 0.9], [0.35, 0, 1.6]], circle(4)), -0.26, 0.05, -0.06, 0.2, 0, 0.5),
  ]);
  /* kristal: prisma utama bertingkat dengan gugus anak di pangkal */
  PR.crystal = () => {
    const one = (h, r) => loft([[0, r * 0.82, 0.5], [h * 0.16, r, 0.7], [h * 0.66, r * 0.92, 1], [h * 0.72, r * 0.99, 1.7], [h * 0.76, r * 0.82, 1.1], [h, 0, 2]], circle(6), altT(1.22, 0.72));
    return merge([
      xf(one(1.85, 0.3), 0, -0.68, 0),
      xf(one(0.92, 0.17), 0.24, -0.7, 0.08, 0.14, 0, -0.42),
      xf(one(0.72, 0.14), -0.25, -0.7, -0.02, -0.1, 0.5, 0.5),
      xf(one(0.55, 0.12), 0.02, -0.7, 0.27, 0.55, 1, 0),
    ]);
  };
  /* paku menara: bergalur lima, berkerah, tiga duri samping */
  PR.cone = () => merge([
    loft([[-1, 0.3, 0.55], [-0.9, 0.44, 0.9], [-0.8, 0.44, 1.5], [-0.74, 0.26, 0.55], [-0.55, 0.34, 0.8, 0, 0, 0.2], [0.05, 0.22, 1, 0, 0, 0.7], [0.16, 0.26, 1.6, 0, 0, 0.8], [0.22, 0.17, 0.85, 0, 0, 0.9], [1.05, 0, 2, 0, 0, 1.8]], flute(5, 0.62), altT(1.3, 0.7)),
    ...[0, 1, 2].map((i) => { const a = (i / 3) * TAU; return xf(loft([[0, 0.09, 0.8], [0.3, 0.05, 1.1], [0.58, 0, 1.9]], circle(4)), Math.cos(a) * 0.32, -0.82, Math.sin(a) * 0.32, Math.sin(a) * 0.75, 0, -Math.cos(a) * 0.75); }),
  ]);
  /* taring: melengkung, beralur, bergerigi di sisi dalam, berakar */
  PR.fang = () => {
    const bx = (y) => Math.pow((y + 0.75) / 1.5, 2) * 0.42;
    const ys = [-0.75, -0.66, -0.56, -0.5, -0.15, 0.2, 0.5, 0.82];
    const rs = [0.2, 0.31, 0.3, 0.21, 0.19, 0.14, 0.085, 0];
    const ss = [0.4, 0.55, 0.75, 0.6, 0.85, 1.05, 1.35, 2];
    return merge([
      loft(ys.map((y, i) => [y, rs[i], ss[i], bx(y)]), flute(4, 0.78), altT(1.18, 0.82)),
      ...[-0.28, 0.02, 0.3].map((y, i) => xf(loft([[0, 0.055 - i * 0.008, 0.9], [0.2 - i * 0.02, 0, 1.8]], circle(4)), bx(y) - 0.13 + i * 0.025, y, 0, 0, 0, 1.05)),
    ]);
  };
  /* duri rambat: batang terpilin dengan anak duri berselang */
  PR.thorn = () => {
    const bx = (y) => Math.pow((y + 1.1) / 2.2, 2) * 0.8;
    const rings = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10, y = -1.1 + u * 2.2; rings.push([y, i === 10 ? 0 : 0.19 * (1 - u * 0.82) * (i === 0 ? 1.35 : 1), 0.5 + u * 1.2, bx(y), Math.sin(u * 7) * 0.04, u * 3.4]); }
    return merge([
      loft(rings, flute(3, 0.55), altT(1.3, 0.75)),
      ...[-0.7, -0.3, 0.1, 0.48].map((y, i) => { const s = i % 2 ? 1 : -1; return xf(loft([[0, 0.065 - i * 0.008, 0.9], [0.18, 0.028, 1.2], [0.36 - i * 0.03, 0, 2]], circle(4)), bx(y), y, 0, i % 2 ? 0.4 : -0.3, 0, -s * 0.95); }),
    ]);
  };
  /* monolit: bidang berbevel, gelang di pangkal, alur ukiran menyala, ujung pahat miring */
  PR.slab = () => {
    const cross = [[1, 0.45], [0.7, 1], [0.16, 1], [0, 0.55], [-0.16, 1], [-0.7, 1], [-1, 0.45], [-1, -0.45], [-0.7, -1], [-0.16, -1], [0, -0.55], [0.16, -1], [0.7, -1], [1, -0.45]];
    const t = [1.5, 0.95, 0.9, 2.3, 0.9, 0.95, 1.5, 1.2, 0.7, 0.65, 2.3, 0.65, 0.7, 1.2];
    const R = (y, x, z, s, dx) => [y, x, s, dx || 0, 0, 0, z];
    return merge([
      loft([R(-1, 0.42, 0.15, 0.45), R(-0.9, 0.5, 0.19, 0.7), R(-0.68, 0.5, 0.19, 0.9), R(-0.62, 0.4, 0.14, 0.45), R(-0.55, 0.45, 0.17, 0.75), R(0.3, 0.4, 0.16, 1), R(0.62, 0.34, 0.12, 1.15, 0.03), R(1.08, 0.015, 0.012, 1.8, 0.2)], cross, (i) => t[i]),
      xf(jewel(0.13, 0.19, 1.9), 0, -0.3, 0.2),
      xf(loft([[0, 0.13, 0.6], [0.3, 0.12, 0.9], [0.55, 0, 1.6]], circle(5), altT(1.2, 0.75)), 0.45, -1, 0.1, 0.15, 0, -0.35),
      xf(loft([[0, 0.11, 0.6], [0.2, 0.1, 0.9], [0.42, 0, 1.6]], circle(5), altT(1.2, 0.75)), -0.47, -1, -0.06, -0.2, 0, 0.4),
    ]);
  };
  /* kelopak: cekung, ujung melengkung, urat tengah terang */
  PR.petal = () => sheet(10, 6, (u, v) => {
    const w = Math.sin(Math.PI * Math.pow(u, 0.82)) * 0.56 * (1 - u * u * 0.25);
    return [v * w, -0.9 + u * 1.9 - (1 - v * v) * (u > 0.93 ? 0.09 : 0), v * v * w * 0.6 + Math.pow(u, 3) * 0.34 - Math.sin(u * PI) * 0.1, Math.abs(v) < 0.1 ? 1.7 - u * 0.3 : 0.5 + u * 0.85 + Math.abs(v) * 0.3];
  });
  /* daun: tepi bergerigi, tulang dan urat menyirip */
  PR.leaf = () => merge([
    sheet(12, 6, (u, v) => {
      const tooth = 1 - ((u * 12) % 2 ? 0.16 : 0) * Math.abs(v);
      const w = Math.sin(Math.PI * Math.pow(u, 0.75)) * 0.55 * tooth;
      const vein = Math.sin((u - Math.abs(v) * 0.22) * 34) > 0.55;
      return [v * w, -1 + u * 2 + Math.abs(v) * w * 0.25, Math.abs(v) * w * 0.35 + Math.sin(u * PI * 1.4) * 0.07, vein ? 1.35 : 0.65 + u * 0.4];
    }),
    loft([[-1.25, 0.035, 0.7], [-0.9, 0.04, 1.5], [0.5, 0.022, 1.8], [0.98, 0, 2]], circle(4)),
  ]);
  /* bulu: batang, bilah bulu berlekuk, ujung berpita */
  PR.feather = () => merge([
    sheet(14, 6, (u, v) => {
      const notch = (u > 0.3 && Math.abs(v) > 0.7 && (Math.round(u * 14) % 4 === 1)) ? 0.62 : 1;
      const w = (u < 0.12 ? u * 1.6 : Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.1)) * 0.4) * notch * (v > 0 ? 1 : 0.78) + 0.015;
      const barb = Math.sin((u * 2 - Math.abs(v) * 0.5) * 30) > 0 ? 0.14 : -0.06;
      const band = u > 0.66 && u < 0.76 ? -0.3 : u > 0.84 ? 0.55 : 0;
      return [v * w, -1 + u * 2 + Math.abs(v) * 0.12, Math.abs(v) * w * 0.25 + Math.sin(u * PI) * 0.06, 0.82 + u * 0.25 + barb + band];
    }),
    loft([[-1.2, 0.03, 1], [-0.8, 0.038, 1.9], [0.4, 0.02, 2], [0.96, 0, 2.2]], circle(4)),
  ]);
  /* kartu: bingkai timbul dan lambang belah ketupat */
  PR.card = () => merge([
    tone(new T.BoxGeometry(0.7, 1, 0.02), 0.45),
    ...[[0, 0.47, 0.66, 0.035], [0, -0.47, 0.66, 0.035], [0.31, 0, 0.035, 0.94], [-0.31, 0, 0.035, 0.94], [0, 0.34, 0.36, 0.025], [0, -0.34, 0.36, 0.025]].map(([x, y, w, h]) => xf(tone(new T.BoxGeometry(w, h, 0.04), 1.5), x, y, 0)),
    xf(jewel(0.15, 0.23, 1.8), 0, 0, 0, 0, 0, 0, 1, 1, 0.25),
  ]);
  /* koin: bibir timbul, bintang di kedua muka */
  PR.coin = () => {
    const body = xf(loft([[-0.05, 0.36, 0.55], [-0.075, 0.42, 1.5], [-0.05, 0.5, 1.6], [0.05, 0.5, 1.1], [0.075, 0.42, 1.5], [0.05, 0.36, 0.55]], circle(18), altT(1.06, 0.94)), 0, 0, 0, PI / 2);
    const star = () => loft([[0, 0.27, 1.3], [0.06, 0, 2.2]], flute(5, 0.45), altT(1.2, 0.7));
    return merge([body, xf(star(), 0, 0, 0.05, PI / 2), xf(star(), 0, 0, -0.05, -PI / 2)]);
  };
  /* bola: halus, bersabuk warna, kilau di atas */
  PR.ball = () => tone(new T.SphereGeometry(0.5, 20, 14), (x, y, z) => {
    const lat = y * 2, hi = Math.max(0, (x * -0.5 + y * 0.7 + z * 0.5) * 2 - 0.55);
    return 0.62 + lat * 0.22 + (Math.sin(lat * 9 + Math.sin(x * 9) * 0.8) > 0.45 ? 0.42 : 0) + hi * 1.7;
  });
  /* permata potong berlian */
  PR.gem = () => loft([[-0.66, 0, 1.9], [-0.06, 0.52, 0.6, 0, 0, 0], [0.04, 0.56, 1.8, 0, 0, 0], [0.26, 0.42, 1, 0, 0, PI / 8], [0.38, 0.27, 1.7, 0, 0, 0]], circle(8), altT(1.25, 0.68));
  /* batu: bongkah bersudut, sebagian muka menyala seperti retakan */
  PR.rock = () => {
    const g = new T.IcosahedronGeometry(0.56, 1).toNonIndexed(), p = g.attributes.position, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const k = 0.72 + hsh(Math.round(x * 9) + Math.round(y * 13) * 7 + Math.round(z * 11) * 3) * 0.55;
      p.setXYZ(i, x * k, y * k * 0.86, z * k);
    }
    for (let f = 0; f < p.count / 3; f++) {
      const h = hsh(f * 5.17), s = h < 0.14 ? 2.3 : 0.55 + h * 0.6;
      for (let j = 0; j < 9; j++) c[f * 9 + j] = s;
    }
    g.setAttribute("color", new T.BufferAttribute(c, 3));
    g.computeVertexNormals();
    return g;
  };
  /* kubus berbevel dengan panel dan baut di tiap muka */
  PR.cube = () => {
    const h = 0.3, sq = shp([[-h, -h], [h, -h], [h, h], [-h, h]]);
    const body = tone(new T.ExtrudeGeometry(sq, { depth: 0.6, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1, bevelSegments: 1 }).translate(0, 0, -0.3), (x, y, z) => { const n = [Math.abs(x), Math.abs(y), Math.abs(z)].filter((v) => v > 0.31).length; return n > 1 ? 1.7 : 0.7; });
    const faces = [[0, 0, 0], [0, PI, 0], [0, PI / 2, 0], [0, -PI / 2, 0], [-PI / 2, 0, 0], [PI / 2, 0, 0]];
    return merge([body, ...faces.map(([rx, ry]) => {
      const plate = loft([[0, 0.27, 0.5], [0.035, 0.22, 1.1], [0.02, 0.14, 0.45], [0.07, 0, 2.2]], circle(4).map(([x, z]) => [(x - z) * 0.9, (x + z) * 0.9]));
      xf(plate, 0, 0, 0, PI / 2);
      plate.translate(0, 0, 0.395);
      return xf(plate, 0, 0, 0, rx, ry, 0);
    })]);
  };
  PR.cubePlain = () => new T.BoxGeometry(0.8, 0.8, 0.8);
  PR.hexPlain = () => xf(new T.CylinderGeometry(0.55, 0.55, 0.07, 6), 0, 0, 0, PI / 2);
  /* pelat heksagon: bingkai timbul dan inti */
  PR.hex = () => xf(loft([[-0.035, 0.46, 0.5], [-0.07, 0.52, 1.7], [-0.02, 0.58, 1.2], [0.02, 0.58, 1.2], [0.07, 0.52, 1.7], [0.035, 0.45, 0.55], [0.04, 0.24, 0.65], [0.09, 0.2, 1.6], [0.14, 0, 2.2]], circle(6), altT(1.12, 0.88)), 0, 0, 0, PI / 2);
  /* tetesan: gemuk di bawah, ujung memanjang, sabuk cahaya */
  PR.drop = () => merge([
    loft([[-0.7, 0, 0.5], [-0.62, 0.2, 0.55], [-0.42, 0.34, 0.7], [-0.14, 0.36, 1], [-0.08, 0.37, 1.8], [-0.02, 0.34, 1], [0.28, 0.2, 1.2], [0.55, 0.08, 1.6, 0.03], [0.86, 0, 2.2, 0.09]], circle(10), altT(1.05, 0.92)),
    xf(jewel(0.07, 0.09, 2.4), 0.3, 0.34, 0.1),
    xf(jewel(0.05, 0.065, 2.2), -0.24, 0.56, -0.08),
  ]);
  PR.ring = () => merge([
    tone(new T.TorusGeometry(0.5, 0.05, 6, 36), (x, y) => 1 + Math.sin(Math.atan2(y, x) * 3) * 0.35),
    tone(new T.TorusGeometry(0.42, 0.014, 4, 36), 1.8),
    ...Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * TAU; return xf(jewel(0.065, 0.12, 2), Math.cos(a) * 0.57, Math.sin(a) * 0.57, 0, 0, 0, a - PI / 2); }),
  ]);
  /* cakram bi: gelang lebar berukir bulatan */
  PR.disc = () => merge([
    tone(new T.TorusGeometry(0.5, 0.15, 8, 36), (x, y, z) => (Math.abs(z) > 0.1 ? 0.75 : 1.05)),
    tone(new T.TorusGeometry(0.66, 0.03, 5, 36), 1.7),
    tone(new T.TorusGeometry(0.33, 0.03, 5, 28), 1.7),
    ...Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * TAU; return [1, -1].map((s) => xf(tone(new T.TorusGeometry(0.055, 0.022, 4, 8), 1.6), Math.cos(a) * 0.5, Math.sin(a) * 0.5, s * 0.14)); }).flat(),
  ]);
  /* bintang bersegi timbul dua sisi */
  PR.star = () => {
    const out = flute(5, 0.42).map(([x, z]) => [z, x]);
    const P = [], K = [];
    const push = (x, y, z, s) => { P.push(x, y, z); K.push(s, s, s); };
    for (let i = 0; i < 10; i++) {
      const a = out[i], b = out[(i + 1) % 10], s = i % 2 ? 0.7 : 1.3;
      push(0, 0, 0.26, 2); push(b[0], b[1], 0, s); push(a[0], a[1], 0, s);
      push(0, 0, -0.26, 2); push(a[0], a[1], 0, s); push(b[0], b[1], 0, s);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(new Float32Array(P), 3));
    g.setAttribute("color", new T.BufferAttribute(new Float32Array(K), 3));
    g.computeVertexNormals();
    return merge([g, xf(tone(new T.TorusGeometry(0.22, 0.03, 4, 10), 1.9), 0, 0, 0.17), xf(tone(new T.TorusGeometry(0.22, 0.03, 4, 10), 1.9), 0, 0, -0.17)]);
  };
  /* kepingan salju: enam dahan bercabang dan inti */
  PR.flake = () => {
    const bar = (len, w, s) => blade([[0, w, s * 0.8], [len * 0.7, w * 0.8, s], [len, 0, s * 1.6]], 0.035);
    const arms = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      const arm = merge([bar(1, 0.07, 1.1), ...[[0.36, 0.36], [0.64, 0.25]].map(([y, l]) => [-1, 1].map((s) => xf(bar(l, 0.045, 1.2), 0, y, 0, 0, 0, s * 0.95))).flat()]);
      arms.push(xf(arm, 0, 0, 0, 0, 0, a));
    }
    return merge([...arms, xf(loft([[-0.09, 0, 2], [0, 0.22, 0.9], [0.09, 0, 2]], circle(6), altT(1.3, 0.7)), 0, 0, 0, PI / 2)]);
  };
  /* roda gigi: berbevel, berlubang jari-jari, poros bertingkat */
  PR.gear = () => {
    const s = new T.Shape(), n = 10;
    for (let i = 0; i < n * 4; i++) { const a = (i / (n * 4)) * TAU, k = i % 4, r = k == 1 || k == 2 ? 0.98 : 0.76; (i ? s.lineTo : s.moveTo).call(s, Math.cos(a) * r, Math.sin(a) * r); }
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU, h = new T.Path(); h.absarc(Math.cos(a) * 0.46, Math.sin(a) * 0.46, 0.15, 0, TAU, true); s.holes.push(h); }
    const h0 = new T.Path(); h0.absarc(0, 0, 0.17, 0, TAU, true); s.holes.push(h0);
    const body = tone(new T.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelSegments: 1, curveSegments: 6 }).translate(0, 0, -0.06), (x, y, z) => (Math.hypot(x, y) > 0.82 ? 1.35 : Math.abs(z) > 0.085 ? 0.75 : 1.1));
    return merge([body, ...[0.11, -0.11].map((z) => [xf(tone(new T.TorusGeometry(0.21, 0.04, 5, 16), 1.8), 0, 0, z), xf(tone(new T.TorusGeometry(0.66, 0.022, 4, 30), 1.6), 0, 0, z * 0.95)]).flat()]);
  };
  /* ikan: badan berisi, sirip, mata */
  PR.fish = () => {
    const body = loft([[-0.55, 0.04, 0.7], [-0.3, 0.14, 0.8], [0.15, 0.3, 1], [0.55, 0.27, 1.1], [0.85, 0.15, 1.2], [1.02, 0, 1.5]].map(([y, r, s]) => [y, r, s, 0, 0, 0, r * 0.5]), circle(8), (i) => (i === 2 || i === 6 ? 1.25 : i % 2 ? 0.8 : 1));
    const fin = (pts, s) => tone(ext(shp(pts), 0.025), (x, y) => s + Math.sin(x * 40 + y * 18) * 0.3);
    return xf(merge([
      body,
      fin([[0, -0.45], [0.46, -1.05], [0.1, -0.88], [0, -0.82], [-0.1, -0.88], [-0.46, -1.05]], 1.45),
      fin([[0.24, 0.35], [0.55, -0.02], [0.2, -0.05]], 1.5),
      fin([[-0.24, 0.25], [-0.48, -0.05], [-0.18, -0.08]], 1.3),
      ...[1, -1].map((s) => xf(tone(new T.SphereGeometry(0.065, 6, 5), 2.6), 0.1, 0.72, s * 0.12)),
    ]), 0, 0, 0);
  };
  /* tombak: gagang bergelang, mata daun bertulang, sayap pelindung */
  PR.lance = () => merge([
    loft([[-1.12, 0, 1.7], [-0.96, 0.075, 1], [-0.88, 0.04, 0.6], [-0.3, 0.035, 0.8], [-0.27, 0.065, 1.6], [-0.21, 0.035, 0.7], [0.68, 0.04, 0.9]], circle(8), altT(1.15, 0.85)),
    blade([[0.68, 0.05, 0.9], [0.84, 0.16, 1.1], [0.95, 0.12, 1.2], [1.42, 0, 1.9]], 0.045),
    ...[-1, 1].map((s) => xf(blade([[0, 0.05, 0.9], [0.14, 0.075, 1.2], [0.42, 0, 1.8]], 0.025), s * 0.03, 0.66, 0, 0, 0, -s * 0.95)),
    xf(jewel(0.085, 0.09, 2.2), 0, 0.68, 0),
  ]);
  /* balon: mengilap, simpul, tali bergelombang */
  PR.balloon = () => {
    const skin = tone(new T.SphereGeometry(0.5, 16, 12), (x, y, z) => 0.7 + y * 0.4 + Math.max(0, (x * -0.5 + y * 0.6 + z * 0.6) * 2 - 0.6) * 1.8 + (Math.sin(Math.atan2(z, x) * 6) > 0.7 ? 0.25 : 0));
    const string = [];
    for (let i = 0; i < 6; i++) string.push(xf(tone(new T.CylinderGeometry(0.01, 0.01, 0.24, 3), 1.3), Math.sin(i * 1.7) * 0.05, -0.24 - i * 0.22, 0, 0, 0, Math.cos(i * 1.7) * 0.38));
    return merge([xf(skin, 0, 0.5, 0, 0, 0, 0, 0.86, 1.1, 0.86), xf(tone(new T.ConeGeometry(0.075, 0.13, 8), 0.7), 0, -0.07, 0), ...string]);
  };
  PR.bone = () => tone(merge([xf(new T.CylinderGeometry(0.08, 0.08, 1.1, 8), 0, 0, 0), ...[[0.09, 0.58], [-0.09, 0.58], [0.09, -0.58], [-0.09, -0.58]].map(([x, y]) => xf(new T.SphereGeometry(0.16, 8, 6), x, y, 0))]), (x, y) => 0.75 + Math.abs(y) * 0.6);
  /* jamur: tudung berbibir dan berbintik, insang, dua anak jamur */
  PR.shroom = () => {
    const one = (dots) => {
      const stem = loft([[0, 0.17, 0.6], [0.12, 0.11, 0.8, 0.02], [0.45, 0.085, 1, 0.05], [0.7, 0.11, 1.3]], circle(8));
      const cap = loft([[0.66, 0.1, 2.1], [0.6, 0.5, 1.7], [0.63, 0.58, 1.3], [0.76, 0.54, 0.8], [0.94, 0.38, 0.9], [1.06, 0.18, 1], [1.1, 0, 1.1]], circle(14), altT(1.08, 0.9));
      const spots = dots ? [[0.3, 0.98, 0.14, 0.09], [-0.26, 1.0, -0.1, 0.075], [0.02, 1.06, -0.24, 0.06], [-0.1, 0.9, 0.42, 0.07], [0.44, 0.84, -0.22, 0.065], [-0.48, 0.82, 0.12, 0.06]].map(([x, y, z, r]) => xf(tone(new T.SphereGeometry(r, 7, 5), 2.2), x, y, z, 0, 0, 0, 1, 0.55, 1)) : [];
      return merge([stem, cap, ...spots]);
    };
    return merge([one(true), xf(one(false), 0.42, 0, 0.14, 0.1, 0, -0.35, 0.46, 0.46, 0.46), xf(one(false), -0.34, 0, 0.3, 0.3, 0, 0.3, 0.34, 0.34, 0.34)]);
  };
  /* prisma zamrud: tiang segi enam bergelang dengan anak prisma */
  PR.hexcol = () => {
    const one = (h, r) => loft([[0, r * 0.9, 0.45], [h * 0.06, r * 1.12, 1], [h * 0.13, r, 0.7], [h * 0.62, r * 0.94, 1], [h * 0.66, r * 1.1, 1.8], [h * 0.71, r * 0.9, 1], [h * 0.84, r * 0.72, 1.3], [h * 0.82, r * 0.34, 0.6], [h, 0, 2.2]], circle(6), altT(1.22, 0.74));
    return merge([xf(one(2.3, 0.38), 0, -0.9, 0), xf(one(1.1, 0.19), 0.42, -0.92, 0.1, 0.1, 0.4, -0.25), xf(one(0.8, 0.16), -0.4, -0.92, -0.1, -0.14, 0.2, 0.3)]);
  };
  /* pecahan tanah di pangkal duri */
  PR.rubble = () => merge(Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * TAU + hsh(i) * 0.8, r = 0.5 + hsh(i + 3) * 0.3, h = 0.45 + hsh(i + 7) * 0.55; return xf(loft([[0, 0.17, 0.5], [h * 0.4, 0.15, 0.85], [h, 0, 1.9]], circle(4 + (i % 2)), altT(1.2, 0.75)), Math.cos(a) * r, 0, Math.sin(a) * r, Math.sin(a) * 0.6, a, -Math.cos(a) * 0.6); }));
  PR.decal = () => xf(new T.PlaneGeometry(1, 1), 0, 0, 0, -PI / 2);
  /* roh: kepala bercahaya, mata gelap, ekor api meliuk ke bawah */
  PR.wisp = () => merge([
    loft([[-1.15, 0, 0.35, 0.26], [-0.8, 0.07, 0.5, -0.05], [-0.45, 0.17, 0.65, -0.1], [-0.1, 0.34, 0.9], [0.14, 0.38, 1.15], [0.38, 0.26, 1.4], [0.5, 0, 1.8]], circle(10), altT(1.12, 0.86)),
    ...[-1, 1].map((s) => xf(tone(new T.SphereGeometry(0.07, 7, 6), 0.05), s * 0.13, 0.16, 0.34, 0, 0, -s * 0.4, 1, 1.5, 0.5)),
    ...[-1, 1].map((s) => xf(loft([[0, 0.09, 1], [-0.3, 0.05, 0.8, s * 0.12], [-0.62, 0, 0.45, s * 0.06]], circle(5)), s * 0.26, -0.02, -0.08, 0, 0, s * 0.5)),
  ]);
  /* lentera arwah: atap, kerangka berjeruji, inti menyala, rumbai */
  PR.lantern = () => merge([
    loft([[0.34, 0.46, 0.5], [0.4, 0.5, 1.3], [0.46, 0.3, 0.6], [0.62, 0.1, 0.9], [0.7, 0, 1.2]], circle(6), altT(1.15, 0.8)),
    xf(tone(new T.TorusGeometry(0.1, 0.025, 5, 12), 1.4), 0, 0.77, 0),
    loft([[-0.4, 0.1, 2.4], [-0.1, 0.26, 3], [0.14, 0.22, 2.6], [0.3, 0.06, 2]], circle(8)),
    ...circle(6).map(([x, z]) => xf(tone(new T.CylinderGeometry(0.026, 0.026, 0.8, 4), 0.55), x * 0.37, -0.06, z * 0.37)),
    ...[-0.1].map((y) => xf(tone(new T.TorusGeometry(0.38, 0.022, 4, 6), 0.8), 0, y, 0, PI / 2)),
    loft([[-0.66, 0, 1], [-0.56, 0.12, 0.7], [-0.48, 0.42, 1.3], [-0.4, 0.4, 0.5]], circle(6), altT(1.15, 0.8)),
    ...[-0.12, 0, 0.12].map((x) => xf(loft([[-0.3, 0, 1.8], [-0.12, 0.035, 1], [0, 0.015, 0.7]], circle(4)), x, -0.66, 0)),
  ]);
  /* bola pusaka: inti, sabuk miring, mahkota duri */
  PR.orb = () => merge([
    tone(new T.SphereGeometry(0.4, 14, 10), (x, y, z) => 0.55 + y * 0.6 + (Math.abs(Math.sin(Math.atan2(z, x) * 4)) < 0.22 ? 0.7 : 0)),
    xf(tone(new T.TorusGeometry(0.56, 0.04, 5, 28), 1.8), 0, 0, 0, PI / 2 + 0.35),
    ...[[0, 1], [0, -1]].map(([x, d]) => xf(loft([[0, 0.12, 1], [0.16, 0.06, 1.3], [0.4, 0, 2.2]], circle(4)), x, d * 0.36, 0, d < 0 ? PI : 0)),
    ...circle(4).map(([x, z]) => xf(jewel(0.07, 0.13, 2.3), x * 0.57, 0, z * 0.57, z * 0.35, 0, 0)),
  ]);
  const PRC = {};
  PR.link = () => LINKG();
  const LINKG = () => { const g = new T.TorusGeometry(0.5, 0.13, 7, 18); g.scale(0.64, 1, 1); return g; };
  const prim = (k) => PRC[k] || (PRC[k] = tone_(PR[k](), k));
  /* bentuk yang belum membawa warna diberi putih supaya material ber-vertexColors tidak jadi hitam */
  const tone_ = (g, k) => (g.attributes.color || k === "cubePlain" || k === "hexPlain" || k === "decal" ? g : tone(g, 1));
  const SMOOTH = { ball: 1, balloon: 1, bone: 1 };
  A3.PR = PR;
  A3.prim = prim;


  /* ---------- sistem partikel (shader, satu titik per partikel) ---------- */
  const PVS = `attribute vec4 aS;attribute float aC;uniform float uT,uType,uR,uH,uSize,uPx,uSpd;uniform vec3 uC1,uC2;varying vec4 vC;varying float vCell;
float hh(float x){return fract(sin(x*127.1)*43758.5453);}
vec3 hue(float h){return clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);}
void main(){
 float rate=(0.12+aS.y*0.2)*uSpd;float p=fract(uT*rate+aS.x);float ph=uT*rate+aS.x;
 float s=aS.y>0.5?1.:-1.;float a0=aS.z*6.2831+uT*(0.25+aS.w*0.5)*s*uSpd;float rr=uR*(0.3+aS.y*0.95);
 vec3 pos=vec3(0.);float al=1.;float sz=1.;float T=uType;
 if(T<0.5){float k=1.-p*0.45;pos=vec3(cos(a0)*rr*k,p*uH*2.4,sin(a0)*rr*k);al=sin(p*3.1416);sz=1.-p*0.55;}
 else if(T<1.5){float q=1.-p;float w=a0+p*2.;pos=vec3(cos(w)*rr*1.25,q*uH*3.4,sin(w)*rr*1.25);al=smoothstep(0.,.12,p)*smoothstep(0.,.12,1.-p);}
 else if(T<2.5){pos=vec3(cos(a0)*rr,uH*(0.1+0.9*hh(aS.x*91.))+sin(uT*0.8+aS.x*30.)*0.25*uH,sin(a0)*rr);al=0.5+0.5*sin(uT*1.4+aS.x*40.);}
 else if(T<3.5){float q=1.-p;float w=a0*0.5;pos=vec3(cos(w)*rr*1.2+sin(p*9.+aS.x*20.)*0.35,q*uH*3.2,sin(w)*rr*1.2+cos(p*7.+aS.y*20.)*0.35);al=smoothstep(0.,.1,p)*smoothstep(0.,.15,1.-p);}
 else if(T<4.5){float w=a0*1.8;float rad=rr*(0.4+p*0.9);pos=vec3(cos(w)*rad,p*uH*0.5+hh(aS.x)*uH*0.6,sin(w)*rad);al=sin(p*3.1416)*0.9;}
 else if(T<5.5){float w=a0*2.6;float rad=rr*0.55*(0.55+aS.w*0.7)*(1.+p*0.35);pos=vec3(cos(w)*rad,hh(aS.x*5.)*uH*1.9+p*uH*0.3,sin(w)*rad);al=0.55+0.45*sin(p*6.2831);}
 else if(T<6.5){pos=vec3(cos(a0)*rr*0.9+sin(uT*1.5+aS.x*30.)*0.15,p*uH*2.6,sin(a0)*rr*0.9+cos(uT*1.3+aS.y*30.)*0.15);al=smoothstep(0.,.1,p)*(1.-smoothstep(.85,1.,p));sz=0.8+aS.w*1.3;}
 else if(T<7.5){float th=aS.z*6.2831;float ph2=acos(aS.w*2.-1.);float R=uR*(0.8+aS.y*1.1);float w=th+uT*0.15*s;pos=vec3(sin(ph2)*cos(w)*R,uH*0.8+cos(ph2)*R*0.8,sin(ph2)*sin(w)*R);al=pow(0.5+0.5*sin(uT*(1.5+aS.x*3.)+aS.x*50.),2.);}
 else if(T<8.5){float f=floor(uT*10.+aS.x*60.);float th=hh(f+aS.x*7.)*6.2831;float R=uR*(0.5+hh(f*1.7+aS.y)*0.9);pos=vec3(cos(th)*R,hh(f*3.1+aS.w)*uH*1.8,sin(th)*R);al=step(0.55,hh(f*2.3+aS.x*3.));sz=0.6+hh(f)*0.9;}
 else if(T<9.5){float q=1.-p;pos=vec3(cos(a0)*rr*1.1+sin(uT+aS.x*40.)*0.3,q*uH*3.,sin(a0)*rr*1.1);al=smoothstep(0.,.1,p)*smoothstep(0.,.2,1.-p)*0.8;sz=0.9;}
 else if(T<10.5){float w=uT*0.4+aS.x*40.;pos=vec3(cos(a0)*rr+sin(w*1.3)*uR*0.4,uH*0.2+(0.5+0.5*sin(w*0.9+aS.y*9.))*uH*1.6,sin(a0)*rr+cos(w*1.1)*uR*0.4);al=pow(0.5+0.5*sin(uT*1.8+aS.x*60.),1.6);}
 else if(T<11.5){float k=p;pos=vec3(cos(a0+k*3.)*rr*(0.5+k*0.9),k*uH*3.,sin(a0+k*3.)*rr*(0.5+k*0.9));al=sin(p*3.1416)*0.8;sz=0.7+k*1.6;}
 else if(T<12.5){float q=1.-p;pos=vec3(cos(a0)*rr*1.3+sin(p*12.+aS.x*20.)*0.3,q*uH*3.4,sin(a0)*rr*1.3);al=smoothstep(0.,.08,p)*smoothstep(0.,.08,1.-p);}
 else if(T<13.5){float q=1.-fract(uT*(0.25+aS.y*0.35)+aS.x);float cx=floor(cos(a0)*rr*3.)/3.;float cz=floor(sin(a0)*rr*3.)/3.;pos=vec3(cx,q*uH*2.6,cz);al=smoothstep(0.,.1,q)*q;sz=0.9;}
 else if(T<14.5){float w=a0*1.2;pos=vec3(cos(w)*rr*0.85,uH*(0.1+0.8*hh(aS.x*17.))+sin(uT*2.+aS.x*20.)*0.1,sin(w)*rr*0.85);al=pow(0.5+0.5*sin(uT*3.+aS.x*60.),3.);}
 else if(T<15.5){float k=p;pos=vec3(cos(a0)*rr*(1.+k*0.3)*1.2,0.05+k*uH*0.7,sin(a0)*rr*(1.+k*0.3)*1.2);al=sin(k*3.1416)*0.7;sz=1.2;}
 else if(T<16.5){float k=p;pos=vec3(cos(a0)*rr*0.5*(1.+k),k*uH*2.8,sin(a0)*rr*0.5*(1.+k));al=sin(k*3.1416)*0.45;sz=1.3+k*2.5;}
 else if(T<17.5){float f=floor(uT*3.+aS.x*20.);float th=hh(f+aS.x)*6.2831;float R=uR*(0.4+hh(f*1.3+aS.y)*0.9);pos=vec3(cos(th)*R,hh(f*2.1+aS.w)*uH*2.,sin(th)*R);float fr=fract(uT*3.+aS.x*20.);al=sin(fr*3.1416);sz=0.5+al;}
 else if(T<18.5){float f=fract(uT*(0.5+aS.y*0.6)+aS.x);float g=f*f;pos=vec3(cos(a0)*rr*0.8,uH*1.1-g*uH*1.5,sin(a0)*rr*0.8);al=smoothstep(0.,.1,f)*(1.-g);sz=0.8;}
 else {float k=1.-p;float w=a0+p*4.;pos=vec3(cos(w)*rr*1.6*k,uH*(0.2+aS.w*0.9)*(0.3+k),sin(w)*rr*1.6*k);al=smoothstep(0.,.15,p)*(1.-p);sz=0.6+k;}
 vec3 col=mix(uC1,uC2,aS.w);if(T>11.5&&T<12.5)col=hue(aS.w+aS.x);
 vec4 mv=modelViewMatrix*vec4(pos,1.);gl_Position=projectionMatrix*mv;gl_PointSize=uSize*uPx*sz/max(0.1,-mv.z);vC=vec4(col,al);vCell=aC;}`;
  const PFS = `uniform sampler2D uMap;varying vec4 vC;varying float vCell;void main(){vec2 c=vec2(mod(vCell,4.),floor(vCell/4.));vec2 uv=(vec2(c.x,3.-c.y)+vec2(gl_PointCoord.x,gl_PointCoord.y))/4.;vec4 t=texture2D(uMap,uv);gl_FragColor=vec4(vC.rgb*t.rgb,1.)*t.a*vC.a;if(gl_FragColor.a<0.01)discard;}`;
  A3.particles = function (X, p) {
    const n = Math.max(8, Math.round((p.n || 80) * Q())), geo = new T.BufferGeometry();
    const S = new Float32Array(n * 4), Cc = new Float32Array(n);
    const rnd = (k) => hsh(k * 12.9898 + X.i * 3.7 + (p.type || 0) * 5.1);
    for (let i = 0; i < n; i++) { S[i * 4] = rnd(i * 4 + 1); S[i * 4 + 1] = rnd(i * 4 + 2); S[i * 4 + 2] = rnd(i * 4 + 3); S[i * 4 + 3] = rnd(i * 4 + 4); Cc[i] = Array.isArray(p.cell) ? p.cell[i % p.cell.length] : p.cell || 0; }
    geo.setAttribute("position", new T.BufferAttribute(new Float32Array(n * 3), 3));
    geo.setAttribute("aS", new T.BufferAttribute(S, 4)); geo.setAttribute("aC", new T.BufferAttribute(Cc, 1));
    geo.boundingSphere = new T.Sphere(new T.Vector3(), 50);
    const mat = new T.ShaderMaterial({ vertexShader: PVS, fragmentShader: PFS, transparent: true, depthWrite: false, blending: p.norm ? T.NormalBlending : T.AdditiveBlending, uniforms: { uT: { value: 0 }, uType: { value: p.type || 0 }, uR: { value: (p.r || 2.4) * X.u }, uH: { value: (p.h || 1.6) * X.u }, uSize: { value: (p.size || 0.5) * X.u }, uPx: { value: 300 }, uSpd: { value: p.spd || 1 }, uC1: { value: C(p.c1 == null ? X.c.a : p.c1) }, uC2: { value: C(p.c2 == null ? 0xffffff : p.c2) }, uMap: { value: ATL() } } });
    const pt = new T.Points(geo, mat); pt.frustumCulled = false; pt.renderOrder = 6; X.root.add(pt);
    X.on((t, cl, r) => { mat.uniforms.uT.value = t; mat.uniforms.uPx.value = r.domElement.height * 0.5; });
    return pt;
  };

  /* ---------- sigil tanah ---------- */
  function sigilTex(kind, seed) {
    return ctex("sg" + kind + ":" + seed, 512, (g, S) => {
      g.translate(S / 2, S / 2); g.strokeStyle = g.fillStyle = "#fff"; g.lineCap = g.lineJoin = "round";
      const R = S / 2 - 8, rnd = (i) => hsh(seed * 17.3 + i * 3.11);
      const ring = (r, w, d) => { g.lineWidth = w; g.setLineDash(d || []); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.setLineDash([]); };
      const ln = (x0, y0, x1, y1, w) => { g.lineWidth = w || 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
      const pol = (n, r, rot, w) => { g.lineWidth = w || 3; g.beginPath(); for (let i = 0; i <= n; i++) { const a = rot + (i / n) * TAU; g[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); };
      { const q = g.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, "rgba(255,255,255,.34)"); q.addColorStop(0.55, "rgba(255,255,255,.1)"); q.addColorStop(1, "rgba(255,255,255,0)"); const fs = g.fillStyle; g.fillStyle = q; g.fillRect(-S / 2, -S / 2, S, S); g.fillStyle = fs; }
      ring(R, 6); ring(R * 0.94, 2);
      if (kind == "gear") {
        for (let i = 0; i < 28; i++) { g.save(); g.rotate((i / 28) * TAU); g.fillRect(-7, -R * 0.84, 14, R * 0.12); g.restore(); }
        ring(R * 0.8, 4); ring(R * 0.58, 8); for (let i = 0; i < 8; i++) { g.save(); g.rotate((i / 8) * TAU); ln(0, -R * 0.2, 0, -R * 0.56, 8); g.restore(); } ring(R * 0.2, 6);
      } else if (kind == "poly") {
        const n = 5 + Math.floor(rnd(1) * 4), k = n > 6 ? 3 : 2; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= n; i++) { const a = -PI / 2 + ((i * k) % n) / n * TAU; g[i ? "lineTo" : "moveTo"](Math.cos(a) * R * 0.8, Math.sin(a) * R * 0.8); } g.stroke();
        ring(R * 0.82, 3); pol(n, R * 0.45, -PI / 2, 3); for (let i = 0; i < n; i++) { const a = -PI / 2 + (i / n) * TAU; g.beginPath(); g.arc(Math.cos(a) * R * 0.88, Math.sin(a) * R * 0.88, 9, 0, TAU); g.fill(); }
      } else if (kind == "petal") {
        const n = 8 + Math.floor(rnd(2) * 5);
        for (let L = 0; L < 2; L++) for (let i = 0; i < n; i++) { g.save(); g.rotate((i + L * 0.5) / n * TAU); const r0 = R * (0.18 + L * 0.1), r1 = R * (0.78 - L * 0.16), w = R * (0.2 - L * 0.04); g.lineWidth = 3; g.beginPath(); g.moveTo(0, -r0); g.bezierCurveTo(w, -(r0 + r1) / 2, w * 0.6, -r1 * 0.95, 0, -r1); g.bezierCurveTo(-w * 0.6, -r1 * 0.95, -w, -(r0 + r1) / 2, 0, -r0); g.stroke(); g.restore(); }
        ring(R * 0.84, 3, [10, 8]); ring(R * 0.12, 5);
      } else if (kind == "spoke") {
        const n = 14 + Math.floor(rnd(3) * 8);
        for (let i = 0; i < n; i++) { g.save(); g.rotate((i / n) * TAU); g.beginPath(); g.moveTo(-R * 0.05, -R * 0.56); g.lineTo(0, -R * (i % 2 ? 0.8 : 0.93)); g.lineTo(R * 0.05, -R * 0.56); g.fill(); g.restore(); }
        ring(R * 0.5, 5); ring(R * 0.4, 3, [14, 9]); ring(R * 0.2, 4);
      } else if (kind == "web") {
        for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; ln(0, 0, Math.cos(a) * R * 0.92, Math.sin(a) * R * 0.92, 2.5); }
        [0.22, 0.42, 0.62, 0.84].forEach((r) => { g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 12; i++) { const a0 = (i / 12) * TAU, a1 = ((i + 1) / 12) * TAU, am = (a0 + a1) / 2; const x0 = Math.cos(a0) * R * r, y0 = Math.sin(a0) * R * r, xm = Math.cos(am) * R * r * 0.88, ym = Math.sin(am) * R * r * 0.88; if (!i) g.moveTo(x0, y0); g.quadraticCurveTo(xm, ym, Math.cos(a1) * R * r, Math.sin(a1) * R * r); } g.stroke(); });
      } else if (kind == "sonar") {
        [0.25, 0.45, 0.65, 0.85].forEach((r, i) => ring(R * r, 3, i % 2 ? [20, 10] : [60, 14]));
        const gr = g.createConicGradient ? g.createConicGradient(0, 0, 0) : null; if (gr) { gr.addColorStop(0, "rgba(255,255,255,.7)"); gr.addColorStop(0.2, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R * 0.9, 0, TAU); g.fill(); }
        ln(-R * 0.9, 0, R * 0.9, 0, 2); ln(0, -R * 0.9, 0, R * 0.9, 2);
      } else if (kind == "circuit") {
        for (let i = 0; i < 20; i++) { g.save(); g.rotate((i / 20) * TAU); let r = R * 0.22, x = 0; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -r); const seg = 3 + Math.floor(rnd(i) * 3); for (let k = 0; k < seg; k++) { r += R * (0.08 + rnd(i * 5 + k) * 0.12); g.lineTo(x, -r); x += (rnd(i * 7 + k) - 0.5) * R * 0.12; g.lineTo(x, -r); } g.stroke(); g.beginPath(); g.arc(x, -r, 7, 0, TAU); g.fill(); g.restore(); }
        ring(R * 0.2, 6); ring(R * 0.88, 3, [4, 10]);
      } else if (kind == "runes") {
        ring(R * 0.72, 4); ring(R * 0.88, 3);
        for (let i = 0; i < 24; i++) { g.save(); g.rotate((i / 24) * TAU); g.lineWidth = 4; g.beginPath(); const gx = [-9, 9, 0]; for (let k = 0; k < 4; k++) { const x = (rnd(i * 4 + k) - 0.5) * 24, y = -R * (0.74 + rnd(i * 9 + k) * 0.13); g[k ? "lineTo" : "moveTo"](x, y); } g.stroke(); g.restore(); }
        pol(6 + Math.floor(rnd(4) * 3), R * 0.5, 0, 3); ring(R * 0.3, 3);
      } else if (kind == "eye") {
        g.lineWidth = 6; g.beginPath(); g.moveTo(-R * 0.8, 0); g.quadraticCurveTo(0, -R * 0.62, R * 0.8, 0); g.quadraticCurveTo(0, R * 0.62, -R * 0.8, 0); g.stroke();
        ring(R * 0.26, 7); g.beginPath(); g.arc(0, 0, R * 0.12, 0, TAU); g.fill(); for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU; ln(Math.cos(a) * R * 0.3, Math.sin(a) * R * 0.3, Math.cos(a) * R * 0.4, Math.sin(a) * R * 0.4, 2); }
        for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; ln(Math.cos(a) * R * 0.86, Math.sin(a) * R * 0.86, Math.cos(a) * R * 0.78, Math.sin(a) * R * 0.78, 4); }
      } else if (kind == "clock") {
        for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU, l = i % 5 ? 0.03 : 0.1; ln(Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9, Math.cos(a) * R * (0.9 - l), Math.sin(a) * R * (0.9 - l), i % 5 ? 2 : 6); }
        ring(R * 0.7, 3); ring(R * 0.5, 2, [8, 8]); ln(0, 0, R * 0.42, -R * 0.1, 7); ln(0, 0, -R * 0.1, -R * 0.6, 5); ring(R * 0.06, 6);
        for (let i = 0; i < 12; i++) { g.save(); g.rotate((i / 12) * TAU); g.fillRect(-4, -R * 0.66, 8, R * 0.1); g.restore(); }
      } else if (kind == "crack") {
        for (let i = 0; i < 9; i++) { const a0 = (i / 9) * TAU + rnd(i) * 0.4; let x = 0, y = 0, a = a0; g.lineWidth = 7 - 0; g.beginPath(); g.moveTo(0, 0); for (let k = 0; k < 8; k++) { a += (rnd(i * 11 + k) - 0.5) * 0.9; const l = R * 0.12; x += Math.cos(a) * l; y += Math.sin(a) * l; g.lineTo(x, y); if (k > 2 && rnd(i * 13 + k) > 0.6) { g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a + 0.9) * R * 0.15, y + Math.sin(a + 0.9) * R * 0.15); g.stroke(); g.beginPath(); g.moveTo(x, y); g.lineWidth = 6; } } g.stroke(); }
        ring(R * 0.3, 5, [30, 16]);
      } else if (kind == "hex") {
        const h = R * 0.2; g.lineWidth = 3; for (let q = -4; q <= 4; q++) for (let r = -4; r <= 4; r++) { const x = h * 1.5 * q, y = h * Math.sqrt(3) * (r + q / 2); if (Math.hypot(x, y) > R * 0.82) continue; g.beginPath(); for (let i = 0; i <= 6; i++) { const a = (i / 6) * TAU; g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * h * 0.92, y + Math.sin(a) * h * 0.92); } g.stroke(); }
      } else if (kind == "spiral") {
        for (let a = 0; a < 4; a++) { g.lineWidth = 6; g.beginPath(); for (let i = 0; i < 90; i++) { const t = i / 90, r = R * (0.1 + t * 0.82), an = (a / 4) * TAU + t * 5.2; g[i ? "lineTo" : "moveTo"](Math.cos(an) * r, Math.sin(an) * r); } g.stroke(); }
        for (let i = 0; i < 70; i++) { const r = R * (0.15 + rnd(i) * 0.78), an = rnd(i + 99) * TAU; g.beginPath(); g.arc(Math.cos(an) * r, Math.sin(an) * r, 2 + rnd(i + 7) * 4, 0, TAU); g.fill(); }
      } else if (kind == "snow") {
        for (let i = 0; i < 6; i++) { g.save(); g.rotate((i / 6) * TAU); ln(0, 0, 0, -R * 0.85, 6); for (let k = 1; k <= 3; k++) { const y = -R * k * 0.22, l = R * (0.26 - k * 0.04); ln(0, y, l * 0.8, y - l * 0.7, 4); ln(0, y, -l * 0.8, y - l * 0.7, 4); } g.restore(); } ring(R * 0.3, 3);
      } else if (kind == "broken") {
        for (let i = 0; i < 26; i++) { if (i > 22) continue; const a = (i / 26) * TAU; g.save(); g.rotate(a); g.translate(0, -R * 0.78); g.lineWidth = 6; g.beginPath(); if (i % 2) g.ellipse(0, 0, 8, 22, 0, 0, TAU); else g.ellipse(0, 0, 21, 8, 0, 0, TAU); g.stroke(); g.restore(); }
        for (let i = 0; i < 8; i++) { const a = -0.3 + i * 0.05; ln(Math.cos(a) * R * 0.5, Math.sin(a) * R * 0.5, Math.cos(a) * R * 0.62, Math.sin(a) * R * 0.62, 3); } pol(4, R * 0.4, 0.4, 3);
      } else if (kind == "wave") {
        for (let r = 0; r < 4; r++) { g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 120; i++) { const a = (i / 120) * TAU, rr = R * (0.3 + r * 0.17) + Math.sin(a * (6 + r * 2)) * 9; g[i ? "lineTo" : "moveTo"](Math.cos(a) * rr, Math.sin(a) * rr); } g.stroke(); }
      } else if (kind == "pyr") {
        g.lineWidth = 5; for (let k = 0; k < 4; k++) pol(4, R * (0.8 - k * 0.17), PI / 4 + k * 0.2, 4); ring(R * 0.88, 3, [6, 10]);
        g.beginPath(); g.moveTo(0, -R * 0.16); g.lineTo(R * 0.12, R * 0.1); g.lineTo(-R * 0.12, R * 0.1); g.closePath(); g.stroke();
      }
    });
  }
  A3.sigil = function (X, p) {
    const r = (p.r || 3.3) * X.u, ca = p.col == null ? X.c.a : p.col, cb = p.col2 == null ? 0xffffff : p.col2;
    const grp = new T.Group(); grp.position.y = 0.07; X.root.add(grp);
    const A = new T.Group(), B = new T.Group(); grp.add(A, B);
    const a = new T.Mesh(new T.PlaneGeometry(1, 1), mAdd(sigilTex(p.k, p.seed || 1), ca, 0.92)); a.rotation.x = -PI / 2; a.scale.set(r * 2, r * 2, 1); a.renderOrder = 2; A.add(a);
    const b = new T.Mesh(new T.PlaneGeometry(1, 1), mAdd(sigilTex(p.k2 || p.k, (p.seed || 1) + 7), cb, 0.6)); b.rotation.x = -PI / 2; b.scale.set(r * 1.35, r * 1.35, 1); b.position.y = 0.01; b.renderOrder = 3; B.add(b);
    const pr = [0].map(() => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), mAdd(ctex("rsoft", 128, (g, s) => { g.strokeStyle = "#fff"; g.lineWidth = 6; g.beginPath(); g.arc(s / 2, s / 2, s / 2 - 8, 0, TAU); g.stroke(); const q = g.createRadialGradient(s / 2, s / 2, s / 2 - 22, s / 2, s / 2, s / 2); q.addColorStop(0, "rgba(255,255,255,.0)"); q.addColorStop(1, "rgba(255,255,255,0)"); }), ca, 0)); m.rotation.x = -PI / 2; m.renderOrder = 4; grp.add(m); return m; });
    const sp = p.spd == null ? 0.3 : p.spd;
    X.on((t) => {
      A.rotation.y = t * sp; B.rotation.y = -t * sp * 1.7;
      a.material.opacity = 0.8 + Math.sin(t * 2.1) * 0.12;
      pr.forEach((m, k) => { const q = (t * 0.4 + k * 0.5) % 1; m.visible = q < 0.92; m.scale.set(r * (0.4 + q * 1.7), r * (0.4 + q * 1.7), 1); m.material.opacity = 0.65 * (1 - q) * sst(0, 0.1, q); });
    });
    return grp;
  };

  /* ---------- RANTAI: tiap mata rantai berpasangan 90 derajat dan jaraknya = panjang dalam mata ---------- */
  const LINK = () => PRC.link || (PRC.link = (() => { const g = new T.TorusGeometry(0.5, 0.13, 7, 18); g.scale(0.64, 1, 1); return g; })());
  const CH_IN = 0.74;
  A3.chain = function (X, p) {
    const s = p.s; let n = p.n;
    if (!n) { const a = new T.Vector3(), b = new T.Vector3(); let L = 0; p.curve(0, 0, a); for (let i = 1; i <= 56; i++) { p.curve(i / 56, 0, b); L += a.distanceTo(b); a.copy(b); } n = Math.max(6, Math.round(L / (CH_IN * s))); p.fit = true; }
    const mat = new T.MeshStandardMaterial({ color: 0xffffff, metalness: 0.85, roughness: 0.28, emissive: p.em == null ? 0x1c2838 : p.em, emissiveIntensity: 0.9 });
    const m = inst(X, LINK(), mat, n, p.par);
    const NS = 56, pts = Array.from({ length: NS + 1 }, () => new T.Vector3()), acc = new Float32Array(NS + 1);
    const pitch = CH_IN * s, cA = C(p.steel == null ? 0xaab8c8 : p.steel), cB = C(p.glow == null ? X.c.a : p.glow), col = new T.Color();
    const tmp = new T.Vector3(), tan = new T.Vector3(), out = { pts, n, pitch, m, head: new T.Vector3(), headD: new T.Vector3(), tail: new T.Vector3(), tailD: new T.Vector3() };
    const upd = (t) => {
      for (let i = 0; i <= NS; i++) p.curve(i / NS, t, pts[i]);
      acc[0] = 0; for (let i = 1; i <= NS; i++) acc[i] = acc[i - 1] + pts[i].distanceTo(pts[i - 1]);
      const tot = acc[NS]; let seg = 0;
      const pu = p.pulse == null ? 0.55 : p.pulse;
      for (let k = 0; k < n; k++) {
        const L = p.closed || p.fit ? ((k + 0.5) / n) * tot : (k + 0.5) * pitch;
        while (seg < NS - 1 && acc[seg + 1] < L) seg++; if (L < acc[seg]) seg = 0;
        const f = clamp((L - acc[seg]) / Math.max(1e-5, acc[seg + 1] - acc[seg]), 0, 1);
        tmp.lerpVectors(pts[seg], pts[seg + 1], f); tan.subVectors(pts[seg + 1], pts[seg]).normalize();
        _q.setFromUnitVectors(_up, tan); _q2.setFromAxisAngle(_up, (k % 2) * PI / 2 + (p.twist || 0) * k); _q.multiply(_q2);
        _s.set(s, s, s); _m4.compose(tmp, _q, _s); m.setMatrixAt(k, _m4);
        const ph = ((t * pu) % 1.4) - 0.2, d = Math.abs(k / n - ph), hot = Math.max(0, 1 - d * 7);
        col.copy(cA).lerp(cB, hot * 0.9 + (p.base || 0.0)); m.setColorAt(k, col);
        if (k == 0) { out.head.copy(tmp); out.headD.copy(tan); }
        if (k == n - 1) { out.tail.copy(tmp); out.tailD.copy(tan); }
      }
      m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
      if (p.on) p.on(out, t);
    };
    X.on(upd); upd(0);
    return out;
  };
  /* borgol terbuka: setengah cincin tebal + engsel + baut, dipasang di ujung rantai */
  A3.cuff = function (X, col, glow, sc, open) {
    const g = new T.Group(), s = sc || 0.5;
    const mt = mSteel(col == null ? 0xb8c4d2 : col, 0x1a2230, 0.85, 0.3);
    const ag = new T.TorusGeometry(0.5 * s, 0.11 * s, 6, 20, TAU * (open ? 0.78 : 0.95)); if (open) ag.rotateZ(0.7);
    const me = new T.Mesh(merge([ag, xf(new T.BoxGeometry(0.34 * s, 0.34 * s, 0.3 * s), 0, 0.5 * s, 0), xf(new T.CylinderGeometry(0.07 * s, 0.07 * s, 0.4 * s, 8), 0, 0.5 * s, 0, PI / 2)]), mt); g.add(me);
    return g;
  };

  /* ---------- SABIT: bilah bertingkat (punggung gelap, alur, bevel perak, mata menyala) ---------- */
  const bez = (p, u) => { const v = 1 - u; return [v * v * v * p[0][0] + 3 * v * v * u * p[1][0] + 3 * v * u * u * p[2][0] + u * u * u * p[3][0], v * v * v * p[0][1] + 3 * v * v * u * p[1][1] + 3 * v * u * u * p[2][1] + u * u * u * p[3][1]]; };
  /* rows: [posisi dari punggung ke mata, tebal, warna] */
  function bladeStrip(spine, edge, rows, n, thick) {
    const P = [], K = [];
    const pt = (i, r, sd) => { const u = i / n, a = bez(spine, u), b = bez(edge, u), v = rows[r][0]; return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, sd * rows[r][1] * thick * (1 - u * 0.65)]; };
    const push = (p, c) => { P.push(p[0], p[1], p[2]); K.push(c.r, c.g, c.b); };
    const cols = rows.map((r) => C(r[2]));
    for (const sd of [1, -1]) for (let i = 0; i < n; i++) for (let r = 0; r < rows.length - 1; r++) {
      const q = [[pt(i, r, sd), r], [pt(i + 1, r, sd), r], [pt(i + 1, r + 1, sd), r + 1], [pt(i, r + 1, sd), r + 1]];
      const o = sd > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3];
      o.forEach((k) => push(q[k][0], cols[q[k][1]]));
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("color", new T.Float32BufferAttribute(K, 3)); g.computeVertexNormals(); return g;
  }
  function mergeC(list) {
    const gs = list.map((g) => (g.index ? g.toNonIndexed() : g)); let n = 0; gs.forEach((g) => (n += g.attributes.position.count));
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), K = new Float32Array(n * 3); let o = 0;
    gs.forEach((g) => { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); K.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; });
    const r = new T.BufferGeometry(); r.setAttribute("position", new T.BufferAttribute(P, 3)); r.setAttribute("normal", new T.BufferAttribute(N, 3)); r.setAttribute("color", new T.BufferAttribute(K, 3)); return r;
  }
  const SCY = {};
  function scytheGeo(bladeCol, glowCol) {
    const key = bladeCol + ":" + glowCol; if (SCY[key]) return SCY[key];
    const glow = C(glowCol).getHex(), steel = C(bladeCol).getHex();
    const ROWS = [[0, 0.2, 0x1b1030], [0.1, 1, 0x6a54a0], [0.3, 0.45, 0x140a24], [0.4, 0.8, 0x4a3a72], [0.72, 0.55, steel], [0.9, 0.3, 0xffffff], [1, 0, glow]];
    const sp = [[0.02, 1.9], [0.9, 3.2], [3.2, 3.15], [4.0, 0.05]], ed = [[0.02, 1.12], [1.0, 2.12], [2.85, 2.1], [4.0, 0.05]];
    const blades = [bladeStrip(sp, ed, ROWS, 34, 0.15)];
    /* duri punggung melengkung ke belakang */
    [[0.16, 0.62], [0.3, 0.52], [0.44, 0.42], [0.58, 0.32]].forEach(([u, L]) => {
      const p = bez(sp, u), q = bez(sp, u + 0.09);
      blades.push(bladeStrip([[p[0], p[1] - 0.04], [p[0] + 0.02, p[1] + L * 0.7], [p[0] - L * 0.25, p[1] + L * 0.95], [p[0] - L * 0.75, p[1] + L]], [[q[0], q[1] - 0.06], [q[0] - 0.08, q[1] + L * 0.3], [p[0] - L * 0.15, p[1] + L * 0.6], [p[0] - L * 0.75, p[1] + L]], ROWS, 8, 0.07));
    });
    /* sayap tiga bilah di pangkal */
    const WING = [[[[-0.05, 1.88], [-0.6, 2.75], [-1.5, 2.8], [-2.35, 2.05]], [[-0.05, 1.45], [-0.55, 2.15], [-1.4, 2.3], [-2.35, 2.05]]],
      [[[-0.1, 1.55], [-0.6, 2.0], [-1.25, 1.9], [-1.95, 1.2]], [[-0.08, 1.2], [-0.55, 1.55], [-1.15, 1.55], [-1.95, 1.2]]],
      [[[-0.1, 1.28], [-0.5, 1.45], [-0.95, 1.25], [-1.35, 0.55]], [[-0.08, 0.98], [-0.45, 1.1], [-0.8, 0.95], [-1.35, 0.55]]]];
    WING.forEach(([a, b], i) => blades.push(bladeStrip(a, b, ROWS, 16, 0.11 - i * 0.02)));
    /* bulan kecil di pangkal bawah */
    blades.push(bladeStrip([[0.05, -2.55], [0.7, -2.55], [1.0, -2.15], [0.95, -1.65]], [[0.05, -2.85], [0.9, -2.95], [1.3, -2.3], [0.95, -1.65]], ROWS, 14, 0.08));
    /* cahaya di luar mata bilah */
    const gk = C(glowCol), dim = 0x000000, soft = gk.clone().multiplyScalar(0.55).getHex();
    const beyond = (spn, e, w) => { const o = e.map((p, i) => [p[0] + (p[0] - spn[i][0]) * w, p[1] + (p[1] - spn[i][1]) * w]); return [e, o]; };
    const glows = [[sp, ed], WING[0], WING[1], WING[2]].map(([a, b], i) => { const [x, y] = beyond(a, b, i ? 0.5 : 0.42); return bladeStrip(x, y, [[0, 0, glow], [0.35, 0, soft], [1, 0, dim]], 24, 0); });
    /* rune menyala di alur */
    const runes = [];
    for (let i = 0; i < 9; i++) { const u = 0.08 + i * 0.085, a = bez(sp, u), b = bez(ed, u), x = a[0] + (b[0] - a[0]) * 0.3, y = a[1] + (b[1] - a[1]) * 0.3, k = 0.085 * (1 - u * 0.6), ang = Math.atan2(bez(sp, u + 0.02)[1] - a[1], bez(sp, u + 0.02)[0] - a[0]);
      for (const z of [0.1, -0.1]) runes.push(xf(new T.OctahedronGeometry(1, 0), x, y, z * (1 - u * 0.6), 0, 0, ang + (i % 2 ? 0.5 : -0.5), k * 1.5, k * (i % 3 ? 0.55 : 1.0), 0.02)); }
    /* gagang meliuk + lilitan emas */
    const curve = new T.CatmullRomCurve3([[0, 1.35, 0], [0.12, 0.45, 0], [-0.1, -0.65, 0], [0.11, -1.75, 0], [0, -2.65, 0]].map((p) => new T.Vector3(...p)));
    const shaft = merge([new T.TubeGeometry(curve, 36, 0.12, 8, false), xf(new T.ConeGeometry(0.12, 0.85, 6), 0, -3.05, 0, PI)]);
    const helix = (y0, y1, ph) => { const pts = []; for (let i = 0; i <= 40; i++) { const u = y0 + (y1 - y0) * i / 40, c = curve.getPoint(u), a = ph + i * 0.62; pts.push(new T.Vector3(c.x + Math.cos(a) * 0.15, c.y, c.z + Math.sin(a) * 0.15)); } return new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, 0.028, 4, false); };
    const bands = [0.06, 0.3, 0.55, 0.8, 0.96].map((u) => { const c = curve.getPoint(u); return xf(new T.TorusGeometry(0.17, 0.05, 6, 14), c.x, c.y, c.z, PI / 2); });
    const trim = merge(bands.concat([helix(0.33, 0.52, 0), helix(0.33, 0.52, PI), helix(0.58, 0.77, 0), xf(new T.TorusGeometry(0.4, 0.085, 8, 24), 0, 1.52, 0), xf(new T.TorusGeometry(0.56, 0.035, 5, 28, PI * 1.35), 0, 1.52, 0, 0, 0, -0.6),
      xf(new T.ConeGeometry(0.09, 0.65, 6), 0.26, 2.15, 0, 0, 0, -0.45), xf(new T.ConeGeometry(0.07, 0.45, 6), -0.24, 2.08, 0, 0, 0, 0.55)]));
    const gem = xf(new T.OctahedronGeometry(0.3, 0), 0, 1.52, 0, 0, 0, 0, 0.8, 1.15, 0.8);
    return (SCY[key] = { blade: mergeC(blades), glow: mergeC(glows), runes: merge(runes), shaft, trim, gem });
  }
  A3.scythe = function (X, p) {
    const sz = p.size * X.u, grp = new T.Group(), root = new T.Group(); root.add(grp); (p.par || X.root).add(root);
    const bc = p.blade == null ? 0xcfd8e6 : p.blade, gc = p.glow == null ? X.c.a : p.glow, G = scytheGeo(bc, gc);
    const mB = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.45, roughness: 0.24, emissive: C(gc).multiplyScalar(0.1), emissiveIntensity: 1, side: T.DoubleSide });
    const mG = new T.MeshBasicMaterial(Object.assign({ vertexColors: true, opacity: 0.9 }, ADD)), mR = new T.MeshBasicMaterial(Object.assign({ color: gc, opacity: 0.95 }, ADD));
    const mS = mSteel(p.shaft == null ? 0x2a1c34 : p.shaft, null, 0.5, 0.45), mT = mSteel(p.trim == null ? 0xd8b25a : p.trim, 0x4a3000, 0.85, 0.28), mE = new T.MeshStandardMaterial({ color: gc, emissive: gc, emissiveIntensity: 1.1, metalness: 0.2, roughness: 0.15, flatShading: true });
    const parts = [[G.blade, mB], [G.shaft, mS], [G.trim, mT], [G.gem, mE], [G.glow, mG], [G.runes, mR]].map(([g, m]) => { const me = new T.Mesh(g, m); me.frustumCulled = false; grp.add(me); return me; });
    parts[4].renderOrder = 6; parts[5].renderOrder = 7;
    const halo = sprite(tGlow(), gc, 1.9, 0.6); halo.position.set(0, 1.52, 0.2); grp.add(halo);
    const s0 = sz * 0.34; grp.scale.setScalar(s0); grp.position.y = -0.5 * s0;
    const trail = new T.Mesh(arcStrip(3.7, 1.0, -1.1, 1.7, 40), mAdd(tSlash(), gc, 0)); trail.renderOrder = 8; trail.frustumCulled = false; root.add(trail); trail.scale.setScalar(s0);
    const base = p.pos || [0, 0, 0], rest = p.rot || [0, 0, 0], ph = p.ph || 0, per = p.period || 5.2;
    X.on((t) => {
      const cyc = Math.floor((t + ph) / per), q = ((t + ph) % per) / per;
      /* genap: tebasan lebar, ganjil: putar penuh seperti baling-baling */
      const slash = cyc % 2 === 0, sw = slash ? sst(0.0, 0.12, q) * (1 - sst(0.12, 0.36, q)) : 0, wind = slash ? 0 : 0, spin = slash ? 0 : sst(0.0, 0.3, q);
      const k = p.swing == null ? 1 : p.swing;
      root.position.set(base[0], base[1] + Math.sin(t * 1.3 + ph) * 0.18 * X.u + (slash ? 0 : Math.sin(sst(0, 0.3, q) * PI) * 0.6 * X.u), base[2]);
      root.rotation.set(rest[0] - sw * 0.45, rest[1] + sw * 0.3, rest[2] + k * (sw * 1.6 + wind) - spin * TAU * k + Math.sin(t * 0.9 + ph) * 0.06);
      trail.material.opacity = slash ? sw * 0.95 : Math.sin(spin * PI) * 0.85; trail.rotation.set(0, 0, slash ? 0.1 - 0.35 * sw : 0.6);
      const beat = 0.5 + 0.5 * Math.sin(t * 3 + ph);
      halo.material.opacity = 0.35 + 0.4 * beat; mG.opacity = 0.62 + 0.33 * Math.sin(t * 2.3 + ph) + sw * 0.4; mR.opacity = 0.55 + 0.45 * Math.sin(t * 4.4 + ph); parts[3].rotation.y = 0;
    });
    return root;
  };
  function arcStrip(rad, wd, a0, a1, seg) {
    const P = [], U = [], I = [];
    for (let i = 0; i <= seg; i++) { const u = i / seg, a = a0 + (a1 - a0) * u; for (let k = 0; k < 2; k++) { const r = rad - wd * 0.5 + k * wd; P.push(Math.cos(a) * r, Math.sin(a) * r + 0.2, 0); U.push(u, k); } if (i < seg) { const b = i * 2; I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
  }
  A3.arcStrip = arcStrip;

  /* ---------- orbit: benda 3D berputar mengelilingi tubuh ---------- */
  function matFor(kind, col, col2, prm) {
    let m;
    if (kind == "add") m = new T.MeshBasicMaterial(Object.assign({ color: col, opacity: 0.6 }, ADD));
    else if (kind == "gem") m = polish(new T.MeshStandardMaterial({ color: col, emissive: lerpC(col, 0x000000, 0.45), emissiveIntensity: 1, metalness: 0.25, roughness: 0.16, transparent: true, opacity: 0.94, flatShading: true }), col);
    else if (kind == "dark") m = mSteel(col, lerpC(col2 == null ? col : col2, 0x000000, 0.5), 0.5, 0.42);
    else m = mSteel(col, null, 0.72, 0.3);
    if (prm) { m.vertexColors = true; if (SMOOTH[prm]) m.flatShading = false; }
    return m;
  }
  A3.orbit = function (X, p) {
    const pk = p.map && PR[p.prim + "Plain"] ? p.prim + "Plain" : p.prim;
    const n = Math.max(2, Math.round(p.n * (p.fixed ? 1 : Math.max(0.6, Q())))), geo = prim(pk);
    const col = p.col == null ? X.c.a : p.col, col2 = p.col2 == null ? 0xffffff : p.col2;
    const mat = matFor(p.mat || "steel", col, col2, geo.attributes.color ? p.prim : null), m = inst(X, geo, mat, n);
    if (p.map) { mat.map = p.map(); mat.needsUpdate = true; }
    const grp = new T.Group(); X.root.add(grp); grp.add(m);
    if (p.shell) { const sm = inst(X, geo, new T.MeshBasicMaterial(Object.assign({ color: col2, opacity: 0.35 }, ADD)), n, grp); p.__s = sm; }
    const cc = new T.Color(), ca = C(col), cb = C(col2);
    for (let i = 0; i < n; i++) { cc.copy(ca).lerp(cb, p.mix == null ? hsh(i + X.i) * 0.5 : p.mix * hsh(i + X.i)); m.setColorAt(i, cc); }
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    const y0 = p.ya != null ? p.ya * X.u : (p.y == null ? 0.55 : p.y) * X.u + X.o.Y + X.o.bh * 0.3, r = (p.r || 2.4) * X.u, sc = (p.sc || 0.5) * X.u, tl = p.tilt || [0, 0];
    const sp = p.spd == null ? 0.7 : p.spd, face = p.face || "out", bob = (p.bob == null ? 0.25 : p.bob) * X.u, spin = p.spin || 0, lay = p.layers || 1;
    /* gerakan idle: tiap skin punya koreografi sendiri pada model auranya */
    const can = n >= 3 && p.r !== 0 && p.act !== false, ord = can ? (X.orbN = (X.orbN || 0) + 1) - 1 : 0;
    const kind = p.act != null && p.act !== false ? p.act : ((X.i < 0 ? 0 : X.i) * 3 + ord * 5) % 10;
    let shock = null;
    if (can && kind === 9) { shock = new T.Mesh(new T.RingGeometry(0.86, 1, 48), new T.MeshBasicMaterial(Object.assign({ color: col, opacity: 0 }, ADD))); shock.rotation.x = -PI / 2; shock.position.y = 0.12; shock.visible = false; X.root.add(shock); }
    const H = X.o.Y + X.o.bh, mid = X.o.Y + X.o.bh * 0.5, u0 = X.u, G = {};
    X.on((t) => {
      let w = 0, e = 0;
      if (can) {
        const per = (X.idle || 0) > 0.6 ? 6.4 : 10.5, D = 3.2, ph = (t + ord * per * 0.5 + (X.i % 7) * 0.6) % per;
        if (ph < D) { e = ph / D; w = sst(0, 0.28, e) * (1 - sst(0.76, 1, e)); }
        if (shock) { const q = clamp((e - 0.66) * 4, 0, 1); shock.visible = e > 0.66 && e < 0.92; shock.scale.setScalar(Math.max(0.01, (0.4 + q * 4.2) * u0)); shock.material.opacity = 1 - q; }
      }
      grp.rotation.set(tl[0] + Math.sin(t * 0.5) * (p.wob || 0), t * (p.prec || 0), tl[1]);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + t * sp, ly = i % lay, rr = r * (1 + ly * 0.22) * (1 + (p.pulse ? Math.sin(t * 2 + i) * 0.06 : 0));
        const x = Math.cos(a) * rr, z = Math.sin(a) * rr, y = y0 + Math.sin(t * 1.4 + i * 1.7) * bob + ly * 0.35 * X.u * (p.lift == null ? 1 : p.lift);
        let rx = 0, ry = 0, rz = 0;
        if (face == "out") { ry = -a; rz = -PI / 2; } else if (face == "tan") { ry = -a - PI / 2; rz = -PI / 2; } else if (face == "in") { ry = -a; rz = PI / 2; } else if (face == "up") { ry = t * spin + i; } else if (face == "out2") { ry = PI / 2 - a; rz = Math.sin(t * 2 + i) * 0.18; } else if (face == "flat") { rx = PI / 2; ry = t * spin + i; } else if (face == "ring") { ry = -a - PI / 2; rz = t * spin + i; } else if (face == "lean") { ry = -a; rz = -(p.lean || 1); }
        if (p.roll && face != "ring") rx += t * p.roll + i;
        let k = sc * (1 + (hsh(i * 3.3 + X.i) - 0.5) * (p.var == null ? 0.4 : p.var)), px = x, py = y, pz = z;
        if (w > 0) {
          const f = i / n; let tx = x, ty = y, tz = z, qx = rx, qy = ry, qz = rz, ks = 1;
          if (kind === 0) { const a2 = a + e * TAU * 2.4, r2 = (0.9 + f * 1.7) * u0; tx = Math.cos(a2) * r2; tz = Math.sin(a2) * r2; ty = 0.25 + f * (H + 2.2 * u0); ks = 0.75 + f * 0.6; }
          else if (kind === 1) { tx = x * 1.55; tz = z * 1.55; ty = y + 0.9 * u0; qz = rz - 0.9; qx = rx + Math.sin(a) * 0.5; ks = 1.55; }
          else if (kind === 2) { const a2 = a + e * TAU * 1.5, r2 = (0.55 + 0.2 * Math.sin(t * 9 + i)) * u0; tx = Math.cos(a2) * r2; tz = Math.sin(a2) * r2; ty = H + 2.1 * u0 + Math.sin(i * 2.4) * 0.45 * u0; qy = ry + t * 6; qx = rx + t * 4; ks = 0.85; }
          else if (kind === 3) { const l = clamp(e * 1.9 - f * 0.85, 0, 1), dv = Math.sin(l * PI); tx = x * (1 - dv * 0.35); tz = z * (1 - dv * 0.35); ty = l < 0.5 ? y + Math.sin(l * TAU) * 1.6 * u0 : y * (1 - dv) + 0.1 * dv + Math.max(0, Math.sin((l - 0.5) * TAU * 1)) * 0.4 * u0; qx = rx + l * TAU * 2; ks = 1 + dv * 0.5; }
          else if (kind === 4) { const a2 = a + t * 2.2, r2 = 1.05 * u0; tx = Math.cos(a2) * r2; tz = Math.sin(a2) * r2; ty = H + 0.95 * u0 + (i % 2) * 0.22 * u0; qx = 0; qy = -a2; qz = -0.35; ks = 0.8; }
          else if (kind === 5) { const g2 = -0.25 + ((i + 0.5) / n) * (PI + 0.5), rr2 = r * (0.95 + (i % 2) * 0.16); tx = Math.cos(g2) * rr2; ty = mid + Math.sin(g2) * rr2 * 0.95; tz = -1.35 * u0; qx = 0; qy = 0; qz = g2 - PI / 2; ks = 1.2 + Math.sin(e * TAU * 3 - i) * 0.18; }
          else if (kind === 6) { const a2 = f * TAU * 1.6 + (i % 2) * PI + t * 2.6, r2 = 1.7 * u0; tx = Math.cos(a2) * r2; tz = Math.sin(a2) * r2; ty = 0.3 + f * (H + 1.6 * u0); qy = -a2; ks = 0.9; }
          else if (kind === 7) { const tlt = 1.15 * Math.sin(e * PI), sw = e * TAU, a2 = a + e * TAU * 2, x2 = Math.cos(a2) * rr, z2 = Math.sin(a2) * rr, yy = z2 * Math.sin(tlt), zz = z2 * Math.cos(tlt); tx = x2 * Math.cos(sw) - zz * Math.sin(sw); tz = x2 * Math.sin(sw) + zz * Math.cos(sw); ty = mid + 0.4 * u0 + yy; ks = 1.15; }
          else if (kind === 8) { ty = y + Math.sin(a * 2 - e * TAU * 4) * 1.5 * u0; tx = x * (1 + 0.18 * Math.sin(a * 3 + t * 6)); tz = z * (1 + 0.18 * Math.sin(a * 3 + t * 6)); ks = 1 + 0.45 * Math.max(0, Math.sin(a * 2 - e * TAU * 4)); }
          else { const up = sst(0.1, 0.55, e), dn = sst(0.58, 0.67, e); tx = x * (1 - up * 0.45 + dn * 0.75); tz = z * (1 - up * 0.45 + dn * 0.75); ty = (y + (H + 2.6 * u0 - y) * up) * (1 - dn * dn) + 0.2 * dn; qx = rx + dn * PI; ks = 1 + up * 0.4; }
          px = x + (tx - x) * w; py = y + (ty - y) * w; pz = z + (tz - z) * w; rx += (qx - rx) * w; ry += (qy - ry) * w; rz += (qz - rz) * w; k *= 1 + (ks - 1) * w;
        }
        const sy = k * (p.len || 1);
        put(m, i, px, py, pz, rx, ry, rz, k, sy, k);
        if (p.__s) put(p.__s, i, px, py, pz, rx, ry, rz, k * 1.18, sy * 1.12, k * 1.18);
      }
      m.instanceMatrix.needsUpdate = true; if (p.__s) p.__s.instanceMatrix.needsUpdate = true;
    });
    return grp;
  };

  /* ---------- spikes: bilah/kristal menembus dari tanah ---------- */
  A3.spikes = function (X, p) {
    const n = Math.round(p.n * Math.max(0.6, Q())), geo = prim(p.prim), mat = matFor(p.mat || "steel", p.col == null ? X.c.a : p.col, p.col2, p.prim);
    const m = inst(X, geo, mat, n);
    const rub = inst(X, prim("rubble"), matFor(p.mat || "steel", lerpC(p.col == null ? X.c.a : p.col, 0x000000, 0.25), p.col2, "rubble"), n);
    const glow = inst(X, prim("decal"), new T.MeshBasicMaterial(Object.assign({ map: tGlow(), color: p.col2 == null ? p.col == null ? X.c.a : p.col : p.col2, opacity: 0.55 }, ADD)), n); const cc = new T.Color(), ca = C(p.col == null ? X.c.a : p.col), cb = C(p.col2 == null ? 0xffffff : p.col2);
    for (let i = 0; i < n; i++) m.setColorAt(i, cc.copy(ca).lerp(cb, hsh(i * 2.1 + X.i) * (p.mix == null ? 0.6 : p.mix)));
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    const r = (p.r || 2.6) * X.u, H = (p.h || 1.6) * X.u, W = (p.w || 0.5) * X.u, per = p.per || 5, lean = p.lean == null ? 0.25 : p.lean;
    const half = (p.base == null ? 1 : p.base);
    X.on((t) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + hsh(i * 7 + X.i) * 0.5, rr = r * (0.85 + hsh(i * 5.3) * 0.4 + (i % 3) * 0.1);
        const ph = ((t / per + hsh(i * 3.7)) % 1), g = sst(0, 0.12, ph) * (1 - sst(0.78, 1, ph)), hh = H * (0.55 + hsh(i * 9.1) * 0.7) * (p.steady ? 1 : g) * (p.steady ? (0.9 + 0.1 * Math.sin(t * 2 + i)) : 1);
        const x = Math.cos(a) * rr, z = Math.sin(a) * rr, hy = (p.geoH || 2) * 0.5;
        put(m, i, x, hh * 0.5 * half - 0.05 * X.u, z, Math.sin(a) * lean, -a * 0 + hsh(i) * 6, -Math.cos(a) * lean, W, hh / (p.geoH || 2), W);
        const b = sst(0, 0.3, hh / H) * W;
        put(rub, i, x, 0.02 * X.u, z, 0, hsh(i * 4.7) * 6, 0, b, b, b);
        put(glow, i, x, 0.06 * X.u, z, 0, 0, 0, b * 3.4, 1, b * 3.4);
      }
      m.instanceMatrix.needsUpdate = rub.instanceMatrix.needsUpdate = glow.instanceMatrix.needsUpdate = true;
    });
    return m;
  };

  /* ---------- ribbons: pita melambai (jubah, darah, awan jade) ---------- */
  A3.ribbons = function (X, p) {
    const n = p.n || 4, seg = 22, tex = p.tex || tSlash(), V = (seg + 1) * 2;
    const P = new Float32Array(n * V * 3), U = new Float32Array(n * V * 2), I = [];
    for (let k = 0; k < n; k++) for (let i = 0; i <= seg; i++) { const q = (k * V + i * 2) * 2; U[q] = i / seg; U[q + 1] = 0; U[q + 2] = i / seg; U[q + 3] = 1; if (i < seg) { const b = k * V + i * 2; I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(P, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute("uv", new T.BufferAttribute(U, 2)); g.setIndex(I);
    const col = p.col == null ? X.c.a : p.col;
    const me = new T.Mesh(g, p.solid ? new T.MeshBasicMaterial({ color: col, side: T.DoubleSide, transparent: true, depthWrite: false, opacity: p.op == null ? 0.85 : p.op, map: tex }) : mAdd(tex, col, p.op == null ? 0.85 : p.op));
    me.frustumCulled = false; me.renderOrder = 5; X.root.add(me);
    const v = new T.Vector3();
    X.on((t) => {
      for (let k = 0; k < n; k++) for (let i = 0; i <= seg; i++) {
        const u = i / seg; p.path(u, t, k, n, v); const w = (p.w || 0.4) * X.u * (p.taper == null ? Math.sin(Math.min(1, u * 1.1) * PI) * 0.7 + 0.3 : p.taper(u));
        const wy = p.wdir == "rad" ? 0 : 1, o = (k * V + i * 2) * 3;
        P[o] = v.x; P[o + 1] = v.y - w * 0.5 * wy; P[o + 2] = v.z;
        P[o + 3] = v.x + (wy ? 0 : Math.cos(k / n * TAU + t * 0.3) * w); P[o + 4] = v.y + w * 0.5 * wy; P[o + 5] = v.z + (wy ? 0 : Math.sin(k / n * TAU + t * 0.3) * w);
      }
      g.attributes.position.needsUpdate = true;
    });
    return me;
  };

  /* ---------- column: tornado / kolom api / badai salju (shader silinder) ---------- */
  const CVS = `varying vec2 vU;varying vec3 vP;void main(){vU=uv;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  const CFS = `uniform float uT,uN,uS,uK,uA,uSh;uniform vec3 uC1,uC2;varying vec2 vU;varying vec3 vP;
float hh(float x){return fract(sin(x*127.1)*43758.5453);}
void main(){float y=vU.y;float ang=vU.x*6.2831;
 float f=sin(ang*uN+y*uK-uT*uS)*0.5+0.5;float f2=sin(ang*(uN*2.3)-y*uK*1.7+uT*uS*1.3+1.7)*0.5+0.5;
 float st=pow(f,2.)*0.7+pow(f2,3.)*0.5;
 float flick=uSh>0.5?(0.6+0.4*sin(y*18.-uT*7.+ang*3.)):1.;
 float edge=smoothstep(0.,.12,y)*(1.-smoothstep(.62,1.,y));
 vec3 c=mix(uC1,uC2,pow(y,0.8)*0.8+st*0.25);
 float a=st*edge*uA*flick;gl_FragColor=vec4(c*a,a);if(a<0.01)discard;}`;
  A3.column = function (X, p) {
    const hgt = (p.h || 3.2) * X.u, rb = (p.r0 || 1.0) * X.u, rt = (p.r1 || 1.8) * X.u;
    const g = new T.CylinderGeometry(rt, rb, hgt, 40, 1, true); g.translate(0, hgt / 2, 0);
    const mat = new T.ShaderMaterial({ vertexShader: CVS, fragmentShader: CFS, transparent: true, depthWrite: false, side: T.DoubleSide, blending: p.norm ? T.NormalBlending : T.AdditiveBlending, uniforms: { uT: { value: 0 }, uN: { value: p.n || 5 }, uS: { value: p.spd || 2 }, uK: { value: p.k || 6 }, uA: { value: p.a || 0.8 }, uSh: { value: p.flame ? 1 : 0 }, uC1: { value: C(p.c1 == null ? X.c.a : p.c1) }, uC2: { value: C(p.c2 == null ? 0xffffff : p.c2) } } });
    const m = new T.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 4; X.root.add(m);
    const g2 = new T.Group(); X.root.add(g2); g2.add(m);
    X.on((t) => { mat.uniforms.uT.value = t; m.rotation.y = t * (p.rot == null ? 0.6 : p.rot); });
    return m;
  };

  /* ---------- ular bersegmen (Venom, Hydra) ---------- */
  A3.snake = function (X, p) {
    const n = p.n || 22, mat = new T.MeshStandardMaterial({ color: 0xffffff, metalness: 0.2, roughness: 0.45, emissive: lerpC(p.col, 0x000000, 0.5), emissiveIntensity: 0.9, flatShading: true });
    const seg = PRC.seg || (PRC.seg = merge([tone(new T.SphereGeometry(0.5, 12, 8), (x, y, z) => (y < -0.22 ? 1.5 : 0.75 + (Math.sin(z * 26) > 0.3 ? 0.35 : 0))), xf(blade([[0, 0.16, 0.9], [0.18, 0.11, 1.3], [0.42, 0, 2]], 0.04), 0, 0.38, -0.05, -0.55, PI / 2, 0), ...[-1, 1].map((sd) => xf(loft([[0, 0.09, 1], [0.26, 0, 1.9]], circle(4)), sd * 0.4, 0.14, 0, -0.5, 0, -sd * 1.1))]));
    mat.vertexColors = true; polish(mat, p.col);
    const m = inst(X, seg, mat, n), c1 = C(p.col), c2 = C(p.col2 == null ? 0xffffff : p.col2), cc = new T.Color();
    for (let i = 0; i < n; i++) m.setColorAt(i, cc.copy(c1).lerp(c2, i % 2 ? 0.35 : 0.0));
    const head = new T.Group(); X.root.add(head);
    const zl = (rings, n, tn) => xf(loft(rings.map(([z, rx, ry, k, dy]) => [z, rx, k, 0, -(dy || 0), 0, ry]), circle(n), tn), 0, 0, 0, PI / 2);
    const hp = [zl([[-0.55, 0.26, 0.22, 0.7], [-0.2, 0.52, 0.34, 0.95], [0.18, 0.46, 0.3, 1.1, 0.04], [0.52, 0.26, 0.17, 1, 0.02], [0.82, 0.13, 0.08, 1.4]], 8, altT(1.15, 0.85)),
      xf(zl([[-0.3, 0.28, 0.08, 0.6], [0.2, 0.3, 0.09, 0.8], [0.68, 0.11, 0.05, 1.3]], 6), 0, -0.34, 0.02, 0.22)];
    [-1, 1].forEach((sd) => {
      hp.push(xf(blade([[0, 0.1, 1.2], [0.2, 0.08, 1.4], [0.5, 0, 2]], 0.05), sd * 0.3, 0.2, 0.34, -1.35, 0, -sd * 0.5));
      hp.push(xf(loft([[0, 0.13, 0.8], [0.3, 0.09, 1.2, sd * 0.05], [0.62, 0.05, 1.5, sd * 0.16], [0.86, 0, 2.1, sd * 0.3]], circle(6), altT(1.2, 0.7)), sd * 0.3, 0.2, -0.28, -1.05, 0, -sd * 0.45));
      hp.push(xf(loft([[0, 0.06, 2.2], [0.17, 0.032, 2.4], [0.33, 0, 2.6, 0, -0.07]], circle(5)), sd * 0.16, -0.1, 0.58, PI));
      for (let k = 0; k < 3; k++) hp.push(xf(loft([[0, 0.07, 0.9], [0.22 - k * 0.04, 0, 1.8]], circle(4)), sd * (0.46 - k * 0.04), -0.04, -0.06 - k * 0.17, -0.9, 0, -sd * 1.25));
    });
    hp.push(xf(blade([[0, 0.035, 1], [0.26, 0.028, 1.6], [0.34, 0.06, 2], [0.46, 0, 2.2]], 0.012), 0, -0.24, 0.68, 1.75));
    const skMat = polish(mat.clone(), p.col); skMat.vertexColors = true;
    const skull = new T.Mesh(merge(hp), skMat);
    skull.material.color.set(p.col); head.add(skull);
    const eyes = sprite(tCore(), p.eye == null ? 0xff2040 : p.eye, 0.55, 1); eyes.position.set(0, 0.12, 0.45); head.add(eyes);
    const tv = new T.Vector3(), pv = new T.Vector3(), nx = new T.Vector3();
    X.on((t) => {
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1); p.curve(u, t, tv); const r = (p.r0 + (p.r1 - p.r0) * u) * X.u;
        p.curve(Math.min(1, u + 0.03), t, pv); const dx = tv.x - pv.x, dy = tv.y - pv.y, dz = tv.z - pv.z;
        put(m, i, tv.x, tv.y, tv.z, 0, i < n - 1 ? Math.atan2(dx, dz) : 0, 0, r, r * 0.92, r * 1.75);
        if (i == 0) { p.curve(0.02, t, nx); head.position.copy(tv); head.scale.setScalar(p.hs * X.u); const d = nx.clone().sub(tv); head.lookAt(tv.x - d.x, tv.y - d.y, tv.z - d.z); head.position.add(d.clone().normalize().multiplyScalar(-0.0)); }
      }
      m.instanceMatrix.needsUpdate = true;
    });
    return m;
  };

  /* ---------- kilat bercabang ---------- */
  A3.bolts = function (X, p) {
    const n = Math.max(2, Math.round((p.n || 5) * Math.max(0.6, Q()))), segs = 12, col = C(p.col == null ? X.c.a : p.col), hot = col.clone().lerp(new T.Color(1, 1, 1), 0.6);
    const N = n * segs * 2 * 2, P = new Float32Array(N * 3), K = new Float32Array(N * 3), E = new Float32Array(n * 3);
    for (let i = 0; i < N; i++) { const c = i < N / 2 ? col : hot; K[i * 3] = c.r; K[i * 3 + 1] = c.g; K[i * 3 + 2] = c.b; }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(P, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute("color", new T.BufferAttribute(K, 3));
    const ln = new T.LineSegments(g, new T.LineBasicMaterial(Object.assign({ vertexColors: true, opacity: 0.9 }, ADD))); ln.frustumCulled = false; ln.renderOrder = 7; X.root.add(ln);
    const eg = new T.BufferGeometry(); eg.setAttribute("position", new T.BufferAttribute(E, 3));
    const ends = new T.Points(eg, new T.PointsMaterial(Object.assign({ map: tGlow(), color: col, size: 1.3 * X.u, sizeAttenuation: true }, ADD))); ends.frustumCulled = false; ends.renderOrder = 7; X.root.add(ends);
    const a = new T.Vector3(), b = new T.Vector3(), pt = new Float32Array((segs + 1) * 3);
    X.on((t) => {
      for (let k = 0; k < n; k++) {
        const seed = k * 7.7, f = Math.floor(t * (p.rate || 9) + seed), on = hsh(f + seed) < (p.duty == null ? 0.7 : p.duty);
        if (on) p.ends(k, n, f, t, a, b); else { a.set(0, -99, 0); b.set(0, -99, 0); }
        for (let i = 0; i <= segs; i++) { const u = i / segs, j = on ? Math.sin(u * PI) * (p.jit || 0.5) * X.u : 0; pt[i * 3] = a.x + (b.x - a.x) * u + (hsh(f * 3 + i * 5 + seed) - 0.5) * j * 2; pt[i * 3 + 1] = a.y + (b.y - a.y) * u + (hsh(f * 7 + i * 3 + seed) - 0.5) * j * 2; pt[i * 3 + 2] = a.z + (b.z - a.z) * u + (hsh(f * 11 + i * 13 + seed) - 0.5) * j * 2; }
        for (let c = 0; c < 2; c++) for (let i = 0; i < segs; i++) { const o = (c * N / 2 + (k * segs + i) * 2) * 3, dy = c * 0.035 * X.u; P[o] = pt[i * 3]; P[o + 1] = pt[i * 3 + 1] + dy; P[o + 2] = pt[i * 3 + 2]; P[o + 3] = pt[i * 3 + 3]; P[o + 4] = pt[i * 3 + 4] + dy; P[o + 5] = pt[i * 3 + 5]; }
        E[k * 3] = b.x; E[k * 3 + 1] = b.y; E[k * 3 + 2] = b.z;
      }
      g.attributes.position.needsUpdate = true; eg.attributes.position.needsUpdate = true;
    });
    return ln;
  };

  /* ---------- sayap berbilah / berbulu / kelelawar ---------- */
  A3.wings = function (X, p) {
    const o = X.o, span = (p.span || 4) * X.u, col = p.col == null ? X.c.a : p.col, col2 = p.col2 == null ? 0xffffff : p.col2, sides = [];
    for (const sd of [-1, 1]) {
      const piv = new T.Group(); piv.position.set(sd * o.bw * 0.3, o.Y + o.bh * 0.95, o.bd * (p.z == null ? 0.15 : p.z)); X.root.add(piv);
      const hold = new T.Group(); hold.scale.x = sd; piv.add(hold);
      if (p.kind == "bat") {
        const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(0.6, 0.9); sh.quadraticCurveTo(1.1, 1.25, 1.55, 1.0); sh.quadraticCurveTo(1.45, 0.62, 1.8, 0.35); sh.quadraticCurveTo(1.45, 0.3, 1.45, -0.05); sh.quadraticCurveTo(1.1, 0.12, 1.0, -0.4); sh.quadraticCurveTo(0.7, -0.05, 0.45, -0.5); sh.quadraticCurveTo(0.3, -0.2, 0, -0.3); sh.lineTo(0, 0);
        /* selaput bertekstur: gelap di pangkal, membara di tepi, dengan urat bercabang ke tiap cakar */
        const hx = (c) => "#" + C(c).getHexString(), memT = ctex("batmem:" + col + ":" + p.mem, 256, (g, W) => {
          const X0 = 0, X1 = 1.85, Y0 = -0.55, Y1 = 1.3, px = (x) => (x - X0) / (X1 - X0) * W, py = (y) => W - (y - Y0) / (Y1 - Y0) * W;
          const q = g.createRadialGradient(px(0), py(0), 0, px(0), py(0), W * 1.05);
          q.addColorStop(0, "#120306"); q.addColorStop(0.45, hx(p.mem == null ? 0x2a0a10 : p.mem)); q.addColorStop(0.82, hx(lerpC(col, 0x000000, 0.55))); q.addColorStop(1, hx(col));
          g.fillStyle = q; g.fillRect(0, 0, W, W);
          g.lineCap = "round";
          [[0.6, 0.9], [1.55, 1.0], [1.8, 0.35], [1.0, -0.4], [0.45, -0.5]].forEach(([x, y], i) => {
            for (let k = 1; k <= 5; k++) {
              const u = k / 6, sx = x * u, sy = y * u, d = k % 2 ? 1 : -1;
              g.strokeStyle = hx(lerpC(col, 0x000000, 0.25)); g.lineWidth = 2.6 - u * 1.6; g.beginPath(); g.moveTo(px(sx), py(sy));
              g.quadraticCurveTo(px(sx + x * 0.1 - y * 0.08 * d), py(sy + y * 0.1 + x * 0.08 * d), px(sx + x * 0.2 - y * 0.2 * d), py(sy + y * 0.2 + x * 0.2 * d)); g.stroke();
            }
          });
          for (let k = 0; k < 60; k++) { g.fillStyle = k % 3 ? "rgba(255,190,90,.8)" : "rgba(0,0,0,.55)"; const x = hsh(k + 2) * W, y = hsh(k + 71) * W; g.beginPath(); g.arc(x, y, 0.6 + hsh(k + 9) * 1.8, 0, TAU); g.fill(); }
        });
        memT.repeat.set(1 / 1.85, 1 / 1.85); memT.offset.set(0, 0.55 / 1.85);
        const mem = new T.Mesh(new T.ShapeGeometry(sh, 12), new T.MeshStandardMaterial({ color: 0xffffff, map: memT, emissive: 0xffffff, emissiveMap: memT, emissiveIntensity: 0.55, side: T.DoubleSide, roughness: 0.6, transparent: true, opacity: 0.95 }));
        mem.scale.set(span * 0.55, span * 0.55, 1); hold.add(mem);
        const bones = [[0.6, 0.9], [1.55, 1.0], [1.8, 0.35], [1.0, -0.4], [0.45, -0.5]].map(([x, y]) => { const l = Math.hypot(x, y); const b = new T.Mesh(new T.CylinderGeometry(0.018, 0.04, l, 5), mSteel(p.bone == null ? 0x3a1a1a : p.bone, col, 0.5, 0.5)); b.position.set(x / 2, y / 2, 0.01); b.rotation.z = Math.atan2(y, x) - PI / 2; return b; });
        const claws = [[0.6, 0.9, 0.4], [1.55, 1.0, -0.9], [1.8, 0.35, -1.5], [1.0, -0.4, -2.6], [0.45, -0.5, -3]].map(([x, y, a]) => xf(loft([[0, 0.045, 1.2], [0.14, 0.028, 1.6, 0.02], [0.3, 0, 2.2, 0.09]], circle(5)), x, y, 0.01, 0, 0, a));
        const bg = merge(bones.map((b) => { b.updateMatrix(); return b.geometry.clone().applyMatrix4(b.matrix); }).concat(claws.map((c) => c.deleteAttribute("color") || c))); const bm = new T.Mesh(bg, bones[0].material); bm.scale.setScalar(span * 0.55); hold.add(bm);
        
      } else {
        const rows = p.rows || 3, per = p.per || 7, geo = prim(p.prim || "feather");
        const mat = matFor(p.mat || "steel", col, col2, p.prim || "feather"), m = inst(X, geo, mat, rows * per, hold); const cc = new T.Color();
        for (let r = 0; r < rows; r++) for (let i = 0; i < per; i++) m.setColorAt(r * per + i, cc.copy(C(col)).lerp(C(col2), r / rows * 0.6 + hsh(i + r * 9) * 0.2));
        hold.userData.m = m; hold.userData.rows = rows; hold.userData.per = per;
        
      }
      sides.push({ piv, hold, sd });
    }
    X.on((t) => {
      const fl = Math.sin(t * (p.flap || 1.4)) * (p.amp == null ? 0.16 : p.amp);
      sides.forEach(({ piv, hold }) => {
        piv.rotation.set(0, 0, fl + 0.05); piv.rotation.y = 0.35;
        const m = hold.userData.m; if (!m) return; const rows = hold.userData.rows, per = hold.userData.per;
        for (let r = 0; r < rows; r++) for (let i = 0; i < per; i++) {
          const u = i / (per - 1), ang = 0.35 + u * 1.55 + Math.sin(t * 1.4 + i * 0.3 + r) * 0.03 + fl * u * 0.4, len = span * (0.5 + 0.5 * Math.sin(u * 2.2 + 0.4) * (1 - r * 0.22)) * (p.len == null ? 1 : p.len) * (1 - r * 0.2);
          put(m, r * per + i, Math.cos(ang) * len * 0.5 * (1 + r * 0.05), Math.sin(ang) * len * 0.5 + r * 0.04 * span, -r * 0.02 * span, 0, 0, ang - PI / 2, len * (p.thick || 0.26), len * 0.5, len * 0.26);
        }
        m.instanceMatrix.needsUpdate = true;
      });
    });
  };

  /* ---------- cahaya vertikal / sinar ---------- */
  A3.beam = function (X, p) {
    const r = (p.r || 0.6) * X.u, h = (p.h || 6) * X.u;
    const g = new T.CylinderGeometry(r * 0.7, r, h, 20, 1, true); g.translate(0, h / 2, 0);
    const m = new T.Mesh(g, mAdd(ctex("beam", 64, (c, s, hh) => { const q = c.createLinearGradient(0, 0, s, 0); q.addColorStop(0, "rgba(255,255,255,0)"); q.addColorStop(0.5, "rgba(255,255,255,.9)"); q.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = q; c.fillRect(0, 0, s, s); const v = c.createLinearGradient(0, 0, 0, s); v.addColorStop(0, "rgba(0,0,0,1)"); v.addColorStop(0.7, "rgba(0,0,0,0)"); c.globalCompositeOperation = "destination-out"; c.fillStyle = v; c.fillRect(0, 0, s, s); }), p.col == null ? X.c.a : p.col, p.op == null ? 0.35 : p.op));
    m.position.set(...(p.pos || [0, 0, 0])); m.renderOrder = 3; m.frustumCulled = false; X.root.add(m);
    X.on((t) => { m.rotation.y = t * 0.3; m.material.opacity = (p.op == null ? 0.35 : p.op) * (0.75 + 0.25 * Math.sin(t * 2.2 + (p.ph || 0))); });
    return m;
  };
  /* sprite besar mengambang (matahari, cahaya) */
  A3.disc = function (X, p) {
    const s = sprite(p.map || tGlow(), p.col == null ? X.c.a : p.col, (p.sz || 3) * X.u, p.op == null ? 0.9 : p.op); s.position.set(...(p.pos || [0, 2, 0]).map((v, i) => v * (i == 1 ? 1 : 1) * X.u)); s.renderOrder = 4; X.root.add(s);
    if (p.rot) { X.on((t) => { s.material.rotation = t * p.rot; s.material.opacity = (p.op == null ? 0.9 : p.op) * (0.85 + 0.15 * Math.sin(t * 2.7)); }); }
    return s;
  };

  /* =====================================================================
     TABEL SKIN: bentuk khas tiap skin. Tidak ada dua skin yang memakai kombinasi sama.
     ===================================================================== */
  const B = A3.SK;
  const S_ = (X, k, seed, o) => A3.sigil(X, Object.assign({ k, seed }, o));
  const PT = (X, type, n, cell, o) => A3.particles(X, Object.assign({ type, n, cell }, o));
  const OR = (X, o) => A3.orbit(X, o);
  const cyOf = (X) => X.o.Y + X.o.bh * 0.5, topOf = (X) => X.o.Y + X.o.bh;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  function mesh(X, geo, mat, par) { const m = new T.Mesh(geo, mat); m.frustumCulled = false; (par || X.root).add(m); return m; }
  function ringMesh(X, rad, tube, col, op, par) {
    const parts = [new T.TorusGeometry(rad, tube, 6, 48), new T.TorusGeometry(rad * 0.9, tube * 0.34, 4, 48)];
    for (let k = 0; k < 24; k++) { const a = k / 24 * TAU, big = k % 3 === 0; parts.push(xf(new T.OctahedronGeometry(tube * (big ? 2.8 : 1.3), 0), Math.cos(a) * rad * (big ? 1.02 : 0.95), Math.sin(a) * rad * (big ? 1.02 : 0.95), 0, 0, 0, a - PI / 2, 0.55, big ? 1.5 : 1, 0.55)); }
    return mesh(X, merge(parts), new T.MeshBasicMaterial(Object.assign({ color: col, opacity: op == null ? 0.9 : op }, ADD)), par);
  }
  PR.ankh = () => merge([xf(new T.TorusGeometry(0.28, 0.08, 6, 16), 0, 0.55, 0), xf(new T.BoxGeometry(0.16, 1.1, 0.1), 0, -0.2, 0), xf(new T.BoxGeometry(0.7, 0.15, 0.1), 0, 0.1, 0)]);

  /* bintang-bintang kecil dalam satu panggilan gambar */
  function stars(X, n, size, col, par) {
    const P = new Float32Array(n * 3), g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(P, 3).setUsage(T.DynamicDrawUsage));
    const m = new T.Points(g, new T.PointsMaterial(Object.assign({ map: tGlow(), color: col, size: size * X.u, sizeAttenuation: true }, ADD))); m.frustumCulled = false; m.renderOrder = 6; (par || X.root).add(m);
    return { m, P, set(i, x, y, z) { P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; }, done() { g.attributes.position.needsUpdate = true; } };
  }
  function lines(X, pts, col, op, par) {
    const g = new T.BufferGeometry().setFromPoints(pts);
    const m = new T.LineSegments(g, new T.LineBasicMaterial(Object.assign({ color: col, opacity: op == null ? 0.9 : op }, ADD))); m.frustumCulled = false; (par || X.root).add(m); return m;
  }
  /* tengkorak menghadap +z */
  function skullGeo() {
    const cran = tone(new T.SphereGeometry(0.3, 14, 10), (x, y, z) => 0.85 + y * 0.9);
    const hole = (x, y, rx, ry) => xf(tone(new T.SphereGeometry(1, 8, 6), 0.04), x, y, 0.255, 0, 0, x * -1.6, rx, ry, 0.055);
    const parts = [xf(cran, 0, 0.04, -0.02, 0, 0, 0, 1, 0.95, 1.08), hole(-0.11, 0.0, 0.085, 0.07), hole(0.11, 0.0, 0.085, 0.07),
      xf(loft([[0, 0.035, 0.05], [0.08, 0, 0.05]], circle(3)), 0, -0.13, 0.28),
      xf(tone(new T.BoxGeometry(0.44, 0.05, 0.1), 1.5), 0, 0.095, 0.24),
      xf(loft([[-0.34, 0.1, 0.55], [-0.3, 0.15, 0.9], [-0.18, 0.18, 0.8]], circle(8)), 0, 0, 0.08)];
    [-1, 1].forEach((s) => {
      parts.push(xf(loft([[0, 0.075, 0.9], [0.16, 0.045, 0.7], [0.34, 0, 1.9]], circle(5), altT(1.2, 0.75)), s * 0.2, 0.2, -0.05, -0.5, 0, -s * 0.75));
      parts.push(xf(tone(new T.BoxGeometry(0.07, 0.11, 0.09), 1.2), s * 0.21, -0.1, 0.17, 0, s * 0.5, s * 0.35));
    });
    for (let i = 0; i < 6; i++) parts.push(xf(tone(new T.BoxGeometry(0.032, 0.085, 0.035), 1.7), -0.1 + i * 0.04, -0.215, 0.235 - Math.abs(i - 2.5) * 0.012));
    return merge(parts);
  }
  A3.skull = skullGeo;
  const flute4Star = (r) => merge([[0, 1], [PI, 1], [PI / 2, 0.6], [-PI / 2, 0.6]].map(([a, k]) => xf(blade([[0, r * 0.22, 1.2], [r * k, 0, 2.6]], r * 0.14), 0, 0, 0, 0, 0, a)));
  /* 0 Scrapper: roda gigi baja terbang + serpihan besi + uap */
  B.Scrapper = (X) => {
    S_(X, "gear", 1);
    OR(X, { prim: "gear", n: 4, r: 2.7, sc: 0.62, face: "flat", spin: 1.3, spd: 0.4, col: X.c.a, col2: 0x6b7785, mix: 0.7, y: 0.5, bob: 0.2 });
    OR(X, { prim: "rock", n: 7, r: 1.7, sc: 0.26, face: "up", spin: 2, spd: -1.1, col: 0x8a929c, col2: 0x4a525c, mat: "dark", y: 1.1, bob: 0.4 });
    OR(X, { prim: "slab", n: 3, r: 2.6, sc: 0.75, face: "lean", lean: 0.5, spd: -0.5, y: 1.3, mat: "steel", col: 0x9fb4c8, col2: 0xffd070, bob: 0.3 }); PT(X, 16, 36, 0, { c1: 0x8899aa, c2: 0xffffff, size: 0.9, r: 1.3, h: 1.2 }); PT(X, 8, 26, 1, { c1: 0xffd070, size: 0.35 });
  };
  /* 1 Copperline: tumpukan kumparan tembaga yang menyetrum antar cincin */
  B.Copperline = (X) => {
    S_(X, "circuit", 2, { col2: 0xffe0a0 });
    const rings = [], cy = cyOf(X);
    for (let i = 0; i < 6; i++) {
      const rad = (1.2 + (i % 2) * 0.12) * X.u, pts = [];
      for (let k = 0; k < 180; k++) { const a = k / 180 * TAU, w = a * 26, r = rad + Math.cos(w) * 0.09 * X.u; pts.push(new T.Vector3(Math.cos(a) * r, Math.sin(a) * r, Math.sin(w) * 0.09 * X.u)); }
      const parts = [new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 220, 0.02 * X.u, 3, true), new T.TorusGeometry(rad, 0.022 * X.u, 4, 48)];
      for (let k = 0; k < 4; k++) { const a = k / 4 * TAU; parts.push(xf(new T.BoxGeometry(0.2 * X.u, 0.26 * X.u, 0.24 * X.u), Math.cos(a) * rad, Math.sin(a) * rad, 0, 0, 0, a)); }
      const cm = mSteel(i % 2 ? 0xffc060 : 0xe8823a, i % 2 ? 0x8a4a08 : 0x7a2a04, 0.8, 0.3);
      rings.push(mesh(X, merge(parts), cm));
    }
    rings.forEach((r) => (r.rotation.x = PI / 2));
    A3.bolts(X, { n: 6, col: 0xffe6a0, jit: 0.2, rate: 12, ends: (k, n, f, t, a, b) => { const i = k % 5, ang = t * (1.2 - i * 0.2); a.set(Math.cos(ang) * 1.25 * X.u, cy - 0.6 * X.u + i * 0.36 * X.u, Math.sin(ang) * 1.25 * X.u); b.set(Math.cos(ang + 2.4) * 1.2 * X.u, cy - 0.6 * X.u + (i + 1) * 0.36 * X.u, Math.sin(ang + 2.4) * 1.2 * X.u); } });
    X.on((t) => rings.forEach((r, i) => { r.position.y = cy - 0.6 * X.u + i * 0.36 * X.u; r.rotation.z = t * (i % 2 ? 1 : -1) * 0.8; r.scale.setScalar(1 + Math.sin(t * 3 + i) * 0.05); }));
    OR(X, { prim: "coin", n: 5, r: 2.6, sc: 0.3, face: "ring", spin: 3, col: 0xd9803a, col2: 0xffd27a, y: 0.7 }); PT(X, 8, 30, 1, { c1: 0xffd27a, size: 0.3 });
  };
  /* 2 Rustfang: rahang taring berkarat */
  B.Rustfang = (X) => {
    S_(X, "poly", 5, { col2: 0xff7a3d });
    A3.spikes(X, { prim: "fang", n: 9, r: 2.3, h: 1.5, w: 0.55, geoH: 1.5, lean: 0.4, per: 4.2, col: 0xc86a30, col2: 0xffb070, mat: "dark" });
    OR(X, { prim: "fang", n: 6, r: 2.5, sc: 0.55, face: "in", spd: 0.5, y: 0.9, col: 0xd98a50, col2: 0x8a4b2d, mat: "dark", bob: 0.15 });
    A3.column(X, { h: 4.0, r0: 0.8, r1: 2.6, n: 2, k: 9, spd: 2.6, c1: 0xb24a1a, c2: 0xffb070, a: 0.85, rot: 1.4 }); PT(X, 9, 40, 7, { c1: 0xb25a2a, size: 0.25 }); PT(X, 0, 22, 9, { c1: 0xff7a3d, size: 0.4, r: 1.6 });
  };
  /* 4 Cobalt: gelombang sonar naik + tetesan kobalt */
  B.Cobalt = (X) => {
    S_(X, "sonar", 4, { col2: 0x9fd0ff });
    const cy = cyOf(X), P = [0, 1, 2, 3].map(() => ringMesh(X, 1, 0.035, X.c.a, 0)); P.forEach((m) => (m.rotation.x = PI / 2));
    X.on((t) => P.forEach((m, i) => { const q = (t * 0.33 + i / 4) % 1; m.position.y = X.o.Y + q * 3.2 * X.u; m.scale.setScalar((1.0 + q * 1.5) * X.u * 1.4); m.material.opacity = (1 - q) * sst(0, 0.1, q) * 0.9; }));
    OR(X, { prim: "drop", n: 7, r: 2.3, sc: 0.5, face: "up", spin: 0.8, spd: 0.5, y: 0.9, bob: 0.4, mat: "gem", col: 0x4aa8ff, col2: 0xcfe8ff });
    PT(X, 6, 34, 8, { c1: 0x7fc0ff, size: 0.35 });
  };
  /* 5 Verdant: sulur hidup + daun berguguran */
  B.Verdant = (X) => {
    S_(X, "petal", 6, { col2: 0xc8ffd8 });
    A3.ribbons(X, { n: 3, w: 0.28, col: 0x5dff9a, solid: false, op: 0.85, path: (u, t, k, n, v) => { const a = u * 7 + k * 2.1 + t * 0.4, r = (1.7 - u * 0.5 + Math.sin(u * 14 + t) * 0.1) * X.u; v.set(Math.cos(a) * r, X.o.Y + u * 3.2 * X.u, Math.sin(a) * r); } });
    OR(X, { prim: "leaf", n: 10, r: 2.0, sc: 0.36, face: "tan", spd: 0.55, y: 1.0, layers: 2, mat: "gem", col: 0x2fd870, col2: 0xc6ff9a, bob: 0.3 });
    PT(X, 3, 40, 2, { c1: 0x6aff9a, c2: 0xe0ffa8, size: 0.4 });
  };
  /* 6 Obsidian: pecahan kaca vulkanik hitam bertepi ungu */
  B.Obsidian = (X) => {
    S_(X, "runes", 7, { col2: 0xe0b0ff });
    OR(X, { prim: "shard", n: 12, r: 1.9, sc: 0.55, len: 2.2, var: 0.2, face: "up", spd: 0.3, ya: topOf(X) / X.u + 1.5, bob: 0.12, mat: "dark", col: 0x2a1a3d, col2: 0xc08aff, mix: 0.3, shell: true });
    OR(X, { prim: "shard", n: 5, r: 1.8, sc: 0.5, len: 1.2, face: "up", spin: 1.1, spd: 0.7, y: 1.3, mat: "dark", col: 0x1d1230, col2: 0xc08aff, shell: true });
    A3.disc(X, { sz: 5, pos: [0, 1.0, 0], col: 0xc08aff, op: 0.3 }); PT(X, 15, 30, 6, { c1: 0xc08aff, size: 0.3 });
  };
  /* 7 Crimson: pita darah + belati melayang + tetes */
  B.Crimson = (X) => {
    S_(X, "poly", 9, { col2: 0xff9aa8 });
    A3.ribbons(X, { n: 4, w: 0.34, col: 0xff3050, path: (u, t, k, n, v) => { const a = k / n * TAU + t * 0.5 + u * 3.2, r = (1.4 + u * 1.3) * X.u; v.set(Math.cos(a) * r, X.o.Y + 0.3 * X.u + Math.sin(u * PI) * 1.8 * X.u + Math.sin(t * 1.3 + k) * 0.2, Math.sin(a) * r); } });
    OR(X, { prim: "dagger", n: 3, r: 2.2, sc: 0.62, face: "in", spd: 0.9, y: 1.0, col: 0xd8d8e0, col2: 0xa82a38, mat: "steel", shell: true, bob: 0.2 });
    PT(X, 18, 36, 5, { c1: 0xff2040, size: 0.35 });
  };
  /* 8 Cryo: kepingan salju berputar + kabut dingin */
  B.Cryo = (X) => {
    S_(X, "snow", 10, { col2: 0xffffff });
    OR(X, { prim: "flake", n: 6, r: 2.3, sc: 0.62, face: "flat", spin: 1.4, spd: 0.45, y: 1.0, mat: "gem", col: 0xbfeaff, col2: 0xffffff });
    OR(X, { prim: "flake", n: 8, r: 1.4, sc: 0.28, face: "flat", spin: -2, spd: -0.8, y: 0.5, mat: "gem", col: 0x7fd0e8, col2: 0xffffff });
    PT(X, 1, 50, 4, { c1: 0xe0f8ff, size: 0.38 }); PT(X, 16, 20, 0, { c1: 0x9fe0ff, size: 1.0, r: 2 });
  };
  /* 9 Toxin: gelembung racun besar + kabut hijau + tetes */
  B.Toxin = (X) => {
    S_(X, "wave", 11, { col2: 0xeaff8a });
    OR(X, { prim: "ball", n: 7, r: 1.9, sc: 0.5, face: "up", spd: 0.35, y: 1.0, bob: 0.7, layers: 2, mat: "gem", col: 0xb8ff2e, col2: 0x7fa31f, var: 0.9, shell: true });
    PT(X, 16, 40, 0, { c1: 0x9ed21a, c2: 0xeaff8a, size: 1.2, r: 2.1, h: 1.4 }); PT(X, 6, 30, 13, { c1: 0xd8ff5a, size: 0.4 }); PT(X, 18, 22, 5, { c1: 0xc8ff2e, size: 0.35 });
  };
  /* 10 Solar: matahari besar berputar + lidah api surya */
  B.Solar = (X) => {
    S_(X, "spoke", 12, { col2: 0xffffff });
    const cy = cyOf(X), gold = mSteel(0xffc438, 0xa85400, 0.7, 0.3); gold.vertexColors = true;
    /* astrolab surya: tiga gelang berduri, berkala mengunci jadi satu cakra lalu lepas lagi */
    const rings = [2.15, 2.6, 3.05].map((r, i) => {
      const parts = [new T.TorusGeometry(r * X.u, 0.065 * X.u, 6, 56)];
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * TAU + i * 0.26, len = (i === 2 ? 0.95 : 0.48) * X.u, w = 0.15 * X.u;
        parts.push(xf(blade([[0, w * 0.35, 0.8], [len * 0.2, w, 1.3], [len * 0.36, w * 0.4, 0.7], [len, 0, 2]], 0.07 * X.u), Math.cos(a) * r * X.u, Math.sin(a) * r * X.u, 0, 0, 0, a - PI / 2));
        parts.push(xf(jewel(0.1 * X.u, 0.13 * X.u, 2.2), Math.cos(a + PI / 8) * r * X.u, Math.sin(a + PI / 8) * r * X.u, 0, 0, 0, a + PI / 8 - PI / 2));
      }
      const m = mesh(X, merge(parts), gold); m.position.y = cy; return m;
    });
    const qa = new T.Quaternion(), qb = new T.Quaternion(), e1 = new T.Euler();
    X.on((t) => {
      const e = (t % 7) / 7, lock = sst(0.55, 0.66, e) * (1 - sst(0.85, 0.97, e));
      rings.forEach((m, i) => {
        qa.setFromEuler(e1.set(t * (0.55 + i * 0.21) + i * 1.1, t * (0.33 - i * 0.24) + i * 2.1, 0));
        qb.setFromEuler(e1.set(0.06, 0, t * (i % 2 ? -0.9 : 0.9)));
        m.quaternion.copy(qa).slerp(qb, lock); m.position.z = -1.1 * X.u * lock; m.position.y = cy + lock * 0.5 * X.u;
      });
    });
    A3.ribbons(X, { n: 4, w: 0.3, col: 0xff8a1a, op: 1, taper: (u) => Math.sin(u * PI), path: (u, t, k, n, v) => { const a = k / n * TAU + t * 0.35 + u * 1.5, r = (2.3 - Math.sin(u * PI) * 0.5) * X.u; v.set(Math.cos(a) * r, 0.15 + Math.sin(u * PI) * (2.2 + Math.sin(t * 1.9 + k * 2) * 0.8) * X.u, Math.sin(a) * r); } });
    PT(X, 0, 40, 9, { c1: 0xffd24a, c2: 0xff7a1a, size: 0.4 });
  };
  /* 11 Magma: batu lava berpijar + retakan + semburan */
  B.Magma = (X) => {
    S_(X, "crack", 13, { col2: 0xffcf6b });
    OR(X, { prim: "rock", n: 6, r: 2.4, sc: 0.62, face: "up", spin: 0.7, spd: 0.4, y: 0.9, mat: "dark", col: 0x3a1a12, col2: 0xff5a1a, shell: true, bob: 0.3 });
    A3.spikes(X, { prim: "cone", n: 8, r: 1.8, h: 1.8, w: 0.45, per: 3.2, mat: "dark", col: 0x5a2418, col2: 0xff7a2a, mix: 0.3 });
    PT(X, 0, 60, 9, { c1: 0xff5a1a, c2: 0xffcf40, size: 0.5, h: 2.0 }); PT(X, 15, 20, 0, { c1: 0x4a2a20, size: 1.0 });
  };
  /* 12 Voltra: tiga menara tesla saling menyambar */
  B.Voltra = (X) => {
    S_(X, "circuit", 14, { col2: 0xffffff });
    const tips = [], top = topOf(X), posts = [], coils = [];
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * TAU + 0.3, x = Math.cos(a) * 2.6 * X.u, z = Math.sin(a) * 2.6 * X.u;
      const u = X.u;
      posts.push(xf(loft([[0, 0.46, 0.5], [0.1, 0.44, 1.4], [0.18, 0.24, 0.6], [0.3, 0.16, 0.9], [1.9, 0.09, 1], [2.0, 0.17, 1.7], [2.08, 0.08, 0.8]].map(([y, r, k]) => [y * u, r * u, k]), circle(8), altT(1.15, 0.8)), x, 0, z));
      for (let k = 0; k < 3; k++) posts.push(xf(loft([[0, 0.24, 1], [0.04, 0.26, 1.7], [0.08, 0.1, 0.7]].map(([y, r, q]) => [y * u, (r - k * 0.035) * u, q]), circle(10)), x, (0.55 + k * 0.5) * u, z));
      for (let k = 0; k < 3; k++) { const f = a + k * TAU / 3; posts.push(xf(blade([[0, 0.14 * u, 0.7], [0.3 * u, 0.1 * u, 1.1], [0.85 * u, 0, 1.8]], 0.04 * u), x + Math.cos(f) * 0.3 * u, 0, z + Math.sin(f) * 0.3 * u, Math.sin(f) * -0.3, -f, Math.cos(f) * 0.3)); }
      posts.push(xf(tone(new T.TorusGeometry(0.27 * u, 0.09 * u, 8, 20), 1.6), x, 2.3 * u, z, PI / 2), xf(jewel(0.15 * u, 0.24 * u, 2.4), x, 2.38 * u, z));
      for (let k = 0; k < 3; k++) coils.push(xf(new T.TorusGeometry((0.34 - k * 0.07) * X.u, 0.03 * X.u, 5, 18), x, (0.8 + k * 0.5) * X.u, z, PI / 2));
      tips.push(new T.Vector3(x, 2.3 * X.u, z));
    }
    const towerM = mSteel(0x3a5490, 0x0c3a58, 0.8, 0.3); towerM.vertexColors = true; mesh(X, merge(posts), towerM); mesh(X, merge(coils), new T.MeshBasicMaterial(Object.assign({ color: 0x38f2ff, opacity: 0.9 }, ADD)));
    A3.bolts(X, { n: 7, col: 0x38f2ff, jit: 0.55, rate: 11, ends: (k, n, f, t, a, b) => { if (k < 3) { a.copy(tips[k]); b.copy(tips[(k + 1) % 3]); } else { a.copy(tips[k % 3]); b.set(0, topOf(X) + 0.2 * X.u, 0); } } });
    PT(X, 8, 40, 1, { c1: 0x7fffff, size: 0.3 });
  };
  /* 13 Phantom: hantu tembus pandang berekor + jeritan cincin */
  B.Phantom = (X) => {
    S_(X, "eye", 15, { col2: 0xffffff });
    A3.ribbons(X, { n: 5, w: 0.55, col: 0x9bf0e0, op: 0.5, path: (u, t, k, n, v) => { const a = k / n * TAU + t * 0.45 - u * 1.4, r = (1.2 + u * 1.4) * X.u; v.set(Math.cos(a) * r, X.o.Y + 0.3 * X.u + u * 2.6 * X.u + Math.sin(t * 1.5 + k + u * 5) * 0.2, Math.sin(a) * r); } });
    OR(X, { prim: "wisp", n: 5, r: 2.4, sc: 0.75, face: "out2", spd: -0.6, y: 1.2, bob: 0.6, mat: "add", col: 0x7ad8c8, col2: 0xcffff4, var: 0.2 });
    PT(X, 11, 40, 0, { c1: 0x9bf0e0, c2: 0xffffff, size: 0.8 });
  };
  /* 14 Titan: kepalan dan balok batu raksasa + tiang */
  B.Titan = (X) => {
    S_(X, "hex", 16, { col2: 0xffe0a0 });
    OR(X, { prim: "rock", n: 5, r: 2.9, sc: 1.0, face: "up", spin: 0.4, spd: 0.25, y: 1.1, mat: "dark", col: 0x59616e, col2: 0xffb02e, bob: 0.25, var: 0.3 });
    A3.spikes(X, { prim: "slab", n: 9, r: 2.1, h: 2.8, w: 0.7, geoH: 2, per: 6, mat: "dark", col: 0x6a727e, col2: 0xffb02e, mix: 0.2 });
    PT(X, 5, 50, 0, { c1: 0xc8b090, size: 0.7, r: 2.6 }); PT(X, 15, 24, 6, { c1: 0xffb02e, size: 0.3 });
  };
  /* 15 Aurum: mahkota emas + koin berputar + cahaya penghakiman */
  B.Aurum = (X) => {
    S_(X, "spoke", 17, { col2: 0xffffff });
    /* karangan laurel emas di belakang punggung, daunnya berdesir bergiliran */
    const n = 22, leaf = inst(X, prim("leaf"), matFor("steel", 0xffd75a, 0xfff3b0, "leaf"), n), cy = cyOf(X);
    X.on((t) => {
      const open = sst(0.0, 0.25, (t % 6) / 6) * (1 - sst(0.6, 0.95, (t % 6) / 6));
      for (let i = 0; i < n; i++) {
        const sd = i < n / 2 ? -1 : 1, q = (i % (n / 2)) / (n / 2 - 1), a = -PI / 2 + sd * (0.25 + q * 2.45), R0 = (2.35 + open * 0.45) * X.u, fl = Math.sin(t * 3 - q * 7) * 0.22;
        put(leaf, i, Math.cos(a) * R0, cy + 0.4 * X.u + Math.sin(a) * R0, -1.2 * X.u, 0, fl * sd * 2, a - (sd > 0 ? 0.35 : PI - 0.35), 0.34 * X.u, (0.72 - q * 0.3) * X.u * (1 + open * 0.25), 0.4 * X.u);
      }
      leaf.instanceMatrix.needsUpdate = true;
    });
    OR(X, { prim: "coin", n: 10, r: 2.4, sc: 0.34, face: "ring", spin: 2.2, spd: 0.5, y: 0.7, col: 0xe8c040, col2: 0xfff3b0, bob: 0.3 });
    OR(X, { prim: "cone", n: 9, r: 0.8, sc: 0.28, len: 0.7, face: "up", spd: 0.1, ya: topOf(X) / X.u + 0.9, col: 0xffd75a, col2: 0xfff3b0, shell: true, act: false });
    PT(X, 14, 30, 13, { c1: 0xffe58a, size: 0.32 });
  };
  /* 16 Plasma: atom dengan tiga orbit elektron */
  B.Plasma = (X) => {
    S_(X, "hex", 18, { col2: 0xffffff });
    const cy = cyOf(X) + 0.2 * X.u, orbs = [], els = [];
    for (let i = 0; i < 3; i++) {
      const g = new T.Group(); g.position.y = cy; g.rotation.set(i * 1.05, i * 0.7, i * 0.4); X.root.add(g);
      const l = mesh(X, new T.TorusGeometry(2.1 * X.u, 0.04 * X.u, 4, 60), new T.MeshBasicMaterial(Object.assign({ color: X.c.a, opacity: 0.8 }, ADD)), g); l.scale.y = 0.62;
      const e = sprite(tCore(), 0xffffff, 0.55 * X.u, 1); g.add(e); const e2 = sprite(tGlow(), X.c.a, 1.3 * X.u, 0.8); g.add(e2); orbs.push(g); els.push([e, e2, i]);
    }
    const nuc = sprite(tGlow(), 0xffffff, 2.2 * X.u, 0.9); nuc.position.y = cy; X.root.add(nuc);
    X.on((t) => { orbs.forEach((g, i) => (g.rotation.y += 0.004 * (i + 1))); els.forEach(([e, e2, i]) => { const a = t * (1.6 + i * 0.5) + i * 2; e.position.set(Math.cos(a) * 2.1 * X.u, Math.sin(a) * 2.1 * X.u * 0.62, 0); e2.position.copy(e.position); }); nuc.material.opacity = 0.7 + 0.25 * Math.sin(t * 4); });
    PT(X, 19, 40, 0, { c1: 0x3dffd8, size: 0.4 });
  };
  /* 17 Eclipse: matahari hitam bermahkota korona */
  B.Eclipse = (X) => {
    S_(X, "spoke", 19, { col2: 0xffcf8a });
    /* dua sabit gerhana raksasa mengitari badan, berkala bertemu jadi cincin penuh */
    const cy = cyOf(X) + 0.2 * X.u;
    const sh = new T.Shape(); sh.absarc(0, 0, 1, 0.3, TAU - 0.3, false); sh.absarc(0.16, 0, 0.84, TAU - 0.34, 0.34, true);
    const outline = (geoPts) => geoPts;
    const mk = (R0, col, em, edge) => {
      const g = new T.Group(); X.root.add(g);
      const m = mesh(X, ext(sh, 0.05, 0.02), mSteel(col, em, 0.7, 0.3), g); m.rotation.x = -PI / 2;
      const pts = sh.getPoints(40), seg = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; seg.push(new T.Vector3(a.x, 0.06, -a.y), new T.Vector3(b.x, 0.06, -b.y)); }
      lines(X, seg, edge, 1, g);
      /* lidah korona berselang panjang-pendek, permata, dan garis ukir */
      const deco = [], inl = [];
      for (let k = 0; k < 17; k++) {
        const a = 0.45 + k / 16 * (TAU - 0.9), len = k % 2 ? 0.2 : 0.42;
        deco.push(xf(blade([[0, 0.075, 0.8], [len * 0.35, 0.05, 1.3], [len, 0, 2.2]], 0.025), Math.cos(a) * 0.98, 0, -Math.sin(a) * 0.98, -PI / 2, a - PI / 2 - 0.32, 0));
      }
      for (let k = 0; k < 9; k++) { const a = 0.55 + k / 8 * (TAU - 1.1); inl.push(xf(jewel(0.035, 0.065, 2.4), Math.cos(a) * 0.915, 0.065, -Math.sin(a) * 0.915, -PI / 2, a - PI / 2, 0)); }
      const dm = mSteel(col, em, 0.6, 0.3); dm.vertexColors = true;
      mesh(X, merge(deco), dm, g);
      const jm = mSteel(edge, edge, 0.3, 0.2); jm.vertexColors = true; mesh(X, merge(inl), jm, g);
      const rl = []; for (let i = 0; i < 60; i++) { const a = 0.45 + i / 60 * (TAU - 0.9), b = 0.45 + (i + 0.6) / 60 * (TAU - 0.9); rl.push(new T.Vector3(Math.cos(a) * 0.93, 0.07, -Math.sin(a) * 0.93), new T.Vector3(Math.cos(b) * 0.93, 0.07, -Math.sin(b) * 0.93)); }
      lines(X, rl, edge, 0.8, g);
      g.scale.setScalar(R0 * X.u); g.position.y = cy; return g;
    };
    const A = mk(2.55, 0xe8a030, 0x8a4a00, 0xffe6a0), Bm = mk(2.05, 0x14101c, 0x1a0820, 0xff9d2e);
    X.on((t) => {
      const e = (t % 8) / 8, meet = sst(0.58, 0.68, e) * (1 - sst(0.86, 0.96, e));
      A.rotation.set(Math.sin(t * 0.7) * 0.28 * (1 - meet), t * 0.9 * (1 - meet), Math.cos(t * 0.7) * 0.28 * (1 - meet));
      Bm.rotation.set(-Math.sin(t * 0.9) * 0.34 * (1 - meet), (-t * 1.2) * (1 - meet) + PI * meet, -Math.cos(t * 0.9) * 0.34 * (1 - meet));
      A.position.y = cy + meet * 1.6 * X.u; Bm.position.y = cy + meet * 1.6 * X.u; Bm.scale.setScalar((2.05 + meet * 0.5) * X.u);
    });
    OR(X, { prim: "orb", n: 6, r: 2.7, sc: 0.42, face: "up", spin: 1.2, spd: -0.5, y: 0.5, mat: "steel", col: 0x3a2a50, col2: 0xff9d2e, bob: 0.2 }); PT(X, 15, 30, 0, { c1: 0xff9d2e, size: 0.5 });
  };
  /* 18 Hydra: lima kepala ular berbisa */
  B.Hydra = (X) => {
    S_(X, "poly", 20, { col2: 0xb8ffd0 });
    for (let k = 0; k < 5; k++) {
      const a0 = k / 5 * TAU;
      A3.snake(X, { n: 20, col: k % 2 ? 0x4ad89a : 0x7dffb0, col2: 0x2a1f4d, r0: 0.36, r1: 0.2, hs: 0.55, eye: 0xffe040, curve: (u, t, v) => { const a = a0 + Math.sin(t * 0.6 + k) * 0.3 + u * 0.8, r = (0.6 + u * 1.6 + Math.sin(u * 5 + t * 1.4 + k) * 0.25) * X.u; v.set(Math.cos(a) * r, X.o.Y + 0.4 * X.u + Math.sin(u * 2.4) * (1.7 + k % 2 * 0.4) * X.u + Math.sin(t + k) * 0.15, Math.sin(a) * r); } });
    }
    PT(X, 18, 30, 5, { c1: 0x7dffb0, size: 0.35 });
  };
  /* 19 Omega: plat hologram heksagon + simbol Omega */
  B.Omega = (X) => {
    S_(X, "hex", 21, { col2: 0xe8edf4 });
    const om = new T.Sprite(new T.SpriteMaterial({ map: ctex("omega", 256, (g, s) => { g.fillStyle = "#fff"; g.font = "bold " + s * 0.8 + "px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.shadowColor = "#fff"; g.shadowBlur = 16; g.fillText("\u03a9", s / 2, s / 2 + 8); }), color: 0x3de8ff, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); om.scale.set(2.6 * X.u, 2.6 * X.u, 1); om.position.y = topOf(X) + 2.2 * X.u; X.root.add(om);
    X.on((t) => (om.material.opacity = 0.6 + 0.3 * Math.sin(t * 2.5)));
    OR(X, { prim: "hex", n: 6, r: 2.4, sc: 0.8, face: "ring", spin: 0.4, spd: 0.35, y: 0.9, mat: "add", col: 0x3de8ff, map: tEdge, shell: true, bob: 0.15 });
    PT(X, 13, 60, 14, { c1: 0x3de8ff, size: 0.35 });
  };
  /* 20 Ember: roh api kecil melayang + cincin api rendah */
  B.Ember = (X) => {
    S_(X, "petal", 22, { col2: 0xffe0a0 });
    OR(X, { prim: "drop", n: 9, r: 2.0, sc: 0.5, len: 1.4, face: "up", spd: 0.5, y: 0.8, bob: 0.5, mat: "add", col: 0xff8a3d, col2: 0xffe070, shell: true });
    A3.column(X, { h: 1.1, r0: 2.0, r1: 2.1, n: 16, k: 9, spd: 3, c1: 0xff6a1a, c2: 0xffe070, a: 0.9, flame: true });
    PT(X, 0, 46, 9, { c1: 0xff8a3d, c2: 0xffe070, size: 0.4 });
  };
  /* 21 Glacier: lempeng es raksasa menembus tanah */
  B.Glacier = (X) => {
    S_(X, "hex", 23, { col2: 0xffffff });
    A3.spikes(X, { prim: "slab", n: 12, r: 2.8, h: 3.2, w: 0.8, geoH: 2, per: 7, mat: "gem", col: 0xbfeaff, col2: 0xffffff, mix: 0.5, lean: 0.35 });
    OR(X, { prim: "cube", n: 4, r: 3.1, sc: 0.55, face: "up", spin: 0.5, spd: 0.2, y: 1.6, mat: "gem", col: 0x9fd8f0, col2: 0xffffff, bob: 0.4 });
    PT(X, 1, 44, 0, { c1: 0xe0f8ff, size: 0.45 }); PT(X, 16, 22, 0, { c1: 0xa8e4ff, size: 1.3, r: 2.4 });
  };
  /* 22 Mossback: jamur bercahaya + spora */
  B.Mossback = (X) => {
    S_(X, "petal", 24, { col2: 0xd8ffa0 });
    OR(X, { prim: "shroom", n: 8, r: 2.2, sc: 0.62, face: "up", spd: 0.0, y: -0.4, bob: 0.05, mat: "gem", col: 0xa8ff6a, col2: 0x4a6b3a, var: 0.8 });
    OR(X, { prim: "rock", n: 5, r: 1.6, sc: 0.3, face: "up", spin: 0.5, spd: 0.4, y: 0.9, mat: "dark", col: 0x4a6b3a, col2: 0x2a3a1a });
    PT(X, 2, 50, 0, { c1: 0xc8ff8a, size: 0.4 }); PT(X, 10, 22, 0, { c1: 0xe8ffb0, size: 0.3 });
  };
  /* 23 Sandstorm: puting beliung pasir */
  B.Sandstorm = (X) => {
    S_(X, "spiral", 25, { col2: 0xfff0b8 });
    A3.column(X, { h: 4.6, r0: 1.2, r1: 2.7, n: 7, k: 5, spd: 2.5, c1: 0xc8a050, c2: 0xfff0b8, a: 0.8, norm: false });
    OR(X, { prim: "cube", n: 6, r: 2.6, sc: 0.3, face: "up", spin: 2, spd: 1.1, y: 1.2, mat: "dark", col: 0xb89860, col2: 0x8a6a30, bob: 0.5 });
    PT(X, 5, 70, 0, { c1: 0xe8c880, size: 0.4, r: 2.2, h: 1.8 });
  };
  /* 24 Amethyst: gugus kristal ungu */
  B.Amethyst = (X) => {
    S_(X, "poly", 26, { col2: 0xffd0ff });
    A3.spikes(X, { prim: "crystal", n: 14, r: 2.4, h: 1.9, w: 0.55, geoH: 1.9, per: 6, mat: "gem", col: 0xb870ff, col2: 0xffb0ff, lean: 0.35 });
    OR(X, { prim: "gem", n: 5, r: 1.8, sc: 0.65, face: "up", spin: 1.2, spd: 0.5, y: 1.2, mat: "gem", col: 0xd8a0ff, col2: 0xffffff, shell: true });
    PT(X, 17, 36, 6, { c1: 0xe8c0ff, size: 0.45 });
  };
  /* 25 Neon: kubus kawat neon + cincin bertumpuk */
  B.Neon = (X) => {
    S_(X, "circuit", 27, { col2: 0xff2ee6 });
    OR(X, { prim: "cube", n: 4, r: 2.3, sc: 0.95, face: "up", spin: 0.9, roll: 0.7, spd: 0.4, y: 0.9, mat: "add", col: 0x00f5ff, col2: 0xff2ee6, mix: 1, map: tEdge, bob: 0.3 });
    const R5 = [0, 1, 2].map((i) => ringMesh(X, 2.4 * X.u, 0.07 * X.u, i % 2 ? 0xff2ee6 : 0x00f5ff, 0.95));
    X.on((t) => R5.forEach((m, i) => { m.position.y = cyOf(X) + 0.8 * X.u; m.rotation.set(t * (0.5 + i * 0.2), i * PI / 3 + t * 0.4, 0); }));
    PT(X, 17, 40, 7, { c1: 0x00f5ff, c2: 0xff2ee6, size: 0.3 });
  };
  /* 26 Coral: ikan karang berenang + cabang karang */
  B.Coral = (X) => {
    S_(X, "wave", 28, { col2: 0xffe0d0 });
    A3.spikes(X, { prim: "thorn", n: 11, r: 2.1, h: 1.7, w: 0.6, geoH: 2.2, steady: true, mat: "gem", col: 0xd8607a, col2: 0xffd0c0, lean: 0.5 });
    OR(X, { prim: "fish", n: 9, r: 2.5, sc: 0.46, face: "tan", spd: 0.6, y: 1.0, bob: 0.5, layers: 2, mat: "gem", col: 0xffa08a, col2: 0x7fe0e0, mix: 1 });
    PT(X, 6, 30, 8, { c1: 0xc8f0ff, size: 0.3 });
  };
  /* 27 Ivory: bulu putih bersepuh emas */
  B.Ivory = (X) => {
    S_(X, "petal", 29, { col2: 0xffe8a0 });
    OR(X, { prim: "feather", n: 10, r: 2.3, sc: 0.55, face: "lean", lean: 0.85, spd: 0.3, y: 0.55, layers: 2, mat: "metal", col: 0xd9c9a3, col2: 0xb8862f, bob: 0.1, var: 0.2 });
    A3.wings(X, { prim: "feather", rows: 3, per: 7, span: 2.7, col: 0xe6dcc4, col2: 0xc8912e, mat: "metal", flap: 0.8, amp: 0.2, thick: 0.18 });
    PT(X, 3, 30, 3, { c1: 0xfff6e0, size: 0.4 });
  };
  /* 28 Midnight: bulan sabit + rasi bintang bergaris */
  B.Midnight = (X) => {
    S_(X, "clock", 30, { col2: 0xcfe0ff });
    const sh = new T.Shape(); sh.absarc(0, 0, 1, 0.35, TAU - 0.35, false); sh.absarc(0.45, 0, 0.82, TAU - 0.5, 0.5, true);
    const moon = [tone(ext(sh, 0.12, 0.05), (x, y) => 0.85 + Math.sin(x * 11 + y * 7) * Math.sin(y * 13) * 0.3)];
    [[-0.66, 0.05, 0.13], [-0.45, 0.5, 0.09], [-0.42, -0.52, 0.11], [0.02, -0.76, 0.07], [0.05, 0.77, 0.075]].forEach(([x, y, r]) => [1, -1].forEach((d) => moon.push(xf(tone(new T.TorusGeometry(r, r * 0.22, 4, 14), 1.5), x, y, d * 0.11))));
    moon.push(xf(flute4Star(0.26), 0.34, 0.16, 0), xf(flute4Star(0.13), 0.62, -0.3, 0));
    const moonM = polish(new T.MeshStandardMaterial({ color: 0xdfe8ff, emissive: 0x4a6ce0, emissiveIntensity: 1, metalness: 0.2, roughness: 0.3, vertexColors: true }), 0x9fb8ff);
    const cres = mesh(X, merge(moon), moonM); cres.position.y = topOf(X) + 2.4 * X.u; cres.scale.setScalar(1.2 * X.u);
    const cg = sprite(tGlow(), 0x6a8cff, 3.4 * X.u, 0.5); cg.position.copy(cres.position); X.root.add(cg);
    const N = 9, pts = [], lg = new T.BufferGeometry(); lg.setAttribute("position", new T.BufferAttribute(new Float32Array(N * 2 * 3), 3));
    const ln = new T.LineSegments(lg, new T.LineBasicMaterial(Object.assign({ color: 0xa8c0ff, opacity: 0.6 }, ADD))); ln.frustumCulled = false; X.root.add(ln);
    const st = stars(X, N, 0.6, 0xffffff);
    X.on((t) => { cres.rotation.y = t * 0.5; const P = lg.attributes.position.array; for (let i = 0; i < N; i++) { const a = i / N * TAU + t * 0.12, r = (2.2 + Math.sin(i * 2.3) * 0.5) * X.u, y = X.o.Y + (1.2 + Math.sin(i * 1.7) * 0.9 + (i % 3) * 0.5) * X.u; st.set(i, Math.cos(a) * r, y, Math.sin(a) * r); } for (let i = 0; i < N; i++) { const j = ((i + 1) % N) * 3, o = i * 3; P.set([st.P[o], st.P[o + 1], st.P[o + 2], st.P[j], st.P[j + 1], st.P[j + 2]], i * 6); } st.done(); lg.attributes.position.needsUpdate = true; });
    PT(X, 7, 60, 1, { c1: 0x9fb8ff, c2: 0xffffff, size: 0.28 });
  };
  /* 29 Rosegold: pusaran kelopak mawar + kilau emas mawar */
  B.Rosegold = (X) => {
    S_(X, "petal", 31, { col2: 0xffe0d0 });
    OR(X, { prim: "petal", n: 12, r: 1.7, sc: 0.62, face: "lean", lean: 0.9, spd: 0.6, y: 0.2, layers: 3, lift: 1.4, mat: "gem", col: 0xffb8b0, col2: 0xc88a80, bob: 0.1 });
    OR(X, { prim: "orb", n: 4, r: 2.6, sc: 0.45, face: "up", spin: 1, spd: -0.5, y: 1.4, mat: "gem", col: 0xe8b0a0, col2: 0xfff0e8, bob: 0.4 });
    PT(X, 4, 46, 3, { c1: 0xffb8c0, c2: 0xffe8e0, size: 0.4 }); PT(X, 14, 24, 1, { c1: 0xffd8c8, size: 0.3 });
  };

  /* 30 Tundra: badai salju mendatar */
  B.Tundra = (X) => {
    S_(X, "hex", 32, { col2: 0xffffff });
    A3.ribbons(X, { n: 6, w: 0.5, col: 0xdff4ff, op: 0.75, path: (u, t, k, n, v) => { const q = u * 3.6 + t * 2.4 + k * 1.05, r = (2.0 + (k % 3) * 0.5) * X.u; v.set(Math.cos(q) * r, X.o.Y + (0.2 + k * 0.42) * X.u, Math.sin(q) * r); } });
    OR(X, { prim: "cone", n: 7, r: 2.6, sc: 0.4, face: "out", spd: 0.7, y: 0.5, mat: "gem", col: 0xdff4ff, col2: 0x8aa8b8, len: 1.4, bob: 0.2 });
    PT(X, 1, 80, 0, { c1: 0xffffff, size: 0.32, spd: 2, r: 2.8, h: 1.7 });
  };
  /* 31 Thunder: awan badai di atas kepala, petir menyambar tanah */
  B.Thunder = (X) => {
    S_(X, "spoke", 33, { col2: 0xffffff });
    const top = topOf(X), cl = [];
    for (let i = 0; i < 7; i++) { const s = sprite(ctex("cloud", 128, (g, s) => { for (let k = 0; k < 26; k++) { const x = s * (0.25 + hsh(k) * 0.5), y = s * (0.35 + hsh(k + 40) * 0.3), r = s * (0.1 + hsh(k + 80) * 0.14); const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, "rgba(255,255,255,.55)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, 0, s, s); } }), i % 2 ? 0x4a4a80 : 0x7070a8, (2.4 + hsh(i) * 1.2) * X.u, 0.9); s.material.blending = T.NormalBlending; s.position.set(Math.cos(i * 0.9) * 1.2 * X.u, top + 2.6 * X.u + hsh(i + 3) * 0.4, Math.sin(i * 0.9) * 1.2 * X.u); s.renderOrder = 5; X.root.add(s); cl.push(s); }
    X.on((t) => cl.forEach((s, i) => { s.position.x = Math.cos(i * 0.9 + t * 0.15) * 1.2 * X.u; s.position.z = Math.sin(i * 0.9 + t * 0.15) * 1.2 * X.u; }));
    A3.bolts(X, { n: 4, col: 0xfff23d, jit: 0.9, rate: 4, duty: 0.8, ends: (k, n, f, t, a, b) => { const an = hsh(f + k * 5) * TAU, r = 2.4 * X.u; a.set(Math.cos(an * 0.5) * 1.2 * X.u, top + 2.4 * X.u, Math.sin(an * 0.5) * 1.2 * X.u); b.set(Math.cos(an) * r, 0.1, Math.sin(an) * r); } });
    PT(X, 1, 60, 12, { c1: 0xa8b8ff, size: 0.2, spd: 3, r: 2.6, h: 1.8 }); PT(X, 8, 28, 1, { c1: 0xfff23d, size: 0.3 });
  };
  /* 32 Jade: cakram bi berukir + awan roh berkelok */
  B.Jade = (X) => {
    S_(X, "runes", 34, { k2: "petal", col2: 0xe0fff0 });
    OR(X, { prim: "disc", n: 3, r: 2.2, sc: 1.05, face: "ring", spin: 0.6, spd: 0.3, y: 0.8, mat: "gem", col: 0x6ae8b0, col2: 0xe0fff0, bob: 0.25, shell: true });
    A3.ribbons(X, { n: 3, w: 0.5, col: 0xb8ffe0, op: 0.45, wdir: "rad", path: (u, t, k, n, v) => { const a = k / n * TAU + t * 0.25 + u * 5, r = (1.6 + Math.sin(u * 9 + t) * 0.18 + u * 0.9) * X.u; v.set(Math.cos(a) * r, X.o.Y + (0.3 + k * 0.5) * X.u + Math.sin(u * 8 + t * 1.2) * 0.2, Math.sin(a) * r); } });
    PT(X, 10, 36, 0, { c1: 0xb8ffe0, size: 0.38 });
  };
  /* 33 Onyx: kubus bertepi cahaya, hitam pekat */
  B.Onyx = (X) => {
    S_(X, "poly", 35, { col2: 0xb0b0ff });
    OR(X, { prim: "cube", n: 4, r: 2.2, sc: 0.8, face: "up", spin: 0.7, roll: 0.5, spd: 0.35, y: 1.0, mat: "dark", col: 0x14141a, col2: 0x6060ff, bob: 0.3 });
    OR(X, { prim: "cube", n: 4, r: 2.2, sc: 0.84, face: "up", spin: 0.7, roll: 0.5, spd: 0.35, y: 1.0, mat: "add", col: 0xb0b0ff, map: tEdge, bob: 0.3 });
    PT(X, 9, 40, 7, { c1: 0x9090ff, size: 0.25 });
  };
  /* 34 Ruby: permata berfaset + berkas cahaya merah */
  B.Ruby = (X) => {
    S_(X, "spoke", 36, { col2: 0xffc0c8 });
    OR(X, { prim: "gem", n: 6, r: 2.3, sc: 0.8, len: 1.5, face: "up", spin: 1.0, spd: 0.4, y: 0.9, mat: "gem", col: 0xff2a50, col2: 0xffa0b0, shell: true, bob: 0.3 });
    /* sangkar berfaset: dua oktahedron garis berputar berlawanan */
    const eg = new T.EdgesGeometry(new T.OctahedronGeometry(1, 0)), P = eg.attributes.position, pts = [];
    for (let i = 0; i < P.count; i++) pts.push(new T.Vector3().fromBufferAttribute(P, i));
    const cages = [lines(X, pts, 0xff4060, 0.95), lines(X, pts, 0xffc0c8, 0.6)];
    X.on((t) => { const p = sst(0.7, 0.8, (t % 5) / 5) * (1 - sst(0.8, 1, (t % 5) / 5)); cages.forEach((c, i) => { c.position.y = cyOf(X); c.rotation.y = t * (i ? -0.7 : 0.45); const k = (i ? 2.15 : 2.75) * (1 - p * (i ? -0.25 : 0.3)) * X.u; c.scale.set(k, k * 1.15, k); }); });
    PT(X, 17, 34, 6, { c1: 0xff6a80, size: 0.4 });
  };
  /* 35 Sapphire: bola air + kubah riak */
  B.Sapphire = (X) => {
    S_(X, "wave", 37, { col2: 0xcfe0ff });
    A3.column(X, { h: 3.2, r0: 1.9, r1: 1.4, n: 9, k: 2.4, spd: -1.8, c1: 0x6aa0ff, c2: 0xe0f0ff, a: 0.5, rot: 0.3 });
    OR(X, { prim: "drop", n: 9, r: 2.3, sc: 0.52, len: 1.3, face: "up", spd: 0.5, y: 0.9, bob: 0.5, mat: "gem", col: 0x4a80ff, col2: 0xcfe8ff });
    A3.ribbons(X, { n: 1, w: 1.5, col: 0x6aa0ff, op: 0.9, taper: (u) => Math.sin(u * PI), path: (u, t, k, n, v) => { const q = PI + u * PI + Math.sin(t * 0.5) * 0.3, r = 2.6 * X.u; v.set(Math.cos(q) * r, X.o.Y + (1.2 + Math.sin(u * PI) * 1.8 + Math.sin(u * 14 - t * 4) * 0.25) * X.u, Math.sin(q) * r); } }); PT(X, 6, 36, 13, { c1: 0xb0d0ff, size: 0.4 });
  };
  /* 36 Emerald: prisma heksagon hijau menjulang */
  B.Emerald = (X) => {
    S_(X, "hex", 38, { col2: 0xc0ffd8 });
    A3.spikes(X, { prim: "hexcol", n: 9, r: 2.4, h: 2.5, w: 0.55, geoH: 2.4, per: 6.5, mat: "gem", col: 0x1fd070, col2: 0xb0ffd0, lean: 0.1 });
    OR(X, { prim: "gem", n: 4, r: 1.8, sc: 0.5, face: "up", spin: 1.5, spd: -0.6, y: 1.5, mat: "gem", col: 0x3dff8a, col2: 0xffffff, shell: true });
    PT(X, 17, 34, 1, { c1: 0x7affb0, size: 0.4 });
  };
  /* 37 Citrine: papan sarang lebah + serbuk sari */
  B.Citrine = (X) => {
    S_(X, "hex", 39, { col2: 0xffffff });
    OR(X, { prim: "hex", n: 6, r: 2.4, sc: 0.6, face: "ring", spin: 0.8, spd: 0.4, y: 0.5, mat: "gem", col: 0xffc820, col2: 0xfff08a, bob: 0.2 });
    /* dinding sarang lebah di punggung, berdenyut merambat dari tengah */
    const cells = []; for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++) { const x = q * 0.98, y = (r + q / 2) * 1.13; if (Math.hypot(x, y) < 2.4 && (q || r)) cells.push([x, y]); }
    const m = inst(X, prim("hex"), matFor("gem", 0xffc820, 0xfff08a, "hex"), cells.length), cy = cyOf(X) + 0.5 * X.u;
    X.on((t) => {
      cells.forEach(([x, y], i) => { const d = Math.hypot(x, y), w = Math.pow(Math.max(0, Math.sin(t * 3 - d * 2.2)), 6); put(m, i, x * X.u, cy + y * X.u, -(1.4 + x * x * -0.06 + w * 0.6) * X.u, w * 1.4, 0, PI / 6, X.u * (0.86 + w * 0.2), X.u * (0.86 + w * 0.2), X.u * (1 + w * 3)); });
      m.instanceMatrix.needsUpdate = true;
    });
    PT(X, 14, 40, 0, { c1: 0xfff08a, size: 0.32, r: 2.2, h: 1.8 });
  };
  /* 38 Quartz: kristal tinggi + berkas pelangi */
  B.Quartz = (X) => {
    S_(X, "snow", 40, { col2: 0xffc0f0 });
    A3.spikes(X, { prim: "crystal", n: 7, r: 2.2, h: 2.6, w: 0.5, geoH: 1.9, steady: true, mat: "gem", col: 0xffe0f4, col2: 0xffffff, lean: 0.12 });
    /* lingkar pelangi prisma di belakang kepala */
    const mkR = (r0, r1, sh) => { const g = new T.RingGeometry(r0, r1, 48, 1), P = g.attributes.position, K = new Float32Array(P.count * 3), c = new T.Color(); for (let i = 0; i < P.count; i++) { c.setHSL((Math.atan2(P.getY(i), P.getX(i)) / TAU + 1 + sh) % 1, 1, 0.62); K.set([c.r, c.g, c.b], i * 3); } g.setAttribute("color", new T.BufferAttribute(K, 3)); const m = mesh(X, g, new T.MeshBasicMaterial(Object.assign({ vertexColors: true, opacity: 0.85 }, ADD))); m.position.set(0, cyOf(X) + 0.9 * X.u, -1.3 * X.u); m.scale.setScalar(X.u); return m; };
    const a = mkR(2.0, 2.18, 0), b = mkR(2.45, 2.52, 0.5);
    X.on((t) => { a.rotation.z = t * 0.8; b.rotation.z = -t * 0.55; const k = 1 + Math.pow(Math.max(0, Math.sin(t * 1.3)), 8) * 0.35; a.scale.setScalar(X.u * k); b.scale.setScalar(X.u * (2 - k)); });
    PT(X, 17, 34, 6, { c1: 0xffe0f4, c2: 0xa8d0ff, size: 0.4 });
  };
  /* 39 Void: lubang hitam bercincin akresi menyedot partikel */
  B.Void = (X) => {
    S_(X, "spiral", 41, { col2: 0xd8a0ff });
    /* retakan dimensi di belakang punggung, menyedot pecahan kubus */
    const pts = [[0, 2.3], [0.22, 1.45], [0.75, 1.15], [0.4, 0.6], [1.05, 0.1], [0.38, -0.3], [0.62, -1.1], [0.12, -1.55], [0, -2.3], [-0.28, -1.35], [-0.7, -0.95], [-0.34, -0.35], [-1.0, 0.15], [-0.42, 0.65], [-0.68, 1.3], [-0.16, 1.5]];
    const sh = new T.Shape(); pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    const g = new T.Group(), cy = cyOf(X) + 0.9 * X.u; g.position.set(0, cy, -1.7 * X.u); X.root.add(g);
    /* tepi cahaya berupa cincin berlubang (terlihat benar dari depan maupun belakang), terang di dalam dan pudar di luar */
    const rimS = new T.Shape(); pts.forEach(([x, y], i) => (i ? rimS.lineTo(x * 1.3, y * 1.13) : rimS.moveTo(x * 1.3, y * 1.13)));
    const inner = new T.Path(); pts.forEach(([x, y], i) => (i ? inner.lineTo(x, y) : inner.moveTo(x, y))); rimS.holes.push(inner);
    const rimG = new T.ShapeGeometry(rimS), pa = rimG.attributes.position, col = new Float32Array(pa.count * 3);
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), isIn = pts.some(([px, py]) => Math.abs(px - x) + Math.abs(py - y) < 1e-4); col.set(isIn ? [0.95, 0.55, 1.0] : [0.12, 0.0, 0.32], i * 3); }
    rimG.setAttribute("color", new T.BufferAttribute(col, 3));
    const glow = mesh(X, rimG, new T.MeshBasicMaterial(Object.assign({ color: 0xffffff, vertexColors: true, opacity: 0.95 }, ADD)), g); glow.renderOrder = 4;
    const hole = mesh(X, new T.ShapeGeometry(sh), new T.MeshBasicMaterial({ color: 0x05000c, side: T.DoubleSide }), g);
    /* lorong di dalam retakan: kontur bertumpuk yang tersedot ke tengah, plus bintang jauh */
    const loop = pts.map(([x, y]) => new T.Vector3(x, y, 0)), tun = [0, 1, 2].map((k) => { const sg = []; loop.forEach((a, i) => sg.push(a, loop[(i + 1) % loop.length])); const l = lines(X, sg, 0x8a3cff, 1, g); l.renderOrder = 5; return l; });
    const sts = stars(X, 14, 0.2, 0xe8d0ff, g); for (let i = 0; i < 14; i++) sts.set(i, (hsh(i + 3) - 0.5) * 0.7 * X.u, (hsh(i + 17) - 0.5) * 2.6 * X.u, 0); sts.done();
    X.on((t) => { tun.forEach((l, k) => { const e = 1 - ((t * 0.35 + k / 3) % 1); l.scale.set(hole.scale.x * e, hole.scale.y * e, 1); l.material.opacity = 0.75 * Math.sin(e * PI); l.rotation.z = (1 - e) * 0.9; }); });
    const seg = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; seg.push(new T.Vector3(p[0], p[1], 0.03), new T.Vector3(q[0], q[1], 0.03)); }); const ln = lines(X, seg, 0xf0d8ff, 1, g);
    const cubM = matFor("dark", 0x4a2078, 0xc070ff, "cube"); cubM.emissive.set(0x5a18a8);
    const N = 16, cub = inst(X, prim("cube"), cubM, N);
    X.on((t) => {
      const e = (t % 6) / 6, open = sst(0.66, 0.74, e) * (1 - sst(0.86, 0.98, e)), br = 1 + Math.sin(t * 2.3) * 0.08;
      hole.scale.set(X.u * br * (0.85 + open * 0.9), X.u * (1 + open * 0.12), 1); ln.scale.copy(hole.scale); glow.scale.copy(hole.scale).multiply({ x: 1 + Math.sin(t * 7) * 0.04, y: 1 + Math.sin(t * 5) * 0.02, z: 1 });
      for (let i = 0; i < N; i++) {
        const p = (t * (0.22 + open * 0.3) + i / N) % 1, rad = (1 - p) * 3.6 * X.u, a = i * 2.4 + p * 7, k = (1 - p) * 0.34 * X.u * sst(0, 0.15, p) * (1 + hsh(i));
        put(cub, i, Math.cos(a) * rad, cy + Math.sin(a) * rad * 0.75, -1.6 * X.u + (1 - p) * 2.4 * X.u * Math.sin(a * 0.5 + 1), a, a * 1.3, 0, k, k, k);
      }
      cub.instanceMatrix.needsUpdate = true;
    });
    PT(X, 19, 44, 0, { c1: 0xa040ff, c2: 0xffffff, size: 0.35, r: 2.6, h: 3.4 });
  };
  /* 40 Blaze: pusaran api tinggi */
  B.Blaze = (X) => {
    S_(X, "runes", 42, { col2: 0xffe060 });
    A3.column(X, { h: 4.8, r0: 1.7, r1: 0.9, n: 6, k: 7, spd: 4.2, c1: 0xff3a00, c2: 0xffe060, a: 1.0, flame: true, rot: 1.6 });
    A3.column(X, { h: 3.4, r0: 1.0, r1: 0.5, n: 4, k: 9, spd: 5.5, c1: 0xffa010, c2: 0xffffff, a: 0.9, flame: true, rot: -2.1 });
    PT(X, 0, 60, 9, { c1: 0xffd02a, c2: 0xff3a00, size: 0.4, h: 2.4 });
  };
  /* 41 Frostbite: duri es menjalar + cakar beku */
  B.Frostbite = (X) => {
    S_(X, "crack", 43, { col2: 0xffffff });
    A3.spikes(X, { prim: "thorn", n: 18, r: 2.5, h: 1.9, w: 0.55, geoH: 2.2, steady: true, mat: "gem", col: 0x8af0ff, col2: 0xffffff, lean: 0.55 });
    OR(X, { prim: "fang", n: 5, r: 2.2, sc: 0.8, face: "in", spd: -0.45, y: 1.0, mat: "gem", col: 0xbff6ff, col2: 0x2a5a8a, bob: 0.2 });
    PT(X, 1, 50, 4, { c1: 0xbff6ff, size: 0.3 }); PT(X, 9, 18, 0, { c1: 0x6adcff, size: 0.4 });
  };
  /* 42 Venom: satu ular raksasa melilit tubuh */
  B.Venom = (X) => {
    S_(X, "web", 44, { col2: 0xeaff8a });
    A3.snake(X, { n: 34, col: 0xd0ff2a, col2: 0x3a5a0a, r0: 0.46, r1: 0.2, hs: 0.95, eye: 0xff2040, curve: (u, t, v) => { const a = t * 0.5 + (1 - u) * 11, r = (1.55 + Math.sin(u * 10 - t * 2) * 0.08) * X.u * (u < 0.1 ? 1 + (0.1 - u) * 3 : 1); v.set(Math.cos(a) * r, X.o.Y - 0.05 * X.u + (1 - u) * 2.6 * X.u + (u < 0.08 ? 0.6 * X.u : 0), Math.sin(a) * r); } });
    PT(X, 18, 36, 5, { c1: 0xd0ff2a, size: 0.35 }); PT(X, 16, 18, 0, { c1: 0x9ed21a, size: 1.0 });
  };
  /* 43 Zenith: cincin menanjak + pilar cahaya + panah naik */
  B.Zenith = (X) => {
    S_(X, "sonar", 45, { col2: 0xffffff });
    const R = [0, 1, 2, 3, 4, 5].map(() => { const m = ringMesh(X, 1, 0.04, 0x2affd8, 0); m.rotation.x = PI / 2; return m; });
    X.on((t) => R.forEach((m, i) => { const q = (t * 0.25 + i / 6) % 1; m.position.y = X.o.Y + q * 5 * X.u; m.scale.setScalar(X.u * (2.0 - q * 1.5)); m.material.opacity = Math.sin(q * PI) * 0.95; }));
        OR(X, { prim: "cone", n: 6, r: 2.4, sc: 0.3, len: 1.2, face: "up", spd: 0.5, y: 0.3, layers: 3, lift: 1.6, mat: "add", col: 0x2affd8, bob: 0.1 });
    PT(X, 0, 40, 15, { c1: 0x2affd8, c2: 0xffffff, size: 0.35, r: 1.4, h: 2.2 });
  };
  /* 44 Nebula: galaksi spiral di atas kepala + planet bercincin */
  B.Nebula = (X) => {
    S_(X, "runes", 46, { col2: 0xffb0ff });
    const g = new T.Group(); g.position.y = cyOf(X); g.rotation.z = 0.28; X.root.add(g);
    const gal = mesh(X, new T.PlaneGeometry(1, 1), mAdd(sigilTex("spiral", 12), 0xff6ad8, 0.6), g); gal.scale.set(6.6 * X.u, 6.6 * X.u, 1); gal.rotation.x = -PI / 2; gal.renderOrder = 4;
    X.on((t) => { gal.rotation.z = t * 0.45; g.rotation.x = Math.sin(t * 0.5) * 0.3; });
    OR(X, { prim: "ball", n: 4, r: 2.4, sc: 0.55, face: "up", spd: 0.35, y: 1.0, mat: "gem", col: 0xff6ad8, col2: 0x6a8cff, mix: 1, bob: 0.5 });
    OR(X, { prim: "ring", n: 4, r: 2.4, sc: 0.55, face: "flat", spd: 0.35, y: 1.0, mat: "add", col: 0xb070d0, bob: 0.5 });
    PT(X, 7, 60, 1, { c1: 0xff6ad8, c2: 0x8aa8ff, size: 0.28, r: 2.8 });
  };
  /* 45 Apex: cakar energi predator + uap panas */
  B.Apex = (X) => {
    S_(X, "poly", 47, { col2: 0xffd0a0 });
    OR(X, { prim: "fang", n: 3, r: 1.7, sc: 1.2, len: 1.8, face: "in", spd: 1.1, y: 1.0, mat: "steel", col: 0xff8a2a, col2: 0x20262e, shell: true, bob: 0.25 });
    OR(X, { prim: "dagger", n: 8, r: 2.6, sc: 0.4, face: "tan", spd: -0.8, y: 0.4, col: 0xc8c8d0, col2: 0xff8a2a });
    A3.ribbons(X, { n: 1, w: 1.1, col: 0xffb040, op: 1, taper: (u) => u * u, path: (u, t, k, n, v) => { const q = t * 3.2 + u * 4.2, r = 2.7 * X.u; v.set(Math.cos(q) * r, cyOf(X) + Math.sin(q * 0.5) * 0.9 * X.u, Math.sin(q) * r); } }); PT(X, 16, 30, 0, { c1: 0xff8a2a, size: 0.8, r: 1.8 }); PT(X, 8, 34, 1, { c1: 0xffb060, size: 0.3 });
  };
  /* 46 Pharaoh: piramida melayang + ankh + pasir */
  B.Pharaoh = (X) => {
    S_(X, "pyr", 48, { col2: 0xffe08a });
    const top = topOf(X), g = new T.Group(); g.position.y = top + 2.2 * X.u; X.root.add(g);
    const tiers = [];
    for (let k = 0; k < 4; k++) { const y = -0.85 + k * 0.34, r0 = 1.15 - k * 0.24; tiers.push([y * X.u, r0 * X.u, 0.75], [(y + 0.27) * X.u, (r0 - 0.15) * X.u, 1.05], [(y + 0.28) * X.u, (r0 - 0.12) * X.u, 1.9], [(y + 0.34) * X.u, (r0 - 0.2) * X.u, 0.6]); }
    const pyM = mSteel(0xc89828, 0x4a3208, 0.55, 0.4); pyM.vertexColors = true;
    const py = mesh(X, merge([loft(tiers, circle(4), altT(1.12, 0.86)), loft([[0.51 * X.u, 0.26 * X.u, 1.8], [0.95 * X.u, 0, 2.6]], circle(4)),
      ...[0, 1, 2, 3].map((i) => { const a = i / 4 * TAU; return xf(jewel(0.11 * X.u, 0.2 * X.u, 2.2), Math.cos(a) * 1.14 * X.u, -0.72 * X.u, Math.sin(a) * 1.14 * X.u); })]), pyM, g); py.rotation.y = PI / 4;
    const eye = sprite(tCore(), 0x2adcff, 0.9 * X.u, 1); eye.position.set(0, -0.1 * X.u, 0.7 * X.u); g.add(eye); const gl = sprite(tGlow(), 0x2adcff, 3 * X.u, 0.4); g.add(gl);
    X.on((t) => { g.rotation.y = t * 0.5; g.position.y = top + 2.2 * X.u + Math.sin(t * 1.2) * 0.15 * X.u; eye.material.opacity = 0.7 + 0.3 * Math.sin(t * 3); });
    OR(X, { prim: "ankh", n: 3, r: 2.3, sc: 0.9, face: "ring", spd: 0.4, y: 0.8, mat: "steel", col: 0xe8c040, col2: 0x2adcff, shell: true });
    PT(X, 5, 56, 0, { c1: 0xe0c070, size: 0.4, r: 2.4 });
  };
  /* 47 Wraith: jubah compang-camping + lentera arwah */
  B.Wraith = (X) => {
    S_(X, "runes", 49, { col2: 0xc0ffe8 });
    A3.ribbons(X, { n: 7, w: 0.7, col: 0x1a2430, solid: true, op: 0.8, path: (u, t, k, n, v) => { const a = k / n * TAU + 0.4, r = (0.5 + u * 1.3) * X.u; v.set(Math.cos(a) * r + Math.sin(t * 1.4 + u * 4 + k) * 0.3 * u, X.o.Y + 1.4 * X.u - u * 1.6 * X.u + Math.sin(t * 2 + k) * 0.08, Math.sin(a) * r + Math.cos(t * 1.1 + u * 3 + k) * 0.3 * u); } });
    OR(X, { prim: "lantern", n: 4, r: 2.7, sc: 0.95, face: "up", spin: 0.5, spd: 0.45, y: 0.9, bob: 0.35, mat: "steel", col: 0x3f9c80, col2: 0x9affd8, var: 0.15 });
    OR(X, { prim: "wisp", n: 3, r: 1.5, sc: 0.65, face: "out2", spd: -0.7, ya: topOf(X) / X.u + 1.2, bob: 0.3, mat: "add", col: 0x5ac8a0, col2: 0xd0fff0 }); PT(X, 11, 44, 0, { c1: 0x7affc8, size: 0.7 });
  };
  /* 48 Netherlord: gerbang neraka + sayap kelelawar */
  B.Netherlord = (X) => {
    S_(X, "poly", 50, { col2: 0xff9a50 });
    A3.wings(X, { kind: "bat", span: 4.3, col: 0xff5a1a, mem: 0x3a0a08, bone: 0x1a0606, flap: 1.1 });
    const u = X.u, zg = -2.2 * u, parts = [xf(tone(new T.TorusGeometry(2.0 * u, 0.17 * u, 6, 32, PI), (x) => 0.9 + Math.sin(x * 9 / u) * 0.25), 0, 0, zg), xf(tone(new T.TorusGeometry(1.76 * u, 0.05 * u, 5, 32, PI), 2.6), 0, 0, zg)];
    for (let k = 1; k < 8; k++) { const a = k / 8 * PI, len = (k === 4 ? 0.01 : k % 2 ? 0.5 : 0.82) * u; parts.push(xf(blade([[0, 0.16 * u, 0.6], [len * 0.35, 0.11 * u, 0.9], [len, 0, 2]], 0.07 * u), Math.cos(a) * 2.1 * u, Math.sin(a) * 2.1 * u, zg, 0, 0, a - PI / 2)); }
    [-1, 1].forEach((s) => {
      parts.push(xf(loft([[0, 0.38, 0.5], [0.16, 0.34, 1], [0.22, 0.26, 1.8], [0.55, 0.22, 0.8], [0.62, 0.3, 1.5], [0.7, 0.14, 0.7], [1.15, 0, 1.9]].map(([y, r, k]) => [y * u, r * u, k]), circle(6), altT(1.2, 0.75)), s * 2.0 * u, 0, zg));
      parts.push(xf(loft([[0, 0.17 * u, 0.8], [0.35 * u, 0.11 * u, 1.1, s * 0.12 * u], [0.62 * u, 0.06 * u, 1.4, s * 0.34 * u], [0.78 * u, 0, 2.2, s * 0.62 * u]], circle(6), altT(1.2, 0.7)), s * 0.22 * u, 2.1 * u, zg + 0.05 * u, 0, 0, -s * 0.25));
    });
    parts.push(xf(skullGeo().scale(1.7 * u, 1.7 * u, 1.7 * u), 0, 2.02 * u, zg + 0.1 * u));
    const gateM = mSteel(0x4a1a14, 0x701808, 0.55, 0.45); gateM.vertexColors = true; mesh(X, merge(parts), gateM);
    const fl = mesh(X, new T.CircleGeometry(1.8 * X.u, 20, 0, PI), new T.MeshBasicMaterial(Object.assign({ color: 0xff5a1a, opacity: 0.4 }, ADD))); fl.position.set(0, 0, -2.2 * X.u);
    X.on((t) => (fl.material.opacity = 0.3 + 0.15 * Math.sin(t * 5)));
    OR(X, { prim: "thorn", n: 2, r: 0.5, sc: 0.5, face: "lean", lean: 0.5, spd: 0, ya: topOf(X) / X.u + 0.6, mat: "dark", col: 0x2a0a0a, col2: 0xff5a1a, var: 0 });
    PT(X, 0, 50, 9, { c1: 0xff5a1a, c2: 0xff2a00, size: 0.45 });
  };
  /* 49 Jester: bola juggling + lonceng + konfeti belah ketupat */
  B.Jester = (X) => {
    S_(X, "hex", 51, { col2: 0xfff0a0 });
    OR(X, { prim: "ball", n: 5, r: 1.5, sc: 0.46, face: "up", spd: 1.2, y: 0.9, bob: 1.0, mat: "gem", col: 0xffcf3d, col2: 0xff3d8a, mix: 1, var: 0.2 });
    OR(X, { prim: "star", n: 4, r: 2.6, sc: 0.5, face: "flat", spin: 2, spd: -0.5, y: 1.4, mat: "gem", col: 0x8a4aff, col2: 0xffcf3d, mix: 1 });
    PT(X, 12, 56, [6, 7, 15], { size: 0.32, r: 2.5, h: 1.9 });
  };
  /* 50 Joker: kipas kartu remi + hati/sekop */
  /* atlas kartu 4 sel: Joker, As sekop, Ratu hati, punggung */
  function cardAtlas() {
    return ctex("cards4", 1024, (g) => {
      const W = 256, H = 384, GOLD = "#e9c46a", GOLD2 = "#9a7322";
      const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
      const disc = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
      const poly = (pts, c, st, lw) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } if (st) { g.strokeStyle = st; g.lineWidth = lw || 2; g.stroke(); } };
      const spade = (x, y, k, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - k); g.bezierCurveTo(x + k * 0.25, y - k * 0.55, x + k, y - k * 0.2, x + k * 0.92, y + k * 0.28); g.bezierCurveTo(x + k * 0.85, y + k * 0.72, x + k * 0.32, y + k * 0.7, x + k * 0.08, y + k * 0.42); g.lineTo(x + k * 0.26, y + k); g.lineTo(x - k * 0.26, y + k); g.lineTo(x - k * 0.08, y + k * 0.42); g.bezierCurveTo(x - k * 0.32, y + k * 0.7, x - k * 0.85, y + k * 0.72, x - k * 0.92, y + k * 0.28); g.bezierCurveTo(x - k, y - k * 0.2, x - k * 0.25, y - k * 0.55, x, y - k); g.fill(); };
      const heart = (x, y, k, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + k); g.bezierCurveTo(x - k * 1.3, y + k * 0.1, x - k * 1.05, y - k * 0.95, x - k * 0.48, y - k * 0.82); g.bezierCurveTo(x - k * 0.2, y - k * 0.76, x, y - k * 0.52, x, y - k * 0.36); g.bezierCurveTo(x, y - k * 0.52, x + k * 0.2, y - k * 0.76, x + k * 0.48, y - k * 0.82); g.bezierCurveTo(x + k * 1.05, y - k * 0.95, x + k * 1.3, y + k * 0.1, x, y + k); g.fill(); };
      const bell = (x, y, r) => { disc(x, y, r, GOLD); disc(x - r * 0.3, y - r * 0.3, r * 0.3, "#fff6d0"); g.strokeStyle = GOLD2; g.lineWidth = 2; g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.stroke(); disc(x, y + r * 0.55, r * 0.22, "#3a2500"); };
      const base = (i, c0, c1, ink, letter, mark) => {
        g.save(); g.translate(i * W, 0); rr(3, 3, W - 6, H - 6, 22); g.clip();
        const q = g.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, H * 0.62); q.addColorStop(0, c0); q.addColorStop(1, c1); g.fillStyle = q; g.fillRect(0, 0, W, H);
        /* guilloche halus */
        g.strokeStyle = ink; g.globalAlpha = 0.14; g.lineWidth = 1; for (let k = 0; k < 36; k++) { g.beginPath(); g.ellipse(W / 2, H / 2, 112, 44, k / 36 * PI, 0, TAU); g.stroke(); } g.globalAlpha = 1;
        g.strokeStyle = GOLD; g.lineWidth = 8; rr(8, 8, W - 16, H - 16, 18); g.stroke(); g.lineWidth = 2; rr(20, 20, W - 40, H - 40, 12); g.stroke();
        for (const [cx, cy, sx, sy] of [[20, 20, 1, 1], [W - 20, 20, -1, 1], [20, H - 20, 1, -1], [W - 20, H - 20, -1, -1]]) { g.save(); g.translate(cx, cy); g.scale(sx, sy); g.strokeStyle = GOLD; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 46); g.bezierCurveTo(26, 40, 2, 14, 20, 12); g.bezierCurveTo(34, 12, 30, 30, 20, 26); g.moveTo(46, 0); g.bezierCurveTo(40, 26, 14, 2, 12, 20); g.stroke(); poly([[6, 0], [0, 6], [-6, 0], [0, -6]], GOLD); g.restore(); }
        if (letter) for (const flip of [0, 1]) { g.save(); if (flip) { g.translate(W, H); g.rotate(PI); } g.fillStyle = ink; g.font = "bold 44px Georgia,serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(letter, 45, 52); mark(45, 90, 13); g.restore(); }
        g.restore();
      };
      /* 0: Joker */
      base(0, "#3b1466", "#12041f", "#e9c46a", "J", (x, y) => { poly([[x, y - 15], [x + 4, y - 4], [x + 15, y - 4], [x + 6, y + 3], [x + 10, y + 14], [x, y + 7], [x - 10, y + 14], [x - 6, y + 3], [x - 15, y - 4], [x - 4, y - 4]], "#7dff5a"); });
      g.save(); g.translate(0, 0);
      { const cx = 128, cy = 196;
        g.globalAlpha = 0.5; for (let k = 0; k < 20; k++) { const a = k / 20 * TAU; poly([[cx, cy], [cx + Math.cos(a) * 108, cy + Math.sin(a) * 128], [cx + Math.cos(a + 0.13) * 108, cy + Math.sin(a + 0.13) * 128]], "#7a2ec0"); } g.globalAlpha = 1;
        const horn = (pts, c, bx, by) => { g.fillStyle = c; g.strokeStyle = GOLD; g.lineWidth = 3; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); g.bezierCurveTo(...pts[1], ...pts[2], ...pts[3]); g.bezierCurveTo(...pts[4], ...pts[5], ...pts[6]); g.closePath(); g.fill(); g.stroke(); bell(bx, by, 11); };
        horn([[88, 170], [70, 120], [40, 112], [36, 178], [52, 138], [62, 160], [84, 196]], "#8a2be2", 36, 186);
        horn([[168, 170], [186, 120], [216, 112], [220, 178], [204, 138], [194, 160], [172, 196]], "#d61f4a", 220, 186);
        horn([[92, 166], [96, 100], [118, 78], [150, 84], [132, 98], [150, 118], [166, 166]], "#2fae4a", 158, 86);
        for (let k = 0; k < 7; k++) { const a = PI * 0.12 + k / 6 * PI * 0.76, x = cx + Math.cos(a) * 62, y = 246 + Math.sin(a) * 30; poly([[cx + (x - cx) * 0.35, 236], [x - 17, y], [x, y + 30], [x + 17, y]], k % 2 ? "#2fae4a" : "#d61f4a", GOLD, 2); bell(x, y + 32, 6); }
        g.fillStyle = "#f6f0ff"; g.strokeStyle = "#1a0830"; g.lineWidth = 4; g.beginPath(); g.moveTo(84, 168); g.bezierCurveTo(92, 150, 164, 150, 172, 168); g.bezierCurveTo(176, 214, 156, 250, 128, 272); g.bezierCurveTo(100, 250, 80, 214, 84, 168); g.fill(); g.stroke();
        poly([[105, 162], [119, 188], [105, 222], [91, 188]], "#8a2be2");
        for (const s of [-1, 1]) { const x = cx + s * 23; g.fillStyle = "#12041f"; g.beginPath(); g.moveTo(x - s * 17, 186); g.quadraticCurveTo(x, 172, x + s * 18, 180); g.quadraticCurveTo(x, 200, x - s * 17, 186); g.fill(); disc(x + s * 1, 186, 4.5, "#7dff5a"); }
        poly([[151, 196], [156, 210], [151, 218], [146, 210]], "#2fae4a");
        disc(128, 208, 6, "#d61f4a");
        g.fillStyle = "#7a0c28"; g.beginPath(); g.moveTo(96, 216); g.quadraticCurveTo(128, 232, 160, 216); g.quadraticCurveTo(154, 252, 128, 254); g.quadraticCurveTo(102, 252, 96, 216); g.fill();
        g.fillStyle = "#fff"; g.beginPath(); g.moveTo(101, 221); g.quadraticCurveTo(128, 233, 155, 221); g.lineTo(152, 230); g.quadraticCurveTo(128, 242, 104, 230); g.fill();
        g.strokeStyle = "#7a0c28"; g.lineWidth = 1.5; for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(101 + k * 9, 222); g.lineTo(101 + k * 9, 240); g.stroke(); }
        g.font = "bold 34px Georgia,serif"; g.textAlign = "center"; g.fillStyle = GOLD; g.strokeStyle = "#12041f"; g.lineWidth = 6; g.strokeText("JOKER", cx, 346); g.fillText("JOKER", cx, 346);
      }
      g.restore();
      /* 1: As sekop */
      base(1, "#fffaf0", "#d9c9a6", "#14101c", "A", (x, y, k) => spade(x, y, k, "#14101c"));
      g.save(); g.translate(W, 0);
      for (let k = 0; k < 28; k++) { const a = k / 28 * TAU; poly([[128 + Math.cos(a - 0.04) * 66, 192 + Math.sin(a - 0.04) * 80], [128 + Math.cos(a) * (k % 2 ? 92 : 104), 192 + Math.sin(a) * (k % 2 ? 112 : 128)], [128 + Math.cos(a + 0.04) * 66, 192 + Math.sin(a + 0.04) * 80]], GOLD); }
      spade(128, 190, 86, GOLD2); spade(128, 190, 78, "#14101c"); spade(128, 190, 56, GOLD); spade(128, 190, 50, "#14101c");
      g.strokeStyle = GOLD; g.lineWidth = 3; g.beginPath(); g.moveTo(98, 192); g.quadraticCurveTo(128, 168, 158, 192); g.quadraticCurveTo(128, 216, 98, 192); g.stroke(); disc(128, 192, 11, GOLD); disc(128, 192, 5, "#14101c");
      g.restore();
      /* 2: Ratu hati */
      base(2, "#8c0f2e", "#1f0209", "#ffe6b0", "Q", (x, y, k) => heart(x, y, k, "#ff3b5c"));
      g.save(); g.translate(2 * W, 0);
      for (const s of [-1, 1]) { for (let k = 0; k < 6; k++) { g.save(); g.translate(128 + s * 40, 190 + k * 9); g.scale(s, 1); g.rotate(-0.7 + k * 0.24); poly([[0, 0], [40, -12], [76 - k * 6, -2], [40, 6]], k % 2 ? GOLD : "#fff0d0", GOLD2, 1); g.restore(); } }
      heart(128, 214, 62, GOLD); heart(128, 214, 54, "#ff2b52"); heart(112, 196, 14, "#ff8aa0");
      poly([[82, 148], [70, 96], [101, 122], [128, 78], [155, 122], [186, 96], [174, 148]], GOLD, "#5a3a00", 3); g.fillStyle = GOLD2; g.fillRect(82, 148, 92, 12);
      [[70, 96], [128, 78], [186, 96]].forEach(([x, y]) => disc(x, y, 9, "#fff0d0")); [100, 128, 156].forEach((x, i) => disc(x, 134, 7, i === 1 ? "#ff2b52" : "#4ae0ff"));
      poly([[123, 160], [133, 160], [131, 318], [128, 334], [125, 318]], "#e8eef8", "#5a6a80", 1); g.fillStyle = GOLD; g.fillRect(108, 150, 40, 9);
      g.restore();
      /* 3: punggung */
      base(3, "#4a1c80", "#160628", "#c8a0ff");
      g.save(); g.translate(3 * W, 0); g.strokeStyle = "rgba(233,196,106,.5)"; g.lineWidth = 2; rr(30, 30, W - 60, H - 60, 8); g.clip();
      for (let k = -12; k < 20; k++) { g.beginPath(); g.moveTo(k * 28, 30); g.lineTo(k * 28 + 200, 354); g.moveTo(k * 28 + 200, 30); g.lineTo(k * 28, 354); g.stroke(); }
      disc(128, 192, 62, "#160628"); g.strokeStyle = GOLD; g.lineWidth = 5; g.beginPath(); g.arc(128, 192, 62, 0, TAU); g.stroke();
      for (let k = 0; k < 4; k++) { g.save(); g.translate(128, 192); g.rotate(k * PI / 2); if (k % 2) spade(0, -34, 17, GOLD); else heart(0, -34, 15, "#ff3b5c"); g.restore(); } poly([[128, 174], [142, 192], [128, 210], [114, 192]], "#7dff5a", GOLD, 2);
      g.restore();
    }, 1024, 512);
  }
  B.Joker = (X) => {
    S_(X, "poly", 52, { col2: 0xd0a0ff });
    const N = 9, geo = new T.PlaneGeometry(1, 1.5), cell = new Float32Array(N);
    for (let i = 0; i < N; i++) cell[i] = i === 4 ? 0 : [1, 2, 0][i % 3];
    geo.setAttribute("aCell", new T.InstancedBufferAttribute(cell, 1));
    const mat = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { map: { value: cardAtlas() }, uT: { value: 0 } },
      vertexShader: "attribute float aCell; varying vec2 vU; varying float vC; void main(){ vU=uv; vC=aCell; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }",
      fragmentShader: "uniform sampler2D map; uniform float uT; varying vec2 vU; varying float vC; void main(){ float c=gl_FrontFacing?vC:3.; vec2 q=vec2((c+vU.x)*.25, .25+vU.y*.75); if(!gl_FrontFacing) q.x=(c+1.-vU.x)*.25; vec4 t=texture2D(map,q); if(t.a<.5) discard; float s=smoothstep(.09,0.,abs(fract((vU.x+vU.y)*.4-uT*.3)-.5)); gl_FragColor=vec4(t.rgb+s*vec3(.3,.22,.34),1.); }" });
    const cards = new T.InstancedMesh(geo, mat, N); cards.frustumCulled = false; cards.instanceMatrix.setUsage(T.DynamicDrawUsage); X.root.add(cards);
    const u = X.u, mid = X.o.Y + X.o.bh * 1.25, top = topOf(X);
    const fan = (i, t) => { const q = i / (N - 1) - 0.5, a = q * 3.0, lift = Math.pow(Math.max(0, Math.sin(t * 3.4 - i * 0.55)), 10); const R0 = (2.75 + lift * 0.45 + (i === 4 ? 0.25 : 0)) * u; return [Math.sin(a) * R0, mid - 0.4 * u + Math.cos(a) * R0, (-1.35 - (i === 4 ? -0.08 : Math.abs(q) * 0.35)) * u, 0, 0, -a, (i === 4 ? 1.75 : 1.2) * u]; };
    const deck = (i, t) => [0, top + 2.1 * u + i * 0.045 * u, (i - 4) * 0.02 * u, 0, t * 5 + i * 0.05, 0, 1.25 * u];
    const ring = (i, t) => { const a = i / N * TAU + t * 1.3; return [Math.cos(a) * 2.6 * u, mid - 0.3 * u + Math.sin(a * 2 + t) * 0.45 * u, Math.sin(a) * 2.6 * u, 0, PI / 2 - a + t * 3, Math.sin(a + t) * 0.25, 1.0 * u]; };
    const mixA = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
    X.on((t) => {
      mat.uniforms.uT.value = t;
      const e = (t % 9) / 9;
      for (let i = 0; i < N; i++) {
        const d = i * 0.008, gD = sst(0.42 + d, 0.5 + d, e), rg = sst(0.58 + d, 0.66 + d, e), back = sst(0.86 + d, 0.94 + d, e);
        let v = fan(i, t);
        if (gD > 0) v = mixA(v, deck(i, t), gD);
        if (rg > 0) v = mixA(v, ring(i, t), rg);
        if (back > 0) v = mixA(v, fan(i, t), back);
        put(cards, i, v[0], v[1], v[2], v[3], v[4], v[5], v[6], v[6], v[6]);
      }
      cards.instanceMatrix.needsUpdate = true;
    });
    OR(X, { prim: "ball", n: 3, r: 1.3, sc: 0.3, face: "up", spd: -1, y: 1.4, mat: "gem", col: 0x7dff3a, col2: 0xb060ff, mix: 1, bob: 0.6 });
    PT(X, 4, 30, 11, { c1: 0xff3a60, c2: 0xb060ff, size: 0.4 });
  };
  /* 51 Badut: balon pesta + konfeti warna-warni */
  B.Badut = (X) => {
    S_(X, "spoke", 53, { col2: 0xffffff });
    OR(X, { prim: "balloon", n: 8, r: 2.0, sc: 0.95, face: "up", spd: 0.4, y: 0.5, bob: 0.8, layers: 2, lift: 1.4, mat: "gem", col: 0xe83a3a, col2: 0xffe23a, mix: 1, var: 0.5 });
    PT(X, 12, 80, [7, 6, 15, 8], { size: 0.34, r: 2.6, h: 2.2 }); PT(X, 8, 24, 1, { c1: 0xffffff, size: 0.35 });
  };
  /* 52 Celestial: sayap bulu emas-putih + lingkar cahaya */
  B.Celestial = (X) => {
    S_(X, "spoke", 54, { col2: 0xffffff });
    A3.wings(X, { prim: "feather", rows: 3, per: 8, span: 3.5, col: 0xe0a93a, col2: 0xe8e0c8, mat: "metal", flap: 0.9, amp: 0.14, thick: 0.17 });
    OR(X, { prim: "gem", n: 6, r: 2.3, sc: 0.3, face: "up", spin: 1.4, spd: 0.5, y: 0.6, mat: "gem", col: 0xffd76a, col2: 0xffffff, bob: 0.3, shell: true });
    OR(X, { prim: "ring", n: 1, r: 0, sc: 1.5, face: "flat", spin: 0.4, ya: topOf(X) / X.u + 1.1, mat: "add", col: 0xffe58a }); OR(X, { prim: "ring", n: 1, r: 0, sc: 1.1, face: "flat", spin: -0.4, ya: topOf(X) / X.u + 1.1, mat: "add", col: 0xffffff });
    /* roda rasi: bintang dua belas sudut berputar di belakang */
    const cg = new T.Group(); cg.position.set(0, cyOf(X) + 0.7 * X.u, -1.5 * X.u); X.root.add(cg);
    const V12 = Array.from({ length: 12 }, (_, i) => new T.Vector3(Math.cos(i / 12 * TAU) * 3.1 * X.u, Math.sin(i / 12 * TAU) * 3.1 * X.u, 0)), seg = [];
    for (let i = 0; i < 12; i++) seg.push(V12[i], V12[(i + 5) % 12], V12[i], V12[(i + 1) % 12]);
    lines(X, seg, 0xffe8a0, 0.6, cg); const st = stars(X, 12, 0.75, 0xffffff, cg); V12.forEach((v, i) => st.set(i, v.x, v.y, 0.02)); st.done();
    X.on((t) => { cg.rotation.z = t * 0.22; cg.scale.setScalar(1 + Math.sin(t * 1.4) * 0.05); });
    PT(X, 3, 36, 3, { c1: 0xfff3c0, size: 0.4 });
  };
  /* 53 Lotus: bunga teratai mekar di air */
  B.Lotus = (X) => {
    S_(X, "petal", 55, { k2: "wave", col2: 0xffd0f0 });
    OR(X, { prim: "petal", n: 8, r: 1.5, sc: 0.95, len: 1.2, face: "lean", lean: 0.75, spd: 0.15, y: -0.1, mat: "gem", col: 0xff6ad8, col2: 0xffe0f4, bob: 0.05 });
    OR(X, { prim: "petal", n: 8, r: 1.0, sc: 0.8, len: 1.3, face: "lean", lean: 0.4, spd: -0.2, y: 0.2, mat: "gem", col: 0xff9ae4, col2: 0xffffff, bob: 0.05 });
    OR(X, { prim: "wisp", n: 5, r: 2.5, sc: 0.45, face: "out2", spd: 0.4, y: 1.0, mat: "add", col: 0xd870bc, col2: 0xffd0f0, bob: 0.5 });
    PT(X, 4, 30, 3, { c1: 0xff9ae4, size: 0.4 }); PT(X, 10, 26, 0, { c1: 0xffe0f4, size: 0.3 });
  };
  /* 54 Chronos: roda gigi jam + butir pasir waktu */
  B.Chronos = (X) => {
    S_(X, "clock", 56, { col2: 0xe0c8ff });
    OR(X, { prim: "gear", n: 3, r: 2.5, sc: 0.95, face: "ring", spin: 0.7, spd: 0.22, y: 0.9, mat: "steel", col: 0xb46aff, col2: 0xe8d8ff, shell: true, bob: 0.1 });
    OR(X, { prim: "gear", n: 3, r: 2.5, sc: 0.55, face: "ring", spin: -1.2, spd: 0.22, y: 1.6, mat: "steel", col: 0xd0a0ff, col2: 0xffffff, bob: 0.1 });
    OR(X, { prim: "ring", n: 2, r: 0, sc: 2.6, face: "flat", spin: 0.5, y: 0.4, mat: "add", col: 0x6a3aa0 });
    PT(X, 18, 40, 0, { c1: 0xe8d0ff, size: 0.3 }); PT(X, 14, 24, 12, { c1: 0xb46aff, size: 0.35 });
  };
  /* 57 Valkyrie: sayap bilah baja + tombak mengembang */
  B.Valkyrie = (X) => {
    S_(X, "spoke", 58, { col2: 0xfff0b0 });
    A3.wings(X, { prim: "dagger", rows: 2, per: 7, span: 4.4, col: 0xe8ecf4, col2: 0xffd75a, mat: "steel", flap: 1.2, amp: 0.1, thick: 0.17 });
    OR(X, { prim: "lance", n: 6, r: 2.7, sc: 1.25, face: "lean", lean: 0.85, spd: 0.2, y: 0.2, mat: "steel", col: 0xdfe6f2, col2: 0xffd75a, shell: true, bob: 0.1 });
    PT(X, 14, 34, 1, { c1: 0xfff0b0, size: 0.35 }); PT(X, 3, 20, 3, { c1: 0xffffff, size: 0.4 });
  };
  /* 59 Tempest: siklon dengan mata badai + kilat + hujan */
  B.Tempest = (X) => {
    S_(X, "spiral", 59, { col2: 0xdde8ff });
    A3.column(X, { h: 5.2, r0: 1.0, r1: 3.2, n: 4, k: 4, spd: 3.6, c1: 0x46607a, c2: 0xdde8ff, a: 0.65, rot: 1.0 });
    A3.bolts(X, { n: 3, col: 0xbfd8ff, jit: 0.9, rate: 6, duty: 0.7, ends: (k, n, f, t, a, b) => { const an = hsh(f + k * 4) * TAU; a.set(Math.cos(an) * 2.2 * X.u, 5 * X.u, Math.sin(an) * 2.2 * X.u); b.set(Math.cos(an + 0.4) * 2.8 * X.u, 0.1, Math.sin(an + 0.4) * 2.8 * X.u); } });
    OR(X, { prim: "rock", n: 6, r: 2.6, sc: 0.28, face: "up", spin: 3, spd: 1.8, y: 0.8, mat: "dark", col: 0x59616e, col2: 0x6aa0ff, bob: 0.8, layers: 2 });
    PT(X, 1, 70, 12, { c1: 0xa8c8ff, size: 0.2, spd: 3.4, r: 2.8, h: 1.8 });
  };

  /* ===== 3 / 55 / 56 rantai bersambung, 58 sabit raksasa ===== */
  /* Steelweave: dua lingkar rantai baja tertutup saling silang + jarum baja di jaring */
  B.Steelweave = (X) => {
    S_(X, "web", 61, { col2: 0xcfe0ff });
    const cy = cyOf(X) + 0.3 * X.u;
    [[0.7, 0.5, 2.7], [-0.7, -0.35, 3.0]].forEach(([tilt, spd, rad], j) => {
      A3.chain(X, { s: 0.8 * X.u, closed: true, steel: 0xbccbdc, glow: 0xffffff, curve: (u, t, v) => { const a = u * TAU + t * spd, r = rad * X.u; v.set(Math.cos(a) * r, cy + Math.sin(a + j * PI) * r * tilt, Math.sin(a) * r); } });
    });
    A3.spikes(X, { prim: "lance", n: 8, r: 2.6, h: 2.1, w: 0.7, geoH: 2.2, steady: true, mat: "steel", col: 0xdfe8f4, col2: 0x8fa3b8, lean: 0.3 });
    PT(X, 8, 24, 1, { c1: 0xe8f4ff, size: 0.3 });
  };
  /* Unbound: enam rantai putus tergantung dari gelang tubuh, ujungnya borgol terbuka + bara patahan */
  B.Unbound = (X) => {
    S_(X, "broken", 62, { col2: 0xcfe0ff });
    const y0 = X.o.Y + X.o.bh * 0.75, R0 = Math.max(X.o.bw, X.o.bd) * 0.62;
    const collar = []; const CN = 6;
    A3.chain(X, { s: 0.36 * X.u, closed: true, steel: 0x8f9bb0, glow: 0xffffff, pulse: 0.3, curve: (u, t, v) => { const a = u * TAU; v.set(Math.cos(a) * R0, y0, Math.sin(a) * R0); } });
    for (let k = 0; k < CN; k++) {
      const a = k / CN * TAU + PI / 6;
      const cuff = A3.cuff(X, 0xe8eef8, 0x9fd8ff, 0.8 * X.u, true); X.root.add(cuff);
      const sparks = sprite(tCore(), 0xffffff, 0.7 * X.u, 1); X.root.add(sparks);
      const L = (2.5 + (k % 2) * 0.7) * X.u;
      const curve = (u, t, v) => {
        const sway = Math.sin(t * 1.5 + k * 1.3 + u * 2.2) * 0.22 * u, r = R0 + L * u * 0.82 + 0, aa = a + sway;
        const lift = Math.sin(u * PI * 0.85) * (k % 2 ? 1.5 : 0.7) * X.u + u * (k % 2 ? 0.7 : -0.5) * X.u;
        v.set(Math.cos(aa) * r, Math.max(0.2, y0 + lift + Math.sin(t * 2 + k + u * 3) * 0.1 * u), Math.sin(aa) * r);
      };
      A3.chain(X, { s: 0.4 * X.u, steel: 0xd6deea, glow: 0x8fd0ff, pulse: 0.5 + k * 0.03, curve, on: (o, t) => { cuff.position.copy(o.tail).addScaledVector(o.tailD, 0.42 * X.u); cuff.quaternion.setFromUnitVectors(_up, _d.copy(o.tailD).negate()); sparks.position.copy(cuff.position).addScaledVector(o.tailD, 0.45 * X.u); sparks.material.opacity = hsh(Math.floor(t * 8) + k) > 0.55 ? 1 : 0.15; } });
    }
    A3.disc(X, { sz: 4.5, pos: [0, 1.4, 0], col: 0xdfeeff, op: 0.25 });
    PT(X, 14, 30, 7, { c1: 0xdfeeff, size: 0.3 });
  };
  /* Unwritten: kitab terbuka di atas kepala, dua rantai tinta melilit turun dari punggung buku, halaman beterbangan */
  B.Unwritten = (X) => {
    S_(X, "runes", 63, { k2: "broken", col: 0xffffff, col2: 0x8a7cff });
    const by = topOf(X) + 2.3 * X.u, book = new T.Group(); book.position.y = by; X.root.add(book);
    const cover = mSteel(0x1a1430, 0x2a1c6a, 0.4, 0.5), paper = new T.MeshStandardMaterial({ color: 0xf4f0ff, emissive: 0x8a80c0, emissiveIntensity: 0.6, roughness: 0.8, side: T.DoubleSide });
    [-1, 1].forEach((sd) => { const h = new T.Group(); h.rotation.z = sd * 0.28; book.add(h); const c = mesh(X, new T.BoxGeometry(1.3 * X.u, 0.1 * X.u, 1.8 * X.u), cover, h); c.position.x = sd * 0.68 * X.u; const p = mesh(X, new T.BoxGeometry(1.15 * X.u, 0.14 * X.u, 1.62 * X.u), paper, h); p.position.set(sd * 0.64 * X.u, 0.1 * X.u, 0); });
    const bg = sprite(tGlow(), 0xb0a0ff, 3.6 * X.u, 0.6); bg.position.y = 0.3 * X.u; book.add(bg);
    X.on((t) => { book.position.y = by + Math.sin(t * 1.3) * 0.15 * X.u; book.rotation.y = Math.sin(t * 0.4) * 0.5; book.rotation.x = 0.35; });
    for (let j = 0; j < 2; j++) {
      const cuff = A3.cuff(X, 0x9a8cff, 0xffffff, 0.75 * X.u, true); X.root.add(cuff);
      A3.chain(X, { s: 0.52 * X.u, steel: 0x8a80d0, glow: 0xffffff, base: 0.05, pulse: 0.6, curve: (u, t, v) => { const a = j * PI + u * 5.2 + t * 0.35, r = (0.2 + Math.sin(Math.min(1, u * 1.15) * PI * 0.5) * 2.7) * X.u; v.set(Math.cos(a) * r, by - 0.15 * X.u - u * (by - 0.5 * X.u), Math.sin(a) * r); }, on: (o) => { cuff.position.copy(o.tail).addScaledVector(o.tailD, 0.4 * X.u); cuff.quaternion.setFromUnitVectors(_up, _d.copy(o.tailD).negate()); } });
    }
    OR(X, { prim: "card", n: 9, r: 2.8, sc: 0.55, len: 1.3, face: "up", spin: 1.5, roll: 0.9, spd: 0.4, y: 1.0, bob: 0.7, mat: "add", col: 0xeae6ff });
    PT(X, 13, 40, 14, { c1: 0xb0a0ff, size: 0.28 });
  };
  /* Reaper: sabit raksasa di belakang punggung + dua sabit kecil pengawal + tengkorak arwah */
  B.Reaper = (X) => {
    S_(X, "eye", 64, { col2: 0x8affc0 });
    A3.scythe(X, { size: 4.5, pos: [-1.5 * X.u, 4.3 * X.u, -1.9 * X.u], rot: [0, 0.14, 0.2], blade: 0xc9d6ea, glow: 0x5cffb4, shaft: 0x1a1024, trim: 0xd8b25a, period: 5, swing: 1 });
    /* empat arwah tengkorak */
    const skull = skullGeo().scale(X.u, X.u, X.u);
    const skM = mSteel(0xd8e8d8, 0x145a3c, 0.1, 0.62); skM.vertexColors = true;
    const sk = inst(X, skull, skM, 4), eyes = stars(X, 8, 0.3, 0x40ffa0);
    X.on((t) => {
      for (let i = 0; i < 4; i++) {
        const a = i / 4 * TAU + t * 0.55, x = Math.cos(a) * 2.5 * X.u, y = X.o.Y + (0.9 + Math.sin(t * 1.7 + i * 2) * 0.5) * X.u, z = Math.sin(a) * 2.5 * X.u, ry = -a;
        put(sk, i, x, y, z, 0, ry, 0, 1, 1, 1);
        for (let e = 0; e < 2; e++) { const sx = (e ? 1 : -1) * 0.11 * X.u, sz = 0.29 * X.u; eyes.set(i * 2 + e, x + Math.cos(ry) * sx + Math.sin(ry) * sz, y, z - Math.sin(ry) * sx + Math.cos(ry) * sz); }
      }
      sk.instanceMatrix.needsUpdate = true; eyes.done();
    });
    A3.ribbons(X, { n: 5, w: 0.75, col: 0x0c0814, solid: true, op: 0.85, path: (u, t, k, n, v) => { const x = (k - 2) * 0.55 * X.u; v.set(x * (1 + u) + Math.sin(t * 1.6 + u * 4 + k) * 0.25 * u, X.o.Y + 1.6 * X.u - u * 1.5 * X.u, -(0.7 + u * 1.7) * X.u); } });
    PT(X, 11, 36, 0, { c1: 0x2a8a60, c2: 0x8affc0, size: 0.8 }); PT(X, 0, 30, 3, { c1: 0x6affb0, size: 0.25 });
  };

  /* =====================================================================
     SKIN KHUSUS dari video referensi: Eclipse, Lotus, Chronos (versi detail tinggi).
     Dibuat dari tekstur kanvas beresolusi tinggi dan sedikit bidang/instancing, bukan ratusan mesh, jadi ringan.
     Tidak memakai lapisan A3.rich (sudah punya efek megah sendiri). Bagian paling berat ikut dimatikan pengatur kualitas.
     ===================================================================== */
  const spr1 = (X, map, col, sz, op, y, ord) => { const m = sprite(map, col, sz * X.u, op); m.position.y = y; m.renderOrder = ord || 4; X.root.add(m); return m; };
  const flat = (X, map, col, sz, op, y, ord, normal) => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), normal ? new T.MeshBasicMaterial({ map, color: col, transparent: true, opacity: op, depthWrite: false }) : mAdd(map, col, op)); m.rotation.x = -PI / 2; m.position.y = y; m.scale.set(sz * X.u, sz * X.u, 1); m.renderOrder = ord || 2; m.frustumCulled = false; X.root.add(m); return m; };
  const pulse = (X, n, cols, per, big, y) => { const rs = Array.from({ length: n }, (_, i) => { const m = new T.Mesh(new T.RingGeometry(0.95, 1, 96), new T.MeshBasicMaterial(Object.assign({ color: cols[i % cols.length], opacity: 0 }, ADD))); m.rotation.x = -PI / 2; m.position.y = y || 0.09; m.renderOrder = 3; m.frustumCulled = false; X.root.add(m); return m; });
    X.on((t) => rs.forEach((m, i) => { const k = ((t / per) + i / n) % 1; m.scale.setScalar(X.u * (1.2 + k * big)); m.material.opacity = Math.pow(1 - k, 2.2) * 0.55; })); };
  const govHide = (X, h1) => { let last = -1; X.on((t, cl, rr) => { govStep(rr); if (GOV.lvl !== last) { last = GOV.lvl; h1.forEach((o) => (o.visible = last < 1)); } }); };
  const pol = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
  const tDisc = () => ctex("rdisc", 128, (g, s) => { const q = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); q.addColorStop(0, "#fff"); q.addColorStop(0.9, "#fff"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, 0, s, s); });

  /* ---------------- ECLIPSE ---------------- */
  const tCorona = (variant) => ctex("rcor" + variant, 1024, (g, S) => {
    g.translate(S / 2, S / 2); const A = variant === 0, rIn = S * (A ? 0.27 : 0.31), N = A ? 150 : 220, sw = A ? 0.16 : -0.1;
    const gr = g.createRadialGradient(0, 0, rIn, 0, 0, S * 0.5);
    if (A) { gr.addColorStop(0, "rgba(255,246,205,.96)"); gr.addColorStop(0.25, "rgba(255,176,56,.9)"); gr.addColorStop(0.65, "rgba(255,70,10,.55)"); gr.addColorStop(1, "rgba(200,20,0,0)"); }
    else { gr.addColorStop(0, "rgba(255,255,235,.95)"); gr.addColorStop(0.4, "rgba(255,220,120,.8)"); gr.addColorStop(1, "rgba(255,120,20,0)"); }
    g.fillStyle = gr;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU + hsh(i) * 0.02, L = S * (A ? 0.05 + hsh(i * 3 + 1) * 0.16 : 0.02 + hsh(i * 3 + 1) * 0.06) * (i % 5 === 0 ? 1.5 : 1), w = S * (A ? 0.008 + hsh(i + 5) * 0.012 : 0.005 + hsh(i + 5) * 0.006), sd = sw * (0.6 + hsh(i + 9) * 0.8);
      const b0 = pol(rIn - 8, a - w / rIn), b1 = pol(rIn - 8, a + w / rIn), m0 = pol(rIn + L * 0.55, a + sd * 0.35), t0 = pol(rIn + L, a + sd), m1 = pol(rIn + L * 0.5, a + sd * 0.25 + w / (rIn + L * 0.5));
      g.beginPath(); g.moveTo(b0[0], b0[1]); g.quadraticCurveTo(m0[0], m0[1], t0[0], t0[1]); g.quadraticCurveTo(m1[0], m1[1], b1[0], b1[1]); g.closePath(); g.fill();
    }
    g.shadowColor = A ? "#ff7a10" : "#ffd060"; g.shadowBlur = A ? 36 : 22; g.strokeStyle = A ? "#fff4c8" : "#fffbe0"; g.lineWidth = S * (A ? 0.017 : 0.008); g.beginPath(); g.arc(0, 0, rIn, 0, TAU); g.stroke();
    if (A) { g.shadowBlur = 20; g.strokeStyle = "#ff9a2a"; g.lineWidth = S * 0.006; g.beginPath(); g.arc(0, 0, rIn + S * 0.03, 0, TAU); g.stroke(); }
  });
  const tProm = () => ctex("rprom", 1024, (g, S) => {
    g.translate(S / 2, S / 2); g.lineCap = "round"; const rIn = S * 0.205;
    for (let k = 0; k < 7; k++) {
      const a = hsh(k * 4.1) * TAU, d = 0.22 + hsh(k * 2.3) * 0.3, H = S * (0.08 + hsh(k * 5.5) * 0.1), p0 = pol(rIn, a), p1 = pol(rIn, a + d), c = pol(rIn + H * 2, a + d / 2);
      for (const [col, w, bl] of [["rgba(255,90,10,.6)", 16, 18], ["rgba(255,170,60,.85)", 7, 10], ["rgba(255,250,215,.95)", 2.6, 4]]) { g.shadowColor = "#ff6a10"; g.shadowBlur = bl; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(p0[0], p0[1]); g.quadraticCurveTo(c[0], c[1], p1[0], p1[1]); g.stroke(); }
    }
  });
  const tLens = () => ctex("rlens", 512, (g, S) => { g.translate(S / 2, S / 2); g.shadowColor = "#ff8a30"; g.shadowBlur = 30; g.strokeStyle = "rgba(255,170,80,.55)"; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, S * 0.36, 0, TAU); g.stroke(); g.strokeStyle = "rgba(255,110,30,.35)"; g.lineWidth = 12; g.beginPath(); g.arc(0, 0, S * 0.42, 0, TAU); g.stroke(); });
  const tEclDisc = () => ctex("reclD", 256, (g, s) => { const q = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); q.addColorStop(0, "#000"); q.addColorStop(0.9, "#020000"); q.addColorStop(0.97, "#4a0e00"); q.addColorStop(1, "rgba(120,30,0,0)"); g.fillStyle = q; g.fillRect(0, 0, s, s); });
  const tEclFloor = () => ctex("reclf2", 1024, (g, S) => {
    g.translate(S / 2, S / 2); const H = S / 2; g.lineCap = "round";
    const gr = g.createRadialGradient(0, 0, H * 0.38, 0, 0, H); gr.addColorStop(0, "#fff6c0"); gr.addColorStop(0.25, "#ffc040"); gr.addColorStop(0.6, "#ff5a14"); gr.addColorStop(1, "#8a0a00");
    for (let arm = 0; arm < 3; arm++) for (const [w, al] of [[34, 0.12], [20, 0.25], [9, 0.5], [3, 0.9]]) {
      g.strokeStyle = gr; g.globalAlpha = al; g.lineWidth = w; g.shadowColor = "#ff6a10"; g.shadowBlur = 16; g.beginPath();
      for (let i = 0; i <= 140; i++) { const q = i / 140, a = arm * TAU / 3 + q * 4.2, r = H * (0.4 + q * 0.58); i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke();
    }
    [[0.46, "#fff0a0", 7], [0.56, "#ffc040", 9], [0.67, "#ff8a24", 11], [0.78, "#ff5a14", 11], [0.9, "#d82a0a", 9]].forEach(([r, c, w], bi) => {
      g.shadowColor = c; g.shadowBlur = 20; g.strokeStyle = c; g.lineWidth = w;
      for (let k = 0; k < 6; k++) { const a0 = hsh(bi * 9 + k) * TAU, ln = 0.5 + hsh(bi * 5 + k + 3) * 1.1; g.globalAlpha = 0.9; g.beginPath(); g.arc(0, 0, r * H, a0, a0 + ln); g.stroke(); }
      g.globalAlpha = 0.45; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r * H, 0, TAU); g.stroke();
    });
    g.globalAlpha = 1; g.shadowBlur = 24; g.shadowColor = "#fff0a0"; g.strokeStyle = "#fffbe0"; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, H * 0.385, 0, TAU); g.stroke();
    g.shadowBlur = 0; for (let i = 0; i < 160; i++) { const a = hsh(i) * TAU, r = H * (0.42 + hsh(i + 70) * 0.55); g.fillStyle = "rgba(255,230,160," + (0.3 + hsh(i + 3) * 0.6) + ")"; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 1 + hsh(i + 9) * 2.2, 0, TAU); g.fill(); }
  });
  const tEclFloor2 = () => ctex("reclf3", 512, (g, S) => {
    g.translate(S / 2, S / 2); const H = S / 2; g.strokeStyle = "#ffb060"; g.shadowColor = "#ff7a20"; g.shadowBlur = 10;
    for (let ring = 0; ring < 3; ring++) { const r = H * (0.5 + ring * 0.2), n = 36 + ring * 12; g.lineWidth = 3 + ring; for (let i = 0; i < n; i++) { if (hsh(i * 3 + ring) < 0.3) continue; const a = i / n * TAU, w = TAU / n * (0.4 + hsh(i + ring) * 0.35); g.beginPath(); g.arc(0, 0, r, a, a + w); g.stroke(); } }
    g.lineWidth = 2; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * H * 0.4, Math.sin(a) * H * 0.4); g.lineTo(Math.cos(a) * H * (i % 2 ? 0.46 : 0.52), Math.sin(a) * H * (i % 2 ? 0.46 : 0.52)); g.stroke(); }
  });
  const tRim = () => ctex("rrim", 512, (g, S) => { g.translate(S / 2, S / 2); g.shadowColor = "#ffb040"; g.shadowBlur = 30; g.strokeStyle = "#fff4c0"; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, S * 0.43, 0, TAU); g.stroke(); g.strokeStyle = "rgba(255,150,40,.8)"; g.lineWidth = 22; g.globalAlpha = 0.4; g.beginPath(); g.arc(0, 0, S * 0.43, 0, TAU); g.stroke(); });
  B.Eclipse = (X) => {
    const u = X.u, top = topOf(X) + 2.1 * u, h1 = [];
    const fl1 = flat(X, tEclFloor(), 0xffffff, 10.5, 0.95, 0.07, 2), fl2 = flat(X, tEclFloor2(), 0xffa860, 6.8, 0.65, 0.09, 3); h1.push(fl2);
    const hole = new T.Mesh(new T.CircleGeometry(1, 56), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.94, depthWrite: false })); hole.rotation.x = -PI / 2; hole.position.y = 0.1; hole.scale.setScalar(2.02 * u); hole.renderOrder = 3; X.root.add(hole);
    flat(X, tRim(), 0xffffff, 4.7, 0.95, 0.11, 4);
    pulse(X, 3, [0xff7a1a, 0xffd060, 0xff3a10], 2.8, 3.8, 0.12);
    const halo = spr1(X, tGlow(), 0xff6a1a, 11, 0.42, top, 3);
    const lens = spr1(X, tLens(), 0xffffff, 7.2, 0.5, top, 4); h1.push(lens);
    const cA = spr1(X, tCorona(0), 0xffffff, 6.4, 0.95, top, 5), cB = spr1(X, tCorona(1), 0xffffff, 5.6, 0.85, top, 5), pr = spr1(X, tProm(), 0xffffff, 6.4, 0.8, top, 5); h1.push(pr);
    const disc = spr1(X, tEclDisc(), 0xffffff, 3.16, 1, top, 7); disc.material.blending = T.NormalBlending;
    const fS = spr1(X, tRay(), 0xffffff, 1.5, 0.95, top, 8), fG = spr1(X, tGlow(), 0xfff0b0, 0.9, 0.95, top, 8); h1.push(fS, fG);
    const R0 = 0.27 * 6.4 * u;
    X.on((t, cl) => {
      cA.material.rotation = t * 0.16; cB.material.rotation = -t * 0.27; pr.material.rotation = t * 0.09; lens.material.rotation = -t * 0.05;
      const b = 1 + Math.sin(t * 1.9) * 0.035; cA.scale.set(6.4 * u * b, 6.4 * u * b, 1); halo.material.opacity = 0.38 + Math.sin(t * 2.4) * 0.1; lens.scale.setScalar(7.2 * u * (1 + Math.sin(t * 1.3) * 0.03));
      fl1.rotation.z = t * 0.12; fl2.rotation.z = -t * 0.26;
      const l = Math.hypot(cl.x, cl.z) || 1, rx = cl.z / l, rz = -cl.x / l, a = t * 0.9, cx = Math.cos(a) * R0, cyy = Math.sin(a) * R0;
      fS.position.set(rx * cx, top + cyy, rz * cx); fG.position.copy(fS.position); fS.material.rotation = t * 2; const tw = 0.75 + Math.sin(t * 7) * 0.25; fS.scale.set(1.5 * u * tw, 1.5 * u * tw, 1);
    });
    govHide(X, h1);
    PT(X, 0, 50, [0, 3], { c1: 0xff7a1a, c2: 0xffd060, size: 0.22, r: 2.2, h: 2.2 });
    PT(X, 9, 24, [0, 3], { c1: 0xffe0a0, c2: 0xff5a10, size: 0.16, r: 1.4, h: 2.8 });
    PT(X, 6, 28, [0, 3], { c1: 0xffd890, c2: 0xff4a10, size: 0.14, r: 0.9, h: 1.8 });
  };

  /* ---------------- MIDNIGHT LOTUS ---------------- */
  const PW = 0.8;
  const tPetal = () => ctex("rpetal", 256, (g, W, H) => {
    const px = (x) => W / 2 + (x / PW) * (W / 2) * 0.98, py = (y) => H - y * H, path = () => { g.beginPath(); g.moveTo(px(0), py(0)); g.bezierCurveTo(px(0.9), py(0.25), px(0.8), py(0.72), px(0), py(1)); g.bezierCurveTo(px(-0.8), py(0.72), px(-0.9), py(0.25), px(0), py(0)); g.closePath(); };
    const gr = g.createLinearGradient(0, H, 0, 0); gr.addColorStop(0, "#9a1466"); gr.addColorStop(0.25, "#e2349e"); gr.addColorStop(0.65, "#ff86d0"); gr.addColorStop(1, "#fff0fa");
    path(); g.fillStyle = gr; g.fill(); g.save(); path(); g.clip();
    g.lineCap = "round"; for (let i = -5; i <= 5; i++) { g.strokeStyle = "rgba(255,255,255," + (0.18 + (5 - Math.abs(i)) * 0.03) + ")"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(px(0), py(0.02)); g.quadraticCurveTo(px(i * 0.13), py(0.5), px(i * 0.045), py(0.97)); g.stroke(); }
    const rg = g.createRadialGradient(W / 2, H, 0, W / 2, H, H * 0.55); rg.addColorStop(0, "rgba(255,255,230,.55)"); rg.addColorStop(1, "rgba(255,255,230,0)"); g.fillStyle = rg; g.fillRect(0, 0, W, H); g.restore();
    g.shadowColor = "#ffd0f0"; g.shadowBlur = 10; g.strokeStyle = "rgba(255,236,250,.95)"; g.lineWidth = 3; path(); g.stroke();
  }, 256, 512);
  const petalGeo2 = (len, wid, cup) => {
    const sh = new T.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(wid * 0.9, len * 0.25, wid * 0.8, len * 0.72, 0, len); sh.bezierCurveTo(-wid * 0.8, len * 0.72, -wid * 0.9, len * 0.25, 0, 0);
    const g = new T.ShapeGeometry(sh, 14), p = g.attributes.position, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) / len; uv[i * 2] = 0.5 + (x / wid / PW) * 0.5 * 0.98 / 1.0 * 1.0; uv[i * 2 + 1] = y; p.setZ(i, cup * y * y * len + Math.abs(x) * 0.18 * y); }
    g.setAttribute("uv", new T.BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
  };
  function mergeUV(list) {
    const gs = list.map((g) => (g.index ? g.toNonIndexed() : g)); let n = 0; gs.forEach((g) => (n += g.attributes.position.count));
    const P = new Float32Array(n * 3), U2 = new Float32Array(n * 2); let o = 0;
    gs.forEach((g) => { P.set(g.attributes.position.array, o * 3); U2.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count; });
    const r = new T.BufferGeometry(); r.setAttribute("position", new T.BufferAttribute(P, 3)); r.setAttribute("uv", new T.BufferAttribute(U2, 2)); return r;
  }
  const petalRing2 = (n, len, wid, tilt, cup, off) => {
    const base = petalGeo2(len, wid, cup), list = [];
    for (let k = 0; k < n; k++) { const m = new T.Matrix4().makeRotationY((k / n) * TAU + (off || 0)).multiply(new T.Matrix4().makeRotationX(tilt + (k % 2 ? 0.06 : -0.04))); list.push(base.clone().applyMatrix4(m)); }
    return mergeUV(list);
  };
  const tVine = () => ctex("rvine2", 1024, (g, S) => {
    g.translate(S / 2, S / 2); g.lineCap = "round"; const R = S * 0.4;
    for (const ph of [0, PI]) { g.strokeStyle = "#3b9a62"; g.shadowColor = "#7affb0"; g.shadowBlur = 12; g.lineWidth = 5; g.beginPath();
      for (let i = 0; i <= 480; i++) { const a = i / 480 * TAU, r = R + Math.sin(a * 9 + ph) * S * 0.018; i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); }
    for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, r = R + Math.sin(a * 9 + (i % 2 ? PI : 0)) * S * 0.018, x = Math.cos(a) * r, y = Math.sin(a) * r; g.save(); g.translate(x, y); g.rotate(a + (i % 2 ? 1.1 : -1.1)); const lg = g.createLinearGradient(0, 0, 30, 0); lg.addColorStop(0, "rgba(60,170,100,.9)"); lg.addColorStop(1, "rgba(170,255,200,.95)"); g.fillStyle = lg; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(14, -9, 30, 0); g.quadraticCurveTo(14, 9, 0, 0); g.fill(); g.strokeStyle = "rgba(220,255,235,.7)"; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(28, 0); g.stroke(); g.restore(); }
    for (let i = 0; i < 20; i++) { const a = (i + 0.3) / 20 * TAU, r = R + S * 0.03, x = Math.cos(a) * r, y = Math.sin(a) * r; g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = "rgba(150,255,190,.85)"; g.lineWidth = 2; g.beginPath(); for (let k = 0; k < 40; k++) { const q = k / 40 * 9, rr = 2 + q * 1.8; k ? g.lineTo(rr * Math.cos(q), rr * Math.sin(q)) : g.moveTo(2, 0); } g.stroke(); g.restore(); }
    for (let i = 0; i < 16; i++) {
      const a = (i + 0.5) / 16 * TAU, r = R + Math.sin(a * 9 + (i % 2 ? PI : 0)) * S * 0.018, big = i % 4 === 0, R0 = big ? 24 : 15;
      g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); g.rotate(a); g.shadowColor = "#ffb0e8"; g.shadowBlur = 16;
      for (let layer = 0; layer < 2; layer++) for (let k = 0; k < 8; k++) { g.rotate(TAU / 8); const L = R0 * (layer ? 0.55 : 1); g.fillStyle = layer ? "rgba(255,150,215,.97)" : (k % 2 ? "rgba(255,244,252,.96)" : "rgba(255,196,236,.96)"); g.beginPath(); g.ellipse(L * 0.8, 0, L * 0.8, L * 0.32, 0, 0, TAU); g.fill(); }
      g.fillStyle = "#ffe28a"; g.beginPath(); g.arc(0, 0, R0 * 0.2, 0, TAU); g.fill(); g.restore();
    }
    g.shadowBlur = 0; for (let i = 0; i < 70; i++) { const a = hsh(i * 3) * TAU, r = R + (hsh(i + 8) - 0.5) * S * 0.1; g.fillStyle = "rgba(255,250,200," + (0.4 + hsh(i) * 0.5) + ")"; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 1 + hsh(i + 2) * 2, 0, TAU); g.fill(); }
  });
  const tPool = () => ctex("rpool2", 512, (g, S) => {
    g.translate(S / 2, S / 2); const H = S / 2, q = g.createRadialGradient(0, 0, 0, 0, 0, H); q.addColorStop(0, "rgba(40,20,90,.96)"); q.addColorStop(0.45, "rgba(14,24,92,.95)"); q.addColorStop(0.85, "rgba(40,90,190,.9)"); q.addColorStop(0.95, "rgba(110,215,255,.95)"); q.addColorStop(1, "rgba(110,215,255,0)"); g.fillStyle = q; g.beginPath(); g.arc(0, 0, H, 0, TAU); g.fill();
    g.strokeStyle = "rgba(160,220,255,.22)"; g.lineWidth = 1.5; for (let i = 1; i < 8; i++) { g.beginPath(); g.arc(0, 0, H * i * 0.11, 0, TAU); g.stroke(); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, r = H * (0.62 + (i % 2) * 0.1); g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); g.rotate(a); const lg = g.createRadialGradient(0, 0, 0, 0, 0, 30); lg.addColorStop(0, "#2f9a66"); lg.addColorStop(1, "#7affb8"); g.fillStyle = lg; g.beginPath(); g.ellipse(0, 0, 30, 24, 0, 0.2, TAU - 0.2); g.lineTo(0, 0); g.fill(); g.strokeStyle = "rgba(200,255,225,.6)"; g.lineWidth = 1; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(k * 1.0 + 0.6) * 26, Math.sin(k * 1.0 + 0.6) * 20); g.stroke(); } g.restore(); }
  });
  const spineGeo = (() => { let G; return () => G || (G = (() => {
    const seg = 12, rad = 6, P = [], I = [];
    for (let i = 0; i <= seg; i++) { const s = i / seg, cx = 0.34 * s * s, cy = s, r = 0.016 * Math.pow(1 - s, 0.85) + 0.0015; for (let j = 0; j < rad; j++) { const a = j / rad * TAU; P.push(cx + Math.cos(a) * r, cy, Math.sin(a) * r); } }
    for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * rad + j, b = i * rad + (j + 1) % rad, c = a + rad, d = b + rad; I.push(a, c, b, b, c, d); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(I); return g; })()); })();
  B.Lotus = (X) => {
    const u = X.u, cy = X.o.Y + 0.15 * u, h1 = [];
    flat(X, tPool(), 0xffffff, 5.4, 0.97, 0.06, 2, true);
    const vine = flat(X, tVine(), 0xffffff, 10.2, 0.96, 0.08, 3);
    flat(X, tGlow(), 0xff6ad8, 9, 0.3, 0.1, 3);
    const rays = spr1(X, tRay(), 0xff9ae4, 7, 0.28, cy + 0.9 * u, 2); h1.push(rays);
    const tex = tPetal(), specs = [[11, 1.55, 0.66, 1.3, 0.3, 0xffa0d8, 0], [10, 1.4, 0.6, 1.02, 0.26, 0xffd0ee, 0.28], [8, 1.2, 0.54, 0.72, 0.22, 0xffffff, 0.1], [6, 0.95, 0.46, 0.4, 0.15, 0xfff0fa, 0.5]];
    const grps = specs.map(([n, len, wid, tilt, cup, tint, off], i) => { const g = new T.Group(); g.position.y = cy + i * 0.07 * u; g.scale.setScalar(u * 1.9);
      const m = new T.Mesh(petalRing2(n, len, wid, tilt, cup, off), new T.MeshBasicMaterial({ map: tex, color: tint, side: T.DoubleSide, transparent: true, depthWrite: false })); m.renderOrder = 4 + i; m.frustumCulled = false; g.add(m); X.root.add(g); return g; });
    /* bakal biji dan benang sari menyala */
    const pg = new T.Group(); pg.position.y = cy + 0.28 * u; pg.scale.setScalar(u * 1.9); X.root.add(pg);
    const podParts = [new T.CylinderGeometry(0.17, 0.12, 0.12, 18).translate(0, 0.06, 0)]; for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; podParts.push(new T.SphereGeometry(0.028, 6, 5).translate(Math.cos(a) * 0.09, 0.13, Math.sin(a) * 0.09)); } podParts.push(new T.SphereGeometry(0.03, 6, 5).translate(0, 0.14, 0));
    const pod = new T.Mesh(merge(podParts), new T.MeshBasicMaterial({ color: 0xffe28a })); pod.renderOrder = 8; pg.add(pod);
    const sp = [], tp = []; for (let k = 0; k < 34; k++) { const a = k / 34 * TAU + hsh(k) * 0.2, lean = 0.28 + hsh(k + 3) * 0.3, L = 0.36 + hsh(k + 7) * 0.22; const c = new T.ConeGeometry(0.008, L, 4).translate(0, L / 2, 0); c.applyMatrix4(new T.Matrix4().makeRotationY(-a).multiply(new T.Matrix4().makeRotationZ(-lean)).setPosition(Math.cos(a) * 0.1, 0.1, Math.sin(a) * 0.1)); sp.push(c); tp.push(Math.cos(a) * 0.1 + Math.cos(a) * Math.sin(lean) * L, 0.1 + Math.cos(lean) * L, Math.sin(a) * 0.1 + Math.sin(a) * Math.sin(lean) * L); }
    const stam = new T.Mesh(merge(sp), new T.MeshBasicMaterial(Object.assign({ color: 0xffd070, opacity: 0.9 }, ADD))); stam.renderOrder = 8; pg.add(stam);
    const tg = new T.BufferGeometry(); tg.setAttribute("position", new T.Float32BufferAttribute(tp, 3)); const tips = new T.Points(tg, new T.PointsMaterial(Object.assign({ map: tGlow(), color: 0xfff0b0, size: 0.16, sizeAttenuation: true }, ADD))); tips.frustumCulled = false; tips.renderOrder = 9; pg.add(tips); h1.push(stam, tips);
    const core = spr1(X, tGlow(), 0xffe0f8, 3.2, 0.8, cy + 0.9 * u, 6), halo = spr1(X, tGlow(), 0xff5ac8, 7, 0.45, cy + 0.7 * u, 3);
    /* jarum putih melengkung, meruncing, ujung menyala */
    const N = 20, spikes = inst(X, spineGeo(), new T.MeshBasicMaterial({ color: 0xffffff }), N), tipS = stars(X, N, 0.7, 0xffe6fa);
    const lens = Array.from({ length: N }, (_, k) => (k < 14 ? 3.2 + hsh(k * 3.1) * 1.5 : 1.7 + hsh(k * 2.2) * 0.8) * u), rad = Array.from({ length: N }, (_, k) => (k < 14 ? 3.0 + (k % 2) * 0.55 : 2.15) * u);
    X.on((t) => {
      grps.forEach((g, i) => { const o = 0.06 * Math.sin(t * 1.1 + i * 0.9); g.scale.set(u * 1.9 * (1 + o), u * 1.9 * (1 - o * 0.5), u * 1.9 * (1 + o)); g.rotation.y = t * (0.12 + i * 0.05) * (i % 2 ? -1 : 1); });
      pg.rotation.y = -t * 0.3; core.material.opacity = 0.7 + Math.sin(t * 2.2) * 0.15; vine.rotation.z = t * 0.04; rays.material.rotation = t * 0.12;
      for (let k = 0; k < N; k++) {
        const a = k / N * TAU + t * 0.05, lean = Math.sin(t * 1.3 + k * 1.7) * 0.05, L = lens[k], px = Math.cos(a) * rad[k], pz = Math.sin(a) * rad[k];
        put(spikes, k, px, 0.05, pz, 0, -a, lean, L, L, L);
        const lx = 0.34 * L, ly = L, cx = lx * Math.cos(lean) - ly * Math.sin(lean), cyy = lx * Math.sin(lean) + ly * Math.cos(lean);
        tipS.set(k, px + cx * Math.cos(a), 0.05 + cyy, pz + cx * Math.sin(a));
      }
      spikes.instanceMatrix.needsUpdate = true; tipS.done();
    });
    govHide(X, h1);
    pulse(X, 2, [0x6ad0ff, 0xff7ad8], 3.2, 3.4, 0.11);
    PT(X, 18, 40, [0, 3], { c1: 0xff9ae4, c2: 0xffffff, size: 0.3, r: 3, h: 2.6 });
    PT(X, 14, 30, [0, 3], { c1: 0xffe0f8, c2: 0xff7ad8, size: 0.15, r: 2.6, h: 2.2 });
  };

  /* ---------------- CHRONOS ---------------- */
  const ROM = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  const goldG = (g, S) => { const q = g.createLinearGradient(-S / 2, -S / 2, S / 2, S / 2); q.addColorStop(0, "#fff2a0"); q.addColorStop(0.5, "#ffd24a"); q.addColorStop(1, "#8dff5a"); return q; };
  const tDial = () => ctex("rdial2", 1024, (g, S) => {
    g.translate(S / 2, S / 2); const gold = goldG(g, S); g.shadowColor = "rgba(255,225,110,.95)"; g.shadowBlur = 16; g.strokeStyle = gold; g.fillStyle = gold;
    [[0.488, 8], [0.468, 3], [0.292, 4], [0.27, 2]].forEach(([r, w]) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r * S, 0, TAU); g.stroke(); });
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, mj = i % 5 === 0, r0 = S * (mj ? 0.43 : 0.449), r1 = S * 0.462; g.lineWidth = mj ? 5 : 2; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke(); if (mj) { g.beginPath(); g.arc(Math.cos(a) * S * 0.418, Math.sin(a) * S * 0.418, 4, 0, TAU); g.fill(); } }
    g.font = "bold " + Math.round(S * 0.078) + "px Georgia,'Times New Roman',serif"; g.textAlign = "center"; g.textBaseline = "middle";
    ROM.forEach((s, i) => { const a = i / 12 * TAU - PI / 2, r = S * 0.36; g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); g.rotate(a + PI / 2); g.lineWidth = 1.2; g.strokeStyle = "rgba(255,250,200,.9)"; g.fillText(s, 0, 0); g.strokeText(s, 0, 0); g.restore(); });
    g.lineWidth = 1.6; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, big = i % 2 === 0; g.beginPath(); g.moveTo(Math.cos(a) * S * 0.285, Math.sin(a) * S * 0.285); g.lineTo(Math.cos(a) * S * (big ? 0.325 : 0.306), Math.sin(a) * S * (big ? 0.325 : 0.306)); g.stroke(); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + TAU / 24; g.save(); g.rotate(a); g.beginPath(); g.moveTo(S * 0.275, 0); g.lineTo(S * 0.295, -5); g.lineTo(S * 0.315, 0); g.lineTo(S * 0.295, 5); g.closePath(); g.fill(); g.restore(); }
    g.globalCompositeOperation = "destination-out"; g.beginPath(); g.arc(0, 0, S * 0.262, 0, TAU); g.fill(); g.globalCompositeOperation = "source-over";
  });
  const tOuter = () => ctex("router", 1024, (g, S) => {
    g.translate(S / 2, S / 2); const H = S / 2, N = 40; g.shadowColor = "#ffd060"; g.shadowBlur = 12;
    const q = g.createLinearGradient(-H, -H, H, H); q.addColorStop(0, "#ffb03a"); q.addColorStop(0.5, "#ffe070"); q.addColorStop(1, "#9aff5a"); g.strokeStyle = q; g.fillStyle = "rgba(255,200,80,.14)";
    g.lineWidth = 3; g.beginPath(); for (let i = 0; i < N; i++) { const a = i / N * TAU, w = TAU / N; [[a - w * 0.34, 0.9], [a - w * 0.2, 0.985], [a + w * 0.2, 0.985], [a + w * 0.34, 0.9]].forEach(([b, r], j) => { const x = Math.cos(b) * r * H, y = Math.sin(b) * r * H; (i || j) ? g.lineTo(x, y) : g.moveTo(x, y); }); } g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 2; g.beginPath(); g.arc(0, 0, H * 0.78, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 0, H * 0.86, 0, TAU); g.stroke();
    g.lineWidth = 3; for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, r0 = H * 0.795, r1 = H * (i % 6 === 0 ? 0.855 : 0.83); g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke(); }
  });
  const tHand = (kind) => ctex("rhand" + kind, 512, (g, S) => {
    g.translate(S / 2, S / 2); g.shadowColor = "#fff"; g.shadowBlur = 12; g.fillStyle = "#fff"; const L = kind === 2 ? 0.47 : 0.46;
    if (kind === 2) { g.fillRect(-S * 0.006, -S * L, S * 0.012, S * (L + 0.1)); g.beginPath(); g.arc(0, S * 0.1, S * 0.026, 0, TAU); g.fill(); g.beginPath(); g.arc(0, -S * 0.3, S * 0.02, 0, TAU); g.fill(); }
    else { g.beginPath(); g.moveTo(0, S * 0.1); g.lineTo(S * 0.02, 0); g.lineTo(S * 0.012, -S * 0.24); g.lineTo(S * 0.055, -S * 0.3); g.lineTo(0, -S * L); g.lineTo(-S * 0.055, -S * 0.3); g.lineTo(-S * 0.012, -S * 0.24); g.lineTo(-S * 0.02, 0); g.closePath(); g.fill(); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.arc(0, -S * 0.27, S * 0.012, 0, TAU); g.fill(); }
  });
  const tSweep = () => ctex("rsweep", 256, (g, S) => { g.translate(S / 2, S / 2); for (let i = 0; i < 48; i++) { const q = i / 48; g.fillStyle = "rgba(255,255,255," + (Math.pow(1 - q, 2.2) * 0.5) + ")"; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, S * 0.47, -PI / 2 - (q + 0.02) * 1.1, -PI / 2 - q * 1.1); g.closePath(); g.fill(); } });
  const tGear = () => ctex("rgear2", 256, (g, S) => {
    g.translate(S / 2, S / 2); const R0 = S * 0.48, R1 = S * 0.39, N = 18, hole = 0.13;
    g.shadowColor = "#fff"; g.shadowBlur = 8; g.fillStyle = "rgba(255,255,255,.42)"; g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath();
    for (let i = 0; i < N; i++) { const a = i / N * TAU, w = TAU / N * 0.26; [[a - w * 1.6, R1], [a - w * 0.8, R0], [a + w * 0.8, R0], [a + w * 1.6, R1]].forEach(([b, r], j) => { const x = Math.cos(b) * r, y = Math.sin(b) * r; (i || j) ? g.lineTo(x, y) : g.moveTo(x, y); }); }
    g.closePath(); g.fill(); g.stroke(); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.arc(0, 0, S * hole, 0, TAU); g.fill();
    for (let i = 0; i < 6; i++) { g.save(); g.rotate(i / 6 * TAU + TAU / 12); g.beginPath(); g.ellipse(S * 0.255, 0, S * 0.07, S * 0.042, 0, 0, TAU); g.fill(); g.restore(); }
    g.globalCompositeOperation = "source-over"; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, S * hole * 1.4, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 0, R1 * 0.95, 0, TAU); g.stroke();
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * S * hole * 1.4, Math.sin(a) * S * hole * 1.4); g.lineTo(Math.cos(a + 0.1) * S * 0.2, Math.sin(a + 0.1) * S * 0.2); g.stroke(); }
    g.fillStyle = "#fff"; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.26; g.beginPath(); g.arc(Math.cos(a) * R1 * 0.88, Math.sin(a) * R1 * 0.88, 2.2, 0, TAU); g.fill(); }
  });
  const tClockFloor = () => ctex("rclkf", 1024, (g, S) => {
    g.translate(S / 2, S / 2); const H = S / 2, q = g.createRadialGradient(0, 0, 0, 0, 0, H); q.addColorStop(0, "#9aff5a"); q.addColorStop(0.6, "#ffe060"); q.addColorStop(1, "#ff9a2a");
    g.strokeStyle = q; g.fillStyle = q; g.shadowColor = "#d8ff60"; g.shadowBlur = 10;
    [[0.97, 4], [0.86, 2.5], [0.6, 3], [0.34, 2.5], [0.2, 2]].forEach(([r, w]) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r * H, 0, TAU); g.stroke(); });
    g.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * H * 0.2, Math.sin(a) * H * 0.2); g.lineTo(Math.cos(a) * H * 0.6, Math.sin(a) * H * 0.6); g.stroke(); }
    g.lineWidth = 3; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, r1 = H * (i % 5 ? 0.9 : 0.93); g.beginPath(); g.moveTo(Math.cos(a) * H * 0.86, Math.sin(a) * H * 0.86); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke(); }
    g.font = "bold " + Math.round(S * 0.05) + "px Georgia,'Times New Roman',serif"; g.textAlign = "center"; g.textBaseline = "middle";
    ROM.forEach((s, i) => { const a = i / 12 * TAU - PI / 2, r = H * 0.73; g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); g.rotate(a + PI / 2); g.fillText(s, 0, 0); g.restore(); });
    g.beginPath(); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, w = TAU / 48; [[a - w * 0.3, 0.965], [a - w * 0.18, 1], [a + w * 0.18, 1], [a + w * 0.3, 0.965]].forEach(([b, r], j) => { const x = Math.cos(b) * r * H * 0.985, y = Math.sin(b) * r * H * 0.985; (i || j) ? g.lineTo(x, y) : g.moveTo(x, y); }); } g.closePath(); g.stroke();
  });
  B.Chronos = (X) => {
    const u = X.u, cy = cyOf(X) + 0.9 * u, GR = 0x7aff4a, YE = 0xffd84a, OR_ = 0xff8a2a, h1 = [];
    const floor = flat(X, tClockFloor(), 0xffffff, 9.4, 0.92, 0.07, 2);
    const fg = new T.Group(); fg.position.y = cy; fg.scale.setScalar(1.15); X.root.add(fg);
    const L = (map, col, sz, op, x, y, z, ord, norm) => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), norm ? new T.MeshBasicMaterial({ map, color: col, transparent: true, opacity: op, depthWrite: false }) : mAdd(map, col, op)); m.scale.set(sz * u, sz * u, 1); m.position.set(x * u, y * u, z * u); m.renderOrder = ord; m.frustumCulled = false; fg.add(m); return m; };
    L(tGlow(), 0xb8ff50, 10, 0.35, 0, 0, -1.6, 2);
    const outer = L(tOuter(), 0xffffff, 7.6, 0.9, 0, 0, -1.3, 3);
    L(tDisc(), 0x0a1208, 5.5, 0.72, 0, 0, -1.1, 3, true);
    /* gear berantai: tiap gear menyentuh tetangganya, arah putar bergantian, kecepatan berbanding terbalik dengan ukuran */
    const RAD = [1.3, 0.85, 0.65, 0.95, 0.62], gears = [], Rc = 3.95, cols = [OR_, GR, YE, OR_, GR];
    [[3.6, 1], [0.5, -1]].forEach(([a0, dir], c) => { let a = a0; for (let i = 0; i < RAD.length; i++) { if (i) a += dir * ((RAD[i - 1] + RAD[i]) * 0.93) / Rc; gears.push({ a, r: RAD[i], col: cols[(i + c * 2) % 5], c, i, dir }); } });
    [[0.0, 0.1, 0.46, GR, 1], [0.34, -0.26, 0.3, YE, -1.6], [-0.3, -0.28, 0.24, OR_, 2.0]].forEach(([x, y, r, col, sp]) => gears.push({ x, y, r, col, sp, z: -1.05, inner: true }));
    const gm = new T.InstancedMesh(new T.PlaneGeometry(1, 1), mAdd(tGear(), 0xffffff, 0.92), gears.length); gm.renderOrder = 4; gm.frustumCulled = false; gm.instanceMatrix.setUsage(T.DynamicDrawUsage); fg.add(gm);
    gears.forEach((q, i) => gm.setColorAt(i, new T.Color(q.col)));
    const dial = L(tDial(), 0xffffff, 5.7, 0.98, 0, 0, -1.0, 5), sweep = L(tSweep(), 0xb8ff60, 5.2, 0.8, 0, 0, -0.99, 6), hh = L(tHand(1), OR_, 3.2, 0.95, 0, 0, -0.98, 7), mh = L(tHand(1), YE, 4.6, 0.95, 0, 0, -0.975, 7), sh = L(tHand(2), 0xb8ff60, 5.2, 0.95, 0, 0, -0.97, 8);
    const hub = L(tGlow(), 0xffffff, 0.6, 0.95, 0, 0, -0.96, 9), twelve = L(tRay(), 0xfff0a0, 0.9, 0.9, 0, 2.36, -0.97, 9); h1.push(sweep, twelve);
    const tickR = new T.Mesh(new T.RingGeometry(0.93, 1, 72), new T.MeshBasicMaterial(Object.assign({ color: YE, opacity: 0 }, ADD))); tickR.position.z = -1.0 * u; tickR.renderOrder = 6; tickR.frustumCulled = false; fg.add(tickR);
    const ease = (k) => { const c = 2.2; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
    X.on((t, cl) => {
      fg.rotation.y = Math.atan2(cl.x, cl.z); outer.rotation.z = t * 0.06; floor.rotation.z = -t * 0.07;
      const w = [1.0]; for (let i = 1; i < 5; i++) w.push(-w[i - 1] * RAD[i - 1] / RAD[i]);
      gears.forEach((q, i) => {
        if (q.inner) put(gm, i, q.x * u, q.y * u, q.z * u, 0, 0, t * q.sp, q.r * u * 2, q.r * u * 2, 1);
        else put(gm, i, Math.cos(q.a) * Rc * u, Math.sin(q.a) * Rc * u, -1.2 * u, 0, 0, t * 0.5 * w[q.i] * q.dir + q.i * 0.2, q.r * u * 2, q.r * u * 2, 1);
      }); gm.instanceMatrix.needsUpdate = true;
      const s = Math.floor(t), k = t - s, ang = -((s + ease(Math.min(1, k * 3))) * TAU / 60);
      sh.rotation.z = ang; sweep.rotation.z = ang; mh.rotation.z = -t * TAU / 24; hh.rotation.z = -t * TAU / 288;
      dial.material.opacity = 0.92 + Math.sin(t * 1.6) * 0.06; twelve.material.rotation = t * 0.5; const tk = Math.min(1, k * 1.4); tickR.scale.setScalar(u * (2.8 + tk * 0.9)); tickR.material.opacity = (1 - tk) * 0.6 * (k < 0.7 ? 1 : 0);
    });
    govHide(X, h1);
    OR(X, { prim: "gear", n: 3, r: 2.6, sc: 0.7, face: "ring", spin: 0.7, spd: 0.22, y: 0.5, mat: "steel", col: YE, col2: GR, shell: true, bob: 0.1 });
    OR(X, { prim: "gear", n: 3, r: 2.6, sc: 0.45, face: "ring", spin: -1.2, spd: -0.26, y: 1.3, mat: "steel", col: OR_, col2: YE, bob: 0.1 });
    pulse(X, 2, [GR, YE], 3.4, 3.2, 0.1);
    PT(X, 17, 34, [0, 3], { c1: YE, c2: GR, size: 0.2, r: 2.4, h: 2.2 }); PT(X, 18, 30, [0, 3], { c1: OR_, c2: YE, size: 0.18, r: 2.0, h: 2.4 });
  };

  /* ---------- warna tiga lapis dan efek idle ---------- */
  A3.pal = function (s) {
    const c = C(s.g), h = {};
    c.getHSL(h);
    if (h.s < 0.28) return [s.g, 0x7fd4ff, 0xffc25a];
    const mk = (dh, l) => new T.Color().setHSL((h.h + dh + 1) % 1, 1, l).getHex();
    return [mk(0, clamp(h.l, 0.5, 0.64)), mk(0.11, 0.6), mk(-0.13, 0.55)];
  };
  /* ---------- LAPISAN MEGAH: selubung energi, pilar cahaya, cincin denyut, heliks, gyro, sinar, sayap cahaya, kilat.
     Tiap skin memilih kombinasi dan parameter dari namanya sendiri, jadi dua skin tidak pernah sama. ---------- */
  const NOISE = "float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y);}";
  const SHELL_VS = "varying vec3 vN,vV,vP;void main(){vP=position;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}";
  const SHELL_FS = NOISE + "uniform float uT,uS,uRim,uB,uF,uK,uG;uniform vec3 uA,uBc,uC;varying vec3 vN,vV,vP;" +
    "void main(){vec3 n=normalize(vN),v=normalize(vV);float fr=pow(1.-abs(dot(n,v)),uRim);float y=vP.y,an=atan(vP.z,vP.x);" +
    "float fl=nz(vec2(an*uB/6.2832,y*3.-uT*uF))*.6+nz(vec2(an*uB*.5/6.2832+7.,y*6.-uT*uF*1.7))*.4;float a;" +
    "if(uS<.5)a=fr*(.35+1.0*fl);" +
    "else if(uS<1.5)a=fr*(.1+1.5*pow(fl,1.5))*(.4+.6*smoothstep(-1.,.7,y))+pow(fl,3.)*.2*smoothstep(-.6,.9,y);" +
    "else if(uS<2.5){vec2 q=fract(vec2(an*uB/6.2832*2.,y*uB*.5))-.5;float ln=smoothstep(.44,.5,max(abs(q.x),abs(q.y)));a=fr*.4+ln*fr*1.2+fl*.12*fr;}" +
    "else{float sc=smoothstep(.45,.5,fract(y*uB*.6-uT*.5));a=fr*(.25+.9*sc)+fr*fl*.3;}" +
    "a*=(1.+uK*2.4)*uG;vec3 col=mix(mix(uA,uBc,smoothstep(-1.,1.,y)),uC,clamp(pow(fr,3.)*.8+fl*.2,0.,1.));gl_FragColor=vec4(col,clamp(a,0.,1.));}";
  const BEAM_FS = "uniform float uT,uN,uSp,uOp,uFd,uK;uniform vec3 uA,uBc;varying vec2 vU;void main(){" +
    "float st=pow(.5+.5*sin(vU.x*6.2832*uN+sin(vU.y*7.+uT*.8)*1.2),4.);float rise=pow(.5+.5*sin(vU.y*14.-uT*uSp+vU.x*12.566),3.);" +
    "float f=pow(1.-vU.y,uFd)*smoothstep(0.,.05,vU.y);float a=(.1+.75*st)*(.45+.55*rise)*f*uOp*(1.+uK*1.6);gl_FragColor=vec4(mix(uA,uBc,vU.y),clamp(a,0.,1.));}";
  const BEAM_VS = "varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
  /* pengatur kualitas otomatis: kalau FPS turun, efek berat dimatikan bertahap (level 1: sinar, sayap, kilat, gyro; level 2: selubung dan pilar) */
  const GOV = (A3.gov = { lvl: 0, acc: 0, n: 0, last: 0, frame: -1, up: 0 });
  function govStep(rr) {
    if (window.A3_NOGOV || !rr || !rr.info) return;
    const f = rr.info.render.frame; if (f === GOV.frame) return; GOV.frame = f;
    const now = performance.now();
    if (GOV.last) { const dt = now - GOV.last; if (dt < 250) { GOV.acc += dt; GOV.n++; }
      if (GOV.n >= 90) { const avg = GOV.acc / GOV.n; if (avg > 25 && GOV.lvl < 2) { GOV.lvl++; GOV.up = 0; } else if (avg < 17 && GOV.lvl > 0 && ++GOV.up > 4) { GOV.lvl--; GOV.up = 0; } GOV.acc = 0; GOV.n = 0; } }
    GOV.last = now;
  }
  A3.BESPOKE = { Eclipse: 1, Lotus: 1, Chronos: 1 };
  const wingTex = (kind, n) => ctex("rw:" + kind + n, 256, (g, S) => {
    g.translate(16, S - 66); g.scale(1, -1);
    const cnt = 8 + (n % 5), gr = g.createLinearGradient(0, 0, S, 0);
    gr.addColorStop(0, "rgba(255,255,255,.95)"); gr.addColorStop(0.7, "rgba(255,255,255,.55)"); gr.addColorStop(1, "rgba(255,255,255,.05)");
    g.fillStyle = gr; g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 1.2;
    for (let i = 0; i < cnt; i++) {
      const u = i / (cnt - 1), ang = kind ? (0.15 + u * 0.95) : (-0.12 + u * 1.55), L = (kind ? 232 - u * 70 : 225 - Math.abs(u - 0.35) * 150) * (0.92 + hsh(i + n) * 0.1), w = kind ? 7 + (1 - u) * 5 : 15 + (1 - u) * 6;
      g.save(); g.rotate(ang); g.beginPath(); g.moveTo(0, 0);
      if (kind) { g.lineTo(L * 0.5, -w); g.lineTo(L, 0); g.lineTo(L * 0.5, w * 0.35); } else { g.quadraticCurveTo(L * 0.5, -w * 1.3, L, 0); g.quadraticCurveTo(L * 0.5, w * 1.0, 0, 0); }
      g.closePath(); g.globalAlpha = 0.5; g.fill(); g.globalAlpha = 1; g.stroke(); g.restore();
    }
    const rg = g.createRadialGradient(0, 0, 0, 0, 0, 60); rg.addColorStop(0, "rgba(255,255,255,.9)"); rg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = rg; g.fillRect(-60, -60, 120, 120);
  });
  A3.rich = function (X, s) {
    if (A3.BESPOKE[s.n]) return;
    const lite = Q() < 0.6, nm = String(s.n || "x"), seed = strHash(nm), r = (k) => hsh(seed * 0.013 + k * 7.31);
    const P = A3.pal(s), hs = {}; C(s.g).getHSL(hs);
    const hue = hs.h, neutral = hs.s < 0.28, warm = !neutral && (hue < 0.12 || hue > 0.93), cool = !neutral && hue > 0.42 && hue < 0.72, green = !neutral && hue >= 0.17 && hue <= 0.42, gold = !neutral && hue >= 0.1 && hue < 0.2;
    const u = X.u, cy = cyOf(X), H = topOf(X), ry = (X.o.bh * 0.5 + 1.25 * u) * (1.05 + 0.4 * r(1)), rx = u * (1.65 + 0.7 * r(2));
    const cA = C(P[0]), cB = C(P[1]), cC = C(P[2]).lerp(C(0xffffff), 0.4);
    const surgeT = 6 + r(3) * 4, st = { k: 0 }, tick = [], heavy1 = [], heavy2 = [];
    /* 1. selubung energi */
    const style = warm ? (r(4) < 0.75 ? 1 : 0) : cool ? (r(4) < 0.5 ? 2 : 3) : neutral ? (r(4) < 0.5 ? 3 : 2) : green ? (r(4) < 0.5 ? 0 : 1) : (r(4) < 0.6 ? 0 : 2);
    const shM = new T.ShaderMaterial({ vertexShader: SHELL_VS, fragmentShader: SHELL_FS, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.FrontSide,
      uniforms: { uT: { value: 0 }, uS: { value: style }, uRim: { value: 1.6 + r(5) * 1.8 }, uB: { value: 6 + Math.floor(r(6) * 9) }, uF: { value: 0.5 + r(7) * 1.3 }, uK: { value: 0 }, uG: { value: 0.62 }, uA: { value: cA }, uBc: { value: cB }, uC: { value: cC } } });
    const shell = new T.Mesh(new T.SphereGeometry(1, 24, 14), shM); shell.scale.set(rx, ry, rx); shell.position.y = cy + 0.1 * u; shell.renderOrder = 2; shell.frustumCulled = false; X.root.add(shell); heavy2.push(shell);
    /* 2. pilar / kerucut / tiga sinar tipis */
    if (r(8) < 0.7) {
      const kind = Math.floor(r(9) * 3), mk = (rt, rb, h, x, z, op) => {
        const g = new T.CylinderGeometry(rt * u, rb * u, h * u, 28, 1, true); g.translate(0, h * u / 2, 0);
        const m = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: BEAM_VS, fragmentShader: BEAM_FS, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
          uniforms: { uT: { value: 0 }, uN: { value: 3 + Math.floor(r(10) * 6) }, uSp: { value: 2 + r(11) * 4 }, uOp: { value: op }, uFd: { value: 0.8 + r(12) * 1.6 }, uK: { value: 0 }, uA: { value: cA }, uBc: { value: cB } } }));
        m.position.set(x * u, 0.05, z * u); m.renderOrder = 3; m.frustumCulled = false; X.root.add(m); heavy2.push(m); return m;
      };
      const bs = kind == 0 ? [mk(0.45, 0.95, 7.5, 0, 0, 0.55)] : kind == 1 ? [mk(0.35, 1.9, 6.5, 0, 0, 0.5)] : [0, 1].map((i) => mk(0.12, 0.3, 5 + i * 0.7, (i ? 1 : -1) * 1.7, 0, 0.7));
      tick.push((t) => bs.forEach((b) => { b.material.uniforms.uT.value = t; b.material.uniforms.uK.value = st.k; b.rotation.y = t * 0.25; }));
    }
    /* 3. cincin denyut di tanah */
    const rings = [0, 1].map((i) => { const m = new T.Mesh(new T.RingGeometry(0.95, 1, 96), new T.MeshBasicMaterial(Object.assign({ color: i == 1 ? P[1] : P[0], opacity: 0 }, ADD))); m.rotation.x = -PI / 2; m.position.y = 0.08; m.renderOrder = 3; m.frustumCulled = false; X.root.add(m); return m; });
    const per = 2.6 + r(13) * 2.2;
    tick.push((t) => rings.forEach((m, i) => { const k = ((t / per) + i / 2) % 1; m.scale.setScalar(u * (1.5 + k * (3.2 + st.k * 1.6))); m.material.opacity = Math.pow(1 - k, 2.2) * (0.4 + st.k * 0.4); }));
    /* 4. heliks naik dan bara */
    const hx = [1, 3, 6, 11, 19, 9][Math.floor(r(14) * 6)], em = [0, 18, 14, 8, 4][Math.floor(r(15) * 5)];
    PT(X, hx, 80 + Math.floor(r(16) * 40), [0, 3], { c1: P[0], c2: P[1], size: 0.15 + r(17) * 0.12, r: 1.5 + r(18) * 0.8, h: 1.8 + r(19) * 0.9 });
    if (!lite && r(41) < 0.6) PT(X, em, 40, [0, 3], { c1: P[1], c2: 0xffffff, size: 0.13, r: 2.2, h: 2 });
    /* 5. gyro: cincin berputar beraksis miring */
    if (r(20) < 0.75) {
      const n = lite ? 1 : 1 + Math.floor(r(21) * 2), gy = [];
      for (let i = 0; i < n; i++) {
        const grp = new T.Group(); grp.position.y = cy; grp.rotation.set(0.5 + i * 1.0 + r(22 + i), i * 1.1, r(25 + i)); X.root.add(grp); heavy1.push(grp);
        grp.add(ringMesh(X, u * (1.75 + i * 0.5 + r(28) * 0.4), 0.03 * u, i % 2 ? P[1] : P[0], 0.85)); gy.push({ grp, sp: (0.5 + r(30 + i) * 0.9) * (i % 2 ? -1 : 1) });
      }
      tick.push((t) => gy.forEach((q) => { q.grp.rotation.y += 0.0 + q.sp * 0.016; }));
    }
    /* 6. sinar besar berputar di belakang tubuh */
    let rays = null;
    if (!lite && r(34) < 0.6) {
      const a = sprite(tRay(), P[1], 9 * u, 0.4); a.position.y = cy; a.renderOrder = 1; X.root.add(a); heavy1.push(a);
      tick.push((t) => { a.material.rotation = t * 0.18; const k = 1 + st.k * 0.25; a.scale.set(9 * u * k, 9 * u * k, 1); });
    }
    /* 7. sayap cahaya */
    if (!lite && r(35) < (gold || neutral ? 0.5 : 0.28)) {
      const kind = r(36) < 0.5 ? 0 : 1, sp = (3.6 + r(37) * 1.6) * u, wing = [];
      for (const sd of [-1, 1]) {
        const piv = new T.Group(); piv.position.set(sd * X.o.bw * 0.25, X.o.Y + X.o.bh * 0.9, -X.o.bd * 0.1); X.root.add(piv); heavy1.push(piv);
        for (const [col, sc, op] of [[P[0], 1, 0.5]]) {
          const g = new T.PlaneGeometry(1, 1); g.translate(0.5 - 16 / 256, 0.5 - 66 / 256, 0);
          const m = new T.Mesh(g, mAdd(wingTex(kind, seed % 7), col, op)); m.scale.set(sd * sp * sc, sp * sc, 1); m.renderOrder = 4; m.frustumCulled = false; piv.add(m);
        }
        wing.push({ piv, sd });
      }
      const fl = 0.9 + r(38) * 0.9; tick.push((t) => wing.forEach(({ piv, sd }) => { piv.rotation.z = sd * (0.12 + 0.12 * Math.sin(t * fl) + st.k * 0.15); piv.rotation.y = sd * -0.35; }));
    }
    /* 8. kilat bercabang */
    const b0 = X.root.children.length;
    if (!lite && (cool || gold || r(39) < 0.18)) A3.bolts(X, { n: 4, col: P[1], rate: 7 + r(40) * 4, jit: 0.55, duty: 0.55, ends: (k, n, f, t, a, b) => {
      const an = hsh(f * 2.1 + k * 5.3) * TAU, an2 = an + (hsh(f + k) * 0.8 - 0.4);
      a.set(Math.cos(an) * 2.3 * u, 0.1, Math.sin(an) * 2.3 * u); b.set(Math.cos(an2) * 0.7 * u, cy + ry * (0.7 + hsh(f + k * 3) * 0.5), Math.sin(an2) * 0.7 * u);
    } });
    X.root.children.slice(b0).forEach((o) => heavy1.push(o));
    /* kolam cahaya di tanah dan inti terang: murah, tapi bikin aura terasa menyala */
    flat(X, tGlow(), P[0], 7, 0.32, 0.08, 1); spr1(X, tGlow(), P[2], 3.2, 0.3, cy, 6);
    /* 9. napas idle dan lonjakan berkala */
    let lastLv = -1;
    X.on((t, cl, rr) => {
      govStep(rr); if (GOV.lvl !== lastLv) { lastLv = GOV.lvl; heavy1.forEach((o) => (o.visible = lastLv < 1)); heavy2.forEach((o) => (o.visible = lastLv < 2)); }
      const ph = t % surgeT; st.k = ph < 1 ? Math.pow(1 - ph, 2) : 0;
      shM.uniforms.uT.value = t; shM.uniforms.uK.value = st.k;
      const br = 1 + 0.035 * Math.sin(t * 1.6 + seed) + st.k * 0.12; shell.scale.set(rx * br, ry * (br + 0.02 * Math.sin(t * 2.3)), rx * br);
      for (const f of tick) f(t);
    });
  };
  /* ---------- pasang: hanya bentuk khas aura3. Lapisan lama (pilar, matahari, kipas sinar) tidak dipakai lagi,
     jadi tiap skin terlihat beda dan beban gambarnya kecil. ---------- */
  AR.attach = function (g, s, plan, o) {
    const i = SK.indexOf(s), X = AR.mkRig(s, o, i, {});
    const f = B[s.n] || B.Scrapper;
    try { f(X); } catch (e) { console.error("aura3", s.n, e); A3.err = s.n + ": " + e.message; }
    try { A3.rich(X, s); } catch (e) { console.error("aura rich", s.n, e); A3.err = s.n + ": " + e.message; }
    X.on((t) => (TIME.value = t % 600));
    X.root.traverse((m) => { m.castShadow = false; m.receiveShadow = false; });
    g.add(X.root);
    g.userData.aura = X;
    return X;
  };
  /* titik partikel dan hiasan bawaan juga dipindah ke dalam rig, jadi tidak ikut hilang/terpotong bersama badan */
  /* warna terang (emas, putih) menumpuk jadi silau yang menutupi robot: redam sesuai terangnya */
  function soften(X, s) {
    const c = new T.Color(s.g), lum = 0.3 * c.r + 0.59 * c.g + 0.11 * c.b;
    const f = clamp(1 - (lum - 0.55) * 1.25, 0.48, 1);
    if (f > 0.99) return;
    X.root.traverse((o) => {
      const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const m of ms) {
        if (m.blending !== T.AdditiveBlending || m.userData.soft) continue;
        m.userData.soft = 1;
        if (m.color) m.color.multiplyScalar(f);
        else if (m.uniforms) for (const k in m.uniforms) { const u = m.uniforms[k]; if (u && u.value && u.value.isColor) u.value = u.value.clone().multiplyScalar(f); }
      }
    });
  }
  const skAuraPrev = skAura;
  skAura = function (g, s, plan, o) {
    const before = new Set(g.children);
    const r = skAuraPrev.apply(this, arguments);
    const X = g.userData.aura;
    if (X && X.root) g.children.slice().forEach((c) => { if (!before.has(c) && c !== X.root) X.root.add(c); });
    if (X && X.root) soften(X, s);
    return r;
  };
  try { if (typeof setSkin === "function" && typeof S !== "undefined" && P && P.g) setSkin(S.eq); } catch (e) { console.error("aura3 reload", e); }
})();
/* ---------- kehadiran aura pemain: tetap ada saat portal/cutscene, dengan animasi muncul dan hilang ---------- */
(function () {
  "use strict";
  const AR = window.ARA, A3 = window.ARA3;
  if (!AR || !A3 || !AR.T || typeof sc === "undefined" || typeof R === "undefined" || A3.presence) return;
  const T = AR.T, PI = Math.PI, TAU = PI * 2;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const hsh = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const back = (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  const PR = (A3.presence = { cur: null, leaving: [] });

  const dot = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d"), q = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    q.addColorStop(0, "#fff"); q.addColorStop(0.3, "rgba(255,255,255,.6)"); q.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = q; g.fillRect(0, 0, 64, 64);
    return new T.CanvasTexture(c);
  })();
  const beamTex = (() => {
    const c = document.createElement("canvas"); c.width = 64; c.height = 128;
    const g = c.getContext("2d"), q = g.createLinearGradient(0, 128, 0, 0);
    q.addColorStop(0, "rgba(255,255,255,.95)"); q.addColorStop(0.35, "rgba(255,255,255,.45)"); q.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = q; g.fillRect(0, 0, 64, 128);
    for (let i = 0; i < 9; i++) { g.clearRect(i * 7 + hsh(i) * 3, 0, 1.5, 128); }
    return new T.CanvasTexture(c);
  })();
  const add = { transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide };
  const mat = (col, map) => new T.MeshBasicMaterial(Object.assign({ color: col, map: map || null, opacity: 0 }, add));
  const spr = (col) => { const s = new T.Sprite(new T.SpriteMaterial({ map: dot, color: col, opacity: 0, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); s.frustumCulled = false; return s; };

  /* efek sekali jalan muncul/hilang, empat gaya (tanpa pilar cahaya dari atas):
     0 percikan naik berpilin, 1 pecahan tersedot ke tubuh, 2 retakan menyembur rata tanah, 3 dua untai heliks */
  function burstFx(C) {
    const u = C.X.u, Y = C.X.o.Y, pal = A3.pal(C.X.s), style = (C.X.i < 0 ? 0 : C.X.i) % 4, g = new T.Group();
    const rings = [pal[0], 0xffffff].map((col, k) => { const m = new T.Mesh(new T.RingGeometry(k ? 0.95 : 0.84, 1, style === 2 ? 7 : 48), mat(col)); m.rotation.x = -PI / 2; m.position.y = 0.14 + k * 0.01; g.add(m); return m; });
    const flash = spr(0xffffff); g.add(flash);
    const N = 54, P = new Float32Array(N * 3), K = new Float32Array(N * 3), c = new T.Color();
    for (let i = 0; i < N; i++) { c.set(pal[i % 3]); K.set([c.r, c.g, c.b], i * 3); }
    const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.BufferAttribute(P, 3)); geo.setAttribute("color", new T.BufferAttribute(K, 3));
    const pts = new T.Points(geo, new T.PointsMaterial({ map: dot, size: 0.62 * u, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, sizeAttenuation: true }));
    g.add(pts);
    g.children.forEach((o) => (o.frustumCulled = false));
    g.visible = false;
    C.anchor.add(g);
    return {
      g, t: 9, out: false, d: 1,
      start(out) { this.t = 0; this.out = out; this.d = out ? 0.75 : 1.25; g.visible = true; },
      step(dt) {
        if (!g.visible) return;
        this.t += dt;
        const e = this.t / this.d;
        if (e >= 1) { g.visible = false; return; }
        const q = 1 - Math.pow(1 - e, 3), in1 = this.out ? 1 - q : q;
        rings.forEach((m, k) => {
          const d = clamp(e * 1.3 - k * 0.12, 0, 1), dq = 1 - Math.pow(1 - d, 3);
          m.scale.setScalar(Math.max(0.01, this.out ? (1 - dq) * (5 - k) : 0.4 + dq * (5.2 - k)) * u);
          m.rotation.z = e * (k ? -2 : 2);
          m.material.opacity = d > 0 && d < 1 ? (this.out ? Math.min(1, d * 3) : 1 - d) : 0;
        });
        flash.position.y = Y + 0.3 * u;
        const fk = this.out ? Math.max(0, 1 - Math.abs(e - 0.6) * 5) : Math.max(0, 1 - e * 3.2);
        flash.scale.setScalar(Math.max(0.01, (1.2 + q * 3) * u)); flash.material.opacity = fk * 0.75;
        for (let i = 0; i < N; i++) {
          const h = hsh(i), h2 = hsh(i + 31); let x, y, z;
          if (style === 0) { const a = i * 2.399 + e * 6, r = (0.4 + in1 * (1.4 + h * 2.2)) * u; x = Math.cos(a) * r; z = Math.sin(a) * r; y = 0.1 + in1 * (0.5 + h2 * (Y + 3 * u)); }
          else if (style === 1) { const a = i * 2.399, el = h2 * 2 - 1, r = (this.out ? 0.3 + q * 4.5 : 5.2 * (1 - q) + 0.3) * u * (0.5 + h * 0.7); x = Math.cos(a) * r * Math.sqrt(1 - el * el); z = Math.sin(a) * r * Math.sqrt(1 - el * el); y = Y + el * r * 0.8; }
          else if (style === 2) { const a = (i % 7) / 7 * TAU + (h - 0.5) * 0.12, r = in1 * (i / N * 4.8 + h) * u + 0.2 * u; x = Math.cos(a) * r; z = Math.sin(a) * r; y = 0.15 + Math.sin(PI * e) * h2 * h2 * 2.6 * u; }
          else { const f = i / N, a = f * TAU * 2.5 + (i % 2) * PI + e * 5, r = (2.6 - in1 * 1.2) * u; x = Math.cos(a) * r; z = Math.sin(a) * r; y = 0.1 + Math.min(1, in1 * 1.5) * f * (Y + 2.5 * u); }
          P[i * 3] = x; P[i * 3 + 1] = Math.max(0.05, y); P[i * 3 + 2] = z;
        }
        geo.attributes.position.needsUpdate = true;
        pts.material.opacity = 1 - e * e * e;
      },
    };
  }

  function adopt(g, X) {
    const anchor = new T.Group();
    anchor.name = "arPresence";
    g.remove(X.root);
    anchor.add(X.root);
    X.root.scale.setScalar(1);
    X.bloomT = null;
    /* tiap bagian aura dibungkus supaya bisa diterbangkan masuk satu per satu */
    const kids = X.root.children.filter((c) => c.name !== "arHost");
    const holders = kids.map((c, k) => { const h = new T.Group(); X.root.add(h); h.add(c); h.userData = { d: (k / Math.max(1, kids.length)) * 0.42, spin: (k % 2 ? 1 : -1) * (2.2 + hsh(k) * 2.4), core: k % 3 === 0, lift: k % 3 === 1 ? 3.2 * X.u : 0 }; return h; });
    sc.add(anchor);
    const C = { g, X, anchor, holders, p: 0, on: false, dur: 1.1, idleT: 0, px: null, pz: null };
    C.fx = burstFx(C);
    pose(C, 0);
    return C;
  }

  function pose(C, p) {
    const Yc = C.X.o.Y, inn = C.on;
    C.X.root.visible = p > 0.001;
    for (const h of C.holders) {
      const d = h.userData, k = clamp((p - d.d) / (1 - 0.42), 0, 1);
      if (p >= 1) { h.visible = true; h.scale.setScalar(1); h.position.set(0, 0, 0); h.rotation.y = 0; continue; }
      h.visible = k > 0.002;
      const s = Math.max(0.001, inn ? back(k) : k * k), style = (C.X.i < 0 ? 0 : C.X.i) % 4;
      if (style === 1) { const far = 1 + (1 - k) * (1 - k) * 1.8; h.scale.set(far * Math.min(1, k * 2), Math.min(1, k * 2), far * Math.min(1, k * 2)); h.position.set(0, 0, 0); h.rotation.y = (1 - k) * d.spin * 0.6; continue; }
      if (style === 2) { h.scale.set(1, s, 1); h.position.set(0, -(1 - k) * 0.6 * C.X.u, 0); h.rotation.y = 0; h.scale.x = h.scale.z = Math.max(0.001, Math.min(1, k * 1.8)); continue; }
      if (style === 3) { h.scale.setScalar(s); h.position.set(0, (1 - k) * (d.core ? 3 : 1.5) * C.X.u, 0); h.rotation.y = (1 - k) * (1 - k) * 9 * (inn ? 1 : -1); continue; }
      h.scale.setScalar(s);
      h.position.set(0, (d.core ? Yc * (1 - s) : 0) + (inn ? d.lift * (1 - k) * (1 - k) : (1 - k) * 2.6 * C.X.u), 0);
      h.rotation.y = (1 - k) * d.spin * (inn ? 1 : -1.6);
    }
  }

  /* keputusan tampil berdasarkan keadaan game */
  function want(g) {
    if (typeof FPH !== "undefined" && FPH) return { on: false, snap: true };
    const c = window.ARCUT;
    if (c && !c.tgt) {
      const tt = c.tt, D = c.D || 0;
      if (D && c.dly && tt < c.dly) return { on: true, boost: 1 };
      if (!c.did) {
        if (c.R && tt >= D) return { on: true, dur: Math.max(0.9, c.R * 0.5), boost: 1 };
        return { on: false, out: 0.75 };
      }
      return { on: true, boost: tt < D + c.R * 0.8 ? 1 : 0 };
    }
    if (typeof st !== "undefined") {
      if (st === "enter" && typeof TR !== "undefined" && TR) {
        const gone = TR.E && TR.t > TR.E - 0.45 - 0.22;
        return gone ? { on: false, out: 0.5 } : { on: true, boost: TR.Tw && TR.t > TR.Tw ? 1 : 0 };
      }
      if (st === "portal") return { on: false, out: 0.35 };
      if (st === "exit" && typeof TR !== "undefined" && TR) return TR.t > 0.5 ? { on: true, dur: 1.15, boost: 1 } : { on: false, snap: true };
    }
    return g.visible ? { on: true } : { on: false, out: 0.5 };
  }

  function step(C, w, dt) {
    if (w.snap) { if (C.on || C.p > 0) { C.on = false; C.p = 0; C.fx.g.visible = false; pose(C, 0); } return; }
    if (w.on !== C.on) {
      C.on = w.on;
      C.dur = w.on ? w.dur || 1.15 : w.out || 0.6;
      if (w.on ? C.p < 0.6 : C.p > 0.4) C.fx.start(!w.on);
    }
    const before = C.p;
    C.p = clamp(C.p + (C.on ? dt : -dt) / C.dur, 0, 1);
    if (C.p !== before) pose(C, C.p);
    C.fx.step(dt);
  }

  let lastT = null;
  function update() {
    const now = AR.nowS(), dt = lastT == null ? 0.016 : clamp(now - lastT, 0, 0.1);
    lastT = now;
    const g = typeof P !== "undefined" && P ? P.g : null;
    const X = g && g.userData.aura;
    let C = PR.cur;
    if (!C || C.X !== X) {
      if (C) PR.leaving.push(C);
      C = PR.cur = X && X.root && X.root.parent === g ? adopt(g, X) : null;
    }
    for (let i = PR.leaving.length - 1; i >= 0; i--) {
      const L = PR.leaving[i];
      step(L, { on: false, out: 0.6 }, dt);
      if (L.p <= 0 && !L.fx.g.visible) {
        sc.remove(L.anchor);
        L.anchor.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
        PR.leaving.splice(i, 1);
      }
    }
    if (!C) return;
    if (C.anchor.parent !== sc) sc.add(C.anchor);
    C.g = g;
    const a = C.anchor;
    a.position.copy(g.position);
    a.rotation.set(0, g.rotation.y, 0);
    a.scale.setScalar(g.userData.bs || g.scale.x || 1);
    /* diam sebentar = aura mengisi tenaga */
    if (dt > 0) {
      const moved = C.px == null ? 0 : Math.hypot(g.position.x - C.px, g.position.z - C.pz) / dt;
      C.idleT = moved < 0.4 ? C.idleT + dt : 0;
    }
    C.px = g.position.x; C.pz = g.position.z;
    const w = want(g);
    C.X.idle = C.idleT > 1.1 ? 1 : 0.3;
    C.X.boost = w.boost || 0;
    C.X.bloomT = null;
    step(C, w, dt);
    a.updateMatrixWorld(true);
  }
  PR.update = update;
  PR.want = want;

  const r0 = R.render;
  R.render = function (scene, camera) {
    if (scene === sc) {
      try { update(); } catch (e) { if (!PR.err) { PR.err = String(e && e.stack || e); console.error("aura presence", e); } }
    }
    return r0.apply(this, arguments);
  };
})();
