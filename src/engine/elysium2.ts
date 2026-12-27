// @ts-nocheck
/* =====================================================================
   ELYSIUM v3: lembah rimba di sekeliling arena (lanjutan elysium.js)
   - pohon besar berbatang meliuk, dahan banyak, kanopi berlapis bergaya lukisan
   - tebing berundak berlumut dengan air terjun lebar bertingkat, kolam, kabut percik
   - obor batu berapi biru (satu draw call untuk semua api)
   - gerbang candi bentar berukir, kuil berundak, lorong tiang dan lengkung reruntuhan
   - burung putih terbang melingkar, sulur, semak, batu
   Semua geometri dibuat sendiri dengan THREE (tanpa aset luar).
   ===================================================================== */
(function() {
  "use strict";
  if (window.ELY2 || !window.ELY || !ELY.ctx || typeof T === "undefined") return;
  const X = ELY.ctx,
    G = X.G,
    LOW = X.LOW,
    waterU = X.waterU,
    foamTex = X.foamTex,
    mistTex = X.mistTex,
    flameTex = X.flameTex,
    lakeR = X.lakeR;
  const ELY2 = (window.ELY2 = {});
  const AX = ELY.x,
    AZ = ELY.z;
  const mulberry = (a) => () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rnd = mulberry(77123);
  const RN = (a, b) => a + rnd() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const sm = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const hash = (x, y) => {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const vnoise = (x, y) => {
    const ix = Math.floor(x),
      iy = Math.floor(y),
      fx = x - ix,
      fy = y - iy,
      u = fx * fx * (3 - 2 * fx),
      v = fy * fy * (3 - 2 * fy);
    return hash(ix, iy) * (1 - u) * (1 - v) + hash(ix + 1, iy) * u * (1 - v) + hash(ix, iy + 1) * (1 - u) * v + hash(ix + 1, iy + 1) * u * v;
  };
  const C = (h) => new T.Color(h);
  const mixC = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const ca = (h) => {
    const c = new T.Color(h);
    return [c.r, c.g, c.b];
  };
  const polar = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
  const polarDist = (x, z) => Math.hypot(x, z);

  /* ---------- pembangun geometri ---------- */
  function Builder() {
    this.p = [];
    this.n = [];
    this.c = [];
  }
  Builder.prototype.add = function(geo, m, cf) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const P = g.attributes.position,
      N = g.attributes.normal,
      v = new T.Vector3(),
      nn = new T.Vector3(),
      nm = new T.Matrix3().getNormalMatrix(m);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m);
      nn.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
      const c = cf(v, nn, i);
      this.p.push(v.x, v.y, v.z);
      this.n.push(nn.x, nn.y, nn.z);
      this.c.push(c[0], c[1], c[2]);
    }
  };
  const _a = new T.Vector3(),
    _b = new T.Vector3(),
    _n = new T.Vector3();
  Builder.prototype.triV = function(a, b, c, cf) {
    _n.subVectors(b, a).cross(_a.subVectors(c, a)).normalize();
    [a, b, c].forEach((v) => {
      this.p.push(v.x, v.y, v.z);
      this.n.push(_n.x, _n.y, _n.z);
      const col = cf(v, _n);
      this.c.push(col[0], col[1], col[2]);
    });
  };
  Builder.prototype.build = function() {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(this.p, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(this.c, 3));
    return g;
  };
  const VMF = (o) => new T.MeshLambertMaterial(Object.assign({
    vertexColors: true,
    flatShading: true
  }, o || {}));
  const _q = new T.Quaternion(),
    _e = new T.Euler(),
    _p = new T.Vector3(),
    _s = new T.Vector3();
  const MT = (x, y, z, ry, sx, sy, sz, rx, rz) => {
    _e.set(rx || 0, ry || 0, rz || 0);
    _q.setFromEuler(_e);
    return new T.Matrix4().compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz));
  };
  const BOXG = new T.BoxGeometry(1, 1, 1);
  const MOSS = [ca(0x3a9a42), ca(0x62c24a), ca(0x86d85a)];
  /* warna batu: dasar hex, lumut di sisi atas */
  const stoneCol = (hex, moss, seed) => {
    const b = ca(hex);
    return (v, n) => {
      const k = 0.8 + 0.18 * clamp(n.y, 0, 1) + 0.05 * n.x;
      const w = (hash(Math.floor(v.x * 2.3 + seed), Math.floor(v.y * 2.3 + v.z * 2.3)) - 0.5) * 0.1;
      let c = [b[0] * k + w, b[1] * k + w, b[2] * k + w];
      if (moss && n.y > 0.5) c = mixC(c, mixC(MOSS[0], MOSS[2], vnoise(v.x * 0.8 + seed, v.z * 0.8)), 0.4 + vnoise(v.x * 0.5, v.z * 0.5) * 0.45);
      else if (moss && n.y > -0.2) {
        const mm = sm(0.55, 0.9, vnoise(v.x * 0.9 + seed, v.y * 0.7) + 0.0);
        c = mixC(c, MOSS[0], mm * 0.55);
      }
      return c;
    };
  };
  const bx = (B, cx, cy, cz, sx, sy, sz, hex, moss, ry, seed) => B.add(BOXG, MT(cx, cy, cz, ry || 0, sx, sy, sz), stoneCol(hex, moss, seed || 0));

  /* =================================================================
     TEBING BERUNDAK + AIR TERJUN
     ================================================================= */
  const MASS = new Builder();
  const FALLG = {
    p: [],
    uv: [],
    e: [],
    h: [],
    i: []
  };
  const FOAMQ = [];
  const MISTP = [];
  const OBN = [];
  const TREESPOT = []; /* {x,y,z,s} */
  const GATESPOT = [];
  const ZIGSPOT = [];
  const ARCSPOT = [];
  const TORCHSPOT = [];
  const BUSH = [];
  const Cliff = function(seed, mx, mz, R0, H, tiers, fa) {
    const r = mulberry(seed * 131 + 5);
    this.mx = mx;
    this.mz = mz;
    this.L = [];
    this.ph = [r() * 6.28, r() * 6.28, r() * 6.28];
    this.seed = seed;
    let y = -3.2,
      cx = 0,
      cz = 0,
      rad = R0;
    const hs = [];
    let sum = 0;
    for (let k = 0; k < tiers; k++) {
      const h = (0.75 + r() * 0.5) * (k == 0 ? 1.45 : 1);
      hs.push(h);
      sum += h;
    }
    for (let k = 0; k < tiers; k++) {
      const h = (hs[k] / sum) * (H + 3.2);
      this.L.push({
        y0: y,
        y1: y + h,
        cx,
        cz,
        rad
      });
      y += h * 0.97;
      const nr = rad * (0.66 + r() * 0.12);
      const sh = (rad - nr) * 0.5;
      cx -= Math.cos(fa) * sh;
      cz -= Math.sin(fa) * sh;
      rad = nr;
    }
  };
  Cliff.prototype.rr = function(k, a) {
    const L = this.L[k],
      p = this.ph;
    return L.rad * (1 + 0.17 * Math.sin(a * 2 + p[0] + k) + 0.11 * Math.sin(a * 3 + p[1] + k * 1.7) + 0.06 * Math.sin(a * 5 + p[2]));
  };
  /* lv: 0 dasar, 1 tengah, 2 atas */
  Cliff.prototype.pt = function(k, a, lv) {
    const L = this.L[k],
      rr = this.rr(k, a);
    let rad = rr,
      y = L.y0;
    if (lv == 0) {
      rad = rr * 1.12;
      y = L.y0;
    } else if (lv == 1) {
      rad = rr * (1.02 + 0.05 * Math.sin(a * 7 + k));
      y = (L.y0 + L.y1) / 2;
    } else {
      rad = rr * 0.94;
      y = L.y1;
    }
    return new T.Vector3(this.mx + L.cx + Math.cos(a) * rad, y, this.mz + L.cz + Math.sin(a) * rad);
  };
  Cliff.prototype.build = function(B, fa) {
    const N = 18,
      seed = this.seed,
      self = this;
    const side = (k) => (v, n) => {
      const L = self.L[k],
        t = clamp((v.y - L.y0) / (L.y1 - L.y0), 0, 1);
      const strata = hash(Math.floor(v.y * 1.6), k + seed) * 0.5 + hash(Math.floor(v.y * 4.1), seed) * 0.3;
      let c = mixC(ca(0x2a3b57), ca(0x7088a4), clamp(t * 0.85 + 0.12 + n.x * 0.1 + n.z * 0.12 + strata * 0.22 - 0.1, 0, 1));
      c = mixC(c, ca(0x4a4f78), sm(0.1, 0.0, t) * 0.4);
      const dm = sm(0.55, 0.98, t) * (0.55 + 0.45 * vnoise(v.x * 0.55 + seed, v.z * 0.55 + v.y * 0.3));
      const drip = sm(0.62, 0.9, vnoise(v.x * 1.4 + seed, v.z * 1.4)) * sm(0.15, 0.7, t) * 0.7;
      const mm = clamp(Math.max(dm * 0.95, drip), 0, 1) * clamp(0.6 + n.y * 0.5, 0, 1);
      return mixC(c, mixC(MOSS[0], MOSS[1], vnoise(v.x * 0.7, v.z * 0.7 + v.y * 0.5)), mm);
    };
    const topc = (v) => mixC(ca(0x4aae48), ca(0x9be45c), clamp(vnoise(v.x * 0.45 + seed, v.z * 0.45) * 1.15 - 0.05 + (hash(Math.floor(v.x * 3), Math.floor(v.z * 3)) - 0.5) * 0.18, 0, 1));
    for (let k = 0; k < this.L.length; k++) {
      for (let i = 0; i < N; i++) {
        const a0 = (i / N) * 6.2832,
          a1 = ((i + 1) / N) * 6.2832;
        for (let lv = 0; lv < 2; lv++) {
          const p00 = this.pt(k, a0, lv),
            p10 = this.pt(k, a1, lv),
            p01 = this.pt(k, a0, lv + 1),
            p11 = this.pt(k, a1, lv + 1);
          B.triV(p00, p10, p11, side(k));
          B.triV(p00, p11, p01, side(k));
        }
        /* tutup atas */
        const L = this.L[k];
        const cen = new T.Vector3(this.mx + L.cx, L.y1 + 0.5 + hash(i, k + seed) * 0.15, this.mz + L.cz);
        B.triV(this.pt(k, a0, 2), this.pt(k, a1, 2), cen, topc);
      }
      /* lumpur tepi: gundukan lumut dan semak di bibir tebing */
      const L = this.L[k],
        bn = 7 + ((k == this.L.length - 1) ? 4 : 0);
      for (let j = 0; j < bn; j++) {
        const a = rnd() * 6.2832,
          pp = this.pt(k, a, 2),
          rs = 0.9 + rnd() * 1.4;
        const c = new T.Vector3(pp.x * 0.88 + (this.mx + L.cx) * 0.12, pp.y + 0.35, pp.z * 0.88 + (this.mz + L.cz) * 0.12);
        B.add(new T.IcosahedronGeometry(1, 1), MT(c.x, c.y, c.z, rnd() * 6, rs, rs * 0.55, rs), (v, n) => mixC(ca(0x2f8f42), ca(0xa2e862), clamp(n.y * 0.55 + 0.4 + (hash(v.x * 6, v.z * 6) - 0.5) * 0.25, 0, 1)));
      }
      /* sulur menjuntai dari bibir */
      for (let j = 0; j < 9; j++) {
        const a = rnd() * 6.2832,
          pp = this.pt(k, a, 2),
          vl = 1.6 + rnd() * Math.min(5.5, (L.y1 - L.y0) * 0.55),
          out = new T.Vector3(Math.cos(a), 0, Math.sin(a));
        B.add(BOXG, MT(pp.x + out.x * 0.32, pp.y - vl / 2, pp.z + out.z * 0.32, a, 0.3, vl, 0.12, 0, 0), (v) => mixC(ca(0x1f7a3c), ca(0x65cc4b), clamp((v.y - (pp.y - vl)) / vl, 0, 1)));
      }
    }
  };
  /* lembar air terjun mengikuti sisi tebing */
  Cliff.prototype.fall = function(k, a, width, push) {
    const L = this.L[k],
      rad = this.rr(k, a);
    const wA = clamp(width / (2 * rad), 0.04, 0.5);
    const cols = 4,
      rows = 2,
      base = FALLG.p.length / 3;
    for (let ci = 0; ci <= cols; ci++) {
      const ang = a + (ci / cols - 0.5) * 2 * wA;
      for (let rj = 0; rj <= rows; rj++) {
        const p = this.pt(k, ang, rj),
          dx = Math.cos(ang),
          dz = Math.sin(ang);
        /* tebal naik sedikit di tengah supaya tidak tertanam di facet */
        FALLG.p.push(p.x + dx * push, p.y + (rj == 2 ? 0.25 : 0), p.z + dz * push);
        FALLG.uv.push((ci / cols) * width, p.y);
        FALLG.e.push(ci / cols);
        FALLG.h.push(rj / rows);
      }
    }
    const rw = rows + 1;
    for (let ci = 0; ci < cols; ci++)
      for (let rj = 0; rj < rows; rj++) {
        const i00 = base + ci * rw + rj,
          i10 = base + (ci + 1) * rw + rj,
          i01 = base + ci * rw + rj + 1,
          i11 = base + (ci + 1) * rw + rj + 1;
        FALLG.i.push(i00, i10, i11, i00, i11, i01);
      }
    /* busa dan kabut di dasar */
    const pb = this.pt(k, a, 0);
    const ox = Math.cos(a) * (push + width * 0.35),
      oz = Math.sin(a) * (push + width * 0.35);
    const fy = k == 0 ? 0.13 : L.y0 + 0.62;
    FOAMQ.push([pb.x + ox, fy, pb.z + oz, width * (k == 0 ? 2.1 : 1.3)]);
    MISTP.push([pb.x + ox * 0.8, fy + width * 0.28, pb.z + oz * 0.8, width * 2.8]);
  };
  const cliffs = [];
  const PILL = [
    [0.55, 44],
    [1.75, 52],
    [2.9, 46],
    [4.0, 58],
    [5.25, 42]
  ].map(([a, r]) => polar(a, r));
  const farFromPill = (x, z, d) => !PILL.some(([px, pz]) => Math.hypot(px - x, pz - z) < d);
  const farFromCliffs = (x, z, d) => !cliffs.some((c) => Math.hypot(c.mx - x, c.mz - z) < d + c.L[0].rad);
  function addCliff(x, z, R0, H, tiers, opt) {
    opt = opt || {};
    const toC = Math.atan2(-z, -x);
    const fa = toC + (rnd() - 0.5) * 0.7;
    const c = new Cliff(cliffs.length + 3, x, z, R0, H, tiers, fa);
    c.build(MASS, fa);
    cliffs.push(c);
    OBN.push([x, z, R0 * 0.92]);
    /* air terjun: puncak selalu ada, dasar selalu ada, tengah kadang */
    if (!opt.noFall) {
      for (let k = c.L.length - 1; k >= 0; k--) {
        if (k == c.L.length - 1 || k == 0 || rnd() < 0.55) {
          const w = clamp(c.L[k].rad * (0.5 + rnd() * 0.25), 2.2, k == 0 ? 8.5 : 6.5);
          c.fall(k, fa + (rnd() - 0.5) * 0.3, w, 0.55);
        }
      }
      if (rnd() < 0.7) c.fall(0, fa + (rnd() < 0.5 ? -1 : 1) * (0.9 + rnd() * 0.5), 1.5, 0.5);
    }
    /* isi puncak */
    const top = c.L[c.L.length - 1];
    const capR = top.rad * 0.93;
    const tx = x + top.cx,
      tz = z + top.cz,
      ty = top.y1 + 0.5;
    const toCenter = Math.atan2(-tx, -tz);
    c.cap = {
      x: tx,
      y: ty,
      z: tz,
      r: capR,
      face: toCenter
    };
    const kind = opt.kind || 0;
    if (kind == 1 && capR > 4.2) {
      GATESPOT.push({
        x: tx,
        y: ty - 0.1,
        z: tz,
        ry: toCenter,
        s: clamp(capR / 6.4, 0.5, 1.15)
      });
      /* obor pengapit gerbang */
      const gs = clamp(capR / 6.4, 0.5, 1.15);
      [-1, 1].forEach((sd) => TORCHSPOT.push({
        x: tx + Math.cos(toCenter) * sd * 5.8 * gs + Math.sin(toCenter) * 2.7 * gs,
        y: ty - 0.1,
        z: tz - Math.sin(toCenter) * sd * 5.8 * gs + Math.cos(toCenter) * 2.7 * gs,
        s: 0.9 * gs + 0.2
      }));
      const bb = toCenter + Math.PI + (rnd() - 0.5) * 1.2;
      TREESPOT.push({
        x: tx + Math.sin(bb) * capR * 0.5,
        y: ty,
        z: tz + Math.cos(bb) * capR * 0.5,
        s: clamp(capR / 9, 0.4, 1.9)
      });
    } else if (kind == 2 && capR > 6) {
      ZIGSPOT.push({
        x: tx,
        y: ty - 0.1,
        z: tz,
        ry: toCenter,
        s: clamp(capR / 7.4, 0.55, 1.5)
      });
      TREESPOT.push({
        x: tx + Math.sin(toCenter + 2.2) * capR * 0.72,
        y: ty,
        z: tz + Math.cos(toCenter + 2.2) * capR * 0.72,
        s: clamp(capR / 9, 0.45, 2.0)
      });
    } else if (kind == 3 && capR > 5) {
      ARCSPOT.push({
        x: tx,
        y: ty - 0.1,
        z: tz,
        ry: toCenter,
        s: clamp(capR / 7, 0.6, 1.2)
      });
      TREESPOT.push({
        x: tx + Math.sin(toCenter + 2.6) * capR * 0.6,
        y: ty,
        z: tz + Math.cos(toCenter + 2.6) * capR * 0.6,
        s: clamp(capR / 8, 0.45, 2.1)
      });
    } else {
      TREESPOT.push({
        x: tx + (rnd() - 0.5) * capR * 0.5,
        y: ty,
        z: tz + (rnd() - 0.5) * capR * 0.5,
        s: clamp(capR / 6, 0.4, 2.5)
      });
    }
    /* pohon di teras di bawah */
    for (let k = 0; k < c.L.length - 1; k++) {
      const L = c.L[k];
      [-1, 1].forEach((sd) => {
        if (rnd() < (LOW ? 0.3 : 0.45)) {
          const a = fa + sd * (0.8 + rnd() * 0.4),
            rr = c.rr(k, a) * 0.72;
          TREESPOT.push({
            x: x + L.cx + Math.cos(a) * rr,
            y: L.y1 + 0.35,
            z: z + L.cz + Math.sin(a) * rr,
            s: clamp(L.rad / 11, 0.35, 1.3)
          });
        }
      });
      /* obor di bibir teras */
      if (rnd() < 0.6) {
        const a = fa + (rnd() - 0.5) * 1.2,
          pp = c.pt(k, a, 2);
        TORCHSPOT.push({
          x: pp.x * 0.93 + (x + L.cx) * 0.07,
          y: pp.y + 0.2,
          z: pp.z * 0.93 + (z + L.cz) * 0.07,
          s: 0.8
        });
      }
    }
    return c;
  }
  /* cincin dekat (di danau dan tepinya) lalu cincin jauh (tebing tinggi) */
  {
    const nNear = LOW ? 8 : 12;
    for (let i = 0; i < nNear; i++) {
      for (let tr = 0; tr < 30; tr++) {
        const a = (i / nNear) * 6.2832 + (rnd() - 0.5) * 0.3,
          r = 66 + rnd() * 40,
          [x, z] = polar(a, r);
        const R0 = 7.5 + rnd() * 4.5;
        if (!farFromPill(x, z, R0 + 14) || !farFromCliffs(x, z, 6)) continue;
        addCliff(x, z, R0, 13 + rnd() * 9, 3, {
          kind: [1, 0, 3, 1, 2][i % 5]
        });
        break;
      }
    }
    const nFar = LOW ? 7 : 12;
    for (let i = 0; i < nFar; i++) {
      for (let tr = 0; tr < 30; tr++) {
        const a = (i / nFar) * 6.2832 + 0.2 + (rnd() - 0.5) * 0.35,
          r = 122 + rnd() * 32,
          [x, z] = polar(a, r);
        const R0 = 14 + rnd() * 9;
        if (!farFromCliffs(x, z, 8)) continue;
        addCliff(x, z, R0, 26 + rnd() * 20, 4, {
          kind: [2, 1, 3, 2, 0][i % 5]
        });
        break;
      }
    }
    /* pulau kecil di danau dengan pohon dan gerbang */
    const nIs = LOW ? 4 : 7;
    for (let i = 0, got = 0; got < nIs && i < 80; i++) {
      const a = rnd() * 6.2832,
        r = 36 + rnd() * 32,
        [x, z] = polar(a, r);
      if (r > lakeR(a) - 10 || !farFromPill(x, z, 17) || !farFromCliffs(x, z, 12)) continue;
      const R0 = 3.6 + rnd() * 2.6;
      addCliff(x, z, R0, 3 + rnd() * 3.2, 2, {
        kind: got % 3 == 0 ? 1 : 0,
        noFall: true
      });
      got++;
    }
  }

  const massMesh = new T.Mesh(MASS.build(), VMF());
  massMesh.castShadow = false;
  massMesh.frustumCulled = false;
  G.add(massMesh);

  /* lembar air terjun (satu draw call) */
  {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(FALLG.p, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(FALLG.uv, 2));
    g.setAttribute("aE", new T.Float32BufferAttribute(FALLG.e, 1));
    g.setAttribute("aH", new T.Float32BufferAttribute(FALLG.h, 1));
    g.setIndex(FALLG.i);
    const mat = new T.ShaderMaterial({
      uniforms: {
        t: waterU.t,
        fogC: waterU.fogC,
        fogR: waterU.fogR
      },
      transparent: true,
      depthWrite: false,
      side: 2,
      vertexShader: `varying vec2 vU; varying float vE; varying float vH; varying vec3 vW;
        attribute float aE; attribute float aH;
        void main(){ vU=uv; vE=aE; vH=aH; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `uniform float t; uniform vec3 fogC; uniform vec2 fogR;
        varying vec2 vU; varying float vE; varying float vH; varying vec3 vW;
        float h(float x){ return fract(sin(x*127.1)*43758.5453); }
        void main(){
          float col=floor(vU.x*2.6); float sp=.7+h(col)*1.0;
          float s=fract(vU.y*.30 + t*sp + h(col+3.));
          float streak=smoothstep(0.,.22,s)*smoothstep(1.,.4,s);
          float col2=floor(vU.x*6.1+7.); float s2=fract(vU.y*.55 + t*(1.2+h(col2)*1.4) + h(col2+9.));
          float fine=smoothstep(.0,.18,s2)*smoothstep(.7,.3,s2);
          float edge=smoothstep(0.,.14,vE)*smoothstep(1.,.86,vE);
          float lip=smoothstep(.72,1.,vH);
          float base=smoothstep(.3,0.,vH);
          vec3 c=mix(vec3(.30,.78,.98),vec3(.86,.97,1.),streak*.75+fine*.25);
          c=mix(c,vec3(1.),clamp(lip*.8+base*.65,0.,1.));
          float a=(.64+.3*streak+.12*fine)*edge;
          a=max(a,lip*edge*.9);
          float d=length(vW-cameraPosition);
          c=mix(c,fogC,smoothstep(fogR.x,fogR.y,d)*.8);
          gl_FragColor=vec4(c,a);
        }`
    });
    const m = new T.Mesh(g, mat);
    m.frustumCulled = false;
    m.renderOrder = 3;
    G.add(m);
  }
  /* busa di dasar air terjun */
  {
    const B = new Builder();
    const pos = [],
      uv = [],
      idx = [];
    FOAMQ.forEach(([x, y, z, s], i) => {
      const o = pos.length / 3;
      pos.push(x - s / 2, y, z - s / 2, x + s / 2, y, z - s / 2, x + s / 2, y, z + s / 2, x - s / 2, y, z + s / 2);
      uv.push(0, 0, 1, 0, 1, 1, 0, 1);
      idx.push(o, o + 2, o + 1, o, o + 3, o + 2);
    });
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    const m = new T.Mesh(g, new T.MeshBasicMaterial({
      map: foamTex,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      fog: false
    }));
    m.frustumCulled = false;
    m.renderOrder = 2;
    G.add(m);
  }
  /* kabut percikan (Points tunggal) */
  {
    const pos = new Float32Array(MISTP.length * 3),
      sz = new Float32Array(MISTP.length);
    MISTP.forEach(([x, y, z, s], i) => {
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      sz[i] = s;
    });
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(pos, 3));
    g.setAttribute("aS", new T.BufferAttribute(sz, 1));
    ELY2.mistMat = new T.ShaderMaterial({
      uniforms: {
        map: {
          value: mistTex
        },
        uS: {
          value: 400
        }
      },
      transparent: true,
      depthWrite: false,
      vertexShader: `attribute float aS; uniform float uS; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=min(aS*uS/-mv.z,420.); gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `uniform sampler2D map; void main(){ vec4 c=texture2D(map,gl_PointCoord); gl_FragColor=vec4(c.rgb,c.a*.75); }`
    });
    const p = new T.Points(g, ELY2.mistMat);
    p.frustumCulled = false;
    p.renderOrder = 5;
    G.add(p);
  }

  /* =================================================================
     POHON BESAR BERGAYA LUKISAN
     ================================================================= */
  const cTop = ca(0xb8f268),
    cMid = ca(0x4cbc4c),
    cLow = ca(0x1f7a56),
    cDeep = ca(0x16565e),
    cWarm = ca(0xd6f070);
  function leafCol(v, n, cc, rx, ry, tint, seed) {
    const t = clamp((v.y - cc.y) / ry * 0.5 + 0.5, 0, 1);
    let col = t < 0.45 ? mixC(cDeep, cLow, t / 0.45) : mixC(cLow, cMid, clamp((t - 0.45) / 0.35, 0, 1));
    const hi = sm(0.55, 1, t) * clamp(n.y * 0.7 + 0.4 + n.x * 0.25, 0, 1);
    col = mixC(col, mixC(cTop, cWarm, tint * 0.5), hi * 0.9);
    const sp = (hash(Math.floor(v.x * 7 + seed), Math.floor(v.z * 7)) - 0.5) * 0.14;
    return [col[0] + sp, col[1] + sp, col[2] + sp * 0.4];
  }
  function treeGeo(seed, H, style) {
    const r = mulberry(seed * 977 + 13),
      B = new Builder();
    const dk = ca(0x3d2a2f),
      lt = ca(0x92664a);
    const trunkC = (p, d, t) => mixC(dk, lt, clamp(d.x * 0.35 + d.y * 0.15 + 0.4 + (hash(Math.floor(p.y * 3), Math.floor(p.x * 5)) - 0.5) * 0.3 + t * 0.18, 0, 1));
    const tubeAdd = (pts, r0, r1, radial, seg, flare) => {
      const path = new T.CatmullRomCurve3(pts),
        fr = path.computeFrenetFrames(seg, false),
        rings = [];
      for (let i = 0; i <= seg; i++) {
        const t = i / seg,
          Pp = path.getPointAt(t),
          row = [];
        let rad = r0 + (r1 - r0) * Math.pow(t, 0.75);
        if (flare && t < 0.16) rad *= 1 + flare * (0.16 - t) * 6.5;
        for (let j = 0; j <= radial; j++) {
          const a = (j / radial) * 6.2832,
            d = new T.Vector3().copy(fr.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i], Math.sin(a));
          row.push({
            p: new T.Vector3().copy(Pp).addScaledVector(d, rad * (1 + (hash(i * 3 + j, seed) - 0.5) * 0.12)),
            d,
            t
          });
        }
        rings.push(row);
      }
      for (let i = 0; i < seg; i++)
        for (let j = 0; j < radial; j++) {
          const a = rings[i][j],
            b = rings[i][j + 1],
            c = rings[i + 1][j + 1],
            d = rings[i + 1][j];
          [
            [a, b, c],
            [a, c, d]
          ].forEach((tri) => {
            tri.forEach((q) => {
              B.p.push(q.p.x, q.p.y, q.p.z);
              B.n.push(q.d.x, q.d.y, q.d.z);
              const cc = trunkC(q.p, q.d, q.t);
              B.c.push(cc[0], cc[1], cc[2]);
            });
          });
        }
    };
    const tall = style == 1;
    const th = H * (tall ? 0.74 : 0.52);
    const lean = (r() - 0.5) * H * 0.42,
      lean2 = (r() - 0.5) * H * 0.42;
    const pts = [];
    for (let k = 0; k <= 6; k++) {
      const t = k / 6;
      pts.push(new T.Vector3(lean * t * t + Math.sin(t * 4.2 + seed) * H * 0.09 * t, th * t, lean2 * t * t + Math.cos(t * 3.6 + seed) * H * 0.08 * t));
    }
    tubeAdd(pts, H * 0.1, H * 0.034, 7, 14, 1.8);
    /* akar menonjol */
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * 6.2832 + r() * 0.8,
        L = H * (0.13 + r() * 0.09);
      tubeAdd([new T.Vector3(Math.cos(a) * H * 0.04, H * 0.07, Math.sin(a) * H * 0.04), new T.Vector3(Math.cos(a) * L * 0.6, H * 0.025, Math.sin(a) * L * 0.6), new T.Vector3(Math.cos(a) * L, -H * 0.012, Math.sin(a) * L)], H * 0.034, H * 0.008, 4, 4, 0);
    }
    const top = pts[6].clone();
    const pads = [];
    const nb = (tall ? 3 : 4) + ((r() * 2) | 0);
    for (let k = 0; k < nb; k++) {
      const t = 0.42 + (k / nb) * 0.55,
        pi = t * 6,
        i0 = Math.min(5, Math.floor(pi)),
        base = pts[i0].clone().lerp(pts[i0 + 1], pi - i0);
      const ang = (k / nb) * 6.2832 + r() * 0.9,
        len = H * (0.3 + r() * 0.3) * (tall ? 0.8 : 1);
      const dir = new T.Vector3(Math.cos(ang), 0, Math.sin(ang));
      const mid = base.clone().addScaledVector(dir, len * 0.45).add(new T.Vector3(0, len * (0.02 + r() * 0.2), 0));
      const end = base.clone().addScaledVector(dir, len).add(new T.Vector3(0, len * (0.12 + r() * 0.3), 0));
      tubeAdd([base, mid, end], H * 0.042, H * 0.012, 5, 6, 0);
      pads.push([end, H * (0.17 + r() * 0.09)]);
      if (r() < 0.5) {
        const e2 = mid.clone().addScaledVector(dir, len * 0.4).add(new T.Vector3(0, len * 0.3, 0)).addScaledVector(new T.Vector3(-dir.z, 0, dir.x), len * (r() - 0.5) * 0.7);
        tubeAdd([mid.clone(), mid.clone().lerp(e2, 0.5).add(new T.Vector3(0, len * 0.08, 0)), e2], H * 0.016, H * 0.006, 4, 4, 0);
        pads.push([e2, H * (0.12 + r() * 0.07)]);
      }
    }
    pads.push([top.clone().add(new T.Vector3(0, H * 0.07, 0)), H * (0.2 + r() * 0.07)]);
    /* kanopi: setiap bantalan terdiri dari 3 gumpalan pipih bertingkat + gundukan daun */
    pads.forEach(([c, rad], pi) => {
      const tint = r();
      const layers = [
        [0, 0, 0, 1, 0.38],
        [(r() - 0.5) * rad * 0.9, rad * 0.18, (r() - 0.5) * rad * 0.9, 0.7, 0.36],
        [(r() - 0.5) * rad * 0.7, rad * 0.34, (r() - 0.5) * rad * 0.7, 0.5, 0.42]
      ];
      layers.forEach(([ox, oy, oz, f, sy], li) => {
        const geo = new T.IcosahedronGeometry(1, li == 0 ? 1 : 0),
          P = geo.attributes.position,
          lr = rad * f;
        for (let i = 0; i < P.count; i++) {
          const x = P.getX(i),
            y = P.getY(i),
            z = P.getZ(i);
          const nz = 1 + (vnoise(x * 3.2 + seed + li * 2, z * 3.2 + y * 2) - 0.5) * 0.5 + 0.1 * Math.sin(Math.atan2(z, x) * 6 + li);
          P.setXYZ(i, x * nz, y * (y < 0 ? 0.5 : 1) * nz, z * nz);
        }
        const cc = c.clone().add(new T.Vector3(ox, oy, oz));
        B.add(geo, MT(cc.x, cc.y, cc.z, r() * 6, lr, lr * sy, lr), (v, n) => leafCol(v, n, cc, lr, lr * sy, tint, seed));
        /* gundukan daun di permukaan atas */
        const nbmp = li == 0 ? 4 : 2;
        for (let b = 0; b < nbmp; b++) {
          const a = r() * 6.2832,
            rr = lr * Math.sqrt(r()) * 0.85,
            bs = lr * (0.2 + r() * 0.16);
          const bc = new T.Vector3(cc.x + Math.cos(a) * rr, cc.y + lr * sy * (0.55 - (rr / lr) * 0.5), cc.z + Math.sin(a) * rr);
          B.add(new T.IcosahedronGeometry(1, 0), MT(bc.x, bc.y, bc.z, r() * 6, bs, bs * 0.7, bs, r(), r()), (v, n) => {
            const hh = clamp((v.y - bc.y) / (bs * 0.7) * 0.5 + 0.5, 0, 1);
            const col = mixC(mixC(cLow, cMid, hh), cTop, sm(0.5, 1, hh) * clamp(n.y * 0.6 + 0.5, 0, 1) * 0.95);
            return [col[0] + 0.03, col[1] + 0.04, col[2]];
          });
        }
      });
    });
    return B.build();
  }
  const TMPL = [];
  const NT = LOW ? 5 : 7;
  for (let k = 0; k < NT; k++) TMPL.push({
    geo: treeGeo(k + 1, 13 + (k % 3) * 2.5, k % 3 == 2 ? 1 : 0),
    items: []
  });
  const treeMat = VMF();
  const addTree = (x, y, z, s) => {
    TMPL[(rnd() * TMPL.length) | 0].items.push({
      x,
      y,
      z,
      s,
      ry: RN(0, 6.28),
      tilt: RN(-0.05, 0.05)
    });
  };
  TREESPOT.forEach((t) => addTree(t.x, t.y, t.z, t.s));
  /* pohon di tepi daratan di luar danau (dikelilingi hutan) */
  {
    const want = LOW ? 10 : 24;
    for (let n = 0, got = 0; got < want && n < 600; n++) {
      const a = RN(0, 6.2832),
        r = lakeR(a) + RN(-4, 28),
        [x, z] = polar(a, r);
      if (r < 70 || !farFromPill(x, z, 14) || cliffs.some((c) => Math.hypot(c.mx - x, c.mz - z) < c.L[0].rad + 2.5)) continue;
      if (TMPL.some((t) => t.items.some((o) => Math.hypot(o.x - x, o.z - z) < 8))) continue;
      addTree(x, 0.05, z, RN(1.3, 2.4));
      OBN.push([x, z, 1.5]);
      got++;
    }
  }
  TMPL.forEach((t) => {
    if (!t.items.length) return;
    const im = new T.InstancedMesh(t.geo, treeMat, t.items.length),
      m = new T.Matrix4(),
      q = new T.Quaternion(),
      e = new T.Euler(),
      s = new T.Vector3(),
      p = new T.Vector3(),
      col = new T.Color();
    t.items.forEach((o, i) => {
      e.set(o.tilt, o.ry, -o.tilt);
      q.setFromEuler(e);
      m.compose(p.set(o.x, o.y, o.z), q, s.set(o.s, o.s, o.s));
      im.setMatrixAt(i, m);
      im.setColorAt(i, col.setRGB(0.92 + rnd() * 0.16, 0.95 + rnd() * 0.1, 0.9 + rnd() * 0.2));
    });
    im.instanceMatrix.needsUpdate = true;
    im.instanceColor.needsUpdate = true;
    im.frustumCulled = false;
    G.add(im);
  });

  /* =================================================================
     GERBANG CANDI BENTAR BERUKIR, KUIL BERUNDAK, LORONG LENGKUNG
     ================================================================= */
  function gateGeo() {
    const B = new Builder(),
      dk = 0x6a7a87,
      lt = 0x8d9dab,
      dd = 0x47566a,
      nk = 0x2b3643;
    bx(B, 0, 0.25, 0, 14, 0.5, 6.4, dk, true, 0, 1);
    bx(B, 0, 0.12, 3.7, 6.4, 0.25, 1.1, lt, false, 0, 2);
    bx(B, 0, 0.3, 3.3, 5.4, 0.3, 0.9, lt, false, 0, 3);
    [-1, 1].forEach((s, si) => {
      const cx = s * 3.7;
      let y = 0.5;
      bx(B, cx, y + 0.5, 0, 4, 1, 4, dd, true, 0, 4 + si);
      bx(B, cx, y + 1.1, 0, 4.3, 0.2, 4.3, lt, true, 0, 6);
      y += 1.2;
      /* relief hias di pangkal */
      for (let i = 0; i < 5; i++) {
        bx(B, cx - 1.4 + i * 0.7, y + 0.18, 2.02, 0.4, 0.34, 0.14, lt, false, 0, 7);
        bx(B, cx - 1.4 + i * 0.7, y + 0.18, -2.02, 0.4, 0.34, 0.14, lt, false, 0, 7);
      }
      let w = 3.4;
      for (let i = 0; i < 7; i++) {
        const h = 0.95 - i * 0.045,
          sh = s * i * 0.08;
        bx(B, cx + sh, y + h / 2, 0, w, h, w, i % 2 ? dk : lt, i > 3, 0, 10 + i);
        /* ceruk gelap + bingkai */
        bx(B, cx + sh, y + h / 2, w / 2 + 0.03, w * 0.48, h * 0.56, 0.16, nk, false, 0, 1);
        bx(B, cx + sh, y + h / 2, -w / 2 - 0.03, w * 0.48, h * 0.56, 0.16, nk, false, 0, 1);
        bx(B, cx + sh, y + h / 2, w / 2 + 0.02, w * 0.62, h * 0.7, 0.1, lt, false, 0, 2);
        /* tonjolan sudut */
        [-1, 1].forEach((u) => [-1, 1].forEach((v) => bx(B, cx + sh + u * w * 0.5, y + h * 0.5, v * w * 0.5, 0.28, h * 0.94, 0.28, lt, false, 0, 3)));
        y += h;
        bx(B, cx + sh, y + 0.1, 0, w + 0.55, 0.2, w + 0.55, i % 2 ? lt : dk, i > 2, 0, 20 + i);
        y += 0.2;
        w -= 0.34;
      }
      /* mahkota piramida + puncak */
      B.add(new T.ConeGeometry(1, 1.7, 4), MT(cx + s * 0.55, y + 0.85, 0, Math.PI / 4, w * 0.9, 1, w * 0.9), stoneCol(lt, true, 30));
      B.add(new T.ConeGeometry(0.16, 1.0, 6), MT(cx + s * 0.55, y + 2.1, 0, 0, 1, 1, 1), stoneCol(0xb7c3cc, false, 31));
      B.add(new T.SphereGeometry(0.24, 8, 6), MT(cx + s * 0.55, y + 1.78, 0, 0, 1, 1, 1), stoneCol(0xaab7c1, false, 32));
      /* sayap tembok rendah */
      bx(B, s * 7.9 - s * 0.2, 0.95, 0, 3.3, 0.9, 1.0, dk, true, 0, 40 + si);
      bx(B, s * 7.9 - s * 0.2, 1.45, 0, 3.6, 0.2, 1.3, lt, true, 0, 42);
      for (let k = 0; k < 3; k++) bx(B, s * (6.8 + k * 1.0), 0.95, 0.54, 0.5, 0.6, 0.1, nk, false, 0, 1);
      /* gundukan lumut di pangkal */
      for (let k = 0; k < 3; k++) {
        const ms = 0.7 + hash(k, si) * 0.7;
        B.add(new T.IcosahedronGeometry(1, 1), MT(s * (5.2 + k * 1.8), 0.7, 3.0 - k * 0.9, k, ms, ms * 0.55, ms), (v, n) => mixC(MOSS[0], MOSS[2], clamp(n.y * 0.5 + 0.4 + (hash(v.x * 5, v.z * 5) - 0.5) * 0.3, 0, 1)));
      }
    });
    return B.build();
  }
  function zigGeo() {
    const B = new Builder(),
      br = 0x7f908c,
      lt = 0xa3b2ad,
      nk = 0x253039;
    bx(B, 0, 0.3, 0, 17, 0.6, 17, 0x5c6e72, true, 0, 50);
    let y = 0.6,
      w = 14;
    for (let i = 0; i < 5; i++) {
      const h = 1.75;
      bx(B, 0, y + h / 2, 0, w, h, w, i % 2 ? br : 0x8a9b96, i > 1, 0, 60 + i);
      /* ceruk lengkung tiap sisi */
      [0, 1, 2, 3].forEach((q) => {
        const a = (q * Math.PI) / 2;
        const dx = Math.sin(a),
          dz = Math.cos(a);
        for (let n = -1; n <= 1; n += 2) {
          if (i > 3) continue;
          bx(B, dx * (w / 2 + 0.03) + dz * n * w * 0.26, y + h * 0.5, dz * (w / 2 + 0.03) - dx * n * w * 0.26, dz ? w * 0.18 : 0.14, h * 0.62, dx ? w * 0.18 : 0.14, nk, false, 0, 1);
        }
      });
      y += h;
      bx(B, 0, y + 0.13, 0, w + 0.8, 0.26, w + 0.8, lt, i > 1, 0, 70 + i);
      y += 0.26;
      w -= 2.4;
    }
    /* tangga depan */
    for (let j = 0; j < 7; j++) bx(B, 0, 0.6 + j * 0.46, 8.6 - j * 0.5 - 0.05, 3.4, 0.5 + j * 0.46, 0.7, lt, false, 0, 80 + j);
    /* pintu atas dengan lintel */
    bx(B, 0, 4.9, 3.62, 1.8, 2.4, 0.2, nk, false, 0, 1);
    bx(B, -1.1, 4.9, 3.7, 0.4, 2.7, 0.35, lt, false, 0, 2);
    bx(B, 1.1, 4.9, 3.7, 0.4, 2.7, 0.35, lt, false, 0, 2);
    bx(B, 0, 6.35, 3.7, 2.8, 0.4, 0.45, lt, false, 0, 2);
    /* gerbang kecil puncak */
    [-1, 1].forEach((s) => {
      bx(B, s * 1.2, y + 1.3, 0, 0.9, 2.6, 0.9, lt, true, 0, 90);
      B.add(new T.ConeGeometry(0.9, 1.1, 4), MT(s * 1.2, y + 3.15, 0, Math.PI / 4, 1, 1, 1), stoneCol(lt, false, 91));
    });
    bx(B, 0, y + 2.4, 0, 2.2, 0.4, 0.9, lt, false, 0, 92);
    B.add(new T.ConeGeometry(2.0, 2.4, 4), MT(0, y + 4.0, 0, Math.PI / 4, 1, 1, 1), stoneCol(0x91a29d, true, 93));
    B.add(new T.ConeGeometry(0.2, 1.4, 6), MT(0, y + 5.9, 0, 0, 1, 1, 1), stoneCol(0xb9c7c3, false, 94));
    /* jendela biru bercahaya */
    for (let q = 0; q < 4; q++) {
      const a = (q * Math.PI) / 2;
      bx(B, Math.sin(a) * 4.7, 3.2, Math.cos(a) * 4.7, q % 2 ? 0.12 : 1.3, 1.3, q % 2 ? 1.3 : 0.12, 0x9cf0ff, false, 0, 1);
    }
    return B.build();
  }
  function arcadeGeo() {
    const B = new Builder(),
      lt = 0x93a3ad,
      dk = 0x6b7b87;
    const n = 5,
      sp = 3.9;
    bx(B, 0, 0.2, 0, n * sp + 1.5, 0.4, 3, dk, true, 0, 100);
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * sp,
        hh = i == 3 ? 3.0 : 5.6;
      bx(B, x, 0.6, 0, 1.5, 0.4, 1.5, lt, true, 0, 101 + i);
      B.add(new T.CylinderGeometry(0.46, 0.58, hh, 10), MT(x, 0.8 + hh / 2, 0, 0, 1, 1, 1), (v, nn) => {
        const f = 0.9 + 0.1 * Math.sin(Math.atan2(v.z, v.x - x) * 10);
        const c = mixC(ca(dk), ca(lt), clamp(nn.x * 0.3 + 0.55, 0, 1));
        const mm = sm(0.4, 0.0, (v.y - 0.8) / hh) * 0.5 + sm(0.55, 1, vnoise(v.x * 2 + i, v.y * 1.1)) * 0.3;
        return mixC([c[0] * f, c[1] * f, c[2] * f], MOSS[0], clamp(mm, 0, 0.8));
      });
      if (i != 3) {
        bx(B, x, 0.8 + hh + 0.18, 0, 1.5, 0.36, 1.5, lt, true, 0, 110 + i);
        if (i < n - 1 && i != 2) B.add(new T.TorusGeometry(sp / 2 - 0.55, 0.3, 6, 12, Math.PI), MT(x + sp / 2, 0.8 + hh + 0.34, 0, 0, 1, 1, 1), stoneCol(lt, true, 120 + i));
        if (i < n - 1 && i != 2) bx(B, x + sp / 2, 0.8 + hh + 0.34 + sp / 2 - 0.3, 0, 1.4, 0.5, 1.0, dk, true, 0, 130);
      } else {
        for (let k = 0; k < 4; k++) bx(B, x + (hash(k, 3) - 0.5) * 1.6, 0.3 + k * 0.15, 1.1 + hash(k, 5), 0.8, 0.5, 0.7, lt, true, k, 140 + k);
      }
    }
    return B.build();
  }
  function torchGeo() {
    const B = new Builder(),
      lt = 0x8896a2,
      dk = 0x5a6874;
    bx(B, 0, 0.17, 0, 1.15, 0.34, 1.15, dk, true, 0, 150);
    bx(B, 0, 0.55, 0, 0.82, 0.45, 0.82, lt, false, 0, 151);
    B.add(new T.CylinderGeometry(0.27, 0.36, 1.45, 8), MT(0, 1.5, 0, 0, 1, 1, 1), (v, n) => {
      const c = mixC(ca(dk), ca(lt), clamp(n.x * 0.3 + 0.55, 0, 1));
      return mixC(c, MOSS[0], sm(1.1, 0.5, v.y) * 0.5);
    });
    bx(B, 0, 2.28, 0, 0.78, 0.16, 0.78, lt, false, 0, 152);
    B.add(new T.CylinderGeometry(0.58, 0.32, 0.42, 10), MT(0, 2.56, 0, 0, 1, 1, 1), (v, n) => (n.y > 0.8 ? ca(0xc5f9ff) : mixC(ca(0x3a4752), ca(lt), clamp(n.x * 0.3 + 0.5, 0, 1))));
    [0, 1, 2, 3].forEach((q) => bx(B, Math.cos((q * Math.PI) / 2) * 0.5, 2.7, Math.sin((q * Math.PI) / 2) * 0.5, 0.12, 0.3, 0.12, lt, false, 0, 153));
    return B.build();
  }
  const stoneMat = VMF();
  const instList = (geo, items, mat) => {
    if (!items.length) return null;
    const im = new T.InstancedMesh(geo, mat || stoneMat, items.length),
      m = new T.Matrix4(),
      q = new T.Quaternion(),
      e = new T.Euler(),
      s = new T.Vector3(),
      p = new T.Vector3();
    items.forEach((o, i) => {
      e.set(0, o.ry || 0, 0);
      q.setFromEuler(e);
      m.compose(p.set(o.x, o.y, o.z), q, s.set(o.s, o.s, o.s));
      im.setMatrixAt(i, m);
    });
    im.instanceMatrix.needsUpdate = true;
    im.frustumCulled = false;
    G.add(im);
    return im;
  };
  /* gerbang tambahan di tepi danau dan di antara pohon */
  for (let i = 0; i < (LOW ? 2 : 4); i++) {
    for (let tr = 0; tr < 40; tr++) {
      const a = RN(0, 6.2832),
        r = lakeR(a) + RN(6, 20),
        [x, z] = polar(a, r);
      if (!farFromPill(x, z, 14) || cliffs.some((c) => Math.hypot(c.mx - x, c.mz - z) < c.L[0].rad + 9)) continue;
      const ry = Math.atan2(-x, -z);
      GATESPOT.push({
        x,
        y: 0.1,
        z,
        ry,
        s: RN(0.8, 1.1)
      });
      OBN.push([x, z, 4.2]);
      [-1, 1].forEach((sd) => TORCHSPOT.push({
        x: x + Math.cos(ry) * sd * 5.6 + Math.sin(ry) * 2.8,
        y: 0.1,
        z: z - Math.sin(ry) * sd * 5.6 + Math.cos(ry) * 2.8,
        s: 1
      }));
      break;
    }
  }
  /* lorong lengkung reruntuhan di sisi darat */
  for (let i = 0; i < (LOW ? 1 : 3); i++) {
    for (let tr = 0; tr < 40; tr++) {
      const a = RN(0, 6.2832),
        r = lakeR(a) + RN(14, 30),
        [x, z] = polar(a, r);
      if (!farFromPill(x, z, 14) || cliffs.some((c) => Math.hypot(c.mx - x, c.mz - z) < c.L[0].rad + 12)) continue;
      ARCSPOT.push({
        x,
        y: 0.08,
        z,
        ry: Math.atan2(-x, -z) + RN(-0.5, 0.5),
        s: RN(0.9, 1.2)
      });
      break;
    }
  }
  const gateGeoB = gateGeo(),
    gateIM = instList(gateGeoB, GATESPOT);
  instList(zigGeo(), ZIGSPOT);
  instList(arcadeGeo(), ARCSPOT);
  /* cahaya pintu biru pada gerbang */
  if (GATESPOT.length) {
    const gt = (() => {
      const c = document.createElement("canvas");
      c.width = 64;
      c.height = 128;
      const x = c.getContext("2d"),
        g = x.createLinearGradient(0, 128, 0, 0);
      g.addColorStop(0, "rgba(190,250,255,.85)");
      g.addColorStop(0.6, "rgba(130,225,255,.35)");
      g.addColorStop(1, "rgba(120,210,255,0)");
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 128);
      const t = new T.CanvasTexture(c);
      return t;
    })();
    const gm = new T.InstancedMesh(new T.PlaneGeometry(3.4, 5.6).translate(0, 3.3, 0.05), new T.MeshBasicMaterial({
      map: gt,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: 2,
      fog: false
    }), GATESPOT.length);
    const m = new T.Matrix4(),
      q = new T.Quaternion(),
      e = new T.Euler(),
      s = new T.Vector3(),
      p = new T.Vector3();
    GATESPOT.forEach((o, i) => {
      e.set(0, o.ry, 0);
      q.setFromEuler(e);
      m.compose(p.set(o.x, o.y + 0.5 * o.s, o.z), q, s.set(o.s, o.s, o.s));
      gm.setMatrixAt(i, m);
    });
    gm.frustumCulled = false;
    gm.renderOrder = 4;
    G.add(gm);
  }
  /* obor di sekeliling panggung dan di tepi danau */
  {
    const rings = [
      [25.8, 0.9, 14],
      [29.4, 1.3, 10]
    ];
    rings.forEach(([r, y, n], ri) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.2832 + ri * 0.2;
        TORCHSPOT.push({
          x: Math.cos(a) * r,
          y,
          z: Math.sin(a) * r,
          s: ri ? 0.85 : 0.75
        });
      }
    });
    for (let i = 0; i < (LOW ? 6 : 12); i++) {
      for (let tr = 0; tr < 30; tr++) {
        const a = (i / 12) * 6.2832 + RN(-0.2, 0.2),
          r = lakeR(a) + RN(2, 12),
          [x, z] = polar(a, r);
        if (!farFromPill(x, z, 10) || cliffs.some((c) => Math.hypot(c.mx - x, c.mz - z) < c.L[0].rad + 3)) continue;
        TORCHSPOT.push({
          x,
          y: 0.08,
          z,
          s: RN(1.1, 1.5)
        });
        break;
      }
    }
  }
  instList(torchGeo(), TORCHSPOT);
  /* api semua obor: satu draw call */
  {
    const n = TORCHSPOT.length,
      per = 6,
      cnt = n * per;
    const pos = new Float32Array(cnt * 3),
      aD = new Float32Array(cnt * 4);
    TORCHSPOT.forEach((o, i) => {
      for (let k = 0; k < per; k++) {
        const j = i * per + k;
        const kind = k == 0 ? 0 : k == 1 ? 1 : 2;
        pos[j * 3] = o.x;
        pos[j * 3 + 1] = o.y + 2.72 * o.s;
        pos[j * 3 + 2] = o.z;
        aD[j * 4] = hash(i, k + 3) * 6.28;
        aD[j * 4 + 1] = kind;
        aD[j * 4 + 2] = kind == 0 ? 7.5 * o.s : kind == 1 ? 1.5 * o.s : (1.1 - (k - 2) * 0.1) * o.s;
        aD[j * 4 + 3] = 0.8 + hash(i + 7, k) * 0.7;
      }
    });
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(pos, 3));
    g.setAttribute("aD", new T.BufferAttribute(aD, 4));
    ELY2.fireMat = new T.ShaderMaterial({
      uniforms: {
        map: {
          value: flameTex
        },
        t: waterU.t,
        uS: {
          value: 400
        }
      },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `attribute vec4 aD; uniform float t; uniform float uS; varying float vA; varying float vK;
        void main(){
          vec3 p=position; float k=aD.y, ph=aD.x, sz=aD.z, a=1.;
          if(k>1.5){ float c=fract(t*aD.w+ph); p.y+=c*1.0*sz; p.x+=sin(t*3.+ph*9.)*.1*c; p.z+=cos(t*2.6+ph*7.)*.1*c; sz*=(1.-c*.7); a=(1.-c)*smoothstep(0.,.12,c); }
          else if(k>.5){ sz*=1.+.12*sin(t*9.+ph*6.)+.07*sin(t*15.+ph*13.); }
          else { sz*=1.+.08*sin(t*2.+ph); a=.28; }
          vec4 mv=modelViewMatrix*vec4(p,1.);
          gl_PointSize=min(sz*uS/-mv.z,300.); gl_Position=projectionMatrix*mv; vA=a; vK=k;
        }`,
      fragmentShader: `uniform sampler2D map; varying float vA; varying float vK;
        void main(){ vec4 c=texture2D(map,gl_PointCoord); vec3 col=c.rgb; if(vK<.5) col*=vec3(.35,.8,1.); gl_FragColor=vec4(col,c.a*vA); }`
    });
    const p = new T.Points(g, ELY2.fireMat);
    p.frustumCulled = false;
    p.renderOrder = 6;
    G.add(p);
  }

  /* =================================================================
     DETAIL TAMBAHAN: obelisk berkristal, teratai, alang-alang
     ================================================================= */
  const OBEL = [];
  {
    const B = new Builder(),
      lt = 0x8c9ba7,
      dk = 0x5f6e7b,
      cy = 0x9cf3ff;
    bx(B, 0, 0.3, 0, 2.2, 0.6, 2.2, dk, true, 0, 200);
    bx(B, 0, 0.8, 0, 1.7, 0.4, 1.7, lt, false, 0, 201);
    B.add(new T.CylinderGeometry(0.55, 0.85, 6.2, 4), MT(0, 4.0, 0, Math.PI / 4, 1, 1, 1), (v, n) => {
      const c = mixC(ca(dk), ca(lt), clamp(n.x * 0.25 + 0.55, 0, 1));
      const band = Math.abs(((v.y - 1) % 1.5) - 0.75) < 0.07 ? 0.25 : 0;
      return mixC(mixC(c, MOSS[0], sm(2.2, 1.0, v.y) * 0.55), ca(cy), band);
    });
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      bx(B, Math.sin(a) * 0.72, 3.6, Math.cos(a) * 0.72, a % Math.PI ? 0.08 : 0.5, 2.0, a % Math.PI ? 0.5 : 0.08, cy, false, 0, 202);
      bx(B, Math.sin(a) * 0.5, 6.9, Math.cos(a) * 0.5, 1.1, 0.3, 1.1, lt, false, 0, 203);
    }
    B.add(new T.ConeGeometry(0.8, 1.2, 4), MT(0, 7.6, 0, Math.PI / 4, 1, 1, 1), stoneCol(lt, true, 204));
    const n = LOW ? 6 : 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.2832 + 0.2;
      OBEL.push({
        x: Math.cos(a) * 35,
        y: 0.05,
        z: Math.sin(a) * 35,
        ry: a,
        s: 1
      });
    }
    instList(B.build(), OBEL);
    ELY2.crystals = OBEL.map((o, i) => {
      const m = new T.Mesh(new T.OctahedronGeometry(0.62, 0), new T.MeshBasicMaterial({
        color: 0xbaf8ff,
        fog: false
      }));
      m.scale.set(1, 1.7, 1);
      m.position.set(o.x, 9.4, o.z);
      const sp = new T.Sprite(new T.SpriteMaterial({
        map: mistTex,
        color: 0x5fe0ff,
        transparent: true,
        opacity: 0.7,
        blending: T.AdditiveBlending,
        depthWrite: false,
        fog: false
      }));
      sp.scale.set(5.5, 5.5, 1);
      sp.position.copy(m.position);
      G.add(m, sp);
      return {
        m,
        sp,
        ph: i * 0.9
      };
    });
  }
  {
    /* teratai di danau */
    const B = new Builder();
    B.add(new T.CylinderGeometry(1.1, 1.1, 0.05, 10), MT(0, 0.05, 0, 0, 1, 1, 1), (v) => mixC(ca(0x2a8a46), ca(0x59c14a), clamp(hash(v.x * 5, v.z * 5), 0, 1)));
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * 6.2832;
      B.add(new T.ConeGeometry(0.2, 0.75, 5), MT(Math.cos(a) * 0.3, 0.38, Math.sin(a) * 0.3, -a, 1, 1, 0.6, 0, -0.85), (v, n) => mixC(ca(0xffffff), ca(0xff8fc4), clamp((v.y - 0.1) / 0.7 + 0.2, 0, 1)));
    }
    B.add(new T.SphereGeometry(0.14, 6, 5), MT(0, 0.2, 0, 0, 1, 1, 1), () => ca(0xffd84a));
    const geo = B.build(),
      items = [];
    const want = LOW ? 22 : 56;
    for (let n = 0; items.length < want && n < 500; n++) {
      const a = RN(0, 6.2832),
        r = RN(38, 90),
        [x, z] = polar(a, r);
      if (r > lakeR(a) - 5 || !farFromPill(x, z, 6) || cliffs.some((c) => Math.hypot(c.mx - x, c.mz - z) < c.L[0].rad + 3)) continue;
      items.push({
        x,
        y: 0.07,
        z,
        ry: RN(0, 6.28),
        s: RN(0.8, 1.5)
      });
    }
    instList(geo, items);
    /* alang-alang di tepi */
    const B2 = new Builder();
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * 6.2832,
        hh = 1.8 + hash(k, 3) * 1.6;
      B2.add(new T.CylinderGeometry(0.03, 0.07, hh, 4), MT(Math.cos(a) * 0.35, hh / 2, Math.sin(a) * 0.35, 0, 1, 1, 1, Math.sin(a) * 0.22, Math.cos(a) * 0.22), (v) => mixC(ca(0x3a9a46), ca(0xa6e45a), clamp(v.y / hh, 0, 1)));
    }
    const reed = [];
    for (let n = 0; reed.length < (LOW ? 24 : 54) && n < 500; n++) {
      const a = RN(0, 6.2832),
        r = lakeR(a) + RN(-6, 3),
        [x, z] = polar(a, r);
      if (!farFromPill(x, z, 8) || cliffs.some((c) => Math.hypot(c.mx - x, c.mz - z) < c.L[0].rad + 2)) continue;
      reed.push({
        x,
        y: 0.04,
        z,
        ry: RN(0, 6.28),
        s: RN(0.8, 1.5)
      });
    }
    instList(B2.build(), reed);
  }

  /* =================================================================
     SPOT DUEL: dua panggung kecil bercahaya di sisi berseberangan
     ================================================================= */
  const PADS = [];
  {
    const mk = (num, hex, hex2) => {
      const c = document.createElement("canvas");
      c.width = c.height = 512;
      const x = c.getContext("2d");
      x.translate(256, 256);
      const rg = x.createRadialGradient(0, 0, 20, 0, 0, 250);
      rg.addColorStop(0, "rgba(10,18,34,.92)");
      rg.addColorStop(0.7, "rgba(10,18,34,.86)");
      rg.addColorStop(1, "rgba(10,18,34,0)");
      x.fillStyle = rg;
      x.beginPath();
      x.arc(0, 0, 250, 0, 6.2832);
      x.fill();
      x.strokeStyle = hex;
      x.lineCap = "round";
      x.shadowColor = hex;
      x.shadowBlur = 14;
      x.lineWidth = 9;
      x.beginPath();
      x.arc(0, 0, 232, 0, 6.2832);
      x.stroke();
      x.lineWidth = 3;
      x.beginPath();
      x.arc(0, 0, 208, 0, 6.2832);
      x.stroke();
      x.lineWidth = 5;
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * 6.2832;
        x.beginPath();
        x.moveTo(Math.cos(a) * 212, Math.sin(a) * 212);
        x.lineTo(Math.cos(a) * (i % 2 ? 222 : 228), Math.sin(a) * (i % 2 ? 222 : 228));
        x.stroke();
      }
      /* dua segitiga saling silang */
      x.lineWidth = 6;
      for (let k = 0; k < 2; k++) {
        x.beginPath();
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * 6.2832 + k * 3.1416 - 1.5708;
          x[i ? "lineTo" : "moveTo"](Math.cos(a) * 160, Math.sin(a) * 160);
        }
        x.closePath();
        x.stroke();
      }
      x.shadowBlur = 0;
      x.fillStyle = hex2;
      x.globalAlpha = 0.18;
      x.beginPath();
      x.arc(0, 0, 118, 0, 6.2832);
      x.fill();
      x.globalAlpha = 1;
      x.fillStyle = "#fff";
      x.shadowColor = hex;
      x.shadowBlur = 20;
      x.font = "900 150px Anton, Impact, sans-serif";
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillText(num, 0, 8);
      const t = new T.CanvasTexture(c);
      t.anisotropy = 4;
      return t;
    };
    const beamTex = (() => {
      const c = document.createElement("canvas");
      c.width = 4;
      c.height = 128;
      const x = c.getContext("2d"),
        g = x.createLinearGradient(0, 128, 0, 0);
      g.addColorStop(0, "rgba(255,255,255,.95)");
      g.addColorStop(0.5, "rgba(255,255,255,.22)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g;
      x.fillRect(0, 0, 4, 128);
      return new T.CanvasTexture(c);
    })();
    [
      [-1, "1", "#34c6ff", "#2a7bff", 0x39c8ff],
      [1, "2", "#ff7a3d", "#ff3a3a", 0xff7a3d]
    ].forEach(([sd, num, hex, hex2, col]) => {
      const R0 = 3.7,
        grp = new T.Group();
      grp.position.set(sd * 15, 0, 0);
      const disc = new T.Mesh(new T.CircleGeometry(R0, 48), new T.MeshBasicMaterial({
        map: mk(num, hex, hex2),
        transparent: true,
        depthWrite: false,
        fog: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2
      }));
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = 0.2;
      disc.renderOrder = 2;
      /* cincin luar berputar */
      const ring = new T.Mesh(new T.RingGeometry(R0 * 1.05, R0 * 1.18, 48, 1), new T.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: 0.6,
        blending: T.AdditiveBlending,
        depthWrite: false,
        side: 2,
        fog: false
      }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.23;
      ring.renderOrder = 3;
      /* tiang cahaya */
      const beam = new T.Mesh(new T.CylinderGeometry(R0 * 0.9, R0 * 0.95, 13, 28, 1, true), new T.MeshBasicMaterial({
        map: beamTex,
        color: col,
        transparent: true,
        opacity: 0.34,
        blending: T.AdditiveBlending,
        depthWrite: false,
        side: 2,
        fog: false
      }));
      beam.position.y = 6.7;
      beam.renderOrder = 3;
      /* empat tiang penanda di tepi */
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * 6.2832 + Math.PI / 4;
        const post = new T.Mesh(new T.CylinderGeometry(0.16, 0.22, 1.5, 6), new T.MeshLambertMaterial({
          color: 0x8896a2
        }));
        post.position.set(Math.cos(a) * R0 * 1.18, 0.8, Math.sin(a) * R0 * 1.18);
        const tip = new T.Mesh(new T.OctahedronGeometry(0.26, 0), new T.MeshBasicMaterial({
          color: col,
          fog: false
        }));
        tip.position.set(post.position.x, 1.8, post.position.z);
        grp.add(post, tip);
        PADS.push({
          tip,
          ph: i
        });
      }
      grp.add(disc, ring, beam);
      G.add(grp);
      PADS.push({
        ring,
        beam,
        sd
      });
    });
  }

  /* =================================================================
     BURUNG PUTIH
     ================================================================= */
  const BIRDS = [];
  {
    const bg = new T.BufferGeometry();
    bg.setAttribute("position", new T.Float32BufferAttribute([0, 0, 0.7, -0.12, 0, -0.5, 0.12, 0, -0.5, 0, 0, 0.1, -1.1, 0.0, -0.3, -0.1, 0, -0.1, 0, 0, 0.1, 0.1, 0, -0.1, 1.1, 0, -0.3], 3));
    const mat = new T.MeshBasicMaterial({
      color: 0xffffff,
      side: 2,
      fog: false
    });
    for (let i = 0; i < (LOW ? 3 : 5); i++) {
      const m = new T.Mesh(bg, mat);
      m.scale.setScalar(1.6);
      m.frustumCulled = false;
      G.add(m);
      BIRDS.push({
        m,
        r: RN(28, 70),
        a: RN(0, 6.28),
        y: RN(22, 44),
        sp: RN(0.1, 0.2) * (i % 2 ? 1 : -1),
        ph: RN(0, 6)
      });
    }
  }

  /* =================================================================
     TIAP FRAME
     ================================================================= */
  const cCol = new T.Color(),
    fogB = C(0x8fd3ea);
  const pxScale = () => {
    const h = (typeof R !== "undefined" && R.domElement ? R.domElement.height : 600) || 600;
    return h / (2 * Math.tan(((cam.fov || 60) * Math.PI) / 360));
  };
  const _env = envTick;
  envTick = function(dt, t) {
    _env(dt, t);
    try {
      if (!ELY.visible) return;
      const us = pxScale();
      ELY2.fireMat.uniforms.uS.value = us;
      ELY2.mistMat.uniforms.uS.value = us;
      for (let i = 0; i < BIRDS.length; i++) {
        const b = BIRDS[i];
        b.a += b.sp * dt;
        const x = Math.cos(b.a) * b.r,
          z = Math.sin(b.a) * b.r;
        b.m.position.set(x, b.y + Math.sin(t * 0.5 + b.ph) * 2, z);
        b.m.rotation.y = -b.a + (b.sp > 0 ? 0 : Math.PI);
        b.m.rotation.z = Math.sin(t * 6 + b.ph) * 0.35;
        b.m.rotation.x = 0;
      }
      if (ELY2.crystals) ELY2.crystals.forEach((c) => {
        c.m.position.y = 9.4 + Math.sin(t * 1.3 + c.ph) * 0.35;
        c.m.rotation.y = t * 0.9 + c.ph;
        c.sp.position.y = c.m.position.y;
        c.sp.material.opacity = 0.55 + 0.18 * Math.sin(t * 3 + c.ph);
      });
      PADS.forEach((p) => {
        if (p.ring) {
          p.ring.rotation.z = t * 0.5 * p.sd;
          p.beam.material.opacity = (ELY.fight ? 0.3 : 0.16) + 0.06 * Math.sin(t * 3 + p.sd);
        } else p.tip.position.y = 1.8 + 0.12 * Math.sin(t * 2.4 + p.ph);
      });
      const w = ELY.atm;
      if (w > 0.01) {
        sc.fog.near += (52 - sc.fog.near) * w;
        sc.fog.far += (430 - sc.fog.far) * w;
        cCol.copy(sc.fog.color).lerp(fogB, 0.4 * w);
        sc.fog.color.copy(cCol);
        if (sc.background && sc.background.isColor) sc.background.copy(cCol);
        if (X.FOGU) {
          X.FOGU.c.value.copy(cCol);
          X.FOGU.r.value.set(sc.fog.near, sc.fog.far);
        }
      }
    } catch (e) {
      console.warn("elysium2", e);
    }
  };
  /* tambahkan penghalang tabrakan ke situs arena */
  {
    const site = SITES.find((s) => s.name === "Arena Elysium");
    if (site) OBN.forEach(([ox, oz, or]) => site.ob.push({
      x: AX + ox,
      z: AZ + oz,
      r: or,
      h: 6,
      soft: false,
      wl: false
    }));
  }
  ELY2.cliffs = cliffs;
  ELY2.stats = () => ({
    cliffs: cliffs.length,
    trees: TMPL.reduce((a, t) => a + t.items.length, 0),
    gates: GATESPOT.length,
    zig: ZIGSPOT.length,
    arc: ARCSPOT.length,
    torches: TORCHSPOT.length,
    falls: FALLG.i.length / 6
  });
})();
