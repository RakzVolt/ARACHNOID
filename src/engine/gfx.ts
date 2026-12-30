// @ts-nocheck
/* =====================================================================
   GRAFIS GLOBAL (lobby, dungeon, menu, arena)
   - pasca proses: bloom emisif, sinar volumetrik, color grading
   - refleksi planar (lantai basah, atau air di arena)
   - instancing prosedural: kerikil dan serpihan cahaya di sekitar pemain
   Turun otomatis kalau perangkat kewalahan.
   ===================================================================== */
(function () {
  "use strict";
  if (window.GLFX || typeof R === "undefined" || !R.__raw) return;
  const GLFX = (window.GLFX = { arena: null, stats: {} });
  const lite = () => GFX.i === 2 || QT.l >= 2;
  const half = () => QT.l >= 1;

  /* ---------- refleksi planar ---------- */
  GLFX.mirror = function (y) {
    const rt = new T.WebGLRenderTarget(4, 4), texM = new T.Matrix4(), vcam = new T.PerspectiveCamera();
    const P0 = new T.Vector3(), C0 = new T.Vector3(), L = new T.Vector3(), V = new T.Vector3(), N = new T.Vector3(0, 1, 0), plane = new T.Plane(), cp = new T.Vector4(), q = new T.Vector4(), size = new T.Vector2();
    return {
      rt, texM, y,
      render(camera, hide, scale) {
        R.getDrawingBufferSize(size);
        const w = Math.max(2, (size.x * scale) | 0), h = Math.max(2, (size.y * scale) | 0);
        if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
        camera.updateMatrixWorld();
        C0.setFromMatrixPosition(camera.matrixWorld);
        if (C0.y <= this.y) return;
        P0.set(C0.x, this.y, C0.z);
        L.set(0, 0, -1).applyQuaternion(camera.quaternion).add(C0);
        vcam.position.set(C0.x, 2 * this.y - C0.y, C0.z);
        vcam.up.set(0, 1, 0).applyQuaternion(camera.quaternion).reflect(N);
        vcam.lookAt(V.set(L.x, 2 * this.y - L.y, L.z));
        vcam.far = camera.far;
        vcam.updateMatrixWorld();
        vcam.projectionMatrix.copy(camera.projectionMatrix);
        texM.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse);
        plane.setFromNormalAndCoplanarPoint(N, P0).applyMatrix4(vcam.matrixWorldInverse);
        cp.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
        const p = vcam.projectionMatrix.elements;
        q.set((Math.sign(cp.x) + p[8]) / p[0], (Math.sign(cp.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]);
        cp.multiplyScalar(2 / cp.dot(q));
        p[2] = cp.x;
        p[6] = cp.y;
        p[10] = cp.z + 1;
        p[14] = cp.w;
        hide.forEach((o) => (o.visible = false));
        const su = R.shadowMap.needsUpdate;
        R.shadowMap.needsUpdate = false;
        const old = R.getRenderTarget();
        R.setRenderTarget(rt);
        R.clear();
        R.__raw(sc, vcam);
        R.setRenderTarget(old);
        R.shadowMap.needsUpdate = su;
        hide.forEach((o) => (o.visible = true));
      },
      dispose() { rt.dispose(); }
    };
  };

  /* lantai basah: genangan yang memantulkan dunia di sekitar pemain (lobby dan dungeon) */
  const wetM = GLFX.mirror(0.03);
  const wetU = { tRef: { value: wetM.rt.texture }, texM: { value: wetM.texM }, t: { value: 0 }, c: { value: new T.Vector2() }, k: { value: 1 } };
  const wet = new T.Mesh(new T.PlaneGeometry(70, 70).rotateX(-Math.PI / 2), new T.ShaderMaterial({
    uniforms: wetU, transparent: true, depthWrite: false,
    vertexShader: "uniform mat4 texM;varying vec4 r;varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;r=texM*q;gl_Position=projectionMatrix*viewMatrix*q;}",
    fragmentShader: "uniform sampler2D tRef;uniform float t,k;uniform vec2 c;varying vec4 r;varying vec3 w;" +
      "float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}" +
      "float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}" +
      "void main(){float m=smoothstep(.56,.72,n(w.xz*.16)*.7+n(w.xz*.47)*.3);float edge=1.-smoothstep(20.,34.,length(w.xz-c));if(m*edge<.01)discard;" +
      "vec2 uv=r.xy/r.w+(vec2(n(w.xz*1.7+t*.6),n(w.xz*1.7-t*.5))-.5)*.012;vec3 col=texture2D(tRef,uv).rgb;" +
      "vec3 v=normalize(cameraPosition-w);float f=pow(1.-max(v.y,0.),2.);gl_FragColor=vec4(col*vec3(.9,.97,1.05)+.015,m*edge*k*clamp(.34+f*.55,0.,.8));}"
  }));
  wet.renderOrder = 1;
  wet.visible = false;
  wet.name = "gx:wet";
  sc.add(wet);

  /* ---------- instancing prosedural di sekitar pemain ---------- */
  const hs = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
  const CELL = 4, SPAN = 9, COUNT = (SPAN * 2 + 1) ** 2;
  const pebbles = new T.InstancedMesh(new T.DodecahedronGeometry(1, 0), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75, flatShading: true }), COUNT);
  const motes = new T.InstancedMesh(new T.OctahedronGeometry(1, 0), new T.MeshBasicMaterial({ color: new T.Color(1.7, 1.6, 1.25), transparent: true, opacity: 0.85, depthWrite: false }), 90);
  pebbles.name = "gx:pebbles";
  motes.name = "gx:motes";
  pebbles.frustumCulled = motes.frustumCulled = false;
  pebbles.receiveShadow = true;
  sc.add(pebbles, motes);
  const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), S = new T.Vector3(), col = new T.Color();
  let key = "";
  function refill() {
    const ci = Math.round(P.x / CELL), cj = Math.round(P.z / CELL), k = ci + "," + cj;
    if (k === key) return;
    key = k;
    let n = 0;
    for (let i = ci - SPAN; i <= ci + SPAN; i++)
      for (let j = cj - SPAN; j <= cj + SPAN; j++) {
        const a = hs(i, j, 1), s = a > 0.45 ? 0.06 + hs(i, j, 2) * 0.13 : 0;
        V.set((i + hs(i, j, 3) - 0.5) * CELL, s * 0.3, (j + hs(i, j, 4) - 0.5) * CELL);
        M.compose(V, Q.setFromEuler(E.set(hs(i, j, 5) * 3, hs(i, j, 6) * 6, 0)), S.set(s, s * 0.6, s));
        pebbles.setMatrixAt(n, M);
        pebbles.setColorAt(n, col.setHSL(0.55 + hs(i, j, 7) * 0.12, 0.12, 0.34 + hs(i, j, 8) * 0.2));
        n++;
      }
    pebbles.instanceMatrix.needsUpdate = true;
    pebbles.instanceColor.needsUpdate = true;
  }
  function moveMotes(t) {
    for (let i = 0; i < 90; i++) {
      const sp = 0.25 + hs(i, 2, 0) * 0.5, w = 44;
      const bx = hs(i, 0, 1) * w + Math.sin(t * 0.3 + i) * 1.5, bz = hs(i, 1, 1) * w + Math.cos(t * 0.27 + i * 2) * 1.5;
      const x = P.x + ((((bx - P.x) % w) + w * 1.5) % w) - w / 2, z = P.z + ((((bz - P.z) % w) + w * 1.5) % w) - w / 2;
      const y = (hs(i, 3, 0) * 9 + t * sp) % 9;
      M.compose(V.set(x, y + 0.3, z), Q.identity(), S.setScalar(0.035 * Math.sin((y / 9) * Math.PI) * (0.6 + hs(i, 4, 0))));
      motes.setMatrixAt(i, M);
    }
    motes.instanceMatrix.needsUpdate = true;
  }

  /* ---------- pasca proses ---------- */
  const gl2 = R.capabilities.isWebGL2, type = gl2 ? T.HalfFloatType : T.UnsignedByteType;
  const mk = (depth) => new T.WebGLRenderTarget(4, 4, { type, depthBuffer: depth, stencilBuffer: false });
  const main = mk(true), lv = [mk(), mk(), mk()], tmp = [mk(), mk(), mk()], ray = mk();
  const cam2 = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), scene2 = new T.Scene(), quad = new T.Mesh(new T.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  scene2.add(quad);
  const VS = "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}";
  const sh = (fs, uniforms) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: "varying vec2 v;" + fs, uniforms, depthTest: false, depthWrite: false });
  const u = (v) => ({ value: v });
  const bright = sh("uniform sampler2D t;uniform float th;void main(){vec3 c=texture2D(t,v).rgb;c=(c.r>=0.&&c.g>=0.&&c.b>=0.)?min(c,vec3(1.7)):vec3(0.);float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));float k=smoothstep(th,th+.3,mx+(mx-mn)*.12);gl_FragColor=vec4(c*k,1.);}", { t: u(null), th: u(0.94) });
  const blur = sh("uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.07;gl_FragColor=vec4(c,1.);}", { t: u(null), d: u(new T.Vector2()) });
  const rays = sh("uniform sampler2D t;uniform vec2 s;void main(){vec2 st=(s-v)/22.;vec2 p=v;float w=1.;vec3 c=vec3(0.);for(int i=0;i<22;i++){p+=st;c+=texture2D(t,clamp(p,0.,1.)).rgb*w;w*=.91;}gl_FragColor=vec4(c/9.,1.);}", { t: u(null), s: u(new T.Vector2(0.8, 1.1)) });
  const comp = sh("uniform sampler2D t,b0,b1,b2,r;uniform float kb,kr,sat,con,vig,fade;uniform vec3 lo,hi,rc;void main(){vec3 c=texture2D(t,v).rgb;" +
    "c+=(texture2D(b0,v).rgb*.42+texture2D(b1,v).rgb*.34+texture2D(b2,v).rgb*.3)*kb;c+=texture2D(r,v).rgb*rc*kr;" +
    "vec3 h=max(c-.82,0.);c=min(c,vec3(.82))+.18*(1.-exp(-h*3.4));" +
    "float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,sat);c=(c-.5)*con+.5;" +
    "c+=lo*(1.-smoothstep(0.,.55,l))+hi*smoothstep(.5,1.,l);vec2 q=v-.5;c*=1.-dot(q,q)*vig;c+=fade*vec3(.55,.95,1.);gl_FragColor=vec4(c,1.);}",
    { t: u(main.texture), b0: u(lv[0].texture), b1: u(lv[1].texture), b2: u(lv[2].texture), r: u(ray.texture), kb: u(0.9), kr: u(0.25), sat: u(1.12), con: u(1.06), vig: u(0.5), fade: u(0), lo: u(new T.Vector3()), hi: u(new T.Vector3()), rc: u(new T.Vector3(1, 0.86, 0.6)) });
  const GRADE = {
    day: { kb: 0.36, kr: 0.07, sat: 1.14, con: 1.07, vig: 0.42, th: 1.14, lo: [-0.012, 0.008, 0.034], hi: [0.03, 0.012, -0.022], rc: [1, 0.86, 0.6] },
    night: { kb: 0.85, kr: 0.14, sat: 1.08, con: 1.08, vig: 0.62, th: 0.88, lo: [-0.006, 0.006, 0.045], hi: [0.0, 0.008, 0.02], rc: [0.6, 0.72, 1] },
    dungeon: { kb: 0.4, kr: 0.05, sat: 1.12, con: 1.1, vig: 0.66, th: 1.1, lo: [-0.008, 0.0, 0.03], hi: [0.028, 0.01, -0.012], rc: [0.8, 0.8, 1] },
    arena: { kb: 0.45, kr: 0.12, sat: 1.22, con: 1.14, vig: 0.4, th: 1.08, lo: [-0.02, 0.014, 0.045], hi: [0.035, 0.014, -0.028], rc: [1, 0.9, 0.66] }
  };
  const size = new T.Vector2(), sun = new T.Vector3();
  const draw = (mat, target) => { quad.material = mat; R.setRenderTarget(target); R.__raw(scene2, cam2); };
  function resize() {
    R.getDrawingBufferSize(size);
    const W = size.x, H = size.y, d0 = half() ? 4 : 2;
    if (main.width !== W || main.height !== H) main.setSize(W, H);
    lv.forEach((t, i) => {
      const w = Math.max(2, (W / d0) >> i), h = Math.max(2, (H / d0) >> i);
      if (t.width !== w || t.height !== h) { t.setSize(w, h); tmp[i].setSize(w, h); }
    });
    ray.setSize(Math.max(2, W >> 2), Math.max(2, H >> 2));
  }
  function present(camera, g, fade) {
    const U = comp.uniforms;
    for (const k of ["kb", "kr", "sat", "con", "vig"]) U[k].value = g[k];
    U.lo.value.fromArray(g.lo);
    U.hi.value.fromArray(g.hi);
    U.rc.value.fromArray(g.rc);
    U.fade.value = fade;
    bright.uniforms.t.value = main.texture;
    bright.uniforms.th.value = g.th;
    draw(bright, lv[0]);
    for (let i = 0; i < 3; i++) {
      if (i) { blur.uniforms.t.value = lv[i - 1].texture; blur.uniforms.d.value.set(0, 0); draw(blur, lv[i]); }
      blur.uniforms.t.value = lv[i].texture;
      blur.uniforms.d.value.set(1 / lv[i].width, 0);
      draw(blur, tmp[i]);
      blur.uniforms.t.value = tmp[i].texture;
      blur.uniforms.d.value.set(0, 1 / lv[i].height);
      draw(blur, lv[i]);
    }
    sun.set(0.4, 0.5, -0.75).multiplyScalar(300).add(camera.position).project(camera);
    const front = sun.z < 1;
    rays.uniforms.s.value.set(front ? Math.max(-0.1, Math.min(1.1, sun.x * 0.5 + 0.5)) : 0.8, front ? Math.max(0.6, Math.min(1.15, sun.y * 0.5 + 0.5)) : 1.1);
    rays.uniforms.t.value = lv[0].texture;
    draw(rays, ray);
    draw(comp, null);
  }

  /* ---------- kait render ---------- */
  const r0 = R.render;
  let fr = 0;
  R.render = function (scene, camera) {
    if (scene !== sc || camera !== cam || R.getRenderTarget()) return r0.apply(this, arguments);
    const A = GLFX.arena, plain = lite(), t = performance.now() / 1000;
    const inRun = !A && typeof LOBBY !== "undefined" && !LOBBY && st !== "menu";
    pebbles.visible = !A && !plain;
    motes.visible = !A && !plain;
    wet.visible = false;
    if (!A && !plain) {
      refill();
      moveMotes(t);
    }
    const day = typeof ENV !== "undefined" && ENV.day != null ? ENV.day : 1;
    const gname = A ? "arena" : inRun ? "dungeon" : day > 0.45 ? "day" : "night";
    if (window.PBR) PBR.envK.value = A ? 0.5 : inRun ? 0.2 : 0.14 + 0.26 * day;
    GLFX.stats = { grade: gname, post: !plain, mirror: false };
    const hidden = A ? A.hidden() : [];
    hidden.forEach((c) => (c.visible = false));
    try {
      if (A && A.before) A.before(camera);
      if (plain) return r0.call(this, scene, camera);
      resize();
      fr++;
      if (A) {
        if (A.mirror && !half()) { A.mirror.render(camera, A.noReflect, 0.45); GLFX.stats.mirror = true; }
      } else if (!half()) {
        wet.visible = true;
        wet.position.set(P.x, 0.03, P.z);
        wetU.c.value.set(P.x, P.z);
        wetU.t.value = t;
        wetU.k.value = inRun ? 0.8 : 1;
        if (fr % 2 === 0) wetM.render(camera, [wet, motes], 0.33);
        GLFX.stats.mirror = true;
      }
      R.setRenderTarget(main);
      R.clear();
      r0.call(this, scene, camera);
      present(camera, GRADE[gname], A ? A.fade() : 0);
    } finally {
      R.setRenderTarget(null);
      hidden.forEach((c) => (c.visible = true));
    }
  };
})();
