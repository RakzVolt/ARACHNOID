// @ts-nocheck
/* ARACHNOID - batch: satukan mesh diam supaya GPU tidak menggambar ribuan benda kecil satu per satu.
   Aman terhadap animasi: tiap sumber tetap ada di pohon (dipindah ke layer yang tidak digambar) dan diawasi
   tiap bingkai. Begitu ada yang bergerak, disembunyikan, dilepas, atau ganti warna, gabungannya dibongkar
   dan benda itu kembali digambar sendiri. */
(function () {
  "use strict";
  if (typeof THREE === "undefined" || typeof sc === "undefined" || typeof R === "undefined" || window.ARBATCH) return;
  const T = THREE, HIDE = 31;
  const B = (window.ARBATCH = { batches: [], roots: new WeakMap(), off: false });
  const BASE_OBC = T.Material.prototype.onBeforeCompile;

  /* bentuk yang titiknya digerakkan (kain, pita, air) ketahuan dari nomor versi atributnya */
  const vers = (o) => (o.isMesh && o.geometry && o.geometry.attributes.position ? o.geometry.attributes.position.version : 0);
  const stateObj = (o) => [o.position.x, o.position.y, o.position.z, o.quaternion.x, o.quaternion.y, o.quaternion.z, o.quaternion.w, o.scale.x, o.scale.y, o.scale.z, o.visible ? 1 : 0, vers(o)];
  const sameObj = (o, a) =>
    a[0] === o.position.x && a[1] === o.position.y && a[2] === o.position.z && a[3] === o.quaternion.x && a[4] === o.quaternion.y && a[5] === o.quaternion.z && a[6] === o.quaternion.w &&
    a[7] === o.scale.x && a[8] === o.scale.y && a[9] === o.scale.z && a[10] === (o.visible ? 1 : 0) && a[11] === vers(o);
  const stateMat = (m) => [m.color ? m.color.getHex() : 0, m.opacity, m.emissive ? m.emissive.getHex() : 0, m.emissiveIntensity || 0, m.map ? m.map.offset.x + m.map.offset.y * 7 : 0, m.visible ? 1 : 0];
  const sameMat = (m, a) => {
    if (a[1] !== m.opacity || a[5] !== (m.visible ? 1 : 0)) return false;
    if (m.color && a[0] !== m.color.getHex()) return false;
    if (m.emissive && (a[2] !== m.emissive.getHex() || a[3] !== (m.emissiveIntensity || 0))) return false;
    return !m.map || a[4] === m.map.offset.x + m.map.offset.y * 7;
  };

  function eligible(m) {
    if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || !m.visible || m.renderOrder || m.userData.noBatch || m.layers.mask !== 1) return false;
    if (m.children.length || m.onBeforeRender !== T.Object3D.prototype.onBeforeRender) return false;
    const mt = m.material, g = m.geometry;
    if (!mt || !g || !g.attributes.position || !g.attributes.normal) return false;
    const ms = Array.isArray(mt) ? mt : [mt];
    if (Array.isArray(mt) && !g.groups.length) return false;
    for (const x of ms) if (!x || !x.visible || x.isShaderMaterial || (x.transparent && x.blending !== T.AdditiveBlending)) return false;
    /* banyak bahan hanya boleh digabung kalau bedanya cuma warna */
    for (let i = 1; i < ms.length; i++) if (signature(ms[i]) !== signature(ms[0])) return false;
    if (g.morphAttributes && Object.keys(g.morphAttributes).length) return false;
    if (g.drawRange.start !== 0 || g.drawRange.count !== Infinity) return false;
    return g.attributes.position.count <= 6000;
  }

  function signature(mt) {
    return [mt.type, mt.map ? mt.map.uuid : 0, mt.emissiveMap ? mt.emissiveMap.uuid : 0, mt.transparent, mt.opacity, mt.side, mt.blending, mt.roughness, mt.metalness, mt.flatShading,
      mt.emissive ? mt.emissive.getHex() : 0, mt.emissiveIntensity, mt.vertexColors, mt.fog, mt.depthWrite, mt.depthTest, mt.alphaTest, mt.toneMapped, mt.onBeforeCompile === BASE_OBC ? 0 : mt.uuid].join();
  }

  const mat0 = (m) => (Array.isArray(m.material) ? m.material[0] : m.material);
  const M4 = new T.Matrix4(), N3 = new T.Matrix3(), V = new T.Vector3();
  /* satu gabungan: semua sumber ditulis ulang ke ruang koordinat induk tujuan */
  function build(target, list, bake) {
    const first = list[0], mt0 = mat0(first), uv = !!(mt0.map || mt0.emissiveMap), col = bake || mt0.vertexColors;
    let n = 0;
    for (const m of list) n += m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = uv ? new Float32Array(n * 2) : null, C = col ? new Float32Array(n * 3) : null;
    let o = 0;
    for (const m of list) {
      const g = m.geometry, p = g.attributes.position, nr = g.attributes.normal, idx = g.index, c = idx ? idx.count : p.count, mm = m.material, many = Array.isArray(mm);
      /* matriks sumber relatif terhadap induk tujuan */
      M4.identity();
      for (let q = m; q && q !== target; q = q.parent) { q.updateMatrix(); M4.premultiply(q.matrix); }
      N3.getNormalMatrix(M4);
      const flip = M4.determinant() < 0;
      for (let i = 0; i < c; i++) {
        /* skala negatif membalik arah segitiga: tukar dua sudut terakhir */
        const k = flip && i % 3 ? i + (i % 3 === 1 ? 1 : -1) : i, v = idx ? idx.getX(k) : k, j = (o + i) * 3;
        V.fromBufferAttribute(p, v).applyMatrix4(M4); P[j] = V.x; P[j + 1] = V.y; P[j + 2] = V.z;
        V.fromBufferAttribute(nr, v).applyMatrix3(N3).normalize(); N[j] = V.x; N[j + 1] = V.y; N[j + 2] = V.z;
        if (U && g.attributes.uv) { U[(o + i) * 2] = g.attributes.uv.getX(v); U[(o + i) * 2 + 1] = g.attributes.uv.getY(v); }
        if (C) {
          let r = 1, gr = 1, b = 1, mt = mm;
          if (many) { const G = g.groups.find((q) => k >= q.start && k < q.start + q.count); mt = mm[(G && G.materialIndex) || 0] || mm[0]; }
          if (mt.vertexColors && g.attributes.color) { r = g.attributes.color.getX(v); gr = g.attributes.color.getY(v); b = g.attributes.color.getZ(v); }
          if (bake && mt.color) { r *= mt.color.r; gr *= mt.color.g; b *= mt.color.b; }
          C[j] = r; C[j + 1] = gr; C[j + 2] = b;
        }
      }
      o += c;
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(P, 3));
    geo.setAttribute("normal", new T.BufferAttribute(N, 3));
    if (U) geo.setAttribute("uv", new T.BufferAttribute(U, 2));
    if (C) geo.setAttribute("color", new T.BufferAttribute(C, 3));
    let mat = mt0;
    if (bake) {
      mat = mt0.clone();
      mat.onBeforeCompile = mt0.onBeforeCompile;
      if (mt0.customProgramCacheKey) mat.customProgramCacheKey = mt0.customProgramCacheKey;
      if (mat.color) mat.color.setRGB(1, 1, 1);
      mat.vertexColors = true;
    }
    const mesh = new T.Mesh(geo, mat);
    mesh.castShadow = first.castShadow;
    mesh.receiveShadow = first.receiveShadow;
    mesh.userData.noBatch = 1;
    mesh.userData.batch = 1;
    mesh.matrixAutoUpdate = false;
    mesh.matrixWorldNeedsUpdate = true;
    mesh.raycast = function () {}; /* sinar tetap mengenai sumber aslinya */
    target.add(mesh);

    const watch = new Map(), mats = new Map();
    for (const m of list) {
      for (let q = m; q && q !== target; q = q.parent) if (!watch.has(q)) watch.set(q, [stateObj(q), q.parent, q.material, q.geometry]);
      if (bake) for (const x of Array.isArray(m.material) ? m.material : [m.material]) if (!mats.has(x)) mats.set(x, stateMat(x));
      m.layers.set(HIDE);
    }
    return { target, mesh, list, bake, own: bake, watch: Array.from(watch), mats: Array.from(mats) };
  }

  function dissolve(b) {
    b.target.remove(b.mesh);
    b.mesh.geometry.dispose();
    if (b.own) b.mesh.material.dispose();
    for (const m of b.list) m.layers.set(0);
  }

  /* kumpulkan sumber dalam satu akar lalu gabungkan yang bahannya sama */
  function collect(root, world, skip) {
    /* dunia: kunci dari sifat bahan. Robot: dipisah per induk, warna ikut dipanggang ke titik */
    const groups = new Map();
    root.traverse((m) => {
      if (m === root || skip.has(m) || !eligible(m)) return;
      /* dunia: seluruh cabang yang bergerak dilewati. Robot: cukup meshnya sendiri, induk boleh bergerak */
      for (let q = m.parent; q && q !== root; q = q.parent) if (!q.visible || (world && q.userData.noBatch)) return;
      if (m.castShadow) {
        const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
        m.getWorldScale(V);
        const r = g.boundingSphere.radius * Math.max(Math.abs(V.x), Math.abs(V.y), Math.abs(V.z));
        if (r >= 0.02 && r < 0.28) m.castShadow = false; /* bayangan benda mungil tidak terlihat */
      }
      const key = (world ? "" : m.parent.uuid + "|") + signature(mat0(m)) + "|" + (m.castShadow ? 1 : 0) + (m.receiveShadow ? 1 : 0);
      (groups.get(key) || groups.set(key, []).get(key)).push(m);
    });
    return groups;
  }
  function apply(root, world, skip) {
    let made = 0;
    for (const list of collect(root, world, skip).values()) {
      if (list.length < 2) continue;
      try { const b = build(world ? root : list[0].parent, list, true); b.world = world; B.batches.push(b); made++; } catch (e) { B.err = String((e && e.stack) || e); }
    }
    return made;
  }

  /* dipanggil sebelum tiap bingkai digambar: yang berubah dibongkar saat itu juga */
  function verify() {
    for (let i = B.batches.length - 1; i >= 0; i--) {
      const b = B.batches[i];
      let bad = null;
      for (const [o, st] of b.watch) if (o.parent !== st[1] || o.material !== st[2] || o.geometry !== st[3] || !sameObj(o, st[0])) (bad || (bad = [])).push(o);
      let badMat = null;
      for (const [m, st] of b.mats) if (!sameMat(m, st)) (badMat || (badMat = new Set())).add(m);
      if (!bad && !badMat) continue;
      dissolve(b);
      B.batches.splice(i, 1);
      if (bad) for (const o of bad) o.traverse((q) => (q.userData.noBatch = 1));
      const uses = (m, set) => (Array.isArray(m.material) ? m.material.some((x) => set.has(x)) : set.has(m.material));
      let rest = b.list.filter((m) => !m.userData.noBatch && m.parent);
      let info = B.roots.get(b.target);
      if (!info) B.roots.set(b.target, (info = {}));
      info.redo = (info.redo || 0) + 1;
      if (info.redo > 60) continue;
      try {
        if (badMat && !b.world) {
          /* robot berkedip kena pukul: gabung ulang per bahan asli, warnanya ikut berubah sendiri */
          const g = new Map();
          for (const m of rest) if (!Array.isArray(m.material)) (g.get(m.material) || g.set(m.material, []).get(m.material)).push(m);
          for (const l of g.values()) if (l.length > 1) { const n = build(b.target, l, false); n.world = false; B.batches.push(n); }
        } else {
          if (badMat) { rest.forEach((m) => { if (uses(m, badMat)) m.userData.noBatch = 1; }); rest = rest.filter((m) => !m.userData.noBatch); }
          if (rest.length > 1) { const n = build(b.target, rest, b.bake); n.world = b.world; B.batches.push(n); }
        }
      } catch (e) { B.err = String(e); }
    }
  }

  /* pindai berkala: tiap putaran paling banyak beberapa akar supaya tidak tersendat */
  const chunkSet = () => { const s = new Set(); if (typeof chunks !== "undefined") for (const q of chunks.values()) s.add(q.g); return s; };
  function candidates() {
    const out = [];
    const count = (g) => { let n = 0; g.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o.layers.mask === 1) n++; }); return n; };
    if (typeof LW !== "undefined" && LW.visible) {
      const ch = chunkSet();
      for (const c of LW.children) if (c.visible && !c.isMesh && c.children.length && !ch.has(c) && count(c) > 8) out.push([c, true]);
    }
    for (const c of sc.children) {
      if (!c.visible || !c.isGroup && c.type !== "Object3D" || (typeof LW !== "undefined" && c === LW) || c.name === "arPresence") continue;
      if (count(c) > 14) out.push([c, false]);
    }
    return out;
  }
  function scan() {
    if (document.hidden || B.off) return;
    let done = 0;
    for (const [root, world] of candidates()) {
      let info = B.roots.get(root);
      if (!info) B.roots.set(root, (info = {}));
      const now = performance.now();
      if (info.pass >= 3 || (info.next && now < info.next)) continue;
      if (!info.t) {
        /* potret pertama: benda yang berubah sebelum potret kedua tidak ikut digabung */
        info.t = now;
        info.snap = [];
        root.traverse((o) => { if (o !== root) info.snap.push([o, stateObj(o), o.isMesh && o.material && !Array.isArray(o.material) ? stateMat(o.material) : null]); });
        continue;
      }
      if (now - info.t < 1300) continue;
      const skip = new Set();
      for (const [o, a, ms] of info.snap) {
        if (!sameObj(o, a)) { if (world) o.traverse((q) => skip.add(q)); else skip.add(o); }
        else if (world && ms && !sameMat(o.material, ms)) skip.add(o);
      }
      info.snap = null;
      info.t = 0;
      info.pass = (info.pass || 0) + 1;
      info.next = now + 4000 * info.pass; /* coba lagi nanti: saat pertama mungkin masih animasi muncul */
      root.updateMatrixWorld(true);
      apply(root, world, skip);
      if (++done >= 3) break;
    }
    /* akar yang sudah dibuang dari panggung tidak perlu diawasi */
    for (let i = B.batches.length - 1; i >= 0; i--) {
      let q = B.batches[i].target;
      while (q && q !== sc) q = q.parent;
      if (!q) { dissolve(B.batches[i]); B.batches.splice(i, 1); }
    }
  }
  setInterval(scan, 450);

  /* sumber yang disembunyikan tetap harus kena sinar: tinggi tanah gunung dibaca lewat Raycaster */
  for (const k of ["intersectObject", "intersectObjects"]) {
    const f = T.Raycaster.prototype[k];
    T.Raycaster.prototype[k] = function () {
      const keep = this.layers.mask;
      this.layers.enable(HIDE);
      try { return f.apply(this, arguments); } finally { this.layers.mask = keep; }
    };
  }

  const r0 = R.render;
  R.render = function (scene, camera) {
    if (scene === sc && B.batches.length) {
      try { verify(); } catch (e) { B.err = String((e && e.stack) || e); B.batches.forEach(dissolve); B.batches.length = 0; B.off = true; }
    }
    return r0.apply(this, arguments);
  };
  B.reset = () => { B.batches.forEach(dissolve); B.batches.length = 0; B.roots = new WeakMap(); };
  B.stats = () => ({ batches: B.batches.length, sources: B.batches.reduce((a, b) => a + b.list.length, 0) });
})();
