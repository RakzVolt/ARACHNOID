// @ts-nocheck
/* =====================================================================
   ELYSIUM v2: arena PVP meniru video "Elysium Temple".
   - panggung gelap bertingkat dengan cincin putih, garis bidik, bintang emas
   - danau toska dangkal berkilau, batu-batu besar, busa
   - pohon bonsai berbatang meliuk dengan kanopi datar berlapis
   - pilar batu berlumut dengan gerbang candi, api biru, air terjun
   - reruntuhan kuil bertangga, tiang beralur, menara karst berkabut
   - langit biru berawan lukisan, sinar matahari hangat, kabut toska
   Semua geometri dan tekstur dibuat sendiri (canvas + THREE).
   ===================================================================== */
(function() {
  "use strict";
  if (window.ELY || typeof SITES === "undefined" || typeof LW === "undefined") return;
  const AX = -240,
    AZ = -100,
    R_DISC = 21,
    SITE_R = 100;
  const ELY = (window.ELY = {
    x: AX,
    z: AZ,
    R: 19,
    fight: 0,
    visible: false,
    atm: 0
  });
  const LOW = typeof GFX !== "undefined" && (GFX.half || GFX.slow);
  /* ---------- util ---------- */
  const mulberry = (a) => () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rnd = mulberry(20260121);
  const R = (a, b) => a + rnd() * (b - a);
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
  const lerpC = (a, b, t) => [a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t];
  const mkCv = (w, h, f) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    f(c.getContext("2d"), w, h);
    return c;
  };
  const tex = (c, rep) => {
    const t = new T.CanvasTexture(c);
    t.anisotropy = 4;
    if (rep) t.wrapS = t.wrapT = T.RepeatWrapping;
    return t;
  };
  const G = new T.Group();
  G.position.set(AX, 0, AZ);
  const OB = [];
  const ob = (x, z, r) => OB.push([x, z, r]);
  const polar = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
  const angD = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  const lakeR = (a) => 78 + 9 * Math.sin(a * 3 + 1) + 6 * Math.sin(a * 5 + 2) + 4 * Math.sin(a * 9);

  /* ---------- pembangun geometri gabungan dengan warna per titik ---------- */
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
  Builder.prototype.tri = function(a, b, c, col) {
    const n = new T.Vector3().subVectors(b, a).cross(new T.Vector3().subVectors(c, a)).normalize();
    [a, b, c].forEach((v) => {
      this.p.push(v.x, v.y, v.z);
      this.n.push(n.x, n.y, n.z);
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
  const VM = (o) => new T.MeshLambertMaterial(Object.assign({
    vertexColors: true
  }, o || {}));
  const tubeAdd = (B, pts, r0, r1, colf, radial = 7, seg = 12, flare = 0) => {
    const path = new T.CatmullRomCurve3(pts),
      fr = path.computeFrenetFrames(seg, false),
      rings = [];
    for (let i = 0; i <= seg; i++) {
      const t = i / seg,
        P = path.getPointAt(t),
        row = [];
      let rad = r0 + (r1 - r0) * Math.pow(t, 0.8);
      if (flare && t < 0.14) rad *= 1 + flare * (0.14 - t) * 7;
      for (let j = 0; j <= radial; j++) {
        const a = (j / radial) * 6.2832,
          d = new T.Vector3().copy(fr.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i], Math.sin(a));
        row.push({
          p: new T.Vector3().copy(P).addScaledVector(d, rad),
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
        ].forEach(([x, y, z]) => {
          [x, y, z].forEach((q) => {
            B.p.push(q.p.x, q.p.y, q.p.z);
            B.n.push(q.d.x, q.d.y, q.d.z);
            const cc = colf(q.p, q.d, q.t);
            B.c.push(cc[0], cc[1], cc[2]);
          });
        });
      }
  };

  /* =================================================================
     TEKSTUR PANGGUNG
     ================================================================= */
  const glint = (x, cx, cy, s) => {
    x.beginPath();
    x.moveTo(cx, cy - s);
    x.quadraticCurveTo(cx, cy, cx + s, cy);
    x.quadraticCurveTo(cx, cy, cx, cy + s);
    x.quadraticCurveTo(cx, cy, cx - s, cy);
    x.quadraticCurveTo(cx, cy, cx, cy - s);
    x.fill();
  };
  const star = (x, cx, cy, n, r1, r2, rot) => {
    x.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = rot + (i * Math.PI) / n,
        r = i % 2 ? r2 : r1;
      i ? x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : x.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    x.closePath();
  };
  const discTex = tex(mkCv(1536, 1536, (x, n) => {
    const c = n / 2,
      u = n / 2;
    /* batu hitam kebiruan */
    const g = x.createRadialGradient(c, c, 0, c, c, c);
    g.addColorStop(0, "#222a36");
    g.addColorStop(0.6, "#171d27");
    g.addColorStop(1, "#10151d");
    x.fillStyle = g;
    x.fillRect(0, 0, n, n);
    for (let k = 0; k < 2600; k++) {
      x.fillStyle = `rgba(${rnd() < 0.5 ? "70,90,115" : "0,0,0"},${0.04 + rnd() * 0.07})`;
      x.beginPath();
      x.arc(rnd() * n, rnd() * n, 2 + rnd() * 9, 0, 6.2832);
      x.fill();
    }
    x.translate(c, c);
    x.strokeStyle = "rgba(240,247,255,.95)";
    x.fillStyle = "rgba(240,247,255,.95)";
    x.lineCap = "butt";
    const ring = (r, w, a) => {
      x.globalAlpha = a || 1;
      x.lineWidth = w;
      x.beginPath();
      x.arc(0, 0, r * u, 0, 6.2832);
      x.stroke();
      x.globalAlpha = 1;
    };
    const dashed = (r, w, d, gp) => {
      x.setLineDash([d, gp]);
      ring(r, w);
      x.setLineDash([]);
    };
    const ticks = (r, len, cnt, w, inward) => {
      x.lineWidth = w;
      for (let k = 0; k < cnt; k++) {
        const a = (k / cnt) * 6.2832;
        x.beginPath();
        x.moveTo(Math.cos(a) * r * u, Math.sin(a) * r * u);
        x.lineTo(Math.cos(a) * (r + (inward ? -len : len)) * u, Math.sin(a) * (r + (inward ? -len : len)) * u);
        x.stroke();
      }
    };
    ring(0.985, 4);
    ring(0.955, 9);
    ticks(0.955, 0.022, 120, 2, 0);
    ring(0.9, 3);
    dashed(0.86, 6, 34, 18);
    ring(0.8, 3);
    ring(0.775, 3);
    ticks(0.775, 0.028, 72, 3, 1);
    ring(0.7, 8);
    ring(0.66, 3);
    dashed(0.62, 4, 14, 14);
    ring(0.55, 3);
    ring(0.535, 3);
    ring(0.5, 9);
    ticks(0.5, 0.03, 96, 2, 1);
    dashed(0.44, 5, 30, 14);
    ring(0.385, 3);
    ring(0.37, 3);
    ring(0.34, 8);
    ticks(0.34, 0.02, 48, 3, 0);
    ring(0.285, 3);
    dashed(0.26, 4, 10, 10);
    /* garis bidik */
    x.lineWidth = 5;
    [0, 1, 2, 3].forEach((k) => {
      x.save();
      x.rotate((k * Math.PI) / 2);
      x.beginPath();
      x.moveTo(0.25 * u, 0);
      x.lineTo(0.99 * u, 0);
      x.stroke();
      [0.985, 0.7, 0.5, 0.34].forEach((r, i) => glint(x, r * u, 0, (i == 0 ? 0.05 : 0.03) * u));
      [0.62, 0.44].forEach((r) => glint(x, r * u, 0, 0.018 * u));
      x.restore();
    });
    /* garis diagonal tipis */
    x.lineWidth = 2;
    x.globalAlpha = 0.55;
    [0.785, 2.356, 3.927, 5.498].forEach((a) => {
      x.beginPath();
      x.moveTo(Math.cos(a) * 0.3 * u, Math.sin(a) * 0.3 * u);
      x.lineTo(Math.cos(a) * 0.9 * u, Math.sin(a) * 0.9 * u);
      x.stroke();
    });
    x.globalAlpha = 1;
    /* bintang emas di pusat */
    const gg = x.createRadialGradient(0, 0, 0, 0, 0, 0.26 * u);
    gg.addColorStop(0, "rgba(255,226,120,.55)");
    gg.addColorStop(1, "rgba(255,200,60,0)");
    x.fillStyle = gg;
    x.beginPath();
    x.arc(0, 0, 0.26 * u, 0, 6.2832);
    x.fill();
    x.strokeStyle = "#f4f7ff";
    x.lineWidth = 4;
    ring(0.235, 4);
    ring(0.215, 3);
    ticks(0.215, 0.018, 36, 3, 1);
    const sg = x.createLinearGradient(0, -0.2 * u, 0, 0.2 * u);
    sg.addColorStop(0, "#fff08a");
    sg.addColorStop(0.5, "#ffd23a");
    sg.addColorStop(1, "#d99a14");
    x.fillStyle = sg;
    x.strokeStyle = "#7a4c06";
    x.lineWidth = 4;
    star(x, 0, 0, 12, 0.2 * u, 0.115 * u, -Math.PI / 2);
    x.fill();
    x.stroke();
    x.fillStyle = "#fff6c0";
    x.strokeStyle = "#b9780c";
    x.lineWidth = 3;
    star(x, 0, 0, 12, 0.11 * u, 0.065 * u, -Math.PI / 2 + Math.PI / 12);
    x.fill();
    x.stroke();
    x.fillStyle = "#1a2230";
    x.strokeStyle = "#f4c030";
    x.lineWidth = 4;
    x.beginPath();
    x.arc(0, 0, 0.05 * u, 0, 6.2832);
    x.fill();
    x.stroke();
    x.fillStyle = "#ffe27a";
    x.beginPath();
    x.arc(0, 0, 0.022 * u, 0, 6.2832);
    x.fill();
  }));
  const glowTex = tex(mkCv(512, 512, (x, n) => {
    x.translate(n / 2, n / 2);
    const u = n / 2;
    const gg = x.createRadialGradient(0, 0, 0, 0, 0, 0.3 * u);
    gg.addColorStop(0, "rgba(255,220,110,.85)");
    gg.addColorStop(1, "rgba(255,200,60,0)");
    x.fillStyle = gg;
    x.beginPath();
    x.arc(0, 0, 0.3 * u, 0, 6.2832);
    x.fill();
    x.strokeStyle = "rgba(255,246,200,.8)";
    x.lineWidth = 3;
    [0.5, 0.7, 0.9].forEach((r) => {
      x.beginPath();
      x.arc(0, 0, r * u, 0, 6.2832);
      x.stroke();
    });
    x.fillStyle = "rgba(255,246,200,.9)";
    [0, 1, 2, 3].forEach((k) => {
      x.save();
      x.rotate((k * Math.PI) / 2);
      glint(x, 0.9 * u, 0, 0.07 * u);
      x.restore();
    });
  }));
  const flagTex = tex(mkCv(512, 512, (x, n) => {
    const c = n / 2;
    x.fillStyle = "#6b7684";
    x.fillRect(0, 0, n, n);
    /* petak batu berlapis cincin dan sektor */
    const rings = 12;
    for (let i = 0; i < rings; i++) {
      const r0 = (i / rings) * c * 1.42,
        r1 = ((i + 1) / rings) * c * 1.42,
        cnt = 8 + i * 4;
      for (let j = 0; j < cnt; j++) {
        const a0 = (j / cnt) * 6.2832 + i * 0.1,
          a1 = ((j + 1) / cnt) * 6.2832 + i * 0.1,
          l = 52 + rnd() * 16;
        x.fillStyle = `hsl(212,${12 + rnd() * 6}%,${l}%)`;
        x.beginPath();
        x.arc(c, c, r1, a0, a1);
        x.arc(c, c, r0, a1, a0, true);
        x.closePath();
        x.fill();
        x.strokeStyle = "rgba(24,32,44,.75)";
        x.lineWidth = 2;
        x.stroke();
      }
    }
    for (let k = 0; k < 600; k++) {
      x.fillStyle = `rgba(${rnd() < 0.5 ? "230,245,255" : "10,20,30"},${0.03 + rnd() * 0.05})`;
      x.beginPath();
      x.arc(rnd() * n, rnd() * n, 1 + rnd() * 4, 0, 6.2832);
      x.fill();
    }
  }));
  const brickTex = tex(mkCv(512, 256, (x, w, h) => {
    x.fillStyle = "#2c3541";
    x.fillRect(0, 0, w, h);
    const rows = 4,
      bh = h / rows;
    for (let r = 0; r < rows; r++) {
      const cnt = 8,
        bw = w / cnt,
        off = r % 2 ? bw / 2 : 0;
      for (let k = -1; k < cnt; k++) {
        const l = 38 + rnd() * 14;
        x.fillStyle = `hsl(${208 + rnd() * 8},${14 + rnd() * 8}%,${l}%)`;
        x.fillRect(k * bw + off + 2, r * bh + 2, bw - 4, bh - 4);
        x.fillStyle = "rgba(255,255,255,.08)";
        x.fillRect(k * bw + off + 2, r * bh + 2, bw - 4, 3);
        x.fillStyle = "rgba(0,0,0,.18)";
        x.fillRect(k * bw + off + 2, r * bh + bh - 7, bw - 4, 5);
      }
    }
    for (let k = 0; k < 90; k++) {
      x.fillStyle = `rgba(80,170,70,${0.08 + rnd() * 0.18})`;
      x.beginPath();
      x.arc(rnd() * w, h * (0.6 + rnd() * 0.4), 2 + rnd() * 9, 0, 6.2832);
      x.fill();
    }
  }), 1);
  brickTex.repeat.set(22, 1);
  const fluteTex = tex(mkCv(256, 128, (x, w, h) => {
    x.fillStyle = "#8f9ba3";
    x.fillRect(0, 0, w, h);
    for (let k = 0; k < 16; k++) {
      const g = x.createLinearGradient((k * w) / 16, 0, ((k + 1) * w) / 16, 0);
      g.addColorStop(0, "rgba(20,30,40,.4)");
      g.addColorStop(0.35, "rgba(255,255,255,.14)");
      g.addColorStop(1, "rgba(20,30,40,.05)");
      x.fillStyle = g;
      x.fillRect((k * w) / 16, 0, w / 16, h);
    }
    for (let k = 0; k < 60; k++) {
      x.fillStyle = `rgba(70,160,70,${0.1 + rnd() * 0.2})`;
      x.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 6, 4 + rnd() * 20);
    }
  }), 1);

  /* =================================================================
     PANGGUNG BERTINGKAT
     ================================================================= */
  const flagM = new T.MeshLambertMaterial({
    map: flagTex
  });
  const brickM = new T.MeshLambertMaterial({
    map: brickTex
  });
  const darkM = new T.MeshLambertMaterial({
    color: 0x232c38
  });
  const brickIn = brickM.clone();
  brickIn.side = T.BackSide;
  const LV_ = [
    [21.8, 24.6, 0.5, 0.14],
    [24.6, 27.6, 0.9, 0.5],
    [27.6, 31.0, 1.3, 0.9]
  ];
  LV_.forEach(([ri, ro, yt, yl]) => {
    const top = new T.Mesh(new T.RingGeometry(ri - 0.02, ro, 96, 1).rotateX(-Math.PI / 2), flagM);
    top.position.y = yt;
    top.receiveShadow = true;
    G.add(top);
    const inw = new T.Mesh(new T.CylinderGeometry(ri, ri, yt - yl, 96, 1, true), brickIn);
    inw.position.y = (yt + yl) / 2;
    G.add(inw);
  });
  const outw = new T.Mesh(new T.CylinderGeometry(31, 31.3, 1.9, 96, 1, true), brickM);
  outw.position.y = 0.35;
  G.add(outw);
/* cekungan: lantai gelap lebih rendah dari cincin dalam */
  const disc = new T.Mesh(new T.CircleGeometry(R_DISC + 0.8, 96).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({
    map: discTex,
    emissive: 0x0b1018,
    emissiveMap: null
  }));
  disc.position.y = 0.14;
  disc.receiveShadow = true;
  G.add(disc);
  const glowM = new T.MeshBasicMaterial({
    map: glowTex,
    transparent: true,
    opacity: 0.6,
    blending: T.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const glow = new T.Mesh(new T.PlaneGeometry(R_DISC * 2, R_DISC * 2).rotateX(-Math.PI / 2), glowM);
  glow.position.y = 0.17;
  glow.renderOrder = 3;
  G.add(glow);
  /* tangga kecil: tidak bisa dilewati, hanya hiasan */
  const steps = new Builder();
  /* bingkai ujung tiap tingkat: balok batu menonjol sebagai penahan */
  for (let k = 0; k < 32; k++) {
    const a = (k / 32) * 6.2832,
      r = 31.0;
    const m = new T.Matrix4().compose(new T.Vector3(Math.cos(a) * r, 0.78, Math.sin(a) * r), new T.Quaternion().setFromEuler(new T.Euler(0, -a, 0)), new T.Vector3(1.4, 1.5, 3.1));
    steps.add(new T.BoxGeometry(1, 1, 1), m, (v, n) => {
      const c = C(0x56606d);
      return lerpC(c, C(0x7f8a96), n.y > 0.5 ? 0.6 : 0);
    });
  }
  /* kolom pembatas lingkaran dalam: collision */
  {
    const wallR = 27,
      cnt = Math.round((6.2832 * wallR) / 6);
    for (let i = 0; i < cnt; i++) {
      const a = (i / cnt) * 6.2832;
      ob(Math.cos(a) * wallR, Math.sin(a) * wallR, 5.4);
    }
  }
  const stepM = new T.Mesh(steps.build(), VM());
  G.add(stepM);

  /* busa di dasar panggung */
  const foamTex = tex(mkCv(256, 256, (x, n) => {
    const g = x.createRadialGradient(n / 2, n / 2, n * 0.34, n / 2, n / 2, n / 2);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.5, "rgba(255,255,255,.85)");
    g.addColorStop(0.75, "rgba(220,255,255,.35)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, n, n);
    for (let k = 0; k < 400; k++) {
      x.fillStyle = `rgba(255,255,255,${0.2 + rnd() * 0.4})`;
      const a = rnd() * 6.2832,
        r = n * (0.34 + rnd() * 0.14);
      x.beginPath();
      x.arc(n / 2 + Math.cos(a) * r, n / 2 + Math.sin(a) * r, 1 + rnd() * 3, 0, 6.2832);
      x.fill();
    }
  }));
  const baseFoam = new T.Mesh(new T.PlaneGeometry(76, 76).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({
    map: foamTex,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
    fog: false
  }));
  baseFoam.position.y = 0.12;
  baseFoam.renderOrder = 2;
  G.add(baseFoam);

  /* =================================================================
     AIR TOSKA
     ================================================================= */
  const FOGU = {
    c: {
      value: new T.Color(0xaee3ee)
    },
    r: {
      value: new T.Vector2(20, 300)
    }
  };
  const waterU = {
    t: {
      value: 0
    },
    fogC: FOGU.c,
    fogR: FOGU.r
  };
  const waterMat = new T.ShaderMaterial({
    uniforms: waterU,
    transparent: true,
    depthWrite: false,
    vertexShader: "varying vec2 vP; varying vec3 vW; void main(){ vP=position.xz; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",
    fragmentShader: `uniform float t; uniform vec3 fogC; uniform vec2 fogR; varying vec2 vP; varying vec3 vW;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){
        float r=length(vP), a=atan(vP.y,vP.x);
        float sr=78.+9.*sin(a*3.+1.)+6.*sin(a*5.+2.)+4.*sin(a*9.);
        float edge=smoothstep(sr+1.5,sr-5.,r);
        vec2 q=vP*.55;
        float w1=n(q*1.3+vec2(t*.22,t*.16)), w2=n(q*3.1-vec2(t*.3,-t*.2)), w3=n(q*7.+vec2(t*.5,t*.35));
        float hh=w1*.45+w2*.33+w3*.22;
        vec3 deep=vec3(.03,.36,.62), mid=vec3(.08,.68,.82), lite=vec3(.42,.92,.95);
        vec3 c=mix(mid,lite,smoothstep(.32,.78,hh));
        float dp=smoothstep(.38,.78,n(vP*.06+vec2(3.,7.)));
        c=mix(c,deep,dp*.6);
        float sp=smoothstep(.82,.93,n(vP*2.3+vec2(t*.6,-t*.4))*.55+n(vP*5.3-vec2(t*.9,0.))*.5);
        c+=vec3(.9,1.,1.)*sp*.65;
        float ln=smoothstep(.88,.98,sin((vP.x*.9+vP.y*.55)*1.25+hh*7.+t*1.7)*.5+.5);
        c+=ln*vec3(.1,.16,.16);
        float fo=smoothstep(3.,.2,sr-r)*(.45+.55*n(vP*1.6+t*.5));
        c=mix(c,vec3(.93,1.,1.),clamp(fo,0.,1.)*.75);
        float d=length(vW-cameraPosition);
        c=mix(c,fogC,smoothstep(fogR.x,fogR.y,d)*.92);
        gl_FragColor=vec4(c,.97*edge);
      }`
  });
  const water = new T.Mesh(new T.CircleGeometry(100, 96).rotateX(-Math.PI / 2), waterMat);
  water.position.y = 0.09;
  water.renderOrder = 1;
  G.add(water);

  /* tanah hijau subur di luar danau */
  const turfTex = tex(mkCv(512, 512, (x, n) => {
    x.fillStyle = "#4eb552";
    x.fillRect(0, 0, n, n);
    for (let k = 0; k < 2200; k++) {
      const l = 30 + rnd() * 34;
      x.fillStyle = `hsla(${100 + rnd() * 40},${55 + rnd() * 25}%,${l}%,${0.18 + rnd() * 0.3})`;
      x.beginPath();
      x.arc(rnd() * n, rnd() * n, 3 + rnd() * 14, 0, 6.2832);
      x.fill();
    }
  }), 1);
  turfTex.repeat.set(26, 26);
  const turfM = new T.MeshLambertMaterial({
    map: turfTex,
    transparent: true,
    depthWrite: false
  });
  /* alfa memudar di tepi */
  turfM.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("void main() {", "varying vec3 vL; void main() { vL=position;");
    sh.fragmentShader = sh.fragmentShader.replace("void main() {", "varying vec3 vL;\nvoid main() {").replace("#include <dithering_fragment>", "gl_FragColor.a *= smoothstep(185., 120., length(vL.xz));\n#include <dithering_fragment>");
  };
  const turf = new T.Mesh(new T.CircleGeometry(190, 64).rotateX(-Math.PI / 2), turfM);
  turf.position.y = 0.06;
  turf.receiveShadow = true;
  G.add(turf);

  /* =================================================================
     BATU BESAR (instancing)
     ================================================================= */
  function rockGeo(seed, moss) {
    const g = new T.IcosahedronGeometry(1, 2),
      P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i),
        y = P.getY(i),
        z = P.getZ(i);
      const n = vnoise(x * 2.2 + seed, z * 2.2 + y * 1.3) * 0.5 + vnoise(x * 5 + seed, y * 5 + z * 3) * 0.22;
      const k = 0.78 + n * 0.55;
      P.setXYZ(i, x * k, y * k * (y < 0 ? 0.5 : 0.78), z * k);
    }
    g.computeVertexNormals();
    const B = new Builder();
    B.add(g, new T.Matrix4(), (v, n) => {
      const base = C(0x3b4a5e),
        top = C(0x7487a0);
      let c = lerpC(base, top, clamp(n.y * 0.6 + 0.35 + (hash(v.x * 9, v.z * 9) - 0.5) * 0.18, 0, 1));
      if (moss && n.y > 0.55 && v.y > 0.1) c = lerpC(C(c[0] * 0 + 0x2e8a40), C(0x6ccc4a), clamp((n.y - 0.55) * 2.2, 0, 1));
      return c;
    });
    return B.build();
  }
  const ROCKS = [],
    MROCKS = [];
  const addRock = (x, z, s, moss, y) => {
    const o = {
      x,
      z,
      s,
      y: y == null ? 0.05 : y,
      ry: R(0, 6.28),
      sq: R(0.8, 1.35)
    };
    (moss ? MROCKS : ROCKS).push(o);
    if (s > 2.2) ob(x, z, s * 0.8);
  };
  /* tumpukan besar di sisi depan panggung, seperti di video */
  [
    [-2.4, 33.5, 5.2],
    [-2.1, 37.6, 4.2],
    [-1.8, 30.8, 3.6],
    [-2.7, 36.6, 3.2],
    [-1.5, 40.5, 3.4],
    [-3.2, 32.2, 2.8],
    [-1.2, 34.8, 2.6]
  ].forEach(([a, r, s]) => {
    const [x, z] = polar(a, r);
    addRock(x, z, s, 0, -0.3);
  });
  [
    [1.05, 32.5, 4.4],
    [0.7, 33.6, 3.0],
    [1.4, 35.5, 3.6]
  ].forEach(([a, r, s]) => {
    const [x, z] = polar(a, r);
    addRock(x, z, s, 0, -0.3);
  });
  /* batu kecil di air */
  for (let k = 0; k < 70; k++) {
    const a = R(0, 6.28),
      r = R(34, 72);
    const [x, z] = polar(a, r);
    addRock(x, z, R(0.35, 1.6), rnd() < 0.25, -0.15);
  }
  /* batu bertepi di tepi danau */
  for (let k = 0; k < 40; k++) {
    const a = (k / 40) * 6.28 + R(-0.1, 0.1),
      r = lakeR(a) - R(0, 6);
    const [x, z] = polar(a, r);
    addRock(x, z, R(1.5, 5.5), rnd() < 0.5, -0.4);
  }
  const rockM = VM(),
    mrockM = VM();
  const buildInst = (geoList, items, mat, castShadow) => {
    const per = geoList.length,
      out = [];
    geoList.forEach((geo, gi) => {
      const list = items.filter((_, i) => i % per == gi);
      if (!list.length) return;
      const im = new T.InstancedMesh(geo, mat, list.length),
        m = new T.Matrix4(),
        q = new T.Quaternion(),
        e = new T.Euler(),
        s = new T.Vector3(),
        p = new T.Vector3();
      list.forEach((o, i) => {
        e.set(0, o.ry, 0);
        q.setFromEuler(e);
        m.compose(p.set(o.x, o.y, o.z), q, s.set(o.s * o.sq, o.s, o.s / o.sq));
        im.setMatrixAt(i, m);
      });
      im.instanceMatrix.needsUpdate = true;
      im.castShadow = !!castShadow;
      im.receiveShadow = true;
      im.frustumCulled = false;
      G.add(im);
      out.push(im);
    });
    return out;
  };

  /* =================================================================
     BLOK BATU (tiang, gerbang, kuil bertingkat)
     ================================================================= */
  const blocks = [];
  const STONE = [0x8b9ba4, 0x93a3ab, 0x7f909b, 0x9aa9b0];
  const MOSS = [0x4fb248, 0x66c44c, 0x3d9e4a];
  function Frame(x, y, z, yaw, s) {
    this.x = x;
    this.y = y;
    this.z = z;
    this.yaw = yaw;
    this.s = s || 1;
  }
  Frame.prototype.box = function(lx, ly, lz, sx, sy, sz, col, ry) {
    const c = Math.cos(this.yaw),
      sn = Math.sin(this.yaw);
    const s = this.s;
    blocks.push({
      x: this.x + (lx * c + lz * sn) * s,
      y: this.y + ly * s,
      z: this.z + (-lx * sn + lz * c) * s,
      sx: sx * s,
      sy: sy * s,
      sz: sz * s,
      ry: this.yaw + (ry || 0),
      col: col == null ? STONE[(rnd() * 4) | 0] : col
    });
  };
  Frame.prototype.moss = function(lx, ly, lz, sx, sz) {
    this.box(lx, ly, lz, sx, 0.18, sz, MOSS[(rnd() * 3) | 0]);
  };
  /* gerbang candi bentar: dua menara bertingkat berhias */
  function gate(f, gap) {
    const g2 = gap / 2;
    [-1, 1].forEach((sd) => {
      const widths = [3.2, 2.8, 2.5, 2.2, 1.9, 1.6, 1.3],
        hs = [1.2, 1.1, 1.0, 0.95, 0.9, 0.85, 0.8];
      let y = 0;
      widths.forEach((w, i) => {
        const cx = sd * (g2 + w / 2);
        f.box(cx, y + hs[i] / 2, 0, w, hs[i], 2.6 - i * 0.12, i % 2 ? 0x8797a1 : STONE[(rnd() * 4) | 0]);
        f.box(cx - sd * w * 0.05, y + hs[i] + 0.06, 0, w * 1.06, 0.14, 2.8 - i * 0.12, 0x56636e);
        /* hiasan ukiran */
        f.box(cx + sd * w * 0.18, y + hs[i] * 0.52, 1.32 - i * 0.05, w * 0.34, hs[i] * 0.52, 0.12, 0x5e6c77);
        f.box(cx - sd * w * 0.22, y + hs[i] * 0.52, 1.32 - i * 0.05, w * 0.18, hs[i] * 0.6, 0.12, 0x6f7e89);
        if (i == 2 || i == 4) f.moss(cx + sd * w * 0.1, y + hs[i] + 0.2, 0, w * 0.8, 2.2);
        y += hs[i] + 0.14;
      });
      const cx = sd * (g2 + 0.65);
      f.box(cx, y + 0.55, 0, 0.8, 1.1, 0.9, 0x7f909b);
      f.box(cx, y + 1.35, 0, 0.5, 0.6, 0.6, 0x56636e);
      f.box(cx, y + 1.85, 0, 0.26, 0.5, 0.3, 0x93a3ab);
      f.box(sd * (g2 + 0.35), 0.35, 0, 0.7, 0.7, 2.9, 0x6a7883);
    });
    /* ambang bawah */
    f.box(0, 0.12, 0, gap + 0.4, 0.24, 2.7, 0x7f909b);
  }
  /* kuil berundak dengan tangga dan sanggar atas */
  function temple(f, tiersN) {
    let w = 11,
      y = 0;
    for (let i = 0; i < tiersN; i++) {
      const h = 1.5;
      f.box(0, y + h / 2, 0, w, h, w, STONE[i % 4]);
      f.box(0, y + h + 0.05, 0, w + 0.5, 0.18, w + 0.5, 0x56636e);
      f.moss(R(-1, 1), y + h + 0.2, R(-1, 1), w * 0.7, w * 0.7);
      y += h + 0.15;
      w -= 2.2;
    }
    /* tangga */
    for (let i = 0; i < 9; i++) f.box(0, i * 0.36 + 0.18, 5.5 + 1.4 - i * 0.33 + 0.4, 3.2 - i * 0.04, 0.36, 0.7, 0x93a3ab);
    /* sanggar bertingkat */
    const sw = [3.2, 2.7, 2.2, 1.7],
      sh = [1.8, 0.7, 0.6, 0.6];
    let yy = y;
    sw.forEach((q, i) => {
      f.box(0, yy + sh[i] / 2, 0, q, sh[i], q, i % 2 ? 0x56636e : 0x8b9ba4);
      yy += sh[i];
    });
    f.box(0, yy + 0.5, 0, 0.35, 1.0, 0.35, 0x93a3ab);
    [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => f.box(sx * 5.3, 0.8, sz * 5.3, 1.1, 1.6, 1.1, 0x7f909b)));
  }
  /* tiang beralur berlumut */
  const COLS = [];
  const addCol = (x, z, h, broken, y) => {
    COLS.push({
      x,
      z,
      h,
      y: y || 0,
      r: R(0.7, 1.05)
    });
    ob(x, z, 1.1);
    if (!broken) blocks.push({
      x,
      y: (y || 0) + h + 0.2,
      z,
      sx: 2.5,
      sy: 0.5,
      sz: 2.5,
      ry: R(0, 3),
      col: 0x93a3ab
    });
    else {
      blocks.push({
        x,
        y: (y || 0) + h + 0.12,
        z,
        sx: 1.9,
        sy: 0.26,
        sz: 1.9,
        ry: R(0, 3),
        col: MOSS[(rnd() * 3) | 0]
      });
    }
    blocks.push({
      x,
      y: (y || 0) + 0.3,
      z,
      sx: 2.4,
      sy: 0.6,
      sz: 2.4,
      ry: 0,
      col: 0x6a7883
    });
  };

  /* =================================================================
     MENARA KARST RUNCING
     ================================================================= */
  function spireGeo(rad, h, seed, hue) {
    const g = new T.CylinderGeometry(rad * 0.04, rad, h, 9, 10, false),
      P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const y = P.getY(i),
        u = (y + h / 2) / h,
        a = Math.atan2(P.getZ(i), P.getX(i));
      const rid = 0.78 + 0.45 * vnoise(a * 2.2 + seed, y * 0.07 + seed) + 0.22 * Math.sin(a * 5 + seed * 3) * (1 - u);
      const bulge = 1 + 0.18 * Math.sin(u * 9 + seed) * (1 - u);
      P.setX(i, P.getX(i) * rid * bulge);
      P.setZ(i, P.getZ(i) * rid * bulge);
      P.setY(i, y + (vnoise(a * 3 + seed, u * 6) - 0.5) * 3.5 * (1 - u));
    }
    g.computeVertexNormals();
    const B = new Builder();
    B.add(g, new T.Matrix4().makeTranslation(0, h / 2, 0), (v, n) => {
      const u = clamp(v.y / h, 0, 1);
      const rock = lerpC(C(0x627a92), C(0xc4d8e8), sm(0.2, 1, u));
      const lit = clamp(n.y * 0.4 + 0.55 + n.x * 0.15, 0.55, 1.15);
      const forest = sm(0.34, 0.08, u + vnoise(v.x * 0.08 + seed, v.z * 0.08) * 0.1);
      const fc = lerpC(C(0x2f8e5f), C(0x56b868), vnoise(v.x * 0.15, v.z * 0.15));
      return [(rock[0] * (1 - forest) + fc[0] * forest) * lit, (rock[1] * (1 - forest) + fc[1] * forest) * lit, (rock[2] * (1 - forest) + fc[2] * forest) * lit];
    });
    return B.build();
  }
  const spireM = VM();
  const SPIRES = [];
  {
    const n1 = LOW ? 10 : 15;
    for (let k = 0; k < n1; k++) {
      const a = (k / n1) * 6.2832 + R(-0.12, 0.12),
        r = R(150, 210),
        rad = R(28, 46),
        h = R(95, 165);
      const m = new T.Mesh(spireGeo(rad, h, k * 3.7 + 1), spireM);
      const [x, z] = polar(a, r);
      m.position.set(x, -2, z);
      m.rotation.y = R(0, 6);
      G.add(m);
      SPIRES.push(m);
    }
    const n2 = LOW ? 8 : 13;
    for (let k = 0; k < n2; k++) {
      const a = (k / n2) * 6.2832 + R(0, 0.4),
        r = R(240, 320),
        rad = R(40, 60),
        h = R(150, 230);
      const m = new T.Mesh(spireGeo(rad, h, k * 5.3 + 9), spireM);
      const [x, z] = polar(a, r);
      m.position.set(x, -4, z);
      G.add(m);
      SPIRES.push(m);
    }
  }
  /* tebing mini tempat air terjun jatuh */
  const FALLS = [];
  function cliffGeo(rad, h, seed) {
    return spireGeo(rad, h, seed);
  }

  /* =================================================================
     PILAR BATU BERLUMUT + GERBANG + API BIRU + AIR TERJUN
     ================================================================= */
  function pillarGeo(rb, rt, h, seed) {
    const g = new T.CylinderGeometry(rt, rb, h, 18, 7, false),
      P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const y = P.getY(i),
        a = Math.atan2(P.getZ(i), P.getX(i));
      const k = 0.82 + 0.38 * vnoise(a * 2.6 + seed, y * 0.45 + seed) + 0.1 * Math.sin(a * 6 + y);
      const side = Math.abs(y - h / 2) < 0.01 ? 1 : k;
      P.setX(i, P.getX(i) * side);
      P.setZ(i, P.getZ(i) * side);
    }
    g.computeVertexNormals();
    const B = new Builder();
    B.add(g, new T.Matrix4().makeTranslation(0, h / 2, 0), (v, n) => {
      const u = clamp(v.y / h, 0, 1);
      let c = lerpC(C(0x1f3a56), C(0x587890), sm(0, 0.8, u));
      c = lerpC(C(c[0] * 0 + 0x2a4560), C(0x6a8aa2), clamp(n.x * 0.2 + n.z * 0.1 + 0.5 + (hash(v.y * 3, v.x * 3) - 0.5) * 0.25, 0, 1));
      const mossAmt = clamp(sm(0.7, 1.0, u) * 0.85 + (vnoise(v.x * 0.45 + seed, v.y * 0.6) - 0.62) * 0.8 * sm(0.3, 0.8, u), 0, 1);
      const mc = lerpC(C(0x2c8a3e), C(0x62c44a), vnoise(v.x * 0.9, v.z * 0.9));
      let res = [c[0] * (1 - mossAmt) + mc[0] * mossAmt, c[1] * (1 - mossAmt) + mc[1] * mossAmt, c[2] * (1 - mossAmt) + mc[2] * mossAmt];
      if (n.y > 0.9) res = lerpC(C(0x3fa845), C(0x7ad850), vnoise(v.x * 0.7, v.z * 0.7));
      return res;
    });
    return B.build();
  }
  const PILLARS = [],
    FLAMES = [],
    FALLQ = [];
  const flameTex = tex(mkCv(128, 128, (x, n) => {
    const g = x.createRadialGradient(n / 2, n * 0.6, 0, n / 2, n * 0.6, n / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.18, "rgba(150,255,245,.95)");
    g.addColorStop(0.5, "rgba(60,220,255,.35)");
    g.addColorStop(1, "rgba(30,160,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, n, n);
  }));
  const pillarMat = VM();
  const pillarSpec = [
    [0.55, 44, 12, 7.6],
    [1.75, 52, 10, 6.2],
    [2.9, 46, 13, 7.0],
    [4.0, 58, 9, 5.6],
    [5.25, 42, 11, 6.6]
  ];
  pillarSpec.forEach(([a, r, h, rad], i) => {
    const [x, z] = polar(a, r);
    const m = new T.Mesh(pillarGeo(rad * 1.1, rad * 0.78, h, i * 4.1 + 2), pillarMat);
    m.position.set(x, -1.2, z);
    m.castShadow = true;
    G.add(m);
    ob(x, z, rad * 0.95);
    const top = h - 1.2,
      face = Math.atan2(-z, -x);
    const f = new Frame(x, top, z, -face + Math.PI / 2, 0.8);
    gate(f, 2.6);
    /* pot batu dan api biru */
    [-1, 1].forEach((sd) => {
      const pf = new Frame(x, top, z, -face + Math.PI / 2, 1);
      pf.box(sd * 4.2, 0.6, 3.0, 0.9, 1.2, 0.9, 0x6a7883);
      pf.box(sd * 4.2, 1.35, 3.0, 1.2, 0.3, 1.2, 0x8b9ba4);
      const cx = x + (sd * 4.2 * Math.cos(-face + Math.PI / 2) + 3.0 * Math.sin(-face + Math.PI / 2)),
        cz = z + (-sd * 4.2 * Math.sin(-face + Math.PI / 2) + 3.0 * Math.cos(-face + Math.PI / 2));
      FLAMES.push({
        x: cx,
        y: top + 2.0,
        z: cz,
        ph: R(0, 6)
      });
    });
    /* sulur menjuntai */
    for (let k = 0; k < 9; k++) {
      const aa = R(0, 6.28),
        rr = rad * 0.78 * R(0.85, 1.1),
        vl = R(1.8, 5);
      blocks.push({
        x: x + Math.cos(aa) * rr,
        y: top - vl / 2 - 0.2,
        z: z + Math.sin(aa) * rr,
        sx: 0.35,
        sy: vl,
        sz: 0.35,
        ry: aa,
        col: MOSS[(rnd() * 3) | 0]
      });
    }
    /* air terjun dari tepi atas */
    if (i % 2 == 0) {
      const aw = face + R(-0.5, 0.5);
      FALLQ.push({
        x: x + Math.cos(aw + Math.PI) * rad * 0.96,
        z: z + Math.sin(aw + Math.PI) * rad * 0.96,
        a: aw,
        h: top + 0.9,
        w: 3.0
      });
    }
    PILLARS.push({
      x,
      z,
      top
    });
  });
  FALLQ.forEach((q) => FALLS.push(q));

  /* =================================================================
     REKONSTRUKSI KUIL DAN TIANG DI SEKITAR
     ================================================================= */
  /* kuil berundak jauh di atas gundukan */
  [
    [0.3, 88, 4],
    [2.3, 96, 5],
    [3.6, 90, 4],
    [5.6, 100, 5]
  ].forEach(([a, r, t]) => {
    const [x, z] = polar(a, r);
    const f = new Frame(x, 0, z, -a + Math.PI / 2, 1.3);
    temple(f, t);
    ob(x, z, 8);
  });
  /* gerbang batu di antara pohon */
  [
    [0.1, 66],
    [1.25, 70],
    [2.5, 68],
    [3.2, 74],
    [4.4, 66],
    [5.7, 72]
  ].forEach(([a, r]) => {
    const [x, z] = polar(a, r);
    const f = new Frame(x, 0, z, -a + Math.PI / 2 + R(-0.4, 0.4), 1.1);
    gate(f, 3);
    ob(x - Math.sin(a) * 3.2, z + Math.cos(a) * 3.2, 2.4);
    ob(x + Math.sin(a) * 3.2, z - Math.cos(a) * 3.2, 2.4);
    for (let j = 0; j < 4; j++) blocks.push({
      x: x + R(-8, 8),
      y: 0.35,
      z: z + R(-8, 8),
      sx: R(1, 2.4),
      sy: R(0.6, 1.2),
      sz: R(1, 2.4),
      ry: R(0, 3),
      col: STONE[(rnd() * 4) | 0]
    });
  });
  /* tiang beralur di perairan dan tepian */
  for (let k = 0; k < 18; k++) {
    const a = R(0, 6.28),
      r = R(36, 74),
      [x, z] = polar(a, r);
    if (PILLARS.some((p) => Math.hypot(p.x - x, p.z - z) < 12)) continue;
    addCol(x, z, R(3, 8.5), rnd() < 0.5);
  }
  /* blok batu berundak membentuk tangga reruntuhan di tepi danau */
  for (let k = 0; k < 6; k++) {
    const a = k * 1.05 + 0.2,
      r = lakeR(a) - 1,
      [x, z] = polar(a, r);
    for (let s = 0; s < 6; s++) {
      const [sx, sz] = polar(a, r + s * 1.4);
      blocks.push({
        x: sx,
        y: 0.2 + s * 0.3,
        z: sz,
        sx: 5.5 - s * 0.3,
        sy: 0.5 + s * 0.3,
        sz: 1.6,
        ry: -a + Math.PI / 2,
        col: STONE[s % 4]
      });
    }
  }

  /* membangun InstancedMesh blok & tiang */
  const bMesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial(), blocks.length);
  {
    const m = new T.Matrix4(),
      q = new T.Quaternion(),
      e = new T.Euler(),
      s = new T.Vector3(),
      p = new T.Vector3(),
      col = new T.Color();
    blocks.forEach((b, i) => {
      e.set(0, b.ry || 0, 0);
      q.setFromEuler(e);
      m.compose(p.set(b.x, b.y, b.z), q, s.set(b.sx, b.sy, b.sz));
      bMesh.setMatrixAt(i, m);
      bMesh.setColorAt(i, col.setHex(b.col).offsetHSL(0, 0, (hash(i, 3) - 0.5) * 0.06));
    });
    bMesh.instanceMatrix.needsUpdate = true;
    bMesh.instanceColor.needsUpdate = true;
    bMesh.castShadow = bMesh.receiveShadow = true;
    bMesh.frustumCulled = false;
    G.add(bMesh);
  }
  if (COLS.length) {
    const cm = new T.InstancedMesh(new T.CylinderGeometry(1, 1.12, 1, 14).translate(0, 0.5, 0), new T.MeshLambertMaterial({
        map: fluteTex
      }), COLS.length),
      m = new T.Matrix4(),
      q = new T.Quaternion(),
      s = new T.Vector3(),
      p = new T.Vector3();
    COLS.forEach((c, i) => {
      m.compose(p.set(c.x, c.y, c.z), q.identity(), s.set(c.r, c.h, c.r));
      cm.setMatrixAt(i, m);
    });
    cm.instanceMatrix.needsUpdate = true;
    cm.castShadow = true;
    cm.frustumCulled = false;
    G.add(cm);
  }

  /* =================================================================
     POHON BONSAI: batang meliuk, dahan, kanopi datar berlapis
     ================================================================= */
  function treeGeo(seed, H) {
    const r = mulberry(seed * 977 + 11),
      B = new Builder();
    const brown = C(0x3e2e36),
      lit = C(0x7b5d4c);
    const trunkC = (p, d, t) => lerpC(brown, lit, clamp(d.x * 0.3 + d.y * 0.1 + 0.4 + (hash(p.y * 5, p.x * 5) - 0.5) * 0.2 + t * 0.2, 0, 1));
    /* batang utama */
    const lean = (r() - 0.5) * H * 0.35,
      lean2 = (r() - 0.5) * H * 0.35,
      th = H * 0.58;
    const pts = [];
    for (let k = 0; k <= 5; k++) {
      const t = k / 5;
      pts.push(new T.Vector3(lean * t + Math.sin(t * 5 + seed) * H * 0.07 * t, th * t, lean2 * t + Math.cos(t * 4 + seed) * H * 0.06 * t));
    }
    tubeAdd(B, pts, H * 0.07, H * 0.026, trunkC, 8, 16, 1.5);
    const top = pts[5].clone();
    /* dahan */
    const nb = 4 + ((r() * 3) | 0),
      pads = [];
    for (let k = 0; k < nb; k++) {
      const t = 0.5 + (k / nb) * 0.5,
        idx = Math.min(5, Math.floor(t * 5)),
        base = pts[idx].clone().lerp(pts[Math.min(5, idx + 1)], (t * 5) % 1);
      const ang = (k / nb) * 6.2832 + r() * 0.9,
        len = H * (0.2 + r() * 0.18);
      const dir = new T.Vector3(Math.cos(ang), 0, Math.sin(ang));
      const mid = base.clone().addScaledVector(dir, len * 0.5).add(new T.Vector3(0, len * (0.1 + r() * 0.25), 0));
      const end = base.clone().addScaledVector(dir, len).add(new T.Vector3(0, len * (0.18 + r() * 0.3), 0));
      tubeAdd(B, [base, mid, end], H * 0.03, H * 0.011, trunkC, 6, 8);
      pads.push([end, H * (0.13 + r() * 0.07)]);
      /* ranting kecil */
      if (r() < 0.7) {
        const e2 = mid.clone().addScaledVector(dir, len * 0.35).add(new T.Vector3(0, len * 0.35, 0).addScaledVector(new T.Vector3(-dir.z, 0, dir.x), len * (r() - 0.5)));
        tubeAdd(B, [mid.clone(), mid.clone().lerp(e2, 0.5).add(new T.Vector3(0, len * 0.08, 0)), e2], H * 0.01, H * 0.006, trunkC, 5, 5);
        pads.push([e2, H * (0.09 + r() * 0.05)]);
      }
    }
    pads.push([top.clone().add(new T.Vector3(0, H * 0.05, 0)), H * (0.16 + r() * 0.06)]);
    /* kanopi: tiap pad adalah gugus elipsoid pipih */
    const dark = C(0x1f6a4c),
      mid = C(0x3da84c),
      bright = C(0x8ae056);
    pads.forEach(([c, rad], pi) => {
      const lumps = 4;
      const tint = r();
      for (let l = 0; l < lumps; l++) {
        const geo = new T.IcosahedronGeometry(1, 1),
          P = geo.attributes.position,
          lr = rad * (l == 0 ? 1 : 0.55 + r() * 0.3),
          off = l == 0 ? new T.Vector3() : new T.Vector3((r() - 0.5) * rad * 1.1, (r() - 0.3) * rad * 0.18, (r() - 0.5) * rad * 1.1);
        const sy = 0.34 + r() * 0.08;
        for (let i = 0; i < P.count; i++) {
          const x = P.getX(i),
            y = P.getY(i),
            z = P.getZ(i);
          const nz = 1 + (vnoise(x * 3.5 + seed + l, z * 3.5 + y * 2) - 0.5) * 0.45 + 0.1 * Math.sin(Math.atan2(z, x) * 7 + l);
          P.setXYZ(i, x * nz, y * (y < 0 ? 0.55 : 1) * nz, z * nz);
        }
        const m = new T.Matrix4().compose(c.clone().add(off), new T.Quaternion(), new T.Vector3(lr, lr * sy, lr));
        const cc = c.clone().add(off);
        B.add(geo, m, (v, n) => {
          const dy = (v.y - cc.y) / (lr * sy);
          const rad2 = Math.hypot(v.x - cc.x, v.z - cc.z) / lr;
          n.set(v.x - cc.x, (v.y - cc.y) * 2.4 + lr * 0.35, v.z - cc.z).normalize();
          let t = clamp(dy * 0.5 + 0.5, 0, 1);
          let col = lerpC(dark, mid, sm(0.1, 0.6, t));
          col = [col[0], col[1], col[2]];
          const hi = sm(0.62, 1, t) * (1 - rad2 * 0.35);
          const b = lerpC(C(0x3da84c), bright, tint * 0.7 + 0.3);
          col = [col[0] * (1 - hi) + b[0] * hi, col[1] * (1 - hi) + b[1] * hi, col[2] * (1 - hi) + b[2] * hi];
          const sp = (hash(v.x * 11 + seed, v.z * 11) - 0.5) * 0.12;
          return [col[0] + sp, col[1] + sp, col[2] + sp * 0.5];
        });
      }
    });
    return B.build();
  }
  const TMPL = [];
  for (let k = 0; k < 6; k++) TMPL.push({
    geo: treeGeo(k + 1, 15 + (k % 3) * 2),
    items: []
  });
  const treeMat = VM();
  const TREES = [];
  const addTree = (x, z, s, ob_) => {
    const t = {
      x,
      z,
      s,
      ry: R(0, 6.28),
      tilt: R(-0.06, 0.06)
    };
    TREES.push(t);
    TMPL[(rnd() * TMPL.length) | 0].items.push(t);
    if (ob_) ob(x, z, 1.2 * s * 0.9);
  };
  const clearOf = (x, z, d) => !PILLARS.some((p) => Math.hypot(p.x - x, p.z - z) < d + 7) && !FALLS.some((p) => Math.hypot(p.x - x, p.z - z) < d + 5);
  /* pulau pohon di tepi platform dan di sekitar danau */
  {
    let placed = 0,
      tries = 0;
    const want = 0; /* pohon lama diganti elysium2.js */
    while (placed < want && tries++ < 800) {
      const a = R(0, 6.28),
        r = R(38, 112),
        [x, z] = polar(a, r);
      /* biarkan danau terbuka di tengah: tumbuh di tepi dan pulau kecil */
      const lr = lakeR(a);
      const onShore = r > lr - 8;
      const island = r < lr - 8 && rnd() < 0.2 && r > 40;
      if (!onShore && !island) continue;
      if (!clearOf(x, z, 4)) continue;
      if (TREES.some((t) => Math.hypot(t.x - x, t.z - z) < 10)) continue;
      addTree(x, z, R(0.85, 1.7) * (r > 90 ? 1.35 : 1), 1);
      if (island) {
        /* tanah kecil di bawah pohon pulau */
        addRock(x + R(-2, 2), z + R(-2, 2), R(3, 5), 1, -0.9);
      }
      placed++;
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
      m.compose(p.set(o.x, 0.05, o.z), q, s.set(o.s, o.s, o.s));
      im.setMatrixAt(i, m);
      im.setColorAt(i, col.setRGB(0.92 + rnd() * 0.16, 0.95 + rnd() * 0.1, 0.9 + rnd() * 0.2));
    });
    im.instanceMatrix.needsUpdate = true;
    im.instanceColor.needsUpdate = true;
    im.castShadow = true;
    im.frustumCulled = false;
    G.add(im);
  });
  buildInst([rockGeo(1), rockGeo(7), rockGeo(13)], ROCKS, rockM, 0);
  buildInst([rockGeo(3, 1), rockGeo(9, 1)], MROCKS, mrockM, 0);
  /* semak hijau dan tanaman rendah di tepi */
  {
    const shrub = new Builder();
    for (let k = 0; k < 4; k++) {
      const geo = new T.IcosahedronGeometry(1, 2),
        P = geo.attributes.position;
      for (let i = 0; i < P.count; i++) {
        const x = P.getX(i),
          y = P.getY(i),
          z = P.getZ(i),
          nz = 1 + (vnoise(x * 3 + k, z * 3 + y * 2) - 0.5) * 0.5;
        P.setXYZ(i, x * nz, y * nz, z * nz);
      }
      const o = new T.Vector3((k - 1.5) * 0.7, 0.35, (k % 2) * 0.5);
      shrub.add(geo, new T.Matrix4().compose(o, new T.Quaternion(), new T.Vector3(0.9, 0.55, 0.9)), (v, n) => lerpC(C(0x2c8f4a), C(0x78d84e), clamp(n.y * 0.5 + 0.45 + (hash(v.x * 9, v.z * 9) - 0.5) * 0.3, 0, 1)));
    }
    const sg = shrub.build(),
      list = [];
    for (let k = 0; k < (LOW ? 40 : 70); k++) {
      const a = R(0, 6.28),
        lr = lakeR(a),
        r = lr + R(-9, 16),
        [x, z] = polar(a, r);
      if (r < 36) continue;
      list.push({
        x,
        z,
        s: R(1.4, 3.6),
        ry: R(0, 6.28),
        sq: 1,
        y: 0.1
      });
    }
    list.forEach((o) => (o.sq = 1));
    const im = new T.InstancedMesh(sg, VM(), list.length),
      m = new T.Matrix4(),
      q = new T.Quaternion(),
      e = new T.Euler(),
      s = new T.Vector3(),
      p = new T.Vector3();
    list.forEach((o, i) => {
      e.set(0, o.ry, 0);
      q.setFromEuler(e);
      m.compose(p.set(o.x, o.y, o.z), q, s.set(o.s, o.s * 0.9, o.s));
      im.setMatrixAt(i, m);
    });
    im.instanceMatrix.needsUpdate = true;
    im.frustumCulled = false;
    G.add(im);
  }
  /* daun teratai hijau mengapung */
  {
    const list = [];
    for (let k = 0; k < 90; k++) {
      const a = R(0, 6.28),
        r = R(34, 74);
      const [x, z] = polar(a, r);
      list.push([x, z, R(0.5, 1.3)]);
    }
    const im = new T.InstancedMesh(new T.CircleGeometry(1, 10).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({
      color: 0x74e684
    }), list.length);
    const m = new T.Matrix4(),
      p = new T.Vector3(),
      s = new T.Vector3(),
      q = new T.Quaternion();
    list.forEach(([x, z, sc_], i) => {
      m.compose(p.set(x, 0.12, z), q, s.set(sc_, 1, sc_));
      im.setMatrixAt(i, m);
    });
    im.frustumCulled = false;
    G.add(im);
  }

  /* =================================================================
     AIR TERJUN
     ================================================================= */
  const fallMat = new T.ShaderMaterial({
    uniforms: {
      t: waterU.t
    },
    transparent: true,
    depthWrite: false,
    side: 2,
    vertexShader: "varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `uniform float t; varying vec2 vU;
      float h(float x){ return fract(sin(x*127.1)*43758.5453); }
      void main(){
        float col=floor(vU.x*12.); float sp=1.1+h(col)*1.2;
        float s=fract(vU.y*2.4 + t*sp + h(col+3.));
        float streak=smoothstep(.0,.3,s)*smoothstep(1.,.5,s);
        float side=smoothstep(0.,.14,vU.x)*smoothstep(1.,.86,vU.x);
        float top=smoothstep(1.,.93,vU.y);
        vec3 c=mix(vec3(.45,.9,1.),vec3(1.),streak);
        gl_FragColor=vec4(c,(.45+.5*streak)*side*top);
      }`
  });
  const mistTex = tex(mkCv(128, 128, (x, n) => {
    const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    g.addColorStop(0, "rgba(255,255,255,.75)");
    g.addColorStop(0.5, "rgba(230,250,255,.28)");
    g.addColorStop(1, "rgba(220,250,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, n, n);
  }));
  const MIST = [];
  FALLS.forEach((f) => {
    const m = new T.Mesh(new T.PlaneGeometry(f.w, f.h), fallMat);
    m.position.set(f.x, f.h / 2 - 0.3, f.z);
    m.rotation.order = "YXZ";
    m.rotation.y = -(f.a + Math.PI) + Math.PI / 2;
    m.rotation.x = -0.14;
    G.add(m);
    const sp = new T.Sprite(new T.SpriteMaterial({
      map: mistTex,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      fog: false
    }));
    sp.scale.set(f.w * 3.2, f.w * 2.2, 1);
    sp.position.set(f.x + Math.cos(f.a + Math.PI) * 1.2, 1.0, f.z + Math.sin(f.a + Math.PI) * 1.2);
    G.add(sp);
    MIST.push(sp);
    const foam = new T.Mesh(new T.PlaneGeometry(f.w * 2.6, f.w * 2.6).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({
      map: foamTex,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      fog: false
    }));
    foam.position.set(f.x + Math.cos(f.a + Math.PI) * 1.2, 0.13, f.z + Math.sin(f.a + Math.PI) * 1.2);
    foam.renderOrder = 2;
    G.add(foam);
  });

  /* =================================================================
     API BIRU
     ================================================================= */
  const FS = [];
  FLAMES.forEach((f) => {
    const s1 = new T.Sprite(new T.SpriteMaterial({
        map: flameTex,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        fog: false
      })),
      s2 = new T.Sprite(new T.SpriteMaterial({
        map: flameTex,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        fog: false,
        color: 0x8ffff0,
        opacity: 0.7
      }));
    s1.position.set(f.x, f.y, f.z);
    s2.position.set(f.x, f.y + 0.2, f.z);
    G.add(s1, s2);
    FS.push({
      s1,
      s2,
      ph: f.ph
    });
  });

  /* =================================================================
     SINAR MATAHARI, KABUT, PARTIKEL
     ================================================================= */
  const rayTex = tex(mkCv(128, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "rgba(255,244,214,0)");
    g.addColorStop(0.3, "rgba(255,238,196,.65)");
    g.addColorStop(1, "rgba(255,238,196,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = "destination-out";
    const hg = x.createLinearGradient(0, 0, w, 0);
    hg.addColorStop(0, "rgba(0,0,0,1)");
    hg.addColorStop(0.5, "rgba(0,0,0,0)");
    hg.addColorStop(1, "rgba(0,0,0,1)");
    x.fillStyle = hg;
    x.fillRect(0, 0, w, h);
  }));
  const RAYS = [];
  for (let k = 0; k < 8; k++) {
    const m = new T.Mesh(new T.PlaneGeometry(R(14, 28), 150), new T.MeshBasicMaterial({
      map: rayTex,
      transparent: true,
      opacity: 0.25,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: 2,
      fog: false
    }));
    const a = R(0, 6.28),
      r = R(10, 90);
    m.position.set(Math.cos(a) * r + 24, 55, Math.sin(a) * r - 24);
    m.rotation.set(0, R(0, 3.14), 0.48);
    m.renderOrder = 4;
    G.add(m);
    RAYS.push({
      m,
      ph: R(0, 6),
      base: R(0.14, 0.28)
    });
  }
  /* kabut tipis rendah */
  const HAZE = [];
  for (let k = 0; k < (LOW ? 8 : 16); k++) {
    const sp = new T.Sprite(new T.SpriteMaterial({
      map: mistTex,
      transparent: true,
      opacity: R(0.18, 0.3),
      depthWrite: false,
      fog: false
    }));
    const a = R(0, 6.28),
      r = R(55, 160);
    sp.position.set(Math.cos(a) * r, R(6, 45), Math.sin(a) * r);
    sp.scale.setScalar(R(60, 120));
    G.add(sp);
    HAZE.push(sp);
  }
  /* percikan cahaya (toska dan emas) */
  const NP = LOW ? 120 : 260,
    pPos = new Float32Array(NP * 3),
    pCol = new Float32Array(NP * 3),
    pSeed = [];
  for (let i = 0; i < NP; i++) {
    const a = R(0, 6.28),
      r = Math.sqrt(rnd()) * 105;
    pSeed.push({
      a,
      r,
      y: R(0.5, 24),
      sp: R(0.3, 1.1),
      ph: R(0, 6.28)
    });
    const gold = rnd() < 0.35;
    pCol[i * 3] = gold ? 1 : 0.45;
    pCol[i * 3 + 1] = gold ? 0.9 : 1;
    pCol[i * 3 + 2] = gold ? 0.5 : 1;
  }
  const pGeo = new T.BufferGeometry();
  pGeo.setAttribute("position", new T.BufferAttribute(pPos, 3));
  pGeo.setAttribute("color", new T.BufferAttribute(pCol, 3));
  const pMat = new T.PointsMaterial({
    size: 0.8,
    map: mistTex,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending
  });
  const pts = new T.Points(pGeo, pMat);
  pts.frustumCulled = false;
  G.add(pts);
  /* dinding energi saat duel */
  const wallTex = tex(mkCv(128, 128, (x, n) => {
    const g = x.createLinearGradient(0, n, 0, 0);
    g.addColorStop(0, "rgba(255,238,170,.95)");
    g.addColorStop(0.5, "rgba(255,214,110,.25)");
    g.addColorStop(1, "rgba(255,200,100,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, n, n);
    x.strokeStyle = "rgba(255,255,255,.55)";
    for (let k = 0; k < 16; k++) {
      x.beginPath();
      x.moveTo((k * n) / 16, n);
      x.lineTo((k * n) / 16, n * 0.25);
      x.stroke();
    }
  }), 1);
  wallTex.repeat.set(12, 1);
  const wall = new T.Mesh(new T.CylinderGeometry(ELY.R + 0.8, ELY.R + 0.8, 10, 64, 1, true), new T.MeshBasicMaterial({
    map: wallTex,
    transparent: true,
    opacity: 0.65,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: 2,
    fog: false
  }));
  wall.position.y = 5;
  wall.visible = false;
  G.add(wall);

  /* =================================================================
     LANGIT: biru pekat + awan besar bergaya lukisan
     ================================================================= */
  const skyTex = tex(mkCv(2048, 1024, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h * 0.5);
    g.addColorStop(0, "#0f3fc0");
    g.addColorStop(0.45, "#2f86ee");
    g.addColorStop(0.85, "#79cdf4");
    g.addColorStop(1, "#bfeaf4");
    x.fillStyle = g;
    x.fillRect(0, 0, w, h * 0.5);
    x.fillStyle = "#bfeaf4";
    x.fillRect(0, h * 0.5, w, h * 0.5);
    const puff = (cx, cy, r, a, col) => {
      const gr = x.createRadialGradient(cx, cy, 0, cx, cy, r);
      gr.addColorStop(0, col.replace("A", a));
      gr.addColorStop(0.65, col.replace("A", a * 0.55));
      gr.addColorStop(1, col.replace("A", 0));
      x.fillStyle = gr;
      x.beginPath();
      x.arc(cx, cy, r, 0, 6.2832);
      x.fill();
    };
    for (let c = 0; c < 22; c++) {
      const cx = rnd() * w,
        cy = h * (0.12 + rnd() * 0.3),
        sz = 90 + rnd() * 160;
      for (let k = 0; k < 46; k++) {
        const px = cx + (rnd() - 0.5) * sz * 3.2,
          py = cy + (rnd() - 0.5) * sz * 0.9;
        puff(px, py + sz * 0.1, sz * (0.28 + rnd() * 0.3), 0.55, "rgba(120,150,205,A)");
      }
      for (let k = 0; k < 60; k++) {
        const px = cx + (rnd() - 0.5) * sz * 3.2,
          py = cy + (rnd() - 0.55) * sz * 0.8;
        puff(px, py, sz * (0.2 + rnd() * 0.32), 0.85, "rgba(255,255,255,A)");
      }
      for (let k = 0; k < 16; k++) {
        const px = cx + (rnd() - 0.5) * sz * 2.4,
          py = cy - sz * (0.1 + rnd() * 0.25);
        puff(px, py, sz * (0.1 + rnd() * 0.16), 0.6, "rgba(255,238,236,A)");
      }
    }
    const hz = x.createLinearGradient(0, h * 0.34, 0, h * 0.5);
    hz.addColorStop(0, "rgba(191,234,244,0)");
    hz.addColorStop(1, "rgba(191,234,244,1)");
    x.fillStyle = hz;
    x.fillRect(0, h * 0.34, w, h * 0.16);
  }));
  const sky = new T.Mesh(new T.SphereGeometry(390, 40, 20), new T.MeshBasicMaterial({
    map: skyTex,
    side: T.BackSide,
    transparent: true,
    depthWrite: false,
    fog: false,
    opacity: 0
  }));
  sky.renderOrder = -4;
  sky.frustumCulled = false;
  sky.visible = false;
  sc.add(sky);

  /* =================================================================
     DAFTARKAN KE DUNIA
     ================================================================= */
  G.visible = false;
  LW.add(G);
  SITES.push({
    name: "Arena Elysium",
    x: AX,
    z: AZ,
    r: SITE_R,
    k: 1,
    lamps: [],
    parts: [],
    extra: [],
    ob: OB.map(([ox, oz, or]) => ({
      x: AX + ox,
      z: AZ + oz,
      r: or,
      h: 6,
      soft: false,
      wl: false
    })),
    g: G,
  });
  if (typeof BIG !== "undefined") BIG["Arena Elysium"] = 80;
  if (typeof PLACES !== "undefined") PLACES.push(["Arena Elysium", AX, AZ + 36]);

  /* =================================================================
     PER FRAME
     ================================================================= */
  const _sk = new T.Color(),
    _t = new T.Color(),
    TGT = {
      fog: C(0xaee3ee),
      hl: C(0xdff3ff),
      hlg: C(0x6fb890),
      dl: C(0xfff0cc)
    };
  let wAtm = 0;

  function tick(dt, t) {
    const d = Math.hypot(P.x - AX, P.z - AZ);
    ELY.visible = d < SITE_R + 130;
    const target = d < SITE_R + 90 ? sm(SITE_R + 90, SITE_R - 30, d) : 0;
    wAtm += (target - wAtm) * Math.min(1, dt * 3);
    ELY.atm = wAtm;
    sky.visible = false;
    if (!ELY.visible) return;
    waterU.t.value = t;
    glow.rotation.y = t * 0.06;
    glowM.opacity = 0.5 + Math.sin(t * 1.5) * 0.12 + ELY.fight * 0.2;
    wall.visible = !!ELY.fight;
    if (ELY.fight) {
      wallTex.offset.x = t * 0.05;
      wall.material.opacity = 0.5 + Math.sin(t * 3) * 0.15;
    }
    FS.forEach((f) => {
      const k = 1 + Math.sin(t * 9 + f.ph) * 0.12 + Math.sin(t * 15 + f.ph * 2) * 0.07;
      f.s1.scale.set(2.4 * k, 3.4 * k, 1);
      f.s2.scale.set(1.3 * k, 2.1 * k, 1);
      f.s1.material.opacity = 0.8 + Math.sin(t * 7 + f.ph) * 0.15;
    });
    MIST.forEach((s, i) => (s.material.opacity = 0.6 + Math.sin(t * 1.6 + i) * 0.15));
    RAYS.forEach((r) => (r.m.material.opacity = r.base * (0.7 + Math.sin(t * 0.45 + r.ph) * 0.3)));
    for (let i = 0; i < NP; i++) {
      const s = pSeed[i];
      pPos[i * 3] = Math.cos(s.a + t * 0.02) * s.r + Math.sin(t * 0.6 + s.ph) * 1.4;
      pPos[i * 3 + 1] = (s.y + t * s.sp) % 26;
      pPos[i * 3 + 2] = Math.sin(s.a + t * 0.02) * s.r + Math.cos(t * 0.5 + s.ph) * 1.4;
    }
    pGeo.attributes.position.needsUpdate = true;
    sky.position.copy(cam.position);
    sky.material.opacity = clamp(wAtm * 1.6, 0, 1);
  }
  const _env = envTick;
  envTick = function(dt, t) {
    _env(dt, t);
    try {
      tick(dt, t);
      if (wAtm > 0.01) {
        const w = wAtm;
        /* langit dan kabut jadi siang cerah toska */
        _sk.copy(sc.fog.color).lerp(TGT.fog, 0.92 * w);
        SKY.material.color.copy(_sk);
        sc.fog.color.copy(_sk);
        sc.background.copy(_sk);
        sc.fog.near += (22 - sc.fog.near) * w;
        sc.fog.far += (330 - sc.fog.far) * w;
        FOGU.c.value.copy(_sk);
        FOGU.r.value.set(sc.fog.near, sc.fog.far);
        HL.color.lerp(TGT.hl, 0.9 * w);
        HL.groundColor.lerp(TGT.hlg, 0.9 * w);
        HL.intensity += (0.95 - HL.intensity) * w;
        dl.color.lerp(TGT.dl, 0.9 * w);
        dl.intensity += (ENV.bDL * 1.05 - dl.intensity) * w;
        ENV.stars.visible = false;
        WATU.uDay.value += (1 - WATU.uDay.value) * w;
      }
    } catch (e) {
      console.warn("elysium", e);
    }
  };
  ELY.group = G;
  ELY.ctx = { G, waterU, foamTex, mistTex, flameTex, lakeR, OB, SITE_R, LOW, FOGU };
  ELY.setFight = (on) => {
    ELY.fight = on ? 1 : 0;
    wall.visible = !!on;
  };
  ELY.spawnPoint = (side) => ({
    x: AX + (side ? -1 : 1) * 15,
    z: AZ
  });
})();
