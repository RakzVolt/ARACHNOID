// @ts-nocheck
/* =====================================================================
   DIMENSI ARENA PVP
   - arena tidak ada di peta lobby; dibangun saat duel mulai, dibuang saat selesai
   - setiap duel punya id sendiri (dunia sendiri), pemain lain tidak melihatnya
   - dunianya dibangun oleh arenaworld.ts, efek grafis oleh gfx.ts dan pbr.ts
   ===================================================================== */
(function () {
  "use strict";
  if (window.ELY || !window.ARENA_BUILD || !window.GLFX || typeof sc === "undefined") return;
  const AX = -600, AZ = -480; /* masih di dalam batas koordinat lobby */
  const ELY = (window.ELY = { x: AX, z: AZ, R: 30, fight: 0, visible: false, atm: 0, id: null });
  ELY.spawnPoint = (side) => ({ x: AX + (side ? -1 : 1) * 19, z: AZ });
  ELY.setFight = (on) => { ELY.fight = on ? 1 : 0; };
  ELY.setOpp = (id) => { if (A) A.opp = id; };
  let A = null; /* dunia yang sedang aktif */

  function disposeTree(root) {
    const geo = new Set(), mat = new Set(), tex = new Set();
    root.traverse((o) => {
      if (o.geometry) geo.add(o.geometry);
      [].concat(o.material || []).forEach((m) => mat.add(m));
      if (o.isInstancedMesh) o.dispose();
    });
    mat.forEach((m) => {
      for (const k of ["map", "emissiveMap", "alphaMap", "normalMap"]) if (m[k]) tex.add(m[k]);
      if (m.uniforms) Object.values(m.uniforms).forEach((v) => v && v.value && v.value.isTexture && tex.add(v.value));
    });
    geo.forEach((g) => g.dispose());
    tex.forEach((t) => t.dispose());
    mat.forEach((m) => m.dispose());
  }

  /* ---------- buka dan hapus dimensi ---------- */
  const INTRO = 4.2;
  let built = 0, destroyed = 0, last = null;
  const V = new T.Vector3(), L = new T.Vector3(), pos = new T.Vector3(), look = new T.Vector3();
  ELY.open = (id) => {
    if (A && A.id === id) return;
    ELY.close();
    const t0 = performance.now();
    const root = new T.Group();
    root.name = "arena:" + id;
    root.position.set(AX, 0, AZ);
    sc.add(root);
    let seed = 2166136261;
    for (const ch of String(id)) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619);
    ELY.id = id;
    ELY.visible = true;
    ELY.atm = 1;
    A = { id, root, born: t0, big: new WeakMap(), fresh: true, far: cam.far };
    try {
      A.mirror = GFX.i === 2 ? null : GLFX.mirror(-0.6);
      A.w = ARENA_BUILD(root, seed, A.mirror);
      A.w.waterU.center.value.set(AX, 0, AZ);
      if (A.mirror) A.mirror.y = -0.6;
    } catch (e) {
      console.warn("arena", e);
    }
    cam.far = 1400;
    cam.updateProjectionMatrix();
    GLFX.arena = {
      mirror: A.mirror,
      noReflect: A.w ? [A.w.water] : [],
      hidden: lobbyOnly,
      fade: () => (A ? Math.max(0, 1 - (performance.now() - A.born) / 900) : 0),
      before: (camera) => {
        if (!A || !A.w) return;
        /* dipasang tepat sebelum render: lobby menimpa jarak kabut tiap frame */
        sc.fog.near = 115;
        sc.fog.far = 660;
        sc.fog.color.setHex(0x8fc9dc);
        sc.background.setHex(0x8fc9dc);
        A.w.sky.position.set(camera.position.x - AX, 0, camera.position.z - AZ);
        A.w.waterU.hasRef.value = A.mirror && QT.l < 1 ? 1 : 0;
      }
    };
    built++;
    last = { id, ms: Math.round(performance.now() - t0), instances: A.w ? A.w.instances : 0 };
  };
  ELY.close = () => {
    if (!A) return;
    const a = A;
    A = null;
    GLFX.arena = null;
    sc.remove(a.root);
    disposeTree(a.root);
    if (a.mirror) a.mirror.dispose();
    cam.far = a.far;
    cam.updateProjectionMatrix();
    ELY.id = null;
    ELY.visible = false;
    ELY.atm = 0;
    destroyed++;
    if (typeof LOB !== "undefined") LOB.length = 0;
    if (typeof lobKey !== "undefined") lobKey = "";
  };
  ELY.stats = () => ({ open: A ? A.id : null, built, destroyed, last, geometries: R.info.memory.geometries, textures: R.info.memory.textures, gfx: GLFX.stats });

  /* suasana dimensi: cahaya siang tetap, tidak mengikuti jam lobby */
  const _env = envTick;
  envTick = function (dt, t) {
    _env(dt, t);
    if (!A) return;
    sc.fog.color.setHex(0x8fc9dc);
    sc.background.setHex(0x8fc9dc);
    sc.fog.near = 150;
    sc.fog.far = 820;
    HL.color.setHex(0xcdeeff);
    HL.groundColor.setHex(0x3a6a72);
    HL.intensity = 0.5;
    dl.color.setHex(0xfff0cf);
    dl.intensity = 0.86;
    try {
      if (A.w) A.w.tick(t);
    } catch (e) {
      console.warn("arena tick", e);
    }
  };

  /* kamera arena: rendah dan lebar supaya langit, gunung, dan pohon raksasa terlihat */
  window.ARCAM = (dt) => {
    if (!A) return;
    const age = (performance.now() - A.born) / 1000;
    const k = Math.min(1, age / INTRO), e = k * k * (3 - 2 * k);
    let tx = P.x, tz = P.z;
    const o = typeof PEERS !== "undefined" && A.opp ? PEERS.get(A.opp) : null;
    if (o && o.g) { tx += (o.g.position.x - P.x) * 0.3; tz += (o.g.position.z - P.z) * 0.3; }
    const dist = Math.max(16, Math.min(70, CD * 1.3)) * (innerWidth < innerHeight ? 1.15 : 1);
    const d = 118 + (dist - 118) * e, pitch = 0.44 + (0.33 - 0.44) * e, yaw = CY + (1 - e) * 0.85;
    V.set(tx + Math.sin(yaw) * Math.cos(pitch) * d, 2 + Math.sin(pitch) * d, tz + Math.cos(yaw) * Math.cos(pitch) * d);
    const ahead = 9 + (1 - e) * 40;
    L.set(tx - Math.sin(yaw) * ahead, 10.5 + (1 - e) * 9, tz - Math.cos(yaw) * ahead);
    if (A.fresh) { pos.copy(V); look.copy(L); A.fresh = false; }
    const s = k < 1 ? 1 : 1 - Math.pow(0.0006, dt);
    pos.lerp(V, s);
    look.lerp(L, s);
    cam.position.copy(pos);
    if (typeof shake !== "undefined" && shake > 0 && !RM) {
      cam.position.x += (Math.random() - 0.5) * shake;
      cam.position.y += (Math.random() - 0.5) * shake;
    }
    cam.lookAt(look);
    cam.updateMatrixWorld();
  };

  /* medan, sungai, dan arus lobby tidak berlaku di dimensi ini */
  const _gy = gY2, _wet = wet;
  gY2 = function () {
    return A ? 0 : _gy.apply(this, arguments);
  };
  wet = function () {
    return A ? null : _wet.apply(this, arguments);
  };
  /* penghalang tabrakan lobby tidak berlaku di dimensi ini */
  const _ls = lobbyStream;
  lobbyStream = function (max) {
    if (!A) return _ls(max);
    LOB.length = 0;
  };

  /* apa pun milik lobby tidak digambar selama duel */
  const box = new T.Box3(), ext = new T.Vector3();
  function lobbyOnly() {
    const out = [];
    for (const c of sc.children) {
      if (!c.visible || c === A.root || c.isLight) continue;
      let big = A.big.get(c);
      if (big === undefined) {
        big = false;
        if (c.isGroup || c.isMesh || c.isPoints) {
          box.setFromObject(c);
          big = !box.isEmpty() && box.getSize(ext).x > 90;
        }
        A.big.set(c, big);
      }
      const p = c.position;
      if (big || c === SKY || (typeof LW !== "undefined" && c === LW) || (typeof ENV !== "undefined" && c === ENV.g) || ((p.x || p.z) && Math.hypot(p.x - AX, p.z - AZ) > 130)) out.push(c);
    }
    return out;
  }
})();
