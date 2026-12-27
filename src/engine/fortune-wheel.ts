// @ts-nocheck

      (function() {
        "use strict";
        var PR = [50, 100, 0, 200, 300, 0, 500, 0, 800, 1500, 2500, 10000],
          KIND = ["c", "c", "s", "c", "c", "k", "c", "k", "c", "c", "c", "c"],
          COL = [0x7b5cff, 0x27b4ff, 0xe0245e, 0x2fd07a, 0xff9f1c, 0x8e24aa, 0x00bfa5, 0xd81b60, 0xff6b35, 0x3d5afe, 0xff4f8b, 0xffb300],
          N = 12,
          SEG = 2 * Math.PI / N,
          R = 2.9,
          WX = 18,
          WZ = -15,
          WH = 3.9,
          $ = function(s) {
            return document.querySelector(s);
          };

        function wibDay() {
          return Math.floor((Date.now() + 7 * 3600000) / 86400000);
        }

        function nextMs() {
          return 86400000 - ((Date.now() + 7 * 3600000) % 86400000);
        }

        function hms(ms) {
          var s = Math.max(0, Math.floor(ms / 1000)),
            p = function(n) {
              return (n < 10 ? "0" : "") + n;
            };
          return p(Math.floor(s / 3600)) + ":" + p(Math.floor((s % 3600) / 60)) + ":" + p(s % 60);
        }
        var GK = "arachnoid-wheel";

        function gLoad() {
          try {
            var o = JSON.parse(localStorage.getItem(GK) || "{}");
            return o.d === wibDay() ? o : null;
          } catch (e) {
            return null;
          }
        }

        function gSave(i) {
          try {
            localStorage.setItem(GK, JSON.stringify({
              d: wibDay(),
              i: i
            }));
          } catch (e) {}
        }

        function lab(i) {
          return KIND[i] == "c" ? PR[i] + " koin" : KIND[i] == "s" ? "+1 Level Skill" : "Skin Acak";
        }

        function logged() {
          try {
            return !!(typeof ACN !== "undefined" && ACN.me);
          } catch (e) {
            return false;
          }
        }
        /* ---------- UI: tombol dekat roda + teks hasil ---------- */
        var pr = document.createElement("button");
        pr.id = "wprompt";
        pr.type = "button";
        pr.innerHTML = "<i></i><span></span>";
        document.body.appendChild(pr);
        var prT = pr.querySelector("span");
        var res = document.createElement("div");
        res.id = "wres";
        document.body.appendChild(res);
        var bars = document.createElement("div");
        bars.id = "wbars";
        bars.innerHTML = "<i></i><i></i>";
        document.body.appendChild(bars);
        var skip = document.createElement("button");
        skip.id = "wskip";
        skip.type = "button";
        skip.textContent = "Lewati ›";
        document.body.appendChild(skip);
        /* ---------- kamera sinematik ---------- */
        var CN = {
          on: 0,
          w: 0,
          t0: 0,
          tgt: 1,
          shake: 0,
          out: 0,
          fin: 0
        };
        var _q = null,
          _o = null,
          _v = null,
          _l = null;

        function cineOn() {
          CN.on = 1;
          CN.tgt = 1;
          CN.fin = 0;
          CN.out = 0;
          document.body.classList.add("wcine");
          requestAnimationFrame(function() {
            document.body.classList.add("wcin");
          });
        }

        function cineOff() {
          CN.tgt = 0;
          document.body.classList.remove("wcin");
        }
        ["keydown", "keyup"].forEach(function(ev) {
          addEventListener(ev, function(e) {
            if (CN.on && /^(Key[WASDQEF]|Arrow|Space|Digit)/.test(e.code)) e.stopImmediatePropagation();
          }, true);
        });
        skip.onclick = function() {
          if (W && W.anim) W.anim.t0 = performance.now() - W.anim.dur;
        };
        var _lodT = 0,
          _lodN = -1;
        window.__camHook = function(dt) {
          /* LOD roda: jauh = sembunyi seluruhnya; sedang = tanpa hadiah-prop & bohlam; dekat = penuh (selalu penuh saat cutscene) */
          if (W && (_lodT -= dt) <= 0) {
            _lodT = 0.4;
            var dd = Math.hypot(P.x - WX, P.z - WZ),
              lv = CN.on ? 0 : dd > 140 ? 3 : dd > 50 ? 2 : dd > 28 ? 1 : 0;
            if (lv != _lodN) {
              _lodN = lv;
              W.G.visible = lv < 3;
              W.wh.children.forEach(function(c) {
                c.visible = lv < 1 ? true : lv == 1 ? !c.isGroup : !!c.userData.keep;
              });
              if (W.bulbs) W.bulbs.forEach(function(b) {
                b.visible = lv < 2;
              });
              W.rn.forEach(function(b) {
                b.visible = lv < 2;
              });
            }
          }
          if (!CN.on || !W || typeof cam == "undefined") return;
          CN.w += (CN.tgt - CN.w) * Math.min(1, dt * (CN.tgt ? 2.6 : 3.2));
          if (CN.tgt == 0 && CN.w < 0.01) {
            CN.on = 0;
            CN.w = 0;
            document.body.classList.remove("wcine");
            return;
          }
          var T = THREE;
          if (!_q) {
            _q = new T.Quaternion();
            _o = new T.PerspectiveCamera();
            _v = new T.Vector3();
            _l = new T.Vector3();
          }
          var now = performance.now(),
            A = W.anim,
            ang = Math.atan2(-WX, -WZ),
            fx = Math.sin(ang),
            fz = Math.cos(ang);
          var cy = WH + 1.1,
            fov, off, dist, hy, ly;
          if (A) {
            var k = Math.min(1, (now - A.t0) / A.dur),
              ks = k * k * (3 - 2 * k),
              kk = Math.min(1, k * 2.2);
            off = (-0.95 + 1.9 * ks) * 0.42;
            dist = 19 - 11 * ks + Math.sin(k * 3.1416) * 2.6;
            hy = k < 0.45 ? cy - 2.4 + (k / 0.45) * 5.6 : cy + 3.2 - 2.6 * ((k - 0.45) / 0.55);
            ly = cy + 0.3 + 0.9 * kk * (1 - k);
            fov = 66 - 32 * ks + (CN.kick || 0) * 7;
            _l.set(WX, ly + 0.8 * k, WZ);
            if (k > 0.86) {
              var z = (k - 0.86) / 0.14;
              dist -= z * 1.8;
              fov -= z * 5;
            }
            CN.roll = Math.sin(k * 5.2) * 0.05 * (1 - k) + (CN.kick || 0) * 0.02;
          } else {
            var rt = W.rewT ? (now - W.rewT) / 1000 : 9,
              hold = !!W.hold;
            if (hold) rt = Math.min(rt, 3);
            off = 0.1 - rt * 0.04 + (hold ? Math.sin(now / 2600) * 0.035 : 0);
            dist = 9.5 - Math.min(rt, 0.8) * 1.5 + (hold ? (W.holdDist || 0) : 0);
            hy = cy - 0.4 + (hold ? Math.sin(now / 3100) * 0.12 : 0);
            fov = 58 - Math.min(rt, 1.2) * 6;
            _l.set(WX, cy + 1.6 + Math.min(rt, 1.2) * 1.2 + (hold ? (W.holdLook || 0) : 0), WZ + 0);
            if (rt > 3.9 && CN.tgt && !hold) cineOff();
            if (W.rewT == 0 && CN.tgt && !CN.fin) {
              CN.fin = 1;
              cineOff();
            }
          }
          var co = Math.cos(off),
            sn = Math.sin(off),
            dx = fx * co + fz * sn,
            dz = -fx * sn + fz * co;
          _v.set(WX + dx * dist, hy, WZ + dz * dist);
          if (CN.shake > 0) {
            CN.shake -= dt;
            var sh = CN.shake * 0.35;
            _v.x += (Math.random() - 0.5) * sh;
            _v.y += (Math.random() - 0.5) * sh;
          }
          var w = CN.w,
            e = w * w * (3 - 2 * w);
          _q.copy(cam.quaternion);
          _o.position.copy(_v);
          _o.lookAt(_l);
          if (CN.roll) _o.rotateZ(CN.roll * (A ? 1 : 0));
          CN.kick = Math.max(0, (CN.kick || 0) - dt * 3.2);
          cam.position.lerp(_v, e);
          cam.quaternion.copy(_q).slerp(_o.quaternion, e);
          var nf = cam.fov + (fov - cam.fov) * e;
          if (Math.abs(nf - cam.fov) > 0.01) {
            cam.fov = nf;
            cam.updateProjectionMatrix();
          }
        };
        /* ---------- state undian ---------- */
        var st = {
          can: null,
          idx: null,
          busy: 0,
          nextAt: 0,
          err: ""
        };
        async function refresh() {
          st.nextAt = Date.now() + nextMs() + 500;
          if (logged()) {
            try {
              var r = await api("wheel");
              if (typeof r.can != "boolean") throw new Error("Server belum mendukung undian. Deploy ulang backend.");
              st.can = r.can;
              st.idx = r.idx == null ? null : r.idx;
              st.err = "";
            } catch (e) {
              st.can = null;
              st.err = e.message || "Gagal memuat";
            }
          } else {
            var g = gLoad();
            st.can = !g;
            st.idx = g ? g.i : null;
            st.err = "";
          }
        }

        function grant(i) {
          var k = KIND[i],
            n;
          window.ARW_LAST = null;
          if (k == "s") {
            var o = [0, 1, 2].filter(function(j) {
              return S.sl[j] < 5;
            });
            if (o.length) {
              var j = o[Math.floor(Math.random() * o.length)];
              S.sl[j]++;
              n = "Level Skill " + (j + 1) + " naik ke " + S.sl[j];
              window.ARW_LAST = {
                k: "s",
                j: j,
                lv: S.sl[j]
              };
            } else {
              S.coins += 600;
              n = "Skill sudah maks: +600 koin";
            }
          } else if (k == "k") {
            var f = [];
            for (var j2 = 0; j2 < SK.length; j2++)
              if (S.own.indexOf(j2) < 0) f.push(j2);
            if (f.length) {
              var j3 = f[Math.floor(Math.random() * f.length)];
              S.own.push(j3);
              n = "Skin baru: " + (SK[j3].n || "#" + j3);
              window.ARW_LAST = {
                k: "k",
                j: j3
              };
            } else {
              S.coins += 1500;
              n = "Semua skin dimiliki: +1500 koin";
            }
          }
          sv();
          return n;
        }

        function credit(v) {
          S.coins += v;
          sv();
          if (logged()) {
            try {
              accPush(true);
            } catch (e) {}
          }
        }
        /* ---------- model 3D di desa ---------- */
        var W = null; /* semua objek dunia */
        function tex(i) {
          var c = document.createElement("canvas");
          c.width = 256;
          c.height = 128;
          var x = c.getContext("2d");
          x.textAlign = "center";
          x.textBaseline = "middle";
          x.lineJoin = "round";
          var k = KIND[i],
            t = k == "c" ? "" + PR[i] : k == "s" ? "SKILL" : "SKIN";
          x.font = "900 " + (k == "c" ? 66 : 50) + "px Bungee,'Chakra Petch',sans-serif";
          x.lineWidth = 11;
          x.strokeStyle = "#1a0c47";
          x.strokeText(t, 128, 64);
          x.fillStyle = "#fff";
          x.fillText(t, 128, 64);
          var q = new THREE.CanvasTexture(c);
          q.anisotropy = 4;
          return q;
        }

        function prop(i) {
          if (window.ARW && ARW.prop) {
            try {
              return ARW.prop(i, KIND, PR);
            } catch (e) {
              console.warn("prop2", e);
            }
          }
          var g = new THREE.Group(),
            k = KIND[i];
          var gem = new THREE.MeshStandardMaterial({
            color: 0xffd23f,
            metalness: 0.85,
            roughness: 0.2,
            emissive: 0x6a4300,
            emissiveIntensity: 0.5
          });
          if (k == "c") {
            var nC = PR[i] >= 2500 ? 6 : PR[i] >= 500 ? 4 : PR[i] >= 200 ? 3 : 2;
            for (var z = 0; z < nC; z++) {
              var co = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.09, 20), gem);
              co.rotation.x = Math.PI / 2;
              co.position.z = z * 0.11;
              g.add(co);
              var ci = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.1, 16), new THREE.MeshStandardMaterial({
                color: 0xffeb99,
                metalness: 0.8,
                roughness: 0.3
              }));
              ci.rotation.x = Math.PI / 2;
              ci.position.z = z * 0.11 + 0.015;
              g.add(ci);
            }
          } else if (k == "s") {
            var gm = new THREE.MeshStandardMaterial({
              color: 0xa8ff5c,
              emissive: 0x2a7a00,
              emissiveIntensity: 0.7,
              metalness: 0.3,
              roughness: 0.3
            });
            var h1 = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.6, 4), gm);
            h1.position.y = 0.28;
            h1.scale.z = 0.5;
            g.add(h1);
            var h2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.46, 0.2), gm);
            h2.position.y = -0.2;
            g.add(h2);
          } else {
            var rm = new THREE.MeshStandardMaterial({
                color: 0xcfd8e6,
                metalness: 0.7,
                roughness: 0.3
              }),
              em = new THREE.MeshBasicMaterial({
                color: 0x4fe0ff
              });
            g.add(new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.42, 0.38), rm));
            var e1 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), em);
            e1.position.set(-0.14, 0.04, 0.2);
            g.add(e1);
            var e2 = e1.clone();
            e2.position.x = 0.14;
            g.add(e2);
            for (var l = -1; l < 2; l += 2)
              for (var d = 0; d < 3; d++) {
                var lg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 5), rm);
                lg.position.set(l * 0.42, -0.06 + (d - 1) * 0.13, 0);
                lg.rotation.z = l * 1.0;
                g.add(lg);
              }
          }
          return g;
        }
        /* ---------- model roda baru: penunjuk bersayap, paku bulat, mahkota permata, api obor bershader (tanpa kerucut) ---------- */
        function goldMat() {
          return new THREE.MeshStandardMaterial({
            color: 0xffc83a,
            metalness: 0.92,
            roughness: 0.2,
            emissive: 0x5a3300,
            emissiveIntensity: 0.5,
            side: 2
          });
        }

        function gemMat(c, ei) {
          return new THREE.MeshStandardMaterial({
            color: c,
            emissive: c,
            emissiveIntensity: ei == null ? 0.9 : ei,
            metalness: 0.25,
            roughness: 0.12,
            flatShading: true
          });
        }

        function mkPointer() {
          var T = THREE,
            g = new T.Group(),
            gd = goldMat();
          var s = new T.Shape();
          s.moveTo(0, -0.8);
          s.bezierCurveTo(0.1, -0.5, 0.44, -0.24, 0.4, 0.14);
          s.bezierCurveTo(0.38, 0.44, 0.17, 0.56, 0, 0.62);
          s.bezierCurveTo(-0.17, 0.56, -0.38, 0.44, -0.4, 0.14);
          s.bezierCurveTo(-0.44, -0.24, -0.1, -0.5, 0, -0.8);
          var body = new T.Mesh(new T.ExtrudeGeometry(s, {
            depth: 0.16,
            bevelEnabled: true,
            bevelThickness: 0.07,
            bevelSize: 0.06,
            bevelSegments: 3,
            curveSegments: 18
          }), gd);
          body.position.z = -0.08;
          g.add(body);
          var inl = new T.Shape();
          inl.moveTo(0, -0.55);
          inl.bezierCurveTo(0.07, -0.34, 0.26, -0.16, 0.24, 0.12);
          inl.bezierCurveTo(0.22, 0.32, 0.1, 0.4, 0, 0.44);
          inl.bezierCurveTo(-0.1, 0.4, -0.22, 0.32, -0.24, 0.12);
          inl.bezierCurveTo(-0.26, -0.16, -0.07, -0.34, 0, -0.55);
          var plate = new T.Mesh(new T.ExtrudeGeometry(inl, {
            depth: 0.03,
            bevelEnabled: false,
            curveSegments: 16
          }), new T.MeshStandardMaterial({
            color: 0x5a0a22,
            metalness: 0.5,
            roughness: 0.35,
            emissive: 0x300010,
            emissiveIntensity: 0.6
          }));
          plate.position.z = 0.16;
          g.add(plate);
          var ruby = new T.Mesh(new T.IcosahedronGeometry(0.19, 0), gemMat(0xff2a4a, 1.15));
          ruby.scale.set(0.9, 1.4, 0.7);
          ruby.position.set(0, 0.04, 0.27);
          g.add(ruby);
          var ws = new T.Shape();
          ws.moveTo(0, 0.05);
          ws.bezierCurveTo(0.24, 0.34, 0.62, 0.4, 1.0, 0.14);
          ws.bezierCurveTo(0.76, 0.14, 0.6, 0.1, 0.5, 0);
          ws.bezierCurveTo(0.68, 0, 0.78, -0.08, 0.86, -0.22);
          ws.bezierCurveTo(0.56, -0.14, 0.32, -0.1, 0, -0.12);
          ws.lineTo(0, 0.05);
          var wg = new T.ExtrudeGeometry(ws, {
            depth: 0.05,
            bevelEnabled: true,
            bevelThickness: 0.02,
            bevelSize: 0.02,
            bevelSegments: 1,
            curveSegments: 12
          });
          var wr = new T.Mesh(wg, gd);
          wr.position.set(0.3, 0.26, -0.03);
          g.add(wr);
          var wl = new T.Mesh(wg, gd);
          wl.scale.x = -1;
          wl.position.set(-0.3, 0.26, -0.03);
          g.add(wl);
          var ring = new T.Mesh(new T.TorusGeometry(0.15, 0.045, 8, 20), gd);
          ring.position.set(0, 0.7, 0);
          g.add(ring);
          var ball = new T.Mesh(new T.SphereGeometry(0.09, 10, 8), gemMat(0xfff27a, 1));
          ball.position.set(0, 0.88, 0);
          g.add(ball);
          var glow = new T.Sprite(new T.SpriteMaterial({
            map: glowTex("rgba(255,70,90,.95)", "rgba(255,40,70,.35)"),
            blending: T.AdditiveBlending,
            transparent: true,
            depthWrite: false,
            opacity: 0.8,
            fog: false
          }));
          glow.scale.setScalar(1.5);
          glow.position.set(0, 0.04, 0.35);
          g.add(glow);
          g.userData.glow = glow;
          return g;
        }
        var _peg = null,
          _fin = null;

        function pegGeo() {
          if (_peg) return _peg;
          var pts = [
            [0.001, 0],
            [0.21, 0],
            [0.21, 0.07],
            [0.11, 0.12],
            [0.11, 0.32],
            [0.2, 0.38],
            [0.19, 0.5],
            [0.13, 0.62],
            [0.001, 0.68]
          ].map(function(q) {
            return new THREE.Vector2(q[0], q[1]);
          });
          return (_peg = new THREE.LatheGeometry(pts, 14));
        }

        function finialGeo() {
          if (_fin) return _fin;
          var pts = [
            [0.001, 0],
            [0.24, 0],
            [0.24, 0.05],
            [0.14, 0.12],
            [0.12, 0.34],
            [0.22, 0.42],
            [0.2, 0.5],
            [0.001, 0.52]
          ].map(function(q) {
            return new THREE.Vector2(q[0], q[1]);
          });
          return (_fin = new THREE.LatheGeometry(pts, 12));
        }
        var FLAME_V = "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}";
        var FLAME_F = "varying vec2 vUv;uniform float t;uniform float ph;uniform vec3 c0;uniform vec3 c1;" +
          "float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}" +
          "float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}" +
          "float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}" +
          "void main(){float x=(vUv.x-.5)*2.;float y=vUv.y;float tt=t+ph;" +
          "float w=n(vec2(tt*1.7,y*2.))-.5;x+=w*.5*y;" +
          "float q=fbm(vec2(x*1.4,y*2.6-tt*2.6));" +
          "float body=1.-abs(x)*(.95+y*1.5)-y*.78+(q-.5)*1.1*(y+.12);" +
          "float a=smoothstep(.0,.5,body);float core=smoothstep(.38,.95,body);" +
          "vec3 col=mix(c0,c1,core);col=mix(col,vec3(1.,.96,.78),core*core*.85);" +
          "gl_FragColor=vec4(col*(.7+a*.9),a*smoothstep(1.,.82,y)*smoothstep(0.,.08,y));}";

        function flameMat(c0, c1, ph) {
          return new THREE.ShaderMaterial({
            uniforms: {
              t: {
                value: 0
              },
              ph: {
                value: ph || 0
              },
              c0: {
                value: new THREE.Color(c0)
              },
              c1: {
                value: new THREE.Color(c1)
              }
            },
            vertexShader: FLAME_V,
            fragmentShader: FLAME_F,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: 2,
            fog: false
          });
        }
        /* api obor: tiga bidang menyilang dengan shader derau (siluet bergolak, bukan kerucut) + percikan naik */
        function mkFlame(x, y, z, sc, ph) {
          var T = THREE,
            g = new T.Group();
          g.position.set(x, y, z);
          var mo = flameMat(0xff4a08, 0xffb020, ph),
            mi = flameMat(0xff9a20, 0xfff0a0, ph + 3.1),
            mats = [mo, mi];
          var geo = new T.PlaneGeometry(1.5, 2.6);
          geo.translate(0, 1.3, 0);
          [0, 1.0472, 2.0944].forEach(function(a) {
            var m = new T.Mesh(geo, mo);
            m.rotation.y = a;
            m.frustumCulled = false;
            g.add(m);
          });
          var gi = new T.PlaneGeometry(0.9, 1.7);
          gi.translate(0, 0.85, 0.02);
          [0.5, 1.55].forEach(function(a) {
            var m = new T.Mesh(gi, mi);
            m.rotation.y = a;
            m.frustumCulled = false;
            g.add(m);
          });
          var em = [];
          for (var i = 0; i < 5; i++) {
            var s = new T.Sprite(new T.SpriteMaterial({
              map: glowTex("rgba(255,230,150,1)", "rgba(255,120,30,.6)"),
              blending: T.AdditiveBlending,
              transparent: true,
              depthWrite: false,
              fog: false
            }));
            s.scale.setScalar(0.18);
            g.add(s);
            em.push(s);
          }
          var gl = new T.Sprite(new T.SpriteMaterial({
            map: glowTex("rgba(255,170,60,.9)", "rgba(255,90,20,.25)"),
            blending: T.AdditiveBlending,
            transparent: true,
            depthWrite: false,
            opacity: 0.55,
            fog: false
          }));
          gl.scale.setScalar(3.4);
          gl.position.y = 0.9;
          g.add(gl);
          g.scale.setScalar(sc || 1);
          g.userData.upd = function(t) {
            mats.forEach(function(m) {
              m.uniforms.t.value = t;
            });
            em.forEach(function(s, i) {
              var u = ((t * 0.55 + i * 0.2 + ph) % 1);
              s.position.set(Math.sin(t * 3 + i * 2.1 + ph) * 0.32 * u, 0.6 + u * 2.6, Math.cos(t * 2.4 + i) * 0.28 * u);
              s.material.opacity = 1 - u;
              s.scale.setScalar(0.22 * (1 - u * 0.7));
            });
            gl.material.opacity = 0.45 + 0.15 * Math.sin(t * 11 + ph) + 0.08 * Math.sin(t * 19);
          };
          return g;
        }
        /* ---------- panggung batu dengan lingkaran rune (gaya arena kuno): cincin bata, garis putih, mandala emas ---------- */
        function runeTex() {
          var S = 1024,
            c = document.createElement("canvas");
          c.width = c.height = S;
          var x = c.getContext("2d"),
            C = S / 2;
          var g = x.createRadialGradient(C, C, 20, C, C, C);
          g.addColorStop(0, "#232a44");
          g.addColorStop(0.7, "#1a2036");
          g.addColorStop(1, "#10131f");
          x.fillStyle = g;
          x.fillRect(0, 0, S, S);
          x.save();
          x.beginPath();
          x.arc(C, C, C, 0, 6.2832);
          x.clip();
          for (var i = 0; i < 900; i++) {
            x.fillStyle = "rgba(255,255,255," + (Math.random() * 0.035) + ")";
            x.fillRect(Math.random() * S, Math.random() * S, 2 + Math.random() * 14, 2);
          }
          /* cincin bata luar */
          for (var r = 0; r < 2; r++) {
            var r0 = C * (0.84 + r * 0.08),
              r1 = r0 + C * 0.08,
              n = 56 + r * 8;
            for (var k = 0; k < n; k++) {
              var a0 = k / n * 6.2832 + (r ? 0.05 : 0),
                a1 = a0 + 6.2832 / n - 0.012;
              x.fillStyle = (k + r) % 2 ? "#2b3250" : "#232944";
              x.beginPath();
              x.arc(C, C, r1, a0, a1);
              x.arc(C, C, r0, a1, a0, true);
              x.closePath();
              x.fill();
            }
          }
          x.strokeStyle = "#e9f2ff";
          x.shadowColor = "#9fd0ff";
          x.shadowBlur = 12;
          [
            [0.80, 5],
            [0.74, 2.5],
            [0.62, 4],
            [0.5, 2.5],
            [0.38, 4],
            [0.27, 3]
          ].forEach(function(q) {
            x.lineWidth = q[1];
            x.beginPath();
            x.arc(C, C, C * q[0], 0, 6.2832);
            x.stroke();
          });
          /* titik-titik dan tanda ukur */
          x.fillStyle = "#e9f2ff";
          for (var d = 0; d < 48; d++) {
            var da = d / 48 * 6.2832;
            x.beginPath();
            x.arc(C + Math.cos(da) * C * 0.68, C + Math.sin(da) * C * 0.68, 4, 0, 6.2832);
            x.fill();
          }
          x.lineWidth = 2.5;
          for (var t = 0; t < 96; t++) {
            var ta = t / 96 * 6.2832,
              l = t % 4 ? 0.02 : 0.04;
            x.beginPath();
            x.moveTo(C + Math.cos(ta) * C * 0.56, C + Math.sin(ta) * C * 0.56);
            x.lineTo(C + Math.cos(ta) * C * (0.56 + l), C + Math.sin(ta) * C * (0.56 + l));
            x.stroke();
          }
          /* garis silang */
          x.lineWidth = 5;
          for (var q2 = 0; q2 < 4; q2++) {
            var qa = q2 * 1.5708;
            x.beginPath();
            x.moveTo(C + Math.cos(qa) * C * 0.27, C + Math.sin(qa) * C * 0.27);
            x.lineTo(C + Math.cos(qa) * C * 0.98, C + Math.sin(qa) * C * 0.98);
            x.stroke();
            for (var m = 0; m < 4; m++) {
              var mr = C * (0.4 + m * 0.14),
                px = C + Math.cos(qa) * mr,
                py = C + Math.sin(qa) * mr;
              x.beginPath();
              x.moveTo(px - Math.sin(qa) * 14, py + Math.cos(qa) * 14);
              x.lineTo(px + Math.sin(qa) * 14, py - Math.cos(qa) * 14);
              x.stroke();
            }
          }
          /* mandala emas */
          x.shadowColor = "#ffd24a";
          x.shadowBlur = 22;
          x.fillStyle = "#ffd24a";
          for (var p = 0; p < 16; p++) {
            var pa = p / 16 * 6.2832,
              pr = p % 2 ? 0.2 : 0.3;
            x.save();
            x.translate(C, C);
            x.rotate(pa);
            x.beginPath();
            x.moveTo(0, 0);
            x.lineTo(C * pr * 0.34, -C * 0.045);
            x.lineTo(C * pr, 0);
            x.lineTo(C * pr * 0.34, C * 0.045);
            x.closePath();
            x.fill();
            x.restore();
          }
          x.shadowBlur = 0;
          x.fillStyle = "#15182a";
          x.beginPath();
          x.arc(C, C, C * 0.1, 0, 6.2832);
          x.fill();
          x.strokeStyle = "#ffd24a";
          x.lineWidth = 4;
          x.stroke();
          x.fillStyle = "#fff2a8";
          x.beginPath();
          x.arc(C, C, C * 0.04, 0, 6.2832);
          x.fill();
          x.restore();
          var t2 = new THREE.CanvasTexture(c);
          t2.anisotropy = 4;
          return t2;
        }

        function mkRunePlatform() {
          var T = THREE,
            g = new T.Group();
          var slate = new T.MeshStandardMaterial({
              color: 0x4a5068,
              roughness: 0.85,
              flatShading: true
            }),
            slate2 = new T.MeshStandardMaterial({
              color: 0x394058,
              roughness: 0.9,
              flatShading: true
            });
          var tx = runeTex();
          var top = new T.Mesh(new T.CircleGeometry(6.05, 72), new T.MeshStandardMaterial({
            map: tx,
            emissiveMap: tx,
            emissive: 0xffffff,
            emissiveIntensity: 0.55,
            roughness: 0.7
          }));
          top.rotation.x = -Math.PI / 2;
          top.position.y = 1.07;
          g.add(top);
          var rimA = new T.Mesh(new T.CylinderGeometry(6.15, 6.35, 0.42, 48), slate);
          rimA.position.y = 0.87;
          g.add(rimA);
          var rimB = new T.Mesh(new T.TorusGeometry(6.12, 0.1, 8, 72), new T.MeshStandardMaterial({
            color: 0xe9f2ff,
            emissive: 0x9fd0ff,
            emissiveIntensity: 0.9
          }));
          rimB.rotation.x = Math.PI / 2;
          rimB.position.y = 1.08;
          g.add(rimB);
          /* serpihan batu bulat di tepi, seperti pulau batu di danau */
          var rg = new T.DodecahedronGeometry(1, 0),
            seed = 7,
            rnd2 = function() {
              seed = (seed * 16807) % 2147483647;
              return seed / 2147483647;
            };
          for (var i = 0; i < 26; i++) {
            var a = i / 26 * 6.2832 + rnd2() * 0.15,
              r = 6.6 + rnd2() * 0.9,
              s = 0.45 + rnd2() * 0.7;
            var m = new T.Mesh(rg, i % 3 ? slate2 : slate);
            m.scale.set(s * 1.2, s * 0.55, s);
            m.position.set(Math.cos(a) * r, 0.5 + rnd2() * 0.25, Math.sin(a) * r);
            m.rotation.set(rnd2() * 3, rnd2() * 6, rnd2() * 3);
            g.add(m);
          }
          /* delapan tugu rune bercahaya mengelilingi panggung */
          var stones = [];
          for (var j = 0; j < 8; j++) {
            var ja = j / 8 * 6.2832 + 0.39,
              st = new T.Group();
            var sb = new T.Mesh(new T.BoxGeometry(0.5, 1.5, 0.4), slate);
            sb.position.y = 0.75;
            st.add(sb);
            var sg = new T.Mesh(new T.OctahedronGeometry(0.2, 0), gemMat(0x7fd0ff, 1.3));
            sg.scale.y = 1.6;
            sg.position.y = 1.85;
            st.add(sg);
            st.position.set(Math.cos(ja) * 5.2, 1.07, Math.sin(ja) * 5.2);
            st.rotation.y = -ja + 1.5708;
            g.add(st);
            stones.push(sg);
          }
          return {
            g: g,
            f: function(t, sp) {
              top.material.emissiveIntensity = 0.5 + 0.15 * Math.sin(t * 2) + (sp ? 0.3 : 0);
              stones.forEach(function(s, i) {
                s.position.y = 1.85 + Math.sin(t * 2 + i) * 0.1;
                s.rotation.y = t * 1.5 + i;
              });
            }
          };
        }
        /* ---------- obelisk kristal melayang + inti armilari: bagian dari remodel roda ---------- */
        function mkPylon(side, col, cy) {
          var T = THREE,
            g = new T.Group(),
            gd = goldMat();
          var slate = new T.MeshStandardMaterial({
            color: 0x4a5068,
            roughness: 0.85,
            flatShading: true
          });
          var pts = [
            [0.001, 0],
            [0.95, 0],
            [0.95, 0.35],
            [0.62, 0.55],
            [0.5, 1.6],
            [0.7, 1.9],
            [0.46, 2.1],
            [0.001, 2.15]
          ].map(function(q) {
            return new T.Vector2(q[0], q[1]);
          });
          var base = new T.Mesh(new T.LatheGeometry(pts, 8), slate);
          base.position.y = 1.07;
          g.add(base);
          var cm = gemMat(col, 1.25);
          cm.transparent = true;
          cm.opacity = 0.95;
          var cr = new T.Mesh(new T.OctahedronGeometry(0.75, 0), cm);
          cr.scale.set(0.8, 2.0, 0.8);
          cr.position.y = 4.4;
          g.add(cr);
          var cin = new T.Mesh(new T.OctahedronGeometry(0.35, 0), new T.MeshBasicMaterial({
            color: 0xffffff
          }));
          cin.scale.y = 2;
          cin.position.y = 4.4;
          g.add(cin);
          var rings = [0.9, 1.15].map(function(r, i) {
            var m = new T.Mesh(new T.TorusGeometry(r, 0.05, 8, 40), gd);
            m.position.y = 4.4;
            g.add(m);
            return m;
          });
          var sh = [];
          for (var i = 0; i < 5; i++) {
            var s = new T.Mesh(new T.OctahedronGeometry(0.13, 0), gemMat(col, 1));
            s.scale.y = 1.5;
            g.add(s);
            sh.push(s);
          }
          var gl = new T.Sprite(new T.SpriteMaterial({
            map: glowTex("rgba(255,255,255,.95)", "rgba(120,200,255,.3)"),
            color: col,
            blending: T.AdditiveBlending,
            transparent: true,
            depthWrite: false,
            opacity: 0.8,
            fog: false
          }));
          gl.scale.setScalar(4.2);
          gl.position.y = 4.4;
          g.add(gl);
          g.position.set(side * 5.5, 0, -0.3);
          return {
            g: g,
            f: function(t) {
              cr.rotation.y = t * 1.1 * side;
              cin.rotation.y = -t * 2;
              cr.position.y = cin.position.y = 4.4 + Math.sin(t * 1.6 + side) * 0.18;
              gl.position.y = cr.position.y;
              rings[0].position.y = rings[1].position.y = cr.position.y;
              rings[0].rotation.set(t * 0.8, t * 0.4, 0.2);
              rings[1].rotation.set(1.2, -t * 0.7, t * 0.5);
              sh.forEach(function(s, i) {
                var a = t * 1.4 + i / 5 * 6.283;
                s.position.set(Math.cos(a) * 1.25, cr.position.y + Math.sin(a * 1.6) * 0.9, Math.sin(a) * 1.25);
                s.rotation.y = t * 3;
              });
              gl.material.opacity = 0.65 + 0.2 * Math.sin(t * 3 + side);
            },
            top: new T.Vector3(side * 5.5, 4.4, -0.3)
          };
        }

        function mkCore(wh) {
          var T = THREE,
            g = new T.Group(),
            gd = goldMat();
          var core = new T.Mesh(new T.IcosahedronGeometry(0.62, 1), new T.MeshStandardMaterial({
            color: 0xfff1b0,
            emissive: 0xffb62a,
            emissiveIntensity: 1.4,
            metalness: 0.2,
            roughness: 0.15,
            flatShading: true
          }));
          g.add(core);
          var rings = [0.95, 1.12, 1.3].map(function(r, i) {
            var m = new T.Mesh(new T.TorusGeometry(r, 0.045 - i * 0.008, 8, 48), gd);
            g.add(m);
            return m;
          });
          var sats = [];
          for (var i = 0; i < 4; i++) {
            var s = new T.Mesh(new T.OctahedronGeometry(0.1, 0), gemMat([0xff4f8b, 0x4fd8ff, 0x7dff7a, 0xc070ff][i], 1.2));
            s.scale.y = 1.5;
            g.add(s);
            sats.push(s);
          }
          var gl = new T.Sprite(new T.SpriteMaterial({
            map: glowTex("rgba(255,240,170,1)", "rgba(255,150,40,.4)"),
            blending: T.AdditiveBlending,
            transparent: true,
            depthWrite: false,
            opacity: 0.9,
            fog: false
          }));
          gl.scale.setScalar(3.3);
          gl.position.z = 0.1;
          g.add(gl);
          g.position.z = 0.55;
          return {
            g: g,
            f: function(t, sp) {
              core.rotation.set(t * 0.9, t * 1.3, 0);
              core.scale.setScalar(1 + 0.06 * Math.sin(t * 5) + (sp ? 0.12 : 0));
              rings[0].rotation.set(t * 1.1, t * 0.5, 0);
              rings[1].rotation.set(0.9, -t * 0.9, t * 0.6);
              rings[2].rotation.set(-t * 0.6, 0.5, -t * 0.9);
              sats.forEach(function(s, i) {
                var a = t * 2 + i * 1.57,
                  r = 1.5;
                s.position.set(Math.cos(a) * r, Math.sin(a) * r, Math.sin(a * 2) * 0.3);
                s.rotation.z = a;
              });
              gl.material.opacity = 0.7 + 0.2 * Math.sin(t * 4);
            }
          };
        }

        function addMat(c, o) {
          return new THREE.MeshBasicMaterial({
            color: c,
            transparent: true,
            opacity: o,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            fog: false
          });
        }

        function build() {
          var G = new THREE.Group(),
            T = THREE;
          var ang = Math.atan2(-WX, -WZ);
          G.position.set(WX, 0, WZ);
          G.rotation.y = ang;
          var gold = new T.MeshStandardMaterial({
              color: 0xffc83a,
              metalness: 0.75,
              roughness: 0.28
            }),
            stone = new T.MeshStandardMaterial({
              color: 0x6a6e7c,
              roughness: 0.8,
              flatShading: true
            }),
            dark = new T.MeshStandardMaterial({
              color: 0x2a1470,
              metalness: 0.2,
              roughness: 0.6
            });
          var b1 = new T.Mesh(new T.CylinderGeometry(6.2, 6.8, 0.7, 20), stone);
          b1.position.y = 0.35;
          G.add(b1);
          var rn = [];
          for (var q = 0; q < 12; q++) {
            var a = q / 12 * 6.283,
              bm = new T.MeshStandardMaterial({
                color: 0xffffff,
                emissive: q % 2 ? 0xffe27a : 0xff4f8b,
                emissiveIntensity: 1
              }),
              bb = new T.Mesh(new T.SphereGeometry(0.15, 8, 6), bm);
            bb.position.set(Math.cos(a) * 5.7, 1.15, Math.sin(a) * 5.7);
            G.add(bb);
            rn.push(bm);
          }
          var stand = new T.Mesh(new T.CylinderGeometry(0.22, 0.7, WH - R, 8), new T.MeshStandardMaterial({
            color: 0x2a3050,
            metalness: 0.7,
            roughness: 0.35,
            flatShading: true
          }));
          stand.position.set(0, 1.1 + (WH - R) / 2, -0.55);
          G.add(stand);
          var pedG = new T.Mesh(new T.OctahedronGeometry(0.8, 0), gemMat(0x4fd8ff, 1.2));
          pedG.scale.set(1, 1.5, 1);
          pedG.position.set(0, WH - R + 0.9, -0.55);
          G.add(pedG);
          var wh = new T.Group();
          wh.position.set(0, WH + 1.1, 0);
          G.add(wh);
          var glow = new T.Mesh(new T.CircleGeometry(R + 1.2, 40), addMat(0xffb02e, 0.2));
          glow.position.set(0, WH + 1.1, -0.9);
          G.add(glow);
          var rim = new T.Mesh(new T.TorusGeometry(R + 0.14, 0.26, 16, 64), gold);
          rim.position.z = 0.1;
          rim.userData.keep = 1;
          wh.add(rim);
          var rim2 = new T.Mesh(new T.TorusGeometry(R - 0.05, 0.08, 8, 64), new T.MeshStandardMaterial({
            color: 0xfff2b0,
            metalness: 0.9,
            roughness: 0.15
          }));
          rim2.position.z = 0.32;
          wh.add(rim2);
          var back = new T.Mesh(new T.CylinderGeometry(R + 0.1, R + 0.1, 0.5, 40), dark);
          back.rotation.x = Math.PI / 2;
          back.position.z = -0.2;
          back.userData.keep = 1;
          wh.add(back);
          var bulbs = [];
          for (var q2 = 0; q2 < 24; q2++) {
            var ba = q2 * Math.PI / 12,
              bm2 = new T.MeshStandardMaterial({
                color: 0xffffff,
                emissive: q2 % 2 ? 0xffe27a : 0xff4f8b,
                emissiveIntensity: 1
              }),
              bl = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), bm2);
            bl.position.set(Math.cos(ba) * (R + 0.14), Math.sin(ba) * (R + 0.14), 0.42);
            wh.add(bl);
            bulbs.push(bm2);
          }
          var pieDepth = 0.3;
          for (var i = 0; i < N; i++) {
            var a0 = i * SEG,
              sh = new T.Shape(),
              r0 = 1.45;
            sh.moveTo(Math.cos(a0) * r0, Math.sin(a0) * r0);
            sh.lineTo(Math.cos(a0) * R, Math.sin(a0) * R);
            sh.absarc(0, 0, R, a0, a0 + SEG, false);
            sh.lineTo(Math.cos(a0 + SEG) * r0, Math.sin(a0 + SEG) * r0);
            sh.absarc(0, 0, r0, a0 + SEG, a0, true);
            var geo = new T.ExtrudeGeometry(sh, {
              depth: pieDepth,
              bevelEnabled: true,
              bevelThickness: 0.09,
              bevelSize: 0.07,
              bevelSegments: 3,
              curveSegments: 10
            });
            var k = KIND[i],
              mt = new T.MeshStandardMaterial({
                color: COL[i],
                metalness: k == "c" ? 0.2 : 0.5,
                roughness: 0.3,
                emissive: k == "c" ? 0x000000 : COL[i],
                emissiveIntensity: k == "c" ? 0 : 0.22
              });
            var me = new T.Mesh(geo, mt);
            me.position.z = -0.1;
            me.userData.keep = 1;
            wh.add(me);
            var ish = new T.Shape(),
              ia = 0.06,
              ir0 = r0 + 0.3,
              ir1 = R - 0.34;
            ish.moveTo(Math.cos(a0 + ia) * ir0, Math.sin(a0 + ia) * ir0);
            ish.lineTo(Math.cos(a0 + ia) * ir1, Math.sin(a0 + ia) * ir1);
            ish.absarc(0, 0, ir1, a0 + ia, a0 + SEG - ia, false);
            ish.lineTo(Math.cos(a0 + SEG - ia) * ir0, Math.sin(a0 + SEG - ia) * ir0);
            ish.absarc(0, 0, ir0, a0 + SEG - ia, a0 + ia, true);
            var inl = new T.Mesh(new T.ExtrudeGeometry(ish, {
              depth: 0.07,
              bevelEnabled: true,
              bevelThickness: 0.05,
              bevelSize: 0.05,
              bevelSegments: 2,
              curveSegments: 8
            }), new T.MeshStandardMaterial({
              color: new T.Color(COL[i]).lerp(new T.Color(0xffffff), 0.28),
              emissive: COL[i],
              emissiveIntensity: 0.5,
              metalness: 0.15,
              roughness: 0.08
            }));
            inl.position.z = 0.2;
            wh.add(inl);
            var rib = new T.Mesh(new T.BoxGeometry(R, 0.09, 0.14), gold);
            rib.position.set(Math.cos(a0) * R / 2, Math.sin(a0) * R / 2, 0.33);
            rib.rotation.z = a0;
            wh.add(rib);
            var am = a0 + SEG / 2,
              ca = Math.cos(am),
              sa = Math.sin(am);
            var lp = new T.Mesh(new T.PlaneGeometry(1.8, 0.9), new T.MeshBasicMaterial({
              map: tex(i),
              transparent: true,
              depthWrite: false
            }));
            lp.position.set(ca * R * 0.52, sa * R * 0.52, 0.34);
            lp.rotation.z = am;
            wh.add(lp);
            var pp = prop(i);
            pp.scale.setScalar(0.8);
            pp.position.set(ca * R * 0.8, sa * R * 0.8, 0.45);
            pp.rotation.z = am - Math.PI / 2;
            wh.add(pp);
          }
          var hub = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 0.2, 20), gold);
          hub.rotation.x = Math.PI / 2;
          hub.position.z = 0.0;
          wh.add(hub);
          var coreO = mkCore(wh);
          wh.add(coreO.g);
          window.__wcore = coreO;
          var cap2 = coreO.g;
          var rt2 = new T.Mesh(new T.CircleGeometry(R, 64), new T.MeshBasicMaterial({
            map: runeTex(),
            transparent: true,
            opacity: 0.55,
            blending: T.AdditiveBlending,
            depthWrite: false,
            fog: false
          }));
          rt2.position.z = -0.04;
          wh.add(rt2);
          var pg = new T.Group();
          pg.position.set(0, WH + 1.1 + R + 0.55, 0.6);
          var pt = mkPointer();
          pg.add(pt);
          G.add(pg);
          /* tanda "siap" melayang */
          var mark = new T.Mesh(new T.OctahedronGeometry(0.5), new T.MeshBasicMaterial({
            color: 0xfff27a,
            fog: false
          }));
          mark.position.set(0, WH + R + 3.1, 0);
          G.add(mark);
          var mk2 = new T.Mesh(new T.SphereGeometry(0.9, 10, 8), addMat(0xffd23f, 0.3));
          mk2.position.copy(mark.position);
          G.add(mk2);
          /* tiang cahaya + gelombang kejut */
          var pil = new T.Mesh(new T.CylinderGeometry(1.2, 2.4, 34, 20, 1, true), addMat(0xffe27a, 0));
          pil.position.y = 17;
          G.add(pil);
          var sw = new T.Mesh(new T.RingGeometry(0.8, 1.2, 40), addMat(0xffffff, 0));
          sw.rotation.x = -Math.PI / 2;
          sw.position.y = 1.2;
          G.add(sw);
          var bm3 = [];
          for (var z = 0; z < 8; z++) {
            var bmm = new T.Mesh(new T.PlaneGeometry(0.7, 15), addMat(COL[z * 1 + 1], 0));
            bmm.position.set(0, WH + 1.1, -1.0);
            bmm.geometry.translate(0, 7.5, 0);
            bmm.rotation.z = z / 8 * 6.283;
            bm3.push(bmm);
            G.add(bmm);
          }
          /* partikel */
          var NP = 220,
            pos = new Float32Array(NP * 3),
            col = new Float32Array(NP * 3),
            vel = new Float32Array(NP * 3),
            life = new Float32Array(NP);
          var pgeo = new T.BufferGeometry();
          pgeo.setAttribute("position", new T.BufferAttribute(pos, 3));
          pgeo.setAttribute("color", new T.BufferAttribute(col, 3));
          var pts = new T.Points(pgeo, new T.PointsMaterial({
            size: 0.55,
            vertexColors: true,
            transparent: true,
            depthWrite: false,
            blending: T.AdditiveBlending,
            sizeAttenuation: true,
            fog: false
          }));
          pts.frustumCulled = false;
          G.add(pts);
          /* hadiah melayang */
          var rew = new T.Group();
          rew.visible = false;
          G.add(rew);
          LW.add(G);
          /* tabrakan tidak perlu: situs "Roda Undian" sudah mendaftarkan lingkaran */
          W = {
            G: G,
            wh: wh,
            bulbs: bulbs,
            rn: rn,
            pg: pg,
            mark: mark,
            mk2: mk2,
            pil: pil,
            sw: sw,
            beams: bm3,
            pts: pts,
            pos: pos,
            col: col,
            vel: vel,
            life: life,
            NP: NP,
            rew: rew,
            hub: hub,
            rz: 0,
            anim: null,
            t0: 0,
            burstT: -9,
            fx: 0,
            rewT: 0
          };
        }

        function spark(n, x, y, z, sp, up, c1, c2) {
          var w = W,
            c = new THREE.Color();
          for (var k = 0; k < n; k++) {
            var i = -1;
            for (var q = 0; q < w.NP; q++)
              if (w.life[q] <= 0) {
                i = q;
                break;
              } if (i < 0) return;
            var a = Math.random() * 6.283,
              s = sp * (0.4 + Math.random());
            w.pos[i * 3] = x;
            w.pos[i * 3 + 1] = y;
            w.pos[i * 3 + 2] = z;
            w.vel[i * 3] = Math.cos(a) * s;
            w.vel[i * 3 + 1] = up * (0.5 + Math.random());
            w.vel[i * 3 + 2] = Math.sin(a) * s * 0.6;
            w.life[i] = 1 + Math.random() * 1.2;
            c.set(Math.random() < 0.5 ? c1 : c2);
            w.col[i * 3] = c.r;
            w.col[i * 3 + 1] = c.g;
            w.col[i * 3 + 2] = c.b;
          }
        }

        function partTick(dt) {
          var w = W,
            any = 0;
          for (var i = 0; i < w.NP; i++) {
            if (w.life[i] <= 0) {
              w.pos[i * 3 + 1] = -50;
              continue;
            }
            any = 1;
            w.life[i] -= dt;
            w.vel[i * 3 + 1] -= 9 * dt;
            w.pos[i * 3] += w.vel[i * 3] * dt;
            w.pos[i * 3 + 1] += w.vel[i * 3 + 1] * dt;
            w.pos[i * 3 + 2] += w.vel[i * 3 + 2] * dt;
            var f = Math.min(1, w.life[i] * 1.5);
            w.col[i * 3] *= 0.5 + 0.5 * f;
          }
          w.pts.geometry.attributes.position.needsUpdate = true;
          w.pts.geometry.attributes.color.needsUpdate = true;
          return any;
        }
        /* ---------- suara putar (assets/sound/spin.ogg) ---------- */
        var SPN = null;
        try {
          SPN = new Audio("assets/sound/spin.ogg");
          SPN.preload = "auto";
          SPN.volume = 0.9;
        } catch (e) {
          SPN = null;
        }

        function spinSnd(on) {
          if (!SPN) return;
          try {
            if (on) {
              SPN.currentTime = 0;
              var pr_ = SPN.play();
              if (pr_ && pr_.catch) pr_.catch(function() {});
            } else {
              var v0 = SPN.volume,
                n = 0,
                iv = setInterval(function() {
                  n++;
                  SPN.volume = Math.max(0, v0 * (1 - n / 8));
                  if (n >= 8) {
                    clearInterval(iv);
                    SPN.pause();
                    SPN.volume = 0.9;
                  }
                }, 50);
            }
          } catch (e) {}
        }

        function glowTex(c0, c1) {
          var c = document.createElement("canvas");
          c.width = c.height = 128;
          var x = c.getContext("2d"),
            g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
          g.addColorStop(0, c0);
          g.addColorStop(0.45, c1);
          g.addColorStop(1, "rgba(0,0,0,0)");
          x.fillStyle = g;
          x.fillRect(0, 0, 128, 128);
          return new THREE.CanvasTexture(c);
        }

        function circleTex() {
          var c = document.createElement("canvas");
          c.width = c.height = 512;
          var x = c.getContext("2d");
          x.translate(256, 256);
          x.strokeStyle = "#fff";
          x.fillStyle = "#fff";
          x.shadowColor = "#ffd23f";
          x.shadowBlur = 10;
          x.lineWidth = 5;
          [240, 226, 170, 120].forEach(function(r, i) {
            x.beginPath();
            x.arc(0, 0, r, 0, 6.2832);
            x.lineWidth = i == 1 ? 2 : 5;
            x.stroke();
          });
          for (var i = 0; i < 12; i++) {
            x.save();
            x.rotate(i * Math.PI / 6);
            x.fillRect(-4, -236, 8, 30);
            x.beginPath();
            x.moveTo(0, -200);
            x.lineTo(-12, -172);
            x.lineTo(12, -172);
            x.closePath();
            x.fill();
            x.restore();
          }
          x.lineWidth = 4;
          x.beginPath();
          for (var j = 0; j < 6; j++) {
            var a = j * Math.PI / 3 * 2 - Math.PI / 2;
            x.lineTo(Math.cos(a) * 170, Math.sin(a) * 170);
          }
          x.closePath();
          x.stroke();
          x.beginPath();
          for (var j2 = 0; j2 < 6; j2++) {
            var a2 = j2 * Math.PI / 3 * 2 + Math.PI / 2;
            x.lineTo(Math.cos(a2) * 170, Math.sin(a2) * 170);
          }
          x.closePath();
          x.stroke();
          for (var k = 0; k < 24; k++) {
            x.save();
            x.rotate(k * Math.PI / 12);
            x.fillRect(-2, -150, 4, 14);
            x.restore();
          }
          var q = new THREE.CanvasTexture(c);
          q.anisotropy = 4;
          return q;
        }

        function bannerTex() {
          var c = document.createElement("canvas");
          c.width = 512;
          c.height = 128;
          var x = c.getContext("2d");
          var g = x.createLinearGradient(0, 0, 0, 128);
          g.addColorStop(0, "#6a1fd0");
          g.addColorStop(1, "#2a0c6a");
          x.fillStyle = g;
          x.fillRect(0, 0, 512, 128);
          x.strokeStyle = "#ffd23f";
          x.lineWidth = 8;
          x.strokeRect(8, 8, 496, 112);
          x.lineWidth = 2;
          x.strokeRect(20, 20, 472, 88);
          x.textAlign = "center";
          x.textBaseline = "middle";
          x.font = "900 52px Bungee,'Chakra Petch',sans-serif";
          x.lineWidth = 9;
          x.strokeStyle = "#1a0c47";
          x.strokeText("UNDIAN HARIAN", 256, 58);
          x.fillStyle = "#ffe27a";
          x.fillText("UNDIAN HARIAN", 256, 58);
          x.font = "700 20px 'Chakra Petch',sans-serif";
          x.fillStyle = "#fff";
          x.fillText("★  GRATIS 1x SEHARI  ★", 256, 100);
          var q = new THREE.CanvasTexture(c);
          q.anisotropy = 4;
          return q;
        }
        /* dekorasi megah: bingkai lengkung, roda gigi, paku, permata, kristal mengorbit, lingkaran sihir, obor */
        function decor() {
          var T = THREE,
            w = W,
            G = w.G,
            wh = w.wh,
            ex = [],
            cy = WH + 1.1;
          w.ex = ex;
          var gold2 = new T.MeshStandardMaterial({
            color: 0xffd24a,
            metalness: 0.95,
            roughness: 0.16,
            emissive: 0x442a00,
            emissiveIntensity: 0.45
          });
          var steel = new T.MeshStandardMaterial({
            color: 0x7a86a8,
            metalness: 0.9,
            roughness: 0.32
          });
          var bronze = new T.MeshStandardMaterial({
            color: 0xb8742a,
            metalness: 0.85,
            roughness: 0.35
          });
          var gg = window.BLN ? blnG("gear") : new T.CylinderGeometry(1, 1, 0.5, 18);
          /* dua roda gigi besar berputar berlawanan di belakang roda */
          [
            [R + 1.0, -0.8, 0.18, new T.MeshStandardMaterial({
              color: 0xd9a63a,
              metalness: 0.8,
              roughness: 0.3,
              emissive: 0x5a3800,
              emissiveIntensity: 0.9
            })],
            [R + 0.55, -1.0, -0.28, new T.MeshStandardMaterial({
              color: 0x5fb8e8,
              metalness: 0.7,
              roughness: 0.3,
              emissive: 0x0a3a66,
              emissiveIntensity: 1.0
            })]
          ].forEach(function(d) {
            var m = new T.Mesh(gg, d[3]);
            m.scale.set(d[0], 0.6, d[0]);
            m.rotation.x = Math.PI / 2;
            m.position.set(0, 0, d[1]);
            wh.add(m);
            ex.push({
              m: m,
              s: d[2],
              rot: 1
            });
          });
          /* paku roda di batas tiap irisan + permata di tepi */
          for (var i = 0; i < N; i++) {
            var a0 = i * SEG,
              am = a0 + SEG / 2;
            var peg = new T.Mesh(pegGeo(), gold2);
            peg.position.set(Math.cos(a0) * (R + 0.02), Math.sin(a0) * (R + 0.02), 0.5);
            peg.rotation.z = a0 - Math.PI / 2;
            wh.add(peg);
            var pb = new T.Mesh(new T.SphereGeometry(0.2, 10, 8), gold2);
            pb.position.set(Math.cos(a0) * (R - 0.1), Math.sin(a0) * (R - 0.1), 0.5);
            wh.add(pb);
            var gem = new T.Mesh(window.BLN ? blnG("gem2") : new T.OctahedronGeometry(1, 0), new T.MeshStandardMaterial({
              color: COL[i],
              emissive: COL[i],
              emissiveIntensity: 0.9,
              metalness: 0.2,
              roughness: 0.15
            }));
            gem.scale.setScalar(0.3);
            gem.position.set(Math.cos(am) * (R - 0.55), Math.sin(am) * (R - 0.55), 0.5);
            wh.add(gem);
          }
          /* lengkung mahkota + bintang + spanduk */
          /* halo cincin rune besar + 12 permata melayang + dua obelisk kristal */
          var hr = new T.Group();
          hr.position.set(0, cy, -0.9);
          G.add(hr);
          var hrMat = new T.MeshStandardMaterial({
            color: 0xffd24a,
            metalness: 0.95,
            roughness: 0.2,
            emissive: 0x6a4200,
            emissiveIntensity: 0.8
          });
          var hr1 = new T.Mesh(new T.TorusGeometry(R + 2.3, 0.1, 8, 96), hrMat);
          hr.add(hr1);
          var hr2 = new T.Mesh(new T.TorusGeometry(R + 2.7, 0.05, 6, 96), new T.MeshBasicMaterial({
            color: 0x9be8ff
          }));
          hr.add(hr2);
          var hrP = [];
          var hcol = [0xff2a4a, 0x2ab8ff, 0x5cff8a, 0xc070ff];
          for (var j = 0; j < 12; j++) {
            var ha = j / 12 * 6.283;
            var hg = new T.Mesh(new T.OctahedronGeometry(0.28, 0), gemMat(hcol[j % 4], 1.1));
            hg.scale.y = 1.7;
            hg.position.set(Math.cos(ha) * (R + 2.5), Math.sin(ha) * (R + 2.5), 0);
            hg.rotation.z = ha - Math.PI / 2;
            hr.add(hg);
            hrP.push(hg);
          }
          ex.push({
            f: function(t, sp_) {
              hr.rotation.z = t * (sp_ ? 0.5 : 0.08);
              hr2.rotation.z = -t * 0.3;
              hrP.forEach(function(g, i) {
                g.rotation.y = t * 2 + i;
              });
            }
          });
          [
            [-1, 0x4fd8ff],
            [1, 0xff5fa0]
          ].forEach(function(q) {
            var py = mkPylon(q[0], q[1]);
            G.add(py.g);
            ex.push({
              f: function(t) {
                py.f(t);
              }
            });
          });
          ex.push({
            f: function(t, sp_) {
              if (window.__wcore) window.__wcore.f(t, sp_);
            }
          });
          var star = new T.Mesh(new T.OctahedronGeometry(0.85, 0), new T.MeshStandardMaterial({
            color: 0xfff27a,
            emissive: 0xffb000,
            emissiveIntensity: 1.2,
            metalness: 0.4,
            roughness: 0.2
          }));
          star.scale.set(1, 1.5, 1);
          star.position.set(0, cy + R + 4.2, -0.1);
          G.add(star);
          ex.push({
            m: star,
            s: 1.6,
            rot: 0
          });
          var ban = new T.Mesh(new T.PlaneGeometry(6.6, 1.65), new T.MeshBasicMaterial({
            map: bannerTex(),
            side: 2
          }));
          ban.position.set(0, cy + R + 2.0, 0.15);
          G.add(ban);
          var ban2 = new T.Mesh(new T.BoxGeometry(6.9, 0.2, 0.22), gold2);
          ban2.position.set(0, cy + R + 2.9, 0.15);
          G.add(ban2);
          var rp = mkRunePlatform();
          G.add(rp.g);
          ex.push({
            f: function(t, sp_) {
              rp.f(t, sp_);
            }
          });
          /* lingkaran sihir di tanah + tiang cahaya halus */
          var mc = new T.Mesh(new T.PlaneGeometry(17, 17), new T.MeshBasicMaterial({
            map: circleTex(),
            transparent: true,
            opacity: 0.5,
            blending: T.AdditiveBlending,
            depthWrite: false,
            fog: false
          }));
          mc.rotation.x = -Math.PI / 2;
          mc.position.y = 1.2;
          G.add(mc);
          ex.push({
            f: function(t, sp_) {
              mc.rotation.z = t * (sp_ ? 0.9 : 0.15);
              mc.material.opacity = 0.35 + 0.15 * Math.sin(t * 2) + (sp_ ? 0.25 : 0);
            }
          });
          /* halo besar di belakang roda */
          var halo = new T.Mesh(new T.PlaneGeometry(2 * (R + 6), 2 * (R + 6)), new T.MeshBasicMaterial({
            map: glowTex("rgba(255,226,122,.9)", "rgba(255,120,60,.3)"),
            transparent: true,
            opacity: 0.3,
            blending: T.AdditiveBlending,
            depthWrite: false,
            fog: false
          }));
          halo.position.set(0, cy, -1.8);
          G.add(halo);
          ex.push({
            f: function(t, sp_) {
              halo.material.opacity = (sp_ ? 0.55 : 0.28) + 0.08 * Math.sin(t * 3);
              halo.scale.setScalar(1 + (sp_ ? 0.08 : 0.02) * Math.sin(t * 6));
            }
          });
          /* kristal mengorbit */
          var orb = new T.Group();
          orb.position.set(0, cy, 0.5);
          G.add(orb);
          var cg = window.BLN ? blnG("crys") : new T.OctahedronGeometry(1, 0);
          for (var c = 0; c < 10; c++) {
            var ca = c / 10 * 6.283,
              cm = new T.Mesh(cg, new T.MeshStandardMaterial({
                color: COL[c],
                emissive: COL[c],
                emissiveIntensity: 1,
                metalness: 0.2,
                roughness: 0.2,
                transparent: true,
                opacity: 0.92
              }));
            cm.scale.set(0.4, 1.3, 0.4);
            cm.position.set(Math.cos(ca) * (R + 3.6), Math.sin(ca) * (R + 3.6), 0);
            cm.rotation.z = ca - Math.PI / 2;
            orb.add(cm);
          }
          ex.push({
            f: function(t, sp_, dt) {
              orb.userData.v = (orb.userData.v || 0.15) + ((sp_ ? 1.8 : 0.15) - (orb.userData.v || 0.15)) * Math.min(1, dt * 2);
              orb.rotation.z -= orb.userData.v * dt;
            }
          });
          /* obor di empat sudut alas */
          [
            [-7.4, 2.0],
            [7.4, 2.0],
            [-6.6, -3.6],
            [6.6, -3.6]
          ].forEach(function(q) {
            var base = new T.Mesh(new T.CylinderGeometry(0.28, 0.45, 2.2, 8), steel);
            base.position.set(q[0], 2.2, q[1]);
            G.add(base);
            var bowl = new T.Mesh(new T.CylinderGeometry(0.6, 0.3, 0.45, 10), bronze);
            bowl.position.set(q[0], 3.45, q[1]);
            G.add(bowl);
            var ph = q[0] + q[1];
            var fl = mkFlame(q[0], 3.62, q[1], 0.72, ph);
            G.add(fl);
            ex.push({
              f: function(t) {
                fl.userData.upd(t);
              }
            });
          });
        }

        function tickSnd(sp) {
          if (window.ARW && ARW.tick) return ARW.tick(sp);
          try {
            tn(1300 + sp * 500, 0.035, "square", 0.045, 700);
          } catch (e) {}
        }
        /* ---------- putar ---------- */
        async function spin() {
          if (st.busy || !st.can || !W) return;
          st.busy = 1;
          refreshPrompt();
          var idx, prize;
          try {
            if (logged()) {
              var r = await api("wheel", {
                b: {}
              });
              idx = r.idx;
              prize = r.prize;
            } else {
              var u = new Uint32Array(1);
              crypto.getRandomValues(u);
              var Wt = [240, 200, 60, 120, 100, 30, 80, 50, 60, 30, 20, 10],
                x = u[0] % 1000,
                acc = 0;
              idx = 0;
              for (var i = 0; i < 12; i++) {
                acc += Wt[i];
                if (x < acc) {
                  idx = i;
                  break;
                }
              }
              prize = PR[idx];
              gSave(idx);
            }
          } catch (e) {
            st.busy = 0;
            try {
              toast(e.message || "Gagal memutar", "err");
            } catch (x2) {}
            if (e.code == 409) await refresh();
            refreshPrompt();
            return;
          }
          var gn = KIND[idx] == "c" ? "" : grant(idx);
          credit(prize);
          st.can = false;
          st.idx = idx;
          var from = W.rz,
            base = (90 - (idx * 30 + 15)) + (Math.random() * 14 - 7),
            to = base - 360 * (7 + Math.ceil((base - from) / 360));
          var durMs = 7600;
          try {
            if (SPN && isFinite(SPN.duration) && SPN.duration > 3) durMs = Math.max(6000, Math.min(14000, SPN.duration * 1000));
          } catch (e3) {}
          W.anim = {
            from: from,
            to: to,
            t0: performance.now(),
            dur: durMs,
            idx: idx,
            gn: gn,
            prize: prize,
            d: window.ARW ? ARW.describe(idx, window.ARW_LAST, KIND, PR) : null
          };
          if (window.ARW) {
            try {
              ARW.onSpin();
            } catch (e) {}
          }
          W.fx = 1;
          cineOn();
          spinSnd(1);
          W.lastSeg = -999;
        }

        function finish(A) {
          spinSnd(0);
          var w = W;
          w.anim = null;
          st.busy = 0;
          w.burstT = performance.now();
          CN.shake = 0.8;
          var cx = 0,
            cy = WH + 1.1;
          spark(110, cx, cy + R + 0.5, 0.8, 7, 12, 0xffd23f, 0xff4f8b);
          spark(80, cx, cy, 1, 5, 8, 0x7fd0ff, 0xa8ff5c);
          while (w.rew.children.length) w.rew.remove(w.rew.children[0]);
          var holdR = !!(window.ARW && A.d && A.d.kind != "c");
          if (holdR) {
            w.rew.visible = false;
            w.hold = 1;
            w.rewT = performance.now();
          } else {
            var pp = (window.ARW && A.d) ? ARW.reward(A, KIND, PR, A.d) : prop(A.idx);
            pp.scale.setScalar(2.3);
            w.rew.add(pp);
            w.rew.position.set(0, cy, 1.2);
            w.rew.scale.setScalar(0.01);
            w.rew.visible = true;
            w.rewT = performance.now();
            w.hold = 0;
          }
          try {
            setTx("#co", S.coins);
          } catch (e) {}
          if (window.ARW && A.d) {
            try {
              ARW.finish(A, {
                W: W,
                KIND: KIND,
                PR: PR,
                WH: WH,
                R: R,
                CN: CN,
                spark: spark
              });
            } catch (e) {
              console.warn("wheel2", e);
            }
          } else {
            res.innerHTML = lab(A.idx) + (A.gn ? "<small>" + A.gn + "</small>" : "");
            res.classList.remove("go");
            void res.offsetWidth;
            res.classList.add("go");
            try {
              toast(A.gn || "+" + A.prize + " koin dari Undian Harian", "coin");
            } catch (e) {}
          }
          refreshPrompt();
        }
        /* ---------- tombol dekat roda ---------- */
        function refreshPrompt() {
          pr.classList.toggle("off", !(st.can === true) || !!st.busy);
          pr.classList.toggle("busy", !!st.busy);
          if (st.busy) prT.textContent = "Memutar…";
          else if (st.can === true) prT.textContent = "Putar Undian Harian";
          else if (st.can === false) prT.textContent = "Sudah diputar · " + hms(nextMs());
          else prT.textContent = st.err || "Memuat undian…";
        }
        pr.onclick = function() {
          if (st.can === true && !st.busy) spin();
          else if (st.can === null) refresh().then(refreshPrompt);
        };
        addEventListener("keydown", function(e) {
          if ((e.code == "KeyE" || e.code == "Enter") && pr.classList.contains("on") && !e.repeat && st.can === true && !st.busy) {
            var t = e.target;
            if (t && /INPUT|TEXTAREA/.test(t.tagName)) return;
            spin();
          }
        });
        /* ---------- loop ---------- */
        var last = performance.now(),
          acc2 = 0,
          tryB = 0,
          inited = 0;

        function frame(now) {
          requestAnimationFrame(frame);
          var dt = Math.min(0.05, (now - last) / 1000);
          last = now;
          if (!inited) {
            if (typeof LW == "undefined" || typeof P == "undefined" || typeof THREE == "undefined" || !document.body.classList.contains("lobby")) return;
            if ((tryB += dt) < 1) return;
            try {
              build();
              try {
                decor();
              } catch (e2) {
                console.warn('wheel decor', e2);
              }
              inited = 1;
              refresh().then(refreshPrompt);
            } catch (e) {
              console.warn("wheel", e);
              inited = -1;
            }
            return;
          }
          if (inited < 0 || !W) return;
          var lob = document.body.classList.contains("lobby"),
            d = Math.hypot(P.x - WX, P.z - WZ);
          var near = lob && d < 60;
          if (!near && !W.anim && W.rewT == 0) {
            pr.classList.remove("on");
            return;
          }
          var paused = typeof PAUSE !== "undefined" && PAUSE;
          if (paused) return;
          var w = W,
            t = now / 1000;
          pr.classList.toggle("on", lob && d < 11 && !(typeof ENV !== "undefined" && ENV.ui));
          if ((acc2 += dt) > 0.5) {
            acc2 = 0;
            if (st.can === false && Date.now() > st.nextAt) refresh().then(refreshPrompt);
            refreshPrompt();
          }
          var A = w.anim,
            spinning = !!A;
          if (A) {
            var k = Math.min(1, (now - A.t0) / A.dur),
              e = 1 - Math.pow(1 - k, 4);
            w.rz = A.from + (A.to - A.from) * e;
            var sa = (((Math.PI / 2 - w.rz * Math.PI / 180) % SEG) + SEG) % SEG,
              sp = (1 - e);
            w.pg.rotation.z = Math.max(0, 1 - sa / (SEG * 0.55)) * 0.55 * Math.min(1, sp * 8);
            if (Math.random() < 0.9 * sp + 0.1) {
              var an = Math.random() * 6.283;
              spark(1, Math.cos(an) * R, WH + 1.1 + Math.sin(an) * R, 0.7, 1.5, 3 + 4 * sp, 0xffe27a, 0xff7ab8);
            }
            var sgi = Math.floor((w.rz * Math.PI / 180) / SEG);
            if (sgi != w.lastSeg) {
              if (w.lastSeg > -999 && sp > 0.02) {
                tickSnd(sp);
                CN.kick = Math.min(1, (CN.kick || 0) + 0.5 * sp);
                spark(3, 0, WH + 1.1 + R + 0.3, 0.9, 2.5, 4, 0xffe27a, 0xffffff);
              }
              w.lastSeg = sgi;
            }
            if (window.ARW && ARW.frameSpin) {
              try {
                ARW.frameSpin({
                  W: W,
                  spark: spark,
                  R: R,
                  WH: WH
                }, A, k);
              } catch (e) {}
            }
            if (k >= 1) finish(A);
          } else w.pg.rotation.z *= 0.8;
          w.wh.rotation.z = w.rz * Math.PI / 180 + (spinning ? 0 : Math.sin(t * 0.8) * 0.012);
          /* lampu: kejar saat memutar, kedip lembut saat diam */
          var ph = Math.floor(t * (spinning ? 11 : 2.2));
          for (var q = 0; q < w.bulbs.length; q++) w.bulbs[q].emissiveIntensity = ((ph + q) % (spinning ? 3 : 2) == 0) ? 1.7 : 0.25;
          for (var q2 = 0; q2 < w.rn.length; q2++) w.rn[q2].emissiveIntensity = ((ph + q2) % 2) ? 1.5 : 0.3;
          /* sinar berputar dan tiang cahaya */
          var bo = spinning ? Math.min(1, (now - A.t0) / 600) * (1 - Math.max(0, ((now - A.t0) / A.dur - 0.85) / 0.15)) * 0.32 : 0;
          for (var z = 0; z < w.beams.length; z++) {
            var bm = w.beams[z];
            bm.material.opacity = bo;
            bm.rotation.z = z / 8 * 6.283 + t * (spinning ? 0.9 : 0);
          }
          var bt = (now - w.burstT) / 1000;
          w.pil.material.opacity = bt < 3.5 ? Math.max(0, 0.5 * (1 - bt / 3.5)) : 0;
          w.pil.rotation.y = t * 2;
          w.sw.material.opacity = bt < 1.4 ? 0.6 * (1 - bt / 1.4) : 0;
          w.sw.scale.setScalar(1 + bt * 7);
          /* hadiah melayang */
          if (w.rew.visible) {
            if (window.ARW && ARW.tickProps) ARW.tickProps(w.rew, t, dt);
            var rt = (now - w.rewT) / 1000;
            if (w.hold) {
              /* skin/skill ditahan di tengah layar sampai tombol TERIMA ditekan */
              var rr = Math.max(0, (now - (w.revT || now)) / 1000),
                pk = Math.min(1, rr * 1.7),
                c1 = 1.70158,
                c3 = c1 + 1,
                eb = pk >= 1 ? 1 : 1 + c3 * Math.pow(pk - 1, 3) + c1 * Math.pow(pk - 1, 2);
              w.rew.scale.setScalar(Math.max(0.001, eb));
              w.rew.position.y = WH + 1.1 + (w.holdY || 2.4) * Math.min(1, rr * 1.6) + Math.sin(rr * 2.2) * 0.1;
              w.rew.rotation.y = Math.sin(rr * 0.7) * 0.4;
              if (rr < 2.2 && Math.random() < 0.45) spark(1, (Math.random() - 0.5) * 3, w.rew.position.y + Math.random() * 2, 1.2, 1.6, 3, 0xffe27a, 0xffffff);
            } else {
              w.rew.scale.setScalar(Math.min(1, rt * 3.2) * (rt > 3.6 ? Math.max(0, 1 - (rt - 3.6) * 2.5) : 1));
              w.rew.position.y = WH + 1.1 + Math.min(rt, 1.2) * 2.4 + Math.sin(rt * 3) * 0.15;
              w.rew.rotation.y = w.rew.userData.still ? 0 : rt * 3;
              if (rt < 3 && Math.random() < 0.5) spark(1, 0, w.rew.position.y, 1.2, 2.2, 3, 0xffe27a, 0xffffff);
              if (rt > 4.2) {
                w.rew.visible = false;
                w.rewT = 0;
              }
            }
          }
          var ready = st.can === true && !spinning;
          w.mark.visible = w.mk2.visible = ready;
          if (ready) {
            w.mark.position.y = WH + R + 3.1 + Math.sin(t * 2.4) * 0.3;
            w.mark.rotation.y = t * 2;
            w.mk2.position.y = w.mark.position.y;
            w.mk2.scale.setScalar(1 + 0.15 * Math.sin(t * 5));
          }
          w.hub.rotation.y = t;
          if (w.ex)
            for (var xi = 0; xi < w.ex.length; xi++) {
              var xe = w.ex[xi];
              if (xe.f) xe.f(t, spinning, dt);
              else if (xe.rot) xe.m.rotation.y += xe.s * dt * (spinning ? 5 : 1);
              else xe.m.rotation.y += xe.s * dt;
            }
          if (spinning && Math.random() < 0.5) {
            var ab = Math.random() * 6.283;
            spark(1, Math.cos(ab) * 8, 1.4, Math.sin(ab) * 4, 1, 7, 0xffd23f, 0xff4f8b);
          }
          var live = partTick(dt);
        }
        requestAnimationFrame(frame);
        window.openWheel = function() {};
        setInterval(function() {
          if (!st.busy && typeof document != "undefined") refresh().then(refreshPrompt);
        }, 600000);
      })();
    