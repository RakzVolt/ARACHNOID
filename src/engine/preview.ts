// @ts-nocheck

      /* =========================================================================
   main bareng teman (dibuat sendiri, tanpa gambar/GIF/base64)
   - Ikon skin & skill dirender oleh script ini dari model asli (tajam, resolusi tinggi)
   - Saat ikon diketuk: jendela preview real-time, kamera bisa digeser/zoom,
     skin bisa memilih emote, skill diputar ulang sebagai efek 3D hidup.
   Memakai renderer game (R) sehingga tekstur & pantulan krom sama persis.
   ========================================================================= */
      (() => {
        const TH = 192; /* ukuran ikon (px), ditampilkan 84-132px agar tajam di layar retina */
        const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
        const rnd = (a, b) => a + Math.random() * (b - a);
        const col = (h) => new T.Color(h);
        const ELC = (el, d) => (el != null && EL[el] ? EL[el].c : d);
        /* ---------- dunia kecil untuk preview ---------- */
        function mkWorld() {
          const s = new T.Scene();
          s.environment = null;
          s.fog = new T.Fog(0x0a0d28, 40, 110);
          s.add(new T.HemisphereLight(0x9fb2ff, 0x1a1450, 0.7));
          const d = new T.DirectionalLight(0xdfe8ff, 1.25);
          d.position.set(8, 14, 6);
          s.add(d);
          const rim = new T.PointLight(0x7a8cff, 1.6, 40);
          rim.position.set(-8, 6, -8);
          s.add(rim);
          const cvs = (w, h, f) => {
            const c = document.createElement("canvas");
            c.width = w;
            c.height = h;
            f(c.getContext("2d"), w, h);
            return new T.CanvasTexture(c);
          };
          /* langit: gradasi senja ungu ke jingga + bintang */
          const sky = cvs(512, 256, (x, w, h) => {
            const g = x.createLinearGradient(0, 0, 0, h);
            g.addColorStop(0, "#01020c");
            g.addColorStop(0.45, "#050824");
            g.addColorStop(0.75, "#0d0c3c");
            g.addColorStop(1, "#1a1450");
            x.fillStyle = g;
            x.fillRect(0, 0, w, h);
            for (let i = 0; i < 90; i++) {
              x.fillStyle = "rgba(255,255,255," + (0.3 + Math.random() * 0.7) + ")";
              x.fillRect(Math.random() * w, Math.random() * h * 0.55, 1.5, 1.5);
            }
          });
          const dome = new T.Mesh(new T.SphereGeometry(110, 24, 12), new T.MeshBasicMaterial({
            map: sky,
            side: T.BackSide,
            fog: false
          }));
          s.add(dome);
          const sun = new T.Mesh(new T.CircleGeometry(6, 32), new T.MeshBasicMaterial({
            color: 0xcfdcff,
            fog: false
          }));
          sun.position.set(-40, 16, -90);
          sun.lookAt(0, 0, 0);
          s.add(sun);
          /* gunung jauh */
          const mm = new T.MeshStandardMaterial({
            color: 0x0e0b30,
            flatShading: true,
            roughness: 1
          });
          for (let i = 0; i < 11; i++) {
            const a = (i / 11) * 6.283 + 0.3,
              h = 14 + ((i * 7) % 5) * 5,
              m = new T.Mesh(new T.ConeGeometry(11 + (i % 3) * 4, h, 5), mm);
            m.position.set(Math.cos(a) * 70, h / 2 - 1, Math.sin(a) * 70);
            s.add(m);
          }
          /* tanah luas bertekstur batu */
          const gt = cvs(256, 256, (x, w, h) => {
            x.fillStyle = "#0c0a26";
            x.fillRect(0, 0, w, h);
            for (let i = 0; i < 400; i++) {
              x.fillStyle = "rgba(" + (70 + Math.random() * 40) + "," + (60 + Math.random() * 30) + "," + (120 + Math.random() * 50) + ",.35)";
              x.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 8, 3 + Math.random() * 8);
            }
          });
          gt.wrapS = gt.wrapT = T.RepeatWrapping;
          gt.repeat.set(14, 14);
          const ground = new T.Mesh(new T.CircleGeometry(80, 40), new T.MeshStandardMaterial({
            map: gt,
            roughness: 1
          }));
          ground.rotation.x = -Math.PI / 2;
          ground.position.y = -0.3;
          s.add(ground);
          /* panggung bundar berubin dengan cincin rune menyala */
          const pt = cvs(512, 512, (x, w, h) => {
            const g = x.createRadialGradient(256, 256, 20, 256, 256, 256);
            g.addColorStop(0, "#1b1650");
            g.addColorStop(1, "#07051c");
            x.fillStyle = g;
            x.fillRect(0, 0, w, h);
            x.strokeStyle = "rgba(10,5,40,.7)";
            x.lineWidth = 3;
            for (let r = 40; r < 256; r += 54) {
              x.beginPath();
              x.arc(256, 256, r, 0, 6.283);
              x.stroke();
            }
            for (let i = 0; i < 24; i++) {
              const a = (i / 24) * 6.283;
              x.beginPath();
              x.moveTo(256 + Math.cos(a) * 40, 256 + Math.sin(a) * 40);
              x.lineTo(256 + Math.cos(a) * 256, 256 + Math.sin(a) * 256);
              x.stroke();
            }
            x.strokeStyle = "rgba(160,255,230,.95)";
            x.lineWidth = 6;
            x.beginPath();
            x.arc(256, 256, 214, 0, 6.283);
            x.stroke();
            x.lineWidth = 3;
            x.beginPath();
            x.arc(256, 256, 190, 0, 6.283);
            x.stroke();
            for (let i = 0; i < 12; i++) {
              const a = (i / 12) * 6.283;
              x.fillStyle = "rgba(160,255,230,.95)";
              x.save();
              x.translate(256 + Math.cos(a) * 202, 256 + Math.sin(a) * 202);
              x.rotate(a);
              x.fillRect(-9, -3, 18, 6);
              x.restore();
            }
          });
          const plat = new T.Mesh(new T.CylinderGeometry(20, 21.5, 0.8, 48), [
            new T.MeshStandardMaterial({
              color: 0x3a2d78,
              roughness: 0.8
            }),
            new T.MeshStandardMaterial({
              map: pt,
              roughness: 0.7
            }),
            new T.MeshStandardMaterial({
              color: 0x241a52
            }),
          ]);
          plat.position.y = -0.4;
          s.add(plat);
          /* pilar dengan kristal menyala di tepi panggung */
          const pm = new T.MeshStandardMaterial({
              color: 0x4a3c8c,
              roughness: 0.7,
              flatShading: true
            }),
            cm = new T.MeshStandardMaterial({
              color: 0x9ffff0,
              emissive: 0x40ffd0,
              emissiveIntensity: 1.2,
              flatShading: true
            });
          const crys = [];
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * 6.283 + 0.2,
              x0 = Math.cos(a) * 21,
              z0 = Math.sin(a) * 21,
              base = new T.Mesh(new T.CylinderGeometry(1.1, 1.5, 0.8, 6), pm),
              col = new T.Mesh(new T.CylinderGeometry(0.7, 0.9, 5 + (i % 2) * 1.5, 6), pm),
              cr = new T.Mesh(new T.OctahedronGeometry(0.95), cm);
            base.position.set(x0, 0.3, z0);
            col.position.set(x0, 3, z0);
            cr.position.set(x0, 6.6 + (i % 2) * 1.5, z0);
            cr.scale.y = 1.7;
            s.add(base, col, cr);
            crys.push(cr);
          }
          /* batu dan kristal kecil di luar panggung */
          const rm = new T.MeshStandardMaterial({
            color: 0x3b3070,
            flatShading: true,
            roughness: 1
          });
          for (let i = 0; i < 26; i++) {
            const a = i * 2.4,
              r = 26 + ((i * 7) % 9) * 3,
              m = new T.Mesh(i % 3 ? new T.DodecahedronGeometry(1.2 + (i % 4) * 0.5) : new T.OctahedronGeometry(1.4, 0), i % 3 ? rm : cm);
            m.position.set(Math.cos(a) * r, 0.5, Math.sin(a) * r);
            m.rotation.set(i, i * 2, 0);
            if (!(i % 3)) m.scale.y = 2;
            s.add(m);
          }
          /* debu cahaya melayang */
          const N = 90,
            pos = new Float32Array(N * 3),
            pg = new T.BufferGeometry();
          for (let i = 0; i < N; i++) {
            pos[i * 3] = (Math.random() - 0.5) * 50;
            pos[i * 3 + 1] = Math.random() * 14;
            pos[i * 3 + 2] = (Math.random() - 0.5) * 50;
          }
          pg.setAttribute("position", new T.BufferAttribute(pos, 3));
          const mo = new T.Points(pg, new T.PointsMaterial({
            color: 0xbfffee,
            size: 0.28,
            map: skDot(),
            transparent: true,
            depthWrite: false,
            blending: T.AdditiveBlending
          }));
          mo.frustumCulled = false;
          s.add(mo);
          s.userData.tick = (t) => {
            crys.forEach((c, i) => {
              c.rotation.y = t * 0.8 + i;
              c.position.y += Math.sin(t * 2 + i) * 0.004;
            });
            mo.rotation.y = t * 0.03;
          };
          return s;
        }
        /* ---------- efek skill: mesin kecil (jadwal + entitas + partikel) ---------- */
        const SHAPE0 = [
          [
            ["dash"],
            ["slam"],
            ["blink"],
            ["spin"],
            ["chain"],
            ["dash", 0],
            ["lines", 4],
            ["cross"]
          ],
          [
            ["ring"],
            ["zone", null, 0xe8f4ff],
            ["strike", null, 0xffb347],
            ["shield"],
            ["ring", 1],
            ["zone", 2],
            ["pillars", 0],
            ["pull"]
          ],
          [
            ["doom"],
            ["storm", 3],
            ["shield", 7, 0xff4d3a],
            ["pull", 6],
            ["meteor", 0],
            ["quakes", 4],
            ["beam", 9],
            ["doom", 1]
          ],
        ];
        const SHAPE_AR = [{
            D: "dash",
            C: "cone",
            H: "chain",
            R: "ring",
            X: "cross",
            B: "blink",
            L: "lines"
          },
          {
            N: "ring",
            Z: "zone",
            P: "pillars",
            M: "pull",
            W: "waves",
            Q: "strike",
            V: "shield"
          },
          {
            T: "rain",
            K: "quakes",
            B: "beam",
            S: "storm",
            F: "doom",
            A: "chain",
            Z: "zoneAll"
          },
        ];
        const BASEC = [0x9fd3ff, 0x7fe0ff, 0xffd877];

        function fxSpec(i, v) {
          const D = SKL[i][v];
          let shape, el, c;
          if (D.ar) {
            shape = SHAPE_AR[i][D.ar];
            el = D.el;
          } else {
            const q = SHAPE0[i][v] || ["ring"];
            shape = q[0];
            el = q[1] == null ? null : q[1];
            c = q[2];
          }
          return {
            shape,
            el,
            c: ELC(el, c || BASEC[i]),
            name: D.n,
            i,
            v,
            base: !D.ar
          };
        }
        /* ---------- musuh latihan: laba-laba asli game (sw / sp / br) ---------- */
        const DUM = [
          [0, 4.8, "cs"],
          [-2.6, 6.6, "lp"],
          [2.6, 6.4, "ch"],
          [0.4, 9, "br"],
          [-4, 3.6, "sw"],
          [4, 3.8, "bm"],
        ];
        const AM = (c, o = 0.9) =>
          new T.MeshBasicMaterial({
            color: c,
            transparent: true,
            opacity: o,
            blending: T.AdditiveBlending,
            depthWrite: false,
            side: 2
          });
        const GX = {
          oct: new T.OctahedronGeometry(1, 0),
          dod: new T.DodecahedronGeometry(1, 0),
          coin: new T.CylinderGeometry(1, 1, 0.22, 14),
          cone: new T.ConeGeometry(1, 1, 8),
          box: new T.BoxGeometry(1, 1, 1),
          cyl: new T.CylinderGeometry(1, 1, 1, 14, 1, true),
          disc: new T.CircleGeometry(1, 48),
          plane: new T.PlaneGeometry(1, 1),
          dome: new T.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        };
        /* tekstur lembut: sisi garis dan gradasi radial (supaya efek tidak keras/kotak) */
        const SOFT = (() => {
          const mkT = (w, h, f) => {
            const cv = document.createElement("canvas");
            cv.width = w;
            cv.height = h;
            f(cv.getContext("2d"), w, h);
            return new T.CanvasTexture(cv);
          };
          return {
            line: mkT(8, 64, (x, w, h) => {
              const g = x.createLinearGradient(0, 0, 0, h);
              g.addColorStop(0, "rgba(255,255,255,0)");
              g.addColorStop(0.5, "rgba(255,255,255,1)");
              g.addColorStop(1, "rgba(255,255,255,0)");
              x.fillStyle = g;
              x.fillRect(0, 0, w, h);
            }),
            rad: mkT(64, 64, (x, w, h) => {
              const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
              g.addColorStop(0, "rgba(255,255,255,1)");
              g.addColorStop(0.45, "rgba(255,255,255,.45)");
              g.addColorStop(1, "rgba(255,255,255,0)");
              x.fillStyle = g;
              x.fillRect(0, 0, w, h);
            }),
          };
        })();
        const AT = (tex, c, o = 0.9) =>
          new T.MeshBasicMaterial({
            map: tex,
            color: c,
            transparent: true,
            opacity: o,
            blending: T.AdditiveBlending,
            depthWrite: false,
            side: 2
          });
        /* gaya partikel tiap elemen: api naik, es pecahan, racun gelembung, petir kilat, gempa batu, dst. */
        const PST = {
          0: {
            g: -0.1,
            geo: GEO.s,
            add: 1,
            s: 1.6,
            life: 1,
            up: 1,
            cc: [0xff8a2a, 0xffd23d, 0xff3d1a]
          },
          1: {
            g: 0.05,
            geo: GX.oct,
            add: 1,
            s: 1.3,
            life: 1.2,
            cc: [0xdff6ff, 0x9fe8ff, 0xffffff]
          },
          2: {
            g: -0.03,
            geo: GEO.s,
            add: 1,
            s: 1.7,
            life: 1.3,
            up: 1,
            cc: [0x6dff3a, 0xb6ff6a, 0x2ed14a]
          },
          3: {
            g: 0,
            geo: GX.oct,
            add: 1,
            s: 0.8,
            life: 0.5,
            cc: [0xffffff, 0x8fb4ff, 0xcfe0ff]
          },
          4: {
            g: 0.3,
            geo: GX.dod,
            add: 0,
            s: 1.8,
            life: 1,
            cc: [0x8a6a48, 0xb89a72, 0x6b5238]
          },
          5: {
            g: -0.04,
            geo: GX.oct,
            add: 1,
            s: 0.9,
            life: 1.1,
            up: 1,
            cc: [0xffffff, 0xfff2b0, 0xdff6ff]
          },
          6: {
            g: 0,
            geo: GEO.s,
            add: 1,
            s: 1.2,
            life: 1,
            swirl: 1,
            cc: [0xb06cff, 0x7a3dff, 0xe0b8ff]
          },
          7: {
            g: 0.05,
            geo: GX.oct,
            add: 1,
            s: 1.1,
            life: 0.7,
            cc: [0xff4d5e, 0xff9aa5, 0xffffff]
          },
          8: {
            g: 0.18,
            geo: GX.coin,
            add: 0,
            s: 1.5,
            life: 1.1,
            cc: [0xffd23d, 0xffe58a, 0xffb800]
          },
          9: {
            g: 0,
            geo: GX.oct,
            add: 1,
            s: 0.9,
            life: 0.6,
            cc: [0x3dffd8, 0xffffff, 0x9fffee]
          },
        };
        const ROCK = PST[4];

        function mkDummy(t) {
          try {
            if (typeof enemySet == "function") enemySet(PVC ? (PVC.kind == "k" ? 3 : (PVC.i * 3 + PVC.v) % 10) : 3);
          } catch (e) {}
          const E = typeof ET !== "undefined" && ET[t] ? ET[t] : null;
          if (E) {
            try {
              const g = mk(E.s, true);
              g.userData.bs = E.sc;
              g.scale.setScalar(E.sc);
              g.traverse((o) => {
                if (o.isMesh && o.material && !Array.isArray(o.material) && o.material.clone) o.material = o.material.clone();
              });
              return g;
            } catch (e) {}
          }
          /* cadangan sederhana bila model asli gagal dibuat */
          const g = new T.Group(),
            m = new T.MeshStandardMaterial({
              color: 0x3a2226,
              metalness: 0.6,
              roughness: 0.4
            });
          const b = new T.Mesh(GEO.s, m);
          b.scale.set(0.8, 0.5, 1.1);
          b.position.y = 0.8;
          g.add(b);
          return g;
        }

        function makeFx(spec, parent, caster) {
          const root = new T.Group();
          parent.add(root);
          const c = col(spec.c),
            c2 = col(spec.c).lerp(new T.Color(0xffffff), 0.55),
            ev = [],
            en = [],
            sh = spec.shape,
            el = spec.el,
            I = spec.i,
            V = spec.v,
            ps = PST[el] || null,
            CS = caster ? caster.userData.bs || 1.2 : 1.2;
          let T0 = 0,
            live = false,
            DT = 0.016,
            dur = 3.6,
            runT = 0,
            t = 0,
            ei = 0;
          const pullC = [0, 6.2];
          const at = (tt, f) => {
              if (!live) return ev.push({
                t: tt,
                f
              });
              /* event dinamis (dibuat saat efek berjalan): tidak boleh di masa lalu, disisipkan terurut */
              ev.push({
                t: Math.max(tt, t),
                f,
                dyn: 1
              });
              ev.sort((a, b) => a.t - b.t);
            },
            add = (m, life, f) => {
              root.add(m);
              en.push({
                m,
                b: T0,
                life,
                f
              });
              return m;
            },
            tween = (t0, life, f) => at(t0, () => add(new T.Object3D(), life, (q, k) => f(k))),
            E3 = (k) => 1 - Math.pow(1 - k, 3),
            lerp = (a, b, k) => a + (b - a) * k;
          /* ----- musuh latihan ----- */
          const du = DUM.map(([x, z, tp]) => {
            const g = mkDummy(tp);
            g.userData.bs = g.userData.bs || 1;
            const ry = Math.atan2(x, z);
            g.rotation.y = ry;
            g.position.set(x, 0, z);
            root.add(g);
            try {
              animSafe(g, 0.016, 0);
            } catch (e) {}
            const ice = new T.Mesh(GX.oct, new T.MeshBasicMaterial({
              color: 0xb9ecff,
              transparent: true,
              opacity: 0.55,
              blending: T.AdditiveBlending,
              depthWrite: false
            }));
            ice.scale.set(1.2, 1.7, 1.2);
            ice.position.y = 1.1;
            ice.visible = false;
            g.add(ice);
            return {
              g,
              ice,
              x,
              z,
              ox: x,
              oz: z,
              ry,
              y: 0,
              vx: 0,
              vz: 0,
              vy: 0,
              f: 0,
              tl: 0,
              fz: 0,
              slow: 0,
              pull: false,
              hz: 0
            };
          });
          const hit = (d, p = 1, hop = 0, fx = 0, fz = 0) => {
            if (d.fz) return;
            d.f = 1;
            d.g.userData.fl = 1;
            const dx = d.x - fx,
              dz = d.z - fz,
              L = Math.hypot(dx, dz) || 1;
            d.vx += (dx / L) * 4.5 * p;
            d.vz += (dz / L) * 4.5 * p;
            if (hop && d.y < 0.05) d.vy = Math.max(d.vy, hop * 3.4);
            d.tl = Math.min(1, d.tl + 0.5 * p);
            burst(d.x, 1.2, d.z, 6, 3.4);
          };
          const near = (x, z, r) => du.filter((d) => Math.hypot(d.x - x, d.z - z) < r);
          /* ----- partikel (gaya sesuai elemen) ----- */
          function burst(x, y, z, n, sp, cc, so) {
            const st = so || (!cc && ps ? ps : null);
            for (let k = 0; k < n; k++) {
              const cl = cc || (st ? st.cc[k % st.cc.length] : k % 2 ? c : c2),
                mt = st && !st.add ? new T.MeshStandardMaterial({
                  color: cl,
                  roughness: 0.75,
                  metalness: 0.15,
                  transparent: true
                }) : AM(cl, 1),
                m = new T.Mesh(st ? st.geo : GEO.s, mt),
                s0 = rnd(0.05, 0.14) * (st ? st.s : 1),
                v = new T.Vector3(rnd(-1, 1), rnd(0.3, 1.4), rnd(-1, 1)).normalize().multiplyScalar(rnd(sp * 0.5, sp)),
                gv = st ? st.g : 0.12,
                lf = rnd(0.4, 0.9) * (st ? st.life : 1);
              if (st && st.up) v.y = Math.abs(v.y) + sp * 0.35;
              m.scale.setScalar(s0);
              m.position.set(x, y, z);
              m.rotation.set(rnd(0, 6), rnd(0, 6), 0);
              add(m, lf, (q, k2) => {
                q.position.addScaledVector(v, DT);
                v.y -= gv * 60 * DT;
                if (st && st.swirl) v.applyAxisAngle(new T.Vector3(0, 1, 0), DT * 5);
                q.rotation.x += DT * 6;
                q.scale.setScalar(s0 * (1 - k2 * 0.9));
                q.material.opacity = 1 - k2 * k2;
              });
            }
          }
          const rocks = (x, z, n, sp = 5) => burst(x, 0.3, z, n, sp, null, ROCK);
          const dust = (x, z, R, n = 12) => {
            for (let k = 0; k < n; k++) {
              const a = (k / n) * 6.283 + rnd(-0.2, 0.2),
                m = new T.Mesh(GEO.s, new T.MeshBasicMaterial({
                  color: 0xb8a98f,
                  transparent: true,
                  opacity: 0.45,
                  depthWrite: false
                })),
                s0 = rnd(0.4, 0.8);
              m.position.set(x, 0.3, z);
              add(m, rnd(0.6, 1), (q, kk) => {
                const r = R * E3(kk);
                q.position.set(x + Math.cos(a) * r, 0.3 + kk * 0.9, z + Math.sin(a) * r);
                q.scale.setScalar(s0 * (1 + kk * 1.6));
                q.material.opacity = 0.45 * (1 - kk);
              });
            }
          };
          const flash = (x, y, z, r, d = 0.25, cc) => {
            const m = new T.Mesh(GEO.s, AM(cc || c2, 0.9));
            m.position.set(x, y, z);
            add(m, d, (q, k) => {
              q.scale.setScalar(r * (0.3 + 0.7 * E3(k)));
              q.material.opacity = 0.9 * (1 - k);
            });
          };
          /* gelombang ground: cincin + kubah cahaya opsional */
          function ringW(x, z, R, d, cc, dome) {
            const m = new T.Mesh(new T.RingGeometry(0.8, 1, 56), AM(cc || c, 0.95));
            m.rotation.x = -Math.PI / 2;
            m.position.set(x, 0.06, z);
            add(m, d, (q, k) => {
              const r = 0.3 + R * E3(k);
              q.scale.set(r, r, 1);
              q.material.opacity = 0.95 * (1 - k * k);
            });
            const g = new T.Mesh(GX.disc, AT(SOFT.rad, cc || c, 0.5));
            g.rotation.x = -Math.PI / 2;
            g.position.set(x, 0.04, z);
            add(g, d, (q, k) => {
              const r = 0.3 + R * E3(k);
              q.scale.set(r, r, 1);
              q.material.opacity = 0.5 * (1 - k);
            });
            if (dome) {
              const dm = new T.Mesh(GX.dome, AM(cc || c2, 0.35));
              dm.position.set(x, 0, z);
              add(dm, d * 0.8, (q, k) => {
                const r = 0.3 + R * 0.85 * E3(k);
                q.scale.set(r, r * 0.55, r);
                q.material.opacity = 0.35 * (1 - k);
              });
            }
          }
          const wave = (x, z, R, d, t0, cc, p, hop, dome) => {
            ringW(x, z, R, d, cc, dome);
            du.forEach((q) => {
              const dist = Math.hypot(q.x - x, q.z - z);
              if (dist < R) at(t0 + d * (1 - Math.pow(1 - dist / R, 1 / 3)), () => hit(q, p || 1, hop || 0, x, z));
            });
          };
          /* pilar cahaya/elemen yang menyembur dari tanah */
          const pillar = (x, z, h, d, cc, w = 0.9) => {
            const o = new T.Mesh(GX.cyl, AM(cc || c, 0.55)),
              i2 = new T.Mesh(GX.cyl, AM(0xffffff, 0.8));
            [o, i2].forEach((m) => m.position.set(x, 0, z));
            add(o, d, (q, k) => {
              const e = Math.sin(Math.min(1, k * 2.2) * Math.PI * 0.5);
              q.scale.set(w * (1 - k * 0.45), h * e, w * (1 - k * 0.45));
              q.position.y = (h * e) / 2;
              q.material.opacity = 0.55 * (1 - k * k);
            });
            add(i2, d, (q, k) => {
              const e = Math.sin(Math.min(1, k * 2.2) * Math.PI * 0.5);
              q.scale.set(w * 0.4 * (1 - k * 0.6), h * e, w * 0.4 * (1 - k * 0.6));
              q.position.y = (h * e) / 2;
              q.material.opacity = 0.8 * (1 - k);
            });
            ringW(x, z, w * 3, d * 0.6, cc || c2);
            burst(x, 0.3, z, 10, 4);
          };
          /* garis cahaya datar di tanah (jejak dash / kedip) */
          const streak = (x, z0, z1, w, d, cc, op = 0.85) => {
            const m = new T.Mesh(GX.plane, AT(SOFT.line, cc || c, op));
            m.rotation.x = -Math.PI / 2;
            m.rotation.z = Math.PI / 2;
            m.position.set(x, 0.08, (z0 + z1) / 2);
            m.scale.set(Math.abs(z1 - z0), w, 1);
            add(m, d, (q, k) => {
              q.scale.y = w * (1 - k * 0.7);
              q.material.opacity = op * (1 - k);
            });
          };
          /* bayangan laba-laba (afterimage) */
          const ghost = (x, z, rot, life, cc) => {
            const g = new T.Group(),
              mt = AM(cc || c, 0.55);
            const b = new T.Mesh(GEO.s, mt);
            b.scale.set(0.9, 0.5, 1.2);
            b.position.y = 1.0;
            const h = new T.Mesh(GEO.s, mt);
            h.scale.set(0.5, 0.42, 0.5);
            h.position.set(0, 1.05, -1.2);
            g.add(b, h);
            for (let k = 0; k < 8; k++) {
              const l = new T.Mesh(GX.box, mt),
                sd = k < 4 ? 1 : -1;
              l.scale.set(0.09, 0.09, 1.5);
              l.position.set(sd * 1.0, 0.7, ((k % 4) - 1.5) * 0.6);
              l.rotation.set(0, ((k % 4) - 1.5) * 0.3 * sd, sd * 0.8);
              g.add(l);
            }
            g.position.set(x, 0, z);
            g.rotation.y = rot;
            g.scale.setScalar(CS);
            add(g, life, (q, k) => {
              mt.opacity = 0.55 * (1 - k);
              q.position.y = k * 0.4;
            });
          };
          /* sabit lengkung: tebasan */
          const crescent = (x, y, z, rot, size, t0, cc) =>
            at(t0, () => {
              const m = new T.Mesh(new T.RingGeometry(0.55, 1, 28, 1, -0.95, 1.9), AM(cc || c2, 1));
              m.position.set(x, y, z);
              m.rotation.set(rnd(-0.3, 0.3), 0, rot);
              add(m, 0.32, (q, k) => {
                const s = size * (0.5 + 0.5 * E3(k));
                q.scale.set(s, s, 1);
                q.rotation.z = rot + k * 0.9;
                q.material.opacity = 1 - k * k;
              });
              flash(x, y, z, size * 0.35, 0.2, 0xffffff);
              burst(x, y, z, 8, 5);
            });
          /* petir bercabang */
          const bolt = (a, b, life, cc, jag = 0.7, w = 0.09) => {
            const n = 8,
              pts = [];
            for (let j = 0; j <= n; j++) {
              const u = j / n;
              pts.push(new T.Vector3(lerp(a.x, b.x, u) + rnd(-jag, jag) * (j && j < n ? 1 : 0), lerp(a.y, b.y, u), lerp(a.z, b.z, u) + rnd(-jag, jag) * (j && j < n ? 1 : 0)));
            }
            const cu = new T.CatmullRomCurve3(pts),
              core = new T.Mesh(new T.TubeGeometry(cu, 24, w * 0.45, 5), AM(0xffffff, 1)),
              glow = new T.Mesh(new T.TubeGeometry(cu, 24, w * 1.8, 6), AM(cc || c, 0.55));
            add(core, life, (q, k) => (q.material.opacity = 1 - k));
            add(glow, life, (q, k) => (q.material.opacity = 0.55 * (1 - k)));
          };
          /* area di tanah yang bertahan (genangan api/racun, jaring, zona) */
          const patch = (x, z, R, d, cc, op = 0.5) => {
            const m = new T.Mesh(GX.disc, AT(SOFT.rad, cc || c, op));
            m.rotation.x = -Math.PI / 2;
            m.position.set(x, 0.05, z);
            add(m, d, (q, k) => {
              const e = Math.min(1, k * 8);
              q.scale.set(R * e, R * e, 1);
              q.material.opacity = op * (1 - Math.max(0, k - 0.8) * 5) * (0.85 + 0.15 * Math.sin(k * 50));
            });
          };
          /* proyektil dengan jejak */
          const proj = (a, b, d, t0, cb, big = 0.28, trail = 0.85) => {
            const m = new T.Mesh(GEO.s, AM(c2, 1));
            m.scale.setScalar(big);
            at(t0, () =>
              add(m, d, (q, k) => {
                q.position.lerpVectors(a, b, k);
                q.position.y += Math.sin(k * Math.PI) * 0.8;
                if (Math.random() < trail) burst(q.position.x, q.position.y, q.position.z, 1, 0.8);
                if (k > 0.97 && cb) {
                  const f = cb;
                  cb = null;
                  f();
                }
              }),
            );
          };
          const cp = (p, y = 0) => {
            if (!caster) return;
            caster.position.set(p[0], y, p[1]);
            caster.userData.jy = y;
          };
          const face = (dx, dz) => caster && (caster.rotation.y = Math.atan2(-dx, -dz));
          const run = (t0, t1) => (runT = Math.max(runT, t1));
          /* ================= bentuk tiap skill ================= */
          if (sh == "dash") {
            dur = 3.2;
            const z0 = -2,
              z1 = 11.5,
              T1 = 0.34;
            at(0.05, () => {
              cp([0, z0]);
              ringW(0, z0, 2.6, 0.35, c2);
              burst(0, 0.4, z0, 14, 3);
              flash(0, 1, z0, 1.2, 0.3);
            });
            let lg = -1;
            tween(0.3, T1, (k) => {
              const z = lerp(z0, z1, E3(k));
              cp([0, z]);
              if (k - lg > 0.1) {
                lg = k;
                ghost(0, z, Math.PI, 0.5);
                streak(rnd(-1.6, 1.6), z - rnd(3, 6), z - 0.5, rnd(0.08, 0.2), 0.35, c2, 0.7);
              }
              burst(rnd(-0.3, 0.3), 0.3, z, 1, 2.5);
              if (el == 0 || el == 2) patch(rnd(-0.3, 0.3), z - 1, 1.1, 1.8, c, 0.45);
              du.forEach((q) => {
                if (!q.hz && Math.abs(q.z - z) < 1.6 && Math.abs(q.x) < 2.1) {
                  q.hz = 1;
                  hit(q, 1.2, 1.2, 0, z - 2);
                  crescent(q.x, 1.3, q.z - 0.6, q.x > 0 ? 0.7 : -0.7, 2.4, 0);
                }
              });
            });
            at(0.3, () => {
              run(0.3, 2.4);
              streak(0, z0, z1, 1.4, 0.7, c);
            });
            at(0.3 + T1, () => {
              ringW(0, z1, 3.5, 0.45, c2);
              burst(0, 0.5, z1, 18, 6);
            });
            tween(1.7, 0.7, (k) => cp([0, lerp(z1, 0, k)]));
            at(2.45, () => cp([0, 0]));
          } else if (sh == "slam") {
            dur = 3.4;
            const zL = 3.8;
            at(0.1, () => {
              ringW(0, 0, 2.4, 0.3, c2);
              burst(0, 0.3, 0, 12, 3);
              const r = new T.Mesh(new T.RingGeometry(0.85, 1, 40), AM(c2, 0.9));
              r.rotation.x = -Math.PI / 2;
              r.position.set(0, 0.07, zL);
              add(r, 0.9, (q, k) => {
                const s = 3.2 * (1 - k * 0.6);
                q.scale.set(s, s, 1);
                q.material.opacity = 0.9 * (k > 0.85 ? 1 - (k - 0.85) * 6 : 1);
              });
            });
            tween(0.35, 0.6, (k) => cp([0, zL * E3(k)], Math.sin(k * Math.PI) * 3.6));
            at(0.97, () => {
              cp([0, zL], 0);
              flash(0, 0.6, zL, 3, 0.3, 0xffffff);
              wave(0, zL, 7.5, 0.75, 0.97, c, 1.4, 1.1, 1);
              rocks(0, zL, 18, 6);
              dust(0, zL, 6, 14);
              for (let k = 0; k < 9; k++) {
                const a = (k / 9) * 6.283 + rnd(-0.2, 0.2),
                  g = new T.Group(),
                  m = new T.Mesh(GX.plane, AT(SOFT.line, c2, 0.95));
                m.rotation.x = -Math.PI / 2;
                m.scale.set(rnd(3, 5), 0.22, 1);
                m.position.x = m.scale.x / 2;
                g.add(m);
                g.position.set(0, 0.07, zL);
                g.rotation.y = -a;
                add(g, 1.4, (q, kk) => (m.material.opacity = 0.95 * (1 - kk * kk)));
              }
            });
          } else if (sh == "blink") {
            dur = 3.2;
            const zD = 7;
            /* 1) menyusut ke titik asal */
            at(0.15, () => {
              ringW(0, 0, 2.6, 0.4, c2);
              for (let k = 0; k < 24; k++) {
                const a = rnd(0, 6.283),
                  r = rnd(1.6, 3),
                  m = new T.Mesh(GEO.s, AM(k % 2 ? c : c2, 1)),
                  y0 = rnd(0.2, 2);
                m.scale.setScalar(0.08);
                add(m, 0.28, (q, kk) => {
                  q.position.set(Math.cos(a) * r * (1 - kk), lerp(y0, 1, kk), Math.sin(a) * r * (1 - kk));
                  q.material.opacity = 0.4 + kk * 0.6;
                });
              }
            });
            /* 2) menghilang meninggalkan bayangan yang pecah */
            at(0.42, () => {
              if (caster) caster.visible = false;
              ghost(0, 0, Math.PI, 1, c);
              flash(0, 1, 0, 2.6, 0.3, 0xffffff);
              burst(0, 1, 0, 26, 6);
              const rf = new T.Mesh(new T.RingGeometry(0.7, 1, 40), AM(c2, 1));
              rf.position.set(0, 1.2, 0);
              add(rf, 0.35, (q, k) => {
                q.scale.set(0.2 + k * 0.8, 2.2 * (1 - k * 0.5), 1);
                q.material.opacity = 1 - k;
              });
              streak(0, 0, zD, 0.9, 0.55, c2, 0.95);
              const sl = new T.Mesh(GX.plane, AT(SOFT.line, 0xffffff, 0.9));
              sl.position.set(0, 1.2, zD / 2);
              sl.rotation.y = Math.PI / 2;
              sl.scale.set(zD, 0.35, 1);
              add(sl, 0.3, (q, k) => (q.material.opacity = 0.9 * (1 - k)));
              for (let k = 0; k < 14; k++) burst(0, 1.2, (zD * k) / 13, 1, 1.6);
            });
            /* 3) muncul di tujuan dengan gelombang kejut + kebal sesaat */
            at(0.55, () => {
              cp([0, zD]);
              if (caster) caster.visible = true;
              flash(0, 1.1, zD, 3.4, 0.35, 0xffffff);
              wave(0, zD, 6, 0.6, 0.55, c, 1.1, 0.8, 1);
              pillar(0, zD, 6, 0.6, c2, 0.7);
              burst(0, 1, zD, 24, 7);
              const rf = new T.Mesh(new T.RingGeometry(0.7, 1, 40), AM(c2, 1));
              rf.position.set(0, 1.2, zD);
              add(rf, 0.4, (q, k) => {
                q.scale.set(1.8 * (1 - k * 0.7), 2.6 * (1 - k * 0.4), 1);
                q.material.opacity = 1 - k;
              });
              const bub = new T.Mesh(new T.IcosahedronGeometry(1.9, 1), new T.MeshBasicMaterial({
                color: c2,
                wireframe: true,
                transparent: true,
                opacity: 0.7,
                blending: T.AdditiveBlending,
                depthWrite: false
              }));
              bub.position.set(0, 1.1, zD);
              add(bub, 0.9, (q, k) => {
                q.rotation.y = k * 6;
                q.material.opacity = 0.7 * (Math.sin(k * 40) * 0.3 + 0.7) * (1 - k);
              });
            });
            tween(0.55, 0.3, (k) => caster && caster.scale.setScalar(CS * (1.3 - 0.3 * E3(k))));
            at(2.2, () => {
              flash(0, 1, zD, 2, 0.3);
              if (caster) caster.visible = false;
            });
            at(2.45, () => {
              cp([0, 0]);
              if (caster) caster.visible = true;
              flash(0, 1, 0, 2, 0.3);
              burst(0, 1, 0, 12, 4);
            });
          } else if (sh == "spin") {
            dur = 3.6;
            du[4].x = du[4].ox = -2.2;
            du[4].z = du[4].oz = 2.2;
            du[5].x = du[5].ox = 2.4;
            du[5].z = du[5].oz = 2;
            at(0.15, () => {
              run(0.15, 1.9);
              ringW(0, 0, 4, 0.5, c);
              /* bilah putar: bulan sabit ber-gradasi (ekor memudar) di tiga lapis tinggi + tebasan putih berinti */
              const cres = (r0, r1, arc, col) => {
                const sg = 28,
                  P_ = [],
                  C_ = [],
                  I_ = [],
                  cc = new T.Color(col);
                for (let q = 0; q <= sg; q++) {
                  const u = q / sg,
                    an = u * arc,
                    f = Math.pow(u, 1.8),
                    rr1 = r0 + (r1 - r0) * (0.25 + 0.75 * f);
                  P_.push(Math.cos(an) * r0, 0, Math.sin(an) * r0, Math.cos(an) * rr1, 0, Math.sin(an) * rr1);
                  const w = Math.pow(u, 1.5);
                  C_.push(cc.r * w * 0.4, cc.g * w * 0.4, cc.b * w * 0.4, cc.r * w + 0.25 * w, cc.g * w + 0.25 * w, cc.b * w + 0.25 * w);
                  if (q < sg) I_.push(q * 2, q * 2 + 1, q * 2 + 2, q * 2 + 1, q * 2 + 3, q * 2 + 2);
                }
                const g_ = new T.BufferGeometry();
                g_.setAttribute("position", new T.Float32BufferAttribute(P_, 3));
                g_.setAttribute("color", new T.Float32BufferAttribute(C_, 3));
                g_.setIndex(I_);
                return new T.Mesh(g_, new T.MeshBasicMaterial({
                  vertexColors: true,
                  transparent: true,
                  blending: T.AdditiveBlending,
                  depthWrite: false,
                  side: 2
                }));
              };
              const bl = [0, 1, 2, 3].map((k) => {
                const g = new T.Group(),
                  m = cres(2.2 + (k % 2) * 0.5, 4.5 + (k % 2) * 0.6, 2.4 - k * 0.2, k % 2 ? c2 : c);
                m.rotation.z = (k - 1.5) * 0.09;
                g.add(m);
                const ed = new T.Mesh(new T.ConeGeometry(0.16, 1.9, 6), new T.MeshBasicMaterial({
                  color: 0xffffff,
                  transparent: true,
                  opacity: 0.95,
                  blending: T.AdditiveBlending,
                  depthWrite: false
                }));
                ed.rotation.x = Math.PI / 2;
                ed.rotation.z = 0;
                ed.position.set(Math.cos(2.4 - k * 0.2) * (3.6 + (k % 2) * 0.55), 0, Math.sin(2.4 - k * 0.2) * (3.6 + (k % 2) * 0.55));
                ed.rotation.set(Math.PI / 2, 0, 0);
                ed.rotation.y = -(2.4 - k * 0.2) - Math.PI / 2;
                ed.rotation.order = "YXZ";
                g.add(ed);
                g.userData.h = 0.45 + k * 0.5;
                return g;
              });
              bl.forEach((g, k) =>
                add(g, 1.7, (q, kk) => {
                  const ec = 1 - Math.pow(1 - Math.min(1, kk * 2.2), 2);
                  q.rotation.y = -(kk * 24 + k * 1.57) * (1 + 0.1 * ec);
                  q.position.set(caster ? caster.position.x : 0, q.userData.h + Math.sin(kk * 12 + k) * 0.12, caster ? caster.position.z : 0);
                  q.scale.setScalar(0.6 + 0.4 * ec + (kk > 0.85 ? (kk - 0.85) * 2 : 0));
                  const fo = 1 - Math.max(0, kk - 0.82) * 5.5;
                  q.children.forEach((ch) => {
                    ch.material.opacity = (ch.material.opacity != null && ch.material.transparent ? 1 : 1) * Math.max(0, fo);
                  });
                  q.children[0].material.color.setScalar(Math.max(0.001, fo));
                }),
              );
              /* cakram retakan di tanah yang berdenyut */
              const dsk = new T.Mesh(new T.RingGeometry(1.2, 4.9, 40), AM(c, 0.26));
              dsk.rotation.x = -Math.PI / 2;
              add(dsk, 1.7, (q, kk) => {
                q.position.set(caster ? caster.position.x : 0, 0.07, caster ? caster.position.z : 0);
                q.rotation.z = -kk * 14;
                q.material.opacity = 0.3 * (0.6 + 0.4 * Math.sin(kk * 60)) * (1 - Math.max(0, kk - 0.85) * 6);
              });
              const tw = new T.Mesh(new T.CylinderGeometry(3.6, 1.2, 3.2, 20, 1, true), AM(c, 0.16));
              add(tw, 1.7, (q, kk) => {
                q.rotation.y = kk * 30;
                q.position.set(0, 1.6, 0);
                q.material.opacity = 0.16 * (1 - Math.max(0, kk - 0.85) * 6);
              });
            });
            for (let k = 0; k < 24; k++)
              at(0.15 + k * 0.07, () => {
                if (caster) caster.rotation.y += 1.4;
                const a = k * 1.1;
                burst(Math.cos(a) * 3.8, 0.9 + (k % 3) * 0.4, Math.sin(a) * 3.8, 6, 7);
                if (k % 6 == 2) ringW(0, 0, 4.4, 0.35, k % 2 ? c : c2);
                if (k % 4 == 0) {
                  dust(0, 0, 4, 5);
                  near(0, 0, 4.2).forEach((q) => hit(q, 0.6, 0.4));
                }
              });
            at(1.85, () => {
              wave(0, 0, 5.5, 0.5, 1.85, c2, 1, 0.5);
              if (caster) caster.rotation.y = Math.PI;
            });
          } else if (sh == "chain" || sh == "cross") {
            dur = 3.8;
            const o = sh == "cross" ? [du[0], du[3]] : [du[4], du[0], du[2], du[3], du[5]];
            let prev = new T.Vector3(0, 1.2, 0);
            at(0.01, () => (prev = new T.Vector3(0, 1.2, 0)));
            if (sh == "cross") {
              /* dua tebasan silang jarak jauh yang melesat ke depan */
              [0.25, 0.7].forEach((t0, k) => {
                const rot = k ? -0.8 : 0.8;
                at(t0 - 0.1, () => {
                  if (caster) {
                    caster.userData.atk = 1;
                    face(0, 1);
                  }
                  ringW(0, 0.6, 2.4, 0.3, c2);
                });
                tween(t0, 0.4, (kk) => {
                  const z = lerp(1, 8.5, E3(kk));
                  if (Math.random() < 0.7) burst(rnd(-1, 1), 1.4, z, 2, 2);
                  if (kk > 0.96 && !du[0]["x" + k]) {
                    du[0]["x" + k] = 1;
                    near(0, 8.4, 5).forEach((q) => hit(q, 1.5, 1.5, 0, 6));
                    crescent(0, 1.5, 8.4, 0.8, 6, 0);
                    crescent(0, 1.5, 8.4, -0.8, 6, 0.05);
                    ringW(0, 8.4, 5, 0.5, c);
                  }
                });
                at(t0, () => {
                  const m = new T.Mesh(new T.RingGeometry(0.62, 1, 30, 1, -0.9, 1.8), AM(c2, 1));
                  m.scale.set(2.2, 2.2, 1);
                  add(m, 0.4, (q, kk) => {
                    q.position.set(0, 1.5, lerp(1, 8.5, E3(kk)));
                    q.rotation.z = rot + Math.PI / 2;
                    q.material.opacity = 1 - kk * 0.6;
                  });
                });
              });
            } else {
              o.forEach((q, k) => {
                const t0 = 0.25 + k * 0.45;
                at(t0, () => {
                  const to = new T.Vector3(q.x, 1.2, q.z - 1.3);
                  bolt(prev, to, 0.35, c, 0.5, 0.07);
                  prev = to.clone();
                  ghost(caster ? caster.position.x : 0, caster ? caster.position.z : 0, Math.PI, 0.4);
                  cp([to.x, to.z]);
                  face(q.x - to.x, q.z - to.z);
                  if (caster) caster.userData.atk = 1;
                  run(t0, t0 + 0.4);
                  flash(to.x, 1.2, to.z, 1.4, 0.25);
                });
                crescent(q.x, 1.3, q.z - 0.5, 0.7, 3, t0 + 0.08);
                crescent(q.x, 1.3, q.z - 0.5, -0.7, 3, t0 + 0.16);
                crescent(q.x, 1.3, q.z - 0.5, 0, 3, t0 + 0.24);
                at(t0 + 0.1, () => hit(q, 1.3, 0.8, q.x, q.z - 3));
              });
            }
            at(2.8, () => {
              run(2.8, 3.3);
            });
            tween(2.8, 0.5, (k) => {
              const p = caster ? caster.position : {
                x: 0,
                z: 0
              };
              if (!du._s) du._s = [p.x, p.z];
              cp([lerp(du._s[0], 0, k), lerp(du._s[1], 0, k)]);
            });
            at(3.3, () => {
              cp([0, 0]);
              face(0, 1);
              du._s = null;
            });
          } else if (sh == "cone") {
            dur = 3.2;
            at(0.2, () => {
              if (caster) caster.userData.atk = 1;
              ringW(0, 0.5, 2.2, 0.3, c2);
            });
            at(0.35, () => {
              const m = new T.Mesh(new T.RingGeometry(0.2, 1, 36, 1, -0.82, 1.64), AM(c2, 0.95)),
                m2 = new T.Mesh(new T.RingGeometry(0.2, 1, 36, 1, -0.82, 1.64), AM(c, 0.5));
              [m, m2].forEach((q) => {
                q.rotation.x = -Math.PI / 2;
                q.rotation.z = Math.PI / 2;
              });
              add(m, 0.55, (q, k) => {
                const s = 9.5 * E3(Math.min(1, k * 1.2));
                q.scale.set(s, s, 1);
                q.position.set(0, 0.5, 0.4);
                q.material.opacity = 0.95 * (1 - k);
              });
              add(m2, 0.75, (q, k) => {
                const s = 9.5 * E3(Math.min(1, k * 1.1)) * 1.05;
                q.scale.set(s, s, 1);
                q.position.set(0, 0.2, 0.4);
                q.material.opacity = 0.5 * (1 - k);
              });
              for (let k = 0; k < 40; k++) {
                const a = rnd(-0.8, 0.8);
                at(0.35 + k * 0.012, () => burst(Math.sin(a) * 1.2, 0.8, Math.cos(a) * 1.2, 1, 9));
              }
              du.filter((d) => d.z < 11 && Math.abs(d.x) < d.z * 0.85 + 0.5).forEach((d, k) => at(0.4 + k * 0.05, () => hit(d, 1.4, 0.8)));
            });
          } else if (sh == "ring" || sh == "waves" || sh == "quakes") {
            const n = sh == "waves" ? 3 : sh == "quakes" ? 4 : 2,
              R = 11;
            dur = 3.6;
            at(0.15, () => {
              if (caster) caster.userData.atk = 1;
              flash(0, 1, 0, 2.2, 0.35, 0xffffff);
              /* simbol bintang di tanah */
              const g = new T.Mesh(new T.RingGeometry(0.6, 1, 8), AM(c2, 0.8));
              g.rotation.x = -Math.PI / 2;
              g.position.set(0, 0.07, 0);
              add(g, 1.1, (q, k) => {
                const s = 2.4 + k * 2;
                q.scale.set(s, s, 1);
                q.rotation.z = k * 4;
                q.material.opacity = 0.8 * (1 - k);
              });
            });
            for (let k = 0; k < n; k++)
              at(0.25 + k * 0.3, () => {
                wave(0, 0, R - k * 1.2, 0.95, 0.25 + k * 0.3, k % 2 ? c2 : c, 1, sh == "quakes" ? 1.4 : 0.6, k == 0);
                if (sh == "quakes") {
                  rocks(0, 4 + k * 2.2, 8, 7);
                  dust(0, 4 + k * 2.2, 5, 6);
                }
              });
            if (sh == "quakes")
              for (let k = 0; k < 16; k++)
                at(0.3 + k * 0.07, () => {
                  const x = rnd(-9, 9),
                    z = rnd(-2, 11);
                  rocks(x, z, 3, 5);
                });
          } else if (sh == "doom") {
            dur = 4;
            const frz = I == 2 && V == 7 && spec.base;
            at(0.15, () => {
              if (caster) caster.userData.atk = 1;
            });
            if (frz) {
              /* Kiamat Es: arena membeku, duri es, musuh jadi balok es lalu pecah */
              at(0.2, () => {
                patch(0, 4, 16, 3.4, 0xcfeeff, 0.55);
                wave(0, 0, 17, 1.1, 0.2, 0xcfeeff, 0.4, 0, 1);
                flash(0, 1, 0, 6, 0.5, 0xffffff);
                for (let k = 0; k < 34; k++)
                  at(0.25 + k * 0.03, () => {
                    const a = rnd(0, 6.283),
                      r = rnd(2, 14),
                      m = new T.Mesh(GX.cone, AM(k % 2 ? 0xcfeeff : 0x8fe0ff, 0.85)),
                      h = rnd(1.5, 3.8);
                    m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r + 3);
                    m.rotation.set(rnd(-0.3, 0.3), 0, rnd(-0.3, 0.3));
                    add(m, 3, (q, kk) => {
                      const e = Math.min(1, kk * 8);
                      q.scale.set(0.45, h * e, 0.45);
                      q.position.y = (h * e) / 2;
                      q.material.opacity = 0.85 * (1 - Math.max(0, kk - 0.8) * 5);
                    });
                  });
              });
              du.forEach((q, k) => {
                at(0.5 + k * 0.08, () => {
                  q.fz = 1;
                  q.ice.visible = true;
                  q.g.userData.fl = 1;
                });
                at(2.6, () => {
                  q.fz = 0;
                  q.ice.visible = false;
                  burst(q.x, 1.2, q.z, 12, 5);
                });
              });
              at(0.4, () => {
                for (let k = 0; k < 20; k++) burst(rnd(-1, 1), 0.2 + k * 0.1, rnd(-1, 1), 1, 2, 0x6dff9a);
              });
            } else {
              const R = 17;
              at(0.2, () => {
                const sky = new T.Mesh(new T.SphereGeometry(40, 16, 10), new T.MeshBasicMaterial({
                  color: c2,
                  transparent: true,
                  opacity: 0.35,
                  side: T.BackSide,
                  depthWrite: false,
                  blending: T.AdditiveBlending
                }));
                add(sky, 0.6, (q, k) => (q.material.opacity = 0.35 * (1 - k)));
                pillar(0, 0, 16, 1.3, 0xffffff, 1.5);
                flash(0, 1, 0, 5, 0.5, 0xffffff);
              });
              for (let k = 0; k < 3; k++) at(0.45 + k * 0.28, () => wave(0, 0, R - k * 2, 1, 0.45 + k * 0.28, k % 2 ? c2 : c, 1.6, 1.2, k == 0));
              for (let k = 0; k < 26; k++)
                at(0.5 + k * 0.06, () => {
                  const x = rnd(-9, 9),
                    z = rnd(-2, 12),
                    m = new T.Mesh(GX.dod, AM(c2, 1));
                  m.scale.setScalar(rnd(0.2, 0.45));
                  add(m, 0.4, (q, kk) => {
                    q.position.set(x - 3 * (1 - kk), 13 * (1 - kk) + 0.3, z - 2 * (1 - kk));
                    q.rotation.x += 0.2;
                  });
                  at(0.5 + k * 0.06 + 0.4, () => {
                    flash(x, 0.4, z, 1.3, 0.25);
                    burst(x, 0.3, z, 6, 5);
                  });
                });
            }
          } else if (sh == "zone" || sh == "zoneAll") {
            dur = 4.2;
            const big = sh == "zoneAll",
              R = big ? 15 : 4.6,
              zc = big ? [0, 4] : [0, 6],
              web = !big && spec.base && I == 1 && V == 1,
              pois = !big && ((spec.base && I == 1 && V == 5) || el == 2);
            at(0.2, () => {
              if (caster) caster.userData.atk = 1;
              patch(zc[0], zc[1], R, 3.5, web ? 0xe8f4ff : c, web ? 0.22 : 0.45);
              ringW(zc[0], zc[1], R, 0.5, c2);
              /* lingkaran sihir berputar */
              [0.92, 0.6].forEach((r, k) => {
                const m = new T.Mesh(new T.RingGeometry(r - 0.035, r, k ? 6 : 48), AM(c2, 0.8));
                m.rotation.x = -Math.PI / 2;
                m.position.set(zc[0], 0.07, zc[1]);
                add(m, 3.4, (q, kk) => {
                  const e = Math.min(1, kk * 9);
                  q.scale.set(R * e, R * e, 1);
                  q.rotation.z = kk * (k ? -5 : 4);
                  q.material.opacity = 0.8 * (1 - Math.max(0, kk - 0.82) * 5.5);
                });
              });
              if (web) {
                /* jaring laba-laba: jari-jari + cincin segi delapan */
                const pts = [];
                for (let k = 0; k < 8; k++) {
                  const a = (k / 8) * 6.283;
                  pts.push(new T.Vector3(0, 0, 0), new T.Vector3(Math.cos(a), 0, Math.sin(a)));
                }
                for (let r = 1; r <= 5; r++)
                  for (let k = 0; k < 8; k++) {
                    const a = (k / 8) * 6.283,
                      b = ((k + 1) / 8) * 6.283,
                      q = r / 5;
                    pts.push(new T.Vector3(Math.cos(a) * q, 0, Math.sin(a) * q), new T.Vector3(Math.cos(b) * q * 0.96, 0, Math.sin(b) * q * 0.96));
                  }
                const ln = new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({
                  color: 0xffffff,
                  transparent: true,
                  opacity: 1,
                  blending: T.AdditiveBlending,
                  depthWrite: false
                }));
                ln.position.set(zc[0], 0.12, zc[1]);
                add(ln, 3.4, (q, kk) => {
                  const e = E3(Math.min(1, kk * 6));
                  q.scale.set(R * e, 1, R * e);
                  q.material.opacity = 1 - Math.max(0, kk - 0.8) * 5;
                });
                du.forEach((q) => Math.hypot(q.x - zc[0], q.z - zc[1]) < R && (q.slow = 1));
              }
            });
            for (let k = 0; k < (big ? 70 : 46); k++)
              at(0.3 + k * 0.07, () => {
                const a = rnd(0, 6.283),
                  r = Math.sqrt(Math.random()) * R * 0.95,
                  x = zc[0] + Math.cos(a) * r,
                  z = zc[1] + Math.sin(a) * r;
                if (pois) {
                  const b = new T.Mesh(GEO.s, AM(0x6dff3a, 0.7));
                  b.position.set(x, 0.1, z);
                  add(b, 0.7, (q, kk) => {
                    q.scale.setScalar(0.1 + kk * 0.5);
                    q.position.y = 0.1 + kk * 0.5;
                    q.material.opacity = kk > 0.85 ? 0.7 * (1 - kk) * 6 : 0.7;
                  });
                } else burst(x, 0.1, z, 1, 2.4);
                if (k % 5 == 0) du.filter((q) => Math.hypot(q.x - zc[0], q.z - zc[1]) < R).forEach((q) => hit(q, web ? 0.1 : 0.3, 0.2, zc[0], zc[1]));
              });
            at(3.6, () => du.forEach((q) => (q.slow = 0)));
          } else if (sh == "pillars") {
            dur = 3.6;
            at(0.1, () => caster && (caster.userData.atk = 1));
            for (let k = 0; k < 7; k++) {
              const x = Math.sin(k * 1.7) * 1.9,
                z = 2 + k * 1.35;
              at(0.15 + k * 0.2, () => {
                const r = new T.Mesh(new T.RingGeometry(0.85, 1, 32), AM(c2, 0.9));
                r.rotation.x = -Math.PI / 2;
                r.position.set(x, 0.07, z);
                add(r, 0.38, (q, kk) => {
                  const s = 1.7 * (1 - kk * 0.4);
                  q.scale.set(s, s, 1);
                  q.material.opacity = 0.9 * (0.5 + 0.5 * Math.sin(kk * 40));
                });
              });
              at(0.55 + k * 0.2, () => {
                pillar(x, z, 8, 0.85);
                near(x, z, 2.3).forEach((q) => hit(q, 1, 1.4, x, z));
                dust(x, z, 2.5, 5);
              });
            }
          } else if (sh == "pull") {
            dur = 4.4;
            const C = pullC,
              hole = el == 6 || (spec.base && I == 2),
              cc = hole ? 0xb06cff : c;
            /* lubang hitam keluar dari belakang robot lalu melaju ke depan */
            const core = new T.Mesh(GEO.s, new T.MeshBasicMaterial({
                color: 0x05020c,
                transparent: true,
                depthWrite: false
              })),
              disc = new T.Mesh(new T.RingGeometry(1.15, 2.6, 40), AT(SOFT.rad, cc, 0.9)),
              disc2 = new T.Mesh(new T.RingGeometry(1.1, 1.9, 40), AM(0xffffff, 0.5)),
              halo = new T.Mesh(GEO.s, AM(cc, 0.22));
            const G = new T.Group();
            disc.rotation.x = disc2.rotation.x = -Math.PI / 2 + 0.55;
            G.add(core, disc, disc2, halo);
            at(0.15, () => {
              if (caster) caster.userData.atk = 1;
              add(G, 3.1, (q, k) => {
                const e = Math.sin(Math.min(1, k * 4) * Math.PI * 0.5),
                  fly = E3(Math.min(1, k * 4.5));
                q.position.set(0, 1.5, lerp(-1.4, C[1], fly));
                const s = (hole ? 1.2 : 0.8) * e * (1 + Math.sin(k * 30) * 0.04);
                core.scale.setScalar(s);
                halo.scale.setScalar(s * 1.7);
                disc.scale.setScalar(s);
                disc2.scale.setScalar(s * 0.9);
                disc.rotation.z = k * 14;
                disc2.rotation.z = -k * 20;
                const o = 1 - Math.max(0, k - 0.9) * 10;
                core.material.opacity = o;
                disc.material.opacity = 0.9 * o;
                disc2.material.opacity = 0.5 * o;
                halo.material.opacity = 0.22 * o;
              });
              ringW(C[0], C[1], 7.5, 1.8, c2);
              du.forEach((q) => (q.pull = true));
            });
            for (let k = 0; k < 80; k++)
              at(0.7 + k * 0.025, () => {
                const a = rnd(0, 6.283),
                  r = rnd(3, 7.5),
                  mm = new T.Mesh(GEO.s, AM(k % 3 ? c2 : cc, 1)),
                  y0 = rnd(0.2, 3);
                mm.scale.setScalar(0.08);
                add(mm, 0.9, (q, kk) => {
                  const rr = r * (1 - kk),
                    aa = a + kk * 5;
                  q.position.set(C[0] + Math.cos(aa) * rr, lerp(y0, 1.5, kk), C[1] + Math.sin(aa) * rr);
                });
              });
            if (!hole) {
              /* magnet: busur listrik dari tiap musuh ke pusat */
              for (let k = 0; k < 14; k++)
                at(0.8 + k * 0.1, () => {
                  const q = du[k % du.length];
                  bolt(new T.Vector3(q.x, 1.2, q.z), new T.Vector3(C[0], 1.5, C[1]), 0.15, c2, 0.5, 0.05);
                });
            }
            at(2.2, () => {
              du.forEach((q) => (q.pull = false));
              flash(C[0], 1.5, C[1], 5, 0.5, 0xffffff);
              wave(C[0], C[1], 7, 0.7, 2.2, cc, 2, 1.4, 1);
              burst(C[0], 1.5, C[1], 36, 9);
              dust(C[0], C[1], 5, 8);
            });
          } else if (sh == "strike" || sh == "rain" || sh == "meteor" || sh == "lines") {
            dur = 4.2;
            const fall = sh == "rain" || sh == "meteor",
              n = sh == "rain" ? 16 : sh == "meteor" ? 9 : sh == "lines" ? 1 : 5;
            at(0.1, () => caster && (caster.userData.atk = 1));
            if (sh == "lines") {
              /* gelombang tanah lurus ke depan */
              at(0.25, () => {
                const zN = 12.5;
                streak(0, 0.5, zN, 1.8, 0.8, c, 0.8);
                tween(0, 0.5, (k) => {
                  const z = lerp(0.5, zN, E3(k));
                  if (Math.random() < 0.9) {
                    rocks(rnd(-1, 1), z, 2, 5);
                    burst(rnd(-1, 1), 0.3, z, 2, 4);
                  }
                  du.forEach((q) => {
                    if (!q.hz && Math.abs(q.z - z) < 1.4 && Math.abs(q.x) < 2) {
                      q.hz = 1;
                      hit(q, 1.2, 2.2, 0, z - 2);
                      pillar(q.x, q.z, 3.5, 0.5, c2, 0.5);
                    }
                  });
                });
                for (let k = 0; k < 8; k++) at(0.25 + k * 0.05, () => dust(rnd(-0.6, 0.6), 1.5 + k * 1.4, 1.6, 3));
              });
            } else
              for (let k = 0; k < n; k++) {
                const q = du[fall ? (k * 5 + 1) % du.length : k % du.length],
                  t0 = 0.3 + k * (sh == "meteor" ? 0.3 : sh == "rain" ? 0.17 : 0.26);
                if (fall) {
                  const x = q.ox + rnd(-1.2, 1.2),
                    z = q.oz + rnd(-1.2, 1.2),
                    mt = sh == "meteor",
                    R = mt ? 3.6 : 2;
                  at(t0 - 0.1, () => {
                    const r = new T.Mesh(new T.RingGeometry(0.8, 1, 32), AM(c2, 0.8));
                    r.rotation.x = -Math.PI / 2;
                    r.position.set(x, 0.07, z);
                    add(r, mt ? 0.7 : 0.5, (qq, kk) => {
                      qq.scale.setScalar(R * (1.1 - kk * 0.2));
                      qq.material.opacity = 0.8 * (1 - kk);
                    });
                  });
                  proj(new T.Vector3(x - 6, 17, z - 5), new T.Vector3(x, 0.3, z), mt ? 0.65 : 0.4, t0, () => {
                    flash(x, 0.6, z, mt ? 3.2 : 1.6, 0.3, 0xffffff);
                    wave(x, z, R, 0.45, 0, c, 1, mt ? 1.2 : 0.5);
                    burst(x, 0.5, z, mt ? 16 : 8, 6);
                    if (mt) {
                      rocks(x, z, 8, 6);
                      dust(x, z, 3, 6);
                      patch(x, z, 1.8, 1.4, 0x1a0e08, 0.5);
                    }
                    near(x, z, R).forEach((d) => hit(d, 1, mt ? 1.2 : 0.4, x, z));
                  }, mt ? 0.7 : 0.32, 0.95);
                } else {
                  /* rudal: meluncur ke atas lalu menukik, jejak asap */
                  const tx = q.ox,
                    tz = q.oz;
                  at(t0 - 0.1, () => {
                    const r = new T.Mesh(new T.RingGeometry(0.75, 1, 28), AM(c2, 0.9));
                    r.rotation.x = -Math.PI / 2;
                    r.position.set(tx, 0.07, tz);
                    add(r, 0.6, (qq, kk) => {
                      qq.scale.setScalar(1.7 * (1.1 - kk * 0.3));
                      qq.material.opacity = 0.9 * (0.5 + 0.5 * Math.sin(kk * 40));
                    });
                  });
                  at(t0, () => {
                    burst(0, 1.6, -0.9, 8, 3);
                    const m = new T.Mesh(GX.cone, AM(0xffffff, 1));
                    m.scale.set(0.16, 0.8, 0.16);
                    const a = new T.Vector3(0, 1.8, -0.8),
                      b = new T.Vector3(tx, 0.4, tz),
                      mid = new T.Vector3((tx) * 0.5, 9, (tz) * 0.4);
                    add(m, 0.62, (q2, kk) => {
                      const u = 1 - kk,
                        p = a.clone().multiplyScalar(u * u).addScaledVector(mid, 2 * u * kk).addScaledVector(b, kk * kk);
                      const old = q2.position.clone();
                      q2.position.copy(p);
                      if (kk > 0.01) q2.lookAt(p.clone().add(p.clone().sub(old)));
                      q2.rotateX(Math.PI / 2);
                      burst(p.x, p.y, p.z, 1, 0.8);
                      if (kk > 0.96 && !q2.userData.x) {
                        q2.userData.x = 1;
                        flash(tx, 0.7, tz, 2.4, 0.35, 0xffffff);
                        wave(tx, tz, 2.6, 0.45, 0, c, 1, 1);
                        burst(tx, 0.6, tz, 14, 6);
                        near(tx, tz, 2.6).forEach((d) => hit(d, 1, 0.8, tx, tz));
                      }
                    });
                  });
                }
              }
          } else if (sh == "shield") {
            dur = 4.4;
            const rage = spec.i == 2;
            if (rage) {
              /* Mode Murka: aura merah menyala, denyut raungan, laba-laba bergetar */
              at(0.15, () => {
                if (caster) caster.userData.atk = 1;
                flash(0, 1, 0, 3, 0.4, 0xffffff);
                for (let k = 0; k < 3; k++) at(0.15 + k * 0.5, () => ringW(0, 0, 7 - k, 0.7, k % 2 ? c2 : c, 1));
                const aura = new T.Mesh(GEO.s, AM(c, 0.2));
                aura.position.set(0, 1.1, 0);
                add(aura, 3.8, (q, k) => {
                  const s = 2.2 + Math.sin(k * 40) * 0.2;
                  q.scale.set(s, s * 1.1, s);
                  q.material.opacity = 0.2 * (1 - Math.max(0, k - 0.85) * 6);
                });
                tween(0, 3.8, (k) => {
                  if (caster) caster.scale.setScalar(CS * (1.1 + Math.sin(k * 55) * 0.03));
                  if (Math.random() < 0.85) burst(rnd(-1.3, 1.3), 0.2, rnd(-1.3, 1.3), 1, 3, rnd(0, 1) > 0.5 ? c : 0xffb347);
                  if (Math.random() < 0.15) ringW(0, 0, 3, 0.4, c);
                });
                for (let k = 0; k < 14; k++) {
                  const a = (k / 14) * 6.283,
                    m = new T.Mesh(GX.plane, AT(SOFT.line, c, 0.85));
                  m.rotation.x = -Math.PI / 2;
                  m.scale.set(2.4, 0.12, 1);
                  add(m, 3.8, (q, kk) => {
                    const r = 2.2 + ((kk * 4 + k * 0.13) % 1) * 2;
                    q.position.set(Math.cos(a) * r, 0.1, Math.sin(a) * r);
                    q.rotation.z = -a;
                    q.material.opacity = 0.85 * (1 - ((kk * 4 + k * 0.13) % 1));
                  });
                }
              });
              at(4.0, () => caster && caster.scale.setScalar(CS));
            } else {
              const bub = new T.Mesh(new T.SphereGeometry(2.1, 28, 18), AM(c, 0.26)),
                wire = new T.Mesh(new T.IcosahedronGeometry(2.15, 1), new T.MeshBasicMaterial({
                  color: c2,
                  wireframe: true,
                  transparent: true,
                  opacity: 0.6,
                  blending: T.AdditiveBlending,
                  depthWrite: false
                }));
              [bub, wire].forEach((m) => m.position.set(0, 1.1, 0));
              at(0.2, () => {
                [bub, wire].forEach((m, k) =>
                  add(m, 3.8, (q, kk) => {
                    const e = E3(Math.min(1, kk * 6)) * (1 + Math.sin(kk * 30) * 0.03);
                    q.scale.setScalar(e);
                    q.rotation.y = kk * 3;
                    q.material.opacity = (k ? 0.6 : 0.26) * (1 - Math.max(0, kk - 0.85) * 6);
                  }),
                );
                ringW(0, 0, 3.2, 0.6, c2);
                flash(0, 1.1, 0, 2.6, 0.3, 0xffffff);
                /* pelat baja melayang mengelilingi */
                for (let k = 0; k < 6; k++) {
                  const p = new T.Mesh(GX.box, new T.MeshStandardMaterial({
                    color: 0xb7c2d6,
                    metalness: 0.9,
                    roughness: 0.25,
                    emissive: c,
                    emissiveIntensity: 0.25
                  }));
                  p.scale.set(0.9, 0.7, 0.12);
                  add(p, 3.8, (q, kk) => {
                    const a = kk * 5 + (k / 6) * 6.283;
                    q.position.set(Math.cos(a) * 2.3, 1.1 + Math.sin(kk * 9 + k) * 0.3, Math.sin(a) * 2.3);
                    q.rotation.y = -a + Math.PI / 2;
                    q.scale.setScalar(Math.min(1, kk * 8));
                  });
                }
              });
              /* pemulihan HP: partikel hijau naik */
              for (let k = 0; k < 44; k++) at(0.3 + k * 0.08, () => burst(rnd(-1.5, 1.5), 0.2, rnd(-1.5, 1.5), 1, 2.2, 0x6dff9a, PST[5]));
              at(0.4, () => {
                const hl = new T.Mesh(GX.cyl, AM(0x6dff9a, 0.22));
                add(hl, 3.2, (q, k) => {
                  q.scale.set(1.8, 3 * Math.min(1, k * 5), 1.8);
                  q.position.y = 1.5 * Math.min(1, k * 5);
                  q.material.opacity = 0.22 * (1 - k);
                });
              });
            }
          } else if (sh == "beam") {
            dur = 4.4;
            const bm = new T.Mesh(GX.plane, AT(SOFT.line, 0xffffff, 0.95)),
              gl = new T.Mesh(GX.plane, AT(SOFT.line, c, 0.7)),
              pv = new T.Group();
            [bm, gl].forEach((m) => {
              m.rotation.x = -Math.PI / 2;
              m.position.set(0, 0, 0);
            });
            /* balok vertikal agar sinar terlihat dari semua sisi */
            const bm2 = new T.Mesh(GX.plane, AT(SOFT.line, c2, 0.8));
            bm2.rotation.z = 0;
            const arm = new T.Group();
            arm.position.x = 7.5;
            bm.scale.set(15, 0.5, 1);
            gl.scale.set(15, 1.8, 1);
            bm2.scale.set(15, 0.9, 1);
            [bm, gl, bm2].forEach((m) => arm.add(m));
            pv.add(arm);
            pv.position.set(0, 1.2, 0);
            /* pengisian energi */
            at(0.1, () => {
              if (caster) caster.userData.atk = 1;
              const o = new T.Mesh(GEO.s, AM(c2, 0.95));
              add(o, 0.7, (q, k) => {
                q.position.set(0, 1.4, 0.5);
                q.scale.setScalar(0.2 + k * 0.9);
              });
              ringW(0, 0, 2.5, 0.7, c2);
              for (let k = 0; k < 30; k++) {
                const a = rnd(0, 6.283),
                  r = rnd(2, 3.5),
                  m = new T.Mesh(GEO.s, AM(c2, 1)),
                  y0 = rnd(0.2, 2.5);
                m.scale.setScalar(0.07);
                add(m, 0.7, (q, kk) => q.position.set(Math.cos(a) * r * (1 - kk), lerp(y0, 1.4, kk), Math.sin(a) * r * (1 - kk) + 0.5));
              }
            });
            at(0.8, () => {
              flash(0, 1.2, 0, 3, 0.35, 0xffffff);
              add(pv, 3.1, (q, k) => {
                q.rotation.y = -k * Math.PI * 2 * 1.35 + 1.4;
                const o = 1 - Math.max(0, k - 0.9) * 10;
                bm.material.opacity = 0.95 * o;
                gl.material.opacity = 0.7 * o;
                bm2.material.opacity = 0.8 * o;
                const pulse = 1 + Math.sin(k * 80) * 0.12;
                bm.scale.y = 0.5 * pulse;
                gl.scale.y = 1.8 * pulse;
                if (caster) caster.rotation.y = q.rotation.y - Math.PI / 2;
                du.forEach((d) => {
                  const a = Math.atan2(d.z, d.x),
                    b = q.rotation.y,
                    df = Math.abs(Math.atan2(Math.sin(a + b), Math.cos(a + b)));
                  if (df < 0.14 && d.f < 0.5) hit(d, 0.8, 0.5, 0, 0);
                });
                const rr = rnd(2, 13),
                  ang = -q.rotation.y;
                if (Math.random() < 0.9) burst(Math.cos(ang) * rr, 0.4, Math.sin(ang) * rr, 2, 3);
                /* jejak hangus di tanah */
                if (Math.random() < 0.5) patch(Math.cos(ang) * rnd(3, 12), Math.sin(ang) * rnd(3, 12), 0.7, 0.8, c, 0.35);
              });
            });
            at(3.95, () => caster && (caster.rotation.y = Math.PI));
          } else if (sh == "storm") {
            dur = 4.2;
            /* sama seperti di game: awan gelap tebal, kilat menerangi awan, petir zig-zag dari awan ke musuh */
            const cm = new T.MeshBasicMaterial({
                color: 0x1d2230,
                transparent: true,
                opacity: 0.7,
                depthWrite: false
              }),
              cl = new T.Group(),
              CL = [0, 10.2, 6];
            for (let k = 0; k < 18; k++) {
              const m = new T.Mesh(GEO.s, cm),
                a = Math.random() * 6.283,
                r = Math.sqrt(Math.random()) * 6;
              m.scale.set(1.8 + Math.random() * 2, 1.3 + Math.random() * 1.2, 1.8 + Math.random() * 2);
              m.position.set(Math.cos(a) * r, (Math.random() - 0.5) * 1.2, Math.sin(a) * r);
              cl.add(m);
            }
            cl.position.set(CL[0], CL[1], CL[2]);
            let fl = 0;
            const seg = (a, b, r, mt) => {
              const d = new T.Vector3().subVectors(b, a),
                m = new T.Mesh(GX.cyl, mt);
              m.scale.set(r, d.length(), r);
              m.position.copy(a).addScaledVector(d, 0.5);
              m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
              return m;
            };
            const bolt3 = (x, z) => {
              fl = 1;
              const g = new T.Group(),
                m1 = new T.MeshBasicMaterial({
                  color: 0xffffff,
                  transparent: true,
                  blending: T.AdditiveBlending,
                  depthWrite: false
                }),
                m2 = new T.MeshBasicMaterial({
                  color: 0x7fb0ff,
                  transparent: true,
                  opacity: 0.5,
                  blending: T.AdditiveBlending,
                  depthWrite: false
                }),
                N = 9,
                sx = CL[0] + (Math.random() - 0.5) * 4,
                sz = CL[2] + (Math.random() - 0.5) * 4;
              let p = new T.Vector3(sx, 9.5, sz);
              for (let i = 1; i <= N; i++) {
                const j = (1 - i / N) * 2.4,
                  w = i / N,
                  q = i == N ? new T.Vector3(x, 0.3, z) : new T.Vector3(sx + (x - sx) * w + (Math.random() - 0.5) * j * 2, 9.5 * (1 - w) + 0.3, sz + (z - sz) * w + (Math.random() - 0.5) * j * 2);
                g.add(seg(p, q, 0.14, m1), seg(p, q, 0.5, m2));
                if (i == 4 || i == 6) g.add(seg(q, q.clone().add(new T.Vector3((Math.random() - 0.5) * 7, -3 - Math.random() * 3, (Math.random() - 0.5) * 7)), 0.07, m1));
                p = q;
              }
              add(g, 0.25, (q, k) => {
                m1.opacity = 1 - k;
                m2.opacity = 0.5 * (1 - k);
              });
              const pl = new T.Mesh(GX.cyl, AM(0x9fc4ff, 0.6));
              pl.position.set(x, 5, z);
              pl.scale.set(1, 10, 1);
              add(pl, 0.25, (q, k) => (q.material.opacity = 0.6 * (1 - k)));
            };
            at(0.1, () => {
              if (caster) caster.userData.atk = 1;
              add(cl, 3.6, (q, k) => {
                q.rotation.y += DT * 0.15;
                q.scale.setScalar(Math.max(0.01, Math.min(1, k * 9, (1 - k) * 4)));
                fl = Math.max(0, fl - DT * 4);
                cm.color.setRGB(0.11 + fl * 0.75, 0.13 + fl * 0.8, 0.19 + fl * 0.95);
              });
            });
            /* sambaran acak tiap 0.2 detik selama 3 detik, seperti skill aslinya */
            for (let k = 0; k < 15; k++)
              at(0.5 + k * 0.2, () => {
                const d = du[(Math.random() * du.length) | 0];
                hit(d, 1, 0.9, d.x, d.z);
                burst(d.x, 3, d.z, 8, 6);
                wave(d.x, d.z, 2.5, 0.3, 0, c2);
                bolt3(d.x, d.z);
              });
          }
          /* animasi laba-laba pelempar */
          at(0.05, () => caster && (caster.userData.atk = 1));
          ev.sort((a, b) => a.t - b.t);
          live = true;
          const reset = () => {
            t = 0;
            ei = 0;
            T0 = 0;
            runT = 0;
            en.splice(0).forEach((e) => root.remove(e.m));
            for (let k = ev.length - 1; k >= 0; k--)
              if (ev[k].dyn) ev.splice(k, 1);
            du._s = null;
            du[0].x0 = du[0].x1 = 0;
            du.forEach((d) => {
              d.f = d.y = d.vx = d.vz = d.vy = d.tl = 0;
              d.x = d.ox;
              d.z = d.oz;
              d.fz = d.slow = d.hz = 0;
              d.pull = false;
              d.ice.visible = false;
              d.g.position.set(d.ox, 0, d.oz);
              d.g.rotation.set(0, d.ry, 0);
              d.g.userData.fl = 0;
            });
            if (caster) {
              caster.position.set(0, 0, 0);
              caster.rotation.y = Math.PI;
              caster.visible = true;
              caster.scale.setScalar(CS);
              caster.userData.jy = 0;
            }
          };
          return {
            root,
            spec,
            get dur() {
              return dur;
            },
            get run() {
              return t < runT ? 12 : 0;
            },
            reset,
            step(dt) {
              t += dt;
              T0 = t;
              DT = dt;
              while (ei < ev.length && ev[ei].t <= t) ev[ei++].f();
              for (let k = en.length - 1; k >= 0; k--) {
                const e = en[k],
                  kk = (t - e.b) / e.life;
                if (kk >= 1) {
                  root.remove(e.m);
                  en.splice(k, 1);
                  continue;
                }
                e.f && e.f(e.m, clamp(kk, 0, 1));
              }
              du.forEach((d) => {
                d.f = Math.max(0, d.f - dt * 3);
                if (!d.fz) {
                  const tx = d.pull ? pullC[0] : d.ox,
                    tz = d.pull ? pullC[1] : d.oz,
                    kk = d.pull ? 3 : 10;
                  d.vx += ((tx - d.x) * kk - d.vx * 4) * dt;
                  d.vz += ((tz - d.z) * kk - d.vz * 4) * dt;
                  d.x += d.vx * dt;
                  d.z += d.vz * dt;
                  d.vy -= 24 * dt;
                  d.y += d.vy * dt;
                  if (d.y < 0) {
                    d.y = 0;
                    d.vy = 0;
                  }
                  d.tl = Math.max(0, d.tl - dt * 3.5);
                  if (d.pull) d.g.rotation.y += dt * 7;
                  else d.g.rotation.y += (d.ry - d.g.rotation.y) * Math.min(1, dt * 6);
                  try {
                    animSafe(d.g, dt * (d.slow ? 0.4 : 1), d.pull ? 5 : 0);
                  } catch (e) {}
                } else d.ice.rotation.y += dt * 0.5;
                d.g.position.set(d.x, d.y, d.z);
                d.g.rotation.x = -d.tl * 0.45;
              });
              return t >= dur;
            },
            dispose() {
              if (caster) {
                caster.visible = true;
                caster.scale.setScalar(CS);
                caster.userData.jy = 0;
              }
              root.parent && root.parent.remove(root);
            },
          };
        }
        /* ---------- ikon dibuat script (antrian: 1 ikon per frame, tanpa menahan game) ---------- */
        const THC = {},
          WAIT = {},
          QUE = [];
        let RT = null,
          TW = null,
          tcnv = null,
          BM = {};

        function thumbRender(id) {
          if (!RT) {
            RT = R.capabilities.isWebGL2 ? new T.WebGLMultisampleRenderTarget(TH, TH) : new T.WebGLRenderTarget(TH, TH);
            RT.samples = 2;
            TW = mkWorld();
            tcnv = document.createElement("canvas");
            tcnv.width = tcnv.height = TH;
          }
          const w = new T.Scene();
          w.environment = sc.environment;
          w.add(new T.HemisphereLight(0xcfdcff, 0x2a2438, 1));
          const dd = new T.DirectionalLight(0xffffff, 1.2);
          dd.position.set(5, 9, 7);
          w.add(dd);
          const rim = new T.DirectionalLight(0x6fa8ff, 0.8);
          rim.position.set(-6, 4, -6);
          w.add(rim);
          const cam2 = new T.PerspectiveCamera(32, 1, 0.1, 200);
          let glow = "#6fa8ff",
            disp = null;
          if (id[0] == "k" || id[0] == "p") {
            const s = SK[+id.slice(1)],
              g = mk(s);
            glow = s.g;
            w.add(g);
            animSafe(g, 0.016, 0);
            animSafe(g, 0.016, 0);
            const bx = new T.Box3().setFromObject(g),
              cn = bx.getCenter(new T.Vector3()),
              r = bx.getSize(new T.Vector3()).length() * 0.5;
            const d = (r / Math.sin((cam2.fov * Math.PI) / 360)) * (id[0] == "p" ? 0.86 : 0.98);
            cam2.position.set(cn.x + Math.sin(id[0] == "p" ? 0.5 : 0.75) * d * 0.9, cn.y + d * (id[0] == "p" ? 0.36 : 0.42), cn.z + Math.cos(id[0] == "p" ? 0.5 : 0.75) * d * 0.9);
            cam2.lookAt(cn.x, cn.y + (id[0] == "p" ? r * 0.02 : -r * 0.05), cn.z);
            disp = () => g.traverse((o) => o.isMesh && o.material && o.material.dispose && o.material.dispose());
          } else {
            const [i, v] = id.slice(1).split("_").map(Number),
              f = makeFx(fxSpec(i, v), w, null);
            glow = "#" + col(f.spec.c).getHexString();
            f.reset();
            /* detik ke-berapa efek dibekukan untuk ikon: saat tampilannya paling jelas */
            const HERO = {
              doom: 0.85,
              pull: 1.7,
              storm: 1.5,
              beam: 1.3,
              zone: 1.4,
              zoneAll: 1.4,
              slam: 1.15,
              chain: 1.0,
              cross: 1.1,
              pillars: 1.1,
              strike: 1.2,
              rain: 1.0,
              meteor: 1.2,
              shield: 1.2,
              lines: 0.55,
              cone: 0.55,
              blink: 0.85,
              dash: 0.9,
              spin: 0.7,
              ring: 0.7,
              waves: 0.8,
              quakes: 1.0
            };
            const hero = clamp(HERO[f.spec.shape] || 0.85, 0.3, 3);
            for (let k = 0; k < hero / 0.02; k++) f.step(0.02);
            if (f.spec.shape == "storm" || f.spec.shape == "rain" || f.spec.shape == "meteor") {
              cam2.position.set(-6, 9, -10);
              cam2.lookAt(0, 4.5, 6);
              cam2.fov = 52;
            } else {
              cam2.position.set(-5.5, 8, -4);
              cam2.lookAt(0, 1.2, 5.6);
              cam2.fov = 44;
            }
            cam2.updateProjectionMatrix();
            disp = () => w.traverse((o) => o.isMesh && o.material && o.material.dispose && o.material.dispose());
          }
          const px = new Uint8Array(TH * TH * 4),
            oc = R.getClearColor(new T.Color()),
            oa = R.getClearAlpha(),
            ort = R.getRenderTarget();
          R.setRenderTarget(RT);
          R.setClearColor(0x000000, 0);
          R.clear();
          R.render(w, cam2);
          R.readRenderTargetPixels(RT, 0, 0, TH, TH, px);
          R.setRenderTarget(ort);
          R.setClearColor(oc, oa);
          const x = tcnv.getContext("2d"),
            im = x.createImageData(TH, TH);
          for (let y = 0; y < TH; y++) im.data.set(px.subarray((TH - 1 - y) * TH * 4, (TH - y) * TH * 4), y * TH * 4);
          const t2 = document.createElement("canvas");
          t2.width = t2.height = TH;
          t2.getContext("2d").putImageData(im, 0, 0);
          x.clearRect(0, 0, TH, TH);
          const bg = x.createRadialGradient(TH / 2, TH * 0.55, 8, TH / 2, TH / 2, TH * 0.72);
          const isP = id[0] == "p";
          bg.addColorStop(0, glow + "66");
          bg.addColorStop(0.55, "#1b2640");
          bg.addColorStop(1, "#0d1424");
          if (!isP) {
            x.fillStyle = bg;
            x.fillRect(0, 0, TH, TH);
          }
          x.drawImage(t2, 0, 0);
          disp && disp();
          return tcnv.toDataURL("image/webp", 0.8);
        }

        function animSafe(g, dt, fv) {
          const o = OB;
          OB = [];
          try {
            anim(g, dt, fv);
          } finally {
            OB = o;
          }
        }
        let QR = 0;
        /* ikon 3D dibuat hanya untuk yang sedang terlihat, satu per jeda, dan disimpan di IndexedDB:
           pembukaan pertama tidak lagi menahan layar dengan puluhan pembacaan GPU */
        let IDB = null;
        const IDBV = "t8-" + TH;
        try {
          const rq = indexedDB.open("arachnoid-thumbs", 1);
          rq.onupgradeneeded = () => rq.result.createObjectStore("t");
          rq.onsuccess = () => {
            IDB = rq.result;
            const tx = IDB.transaction("t").objectStore("t").getAll(),
              ks = IDB.transaction("t").objectStore("t").getAllKeys();
            tx.onsuccess = () => {
              ks.onsuccess = () => {
                ks.result.forEach((k, i) => {
                  if (String(k).startsWith(IDBV + ":")) THC[String(k).slice(IDBV.length + 1)] = tx.result[i];
                });
                if (QUE.length && !QR) QR = setTimeout(pump, 30);
              };
            };
          };
        } catch (e) {}
        const idbPut = (id, v) => {
          try {
            IDB && v && IDB.transaction("t", "readwrite").objectStore("t").put(v, IDBV + ":" + id);
          } catch (e) {}
        };
        const seen = (id) => {
          const h = document.getElementById("hub"),
            hubOpen = h && !h.classList.contains("hide");
          return (WAIT[id] || []).some((m) => m.isConnected && m.getClientRects().length && (!m.closest("#hub") || hubOpen));
        };

        function pump() {
          QR = 0;
          if (document.hidden) return (QR = setTimeout(pump, 800));
          for (let i = QUE.length - 1; i >= 0; i--)
            if (THC[QUE[i]]) {
              const id = QUE.splice(i, 1)[0];
              (WAIT[id] || []).forEach((m) => (m.src = THC[id]));
              delete WAIT[id];
            }
          const k = QUE.findIndex(seen);
          if (k < 0) {
            if (QUE.length) QR = setTimeout(pump, 600);
            return;
          }
          const id = QUE.splice(k, 1)[0];
          try {
            THC[id] = thumbRender(id);
            idbPut(id, THC[id]);
          } catch (e) {
            THC[id] = "";
          }
          (WAIT[id] || []).forEach((m) => THC[id] && (m.src = THC[id]));
          delete WAIT[id];
          if (QUE.length) QR = setTimeout(pump, 140);
        }

        function pvImg(id) {
          const m = el("img", "pv-img");
          m.alt = "";
          m.decoding = "async";
          if (THC[id]) m.src = THC[id];
          else {
            (WAIT[id] = WAIT[id] || []).push(m);
            if (!QUE.includes(id)) QUE.push(id);
            if (!QR) QR = setTimeout(pump, 80);
          }
          return m;
        }
        const idOk = (id) => (id[0] == "k" || id[0] == "p" ? !!SK[+id.slice(1)] : (() => {
          const [i, v] = id.slice(1).split("_").map(Number);
          return !!(SKL[i] && SKL[i][v]);
        })());
        window.arPvImg = pvImg;

        function pvIcon(node, id) {
          if (!node || !idOk(id)) return;
          node.removeAttribute("data-sh");
          node.classList.add("pv");
          node.textContent = "";
          node.append(pvImg(id));
        }
        const _rmPv = rm;
        rm = function() {
          _rmPv();
          $$pc("[data-v]").forEach((b) => pvIcon(b.querySelector(".tile"), "s" + b.dataset.v.replace(":", "_")));
          $$pc("[data-s]").forEach((b) => pvIcon(b.querySelector(".av"), "k" + b.dataset.s));
          $$pc(".slot").forEach((q, i) => pvIcon(q.querySelector(".lead"), "s" + i + "_" + S.q[i]));
        };

        function $$pc(q) {
          return [...pcEl.querySelectorAll(q)];
        }
        const gmAv = () => {
          const i = document.querySelector(".hp-av-img"),
            id = "p" + S.eq;
          if (!i || !idOk(id) || (i.dataset.pv == id && i.querySelector("img"))) return;
          i.dataset.pv = id;
          try {
            document.querySelector(".gp .hw").style.setProperty("--gl", SK[S.eq].g);
          } catch (e) {}
          i.textContent = "";
          i.append(pvImg(id));
        };
        setTimeout(gmAv, 600);
        setInterval(gmAv, 1500);
        const _skiPv = ski;
        ski = function() {
          _skiPv();
          gmAv();
          SB.forEach((b, i) => {
            const q = b.children[0],
              id = "s" + i + "_" + S.q[i];
            if (q.dataset.pv != id || !q.querySelector("img.pv-img")) {
              q.dataset.pv = id;
              q.classList.add("pv");
              q.textContent = "";
              q.append(pvImg(id));
            }
          });
        };
        /* ---------- jendela preview real-time ---------- */
        const EM = [
          ["Jalan", 0],
          ["Berdiri", 1],
          ["Push-up", 2],
          ["Sapa", 3],
          ["Putar", 4],
          ["Joget", 5],
          ["Cakar", 6],
          ["Lompat", 7],
          ["Zigzag", 9],
          ["Pusaran", 11],
        ];
        const POSEMAP = [0, 1, 3, 6, 0, 7, 1, 0, 0, 0, 0];
        const pvw = el("div", "hide"),
          pvBox = el("div", "pv-box"),
          pvScreen = el("div", "pv-screen"),
          pvInfo = el("div", "pv-info"),
          pvBar = el("div", "pv-bar"),
          pvTop = el("div", "pv-top"),
          pvTag = el("div", "pv-tag"),
          pvHint = el("div", "pv-hint");
        pvHint.append(icon("orbit"), el("span", "", "Geser: putar"), icon("zoom"), el("span", "t2", "Cubit: zoom"));
        pvw.id = "pvw";
        pvw.setAttribute("role", "dialog");
        pvw.setAttribute("aria-label", "Preview 3D");
        let PVC = null,
          W = null,
          PM = null,
          FX = null,
          EMO = 0,
          RAF = 0,
          last = 0,
          tm = 0,
          slow = 0,
          drag = 0,
          idle = 0;
        const cam3 = new T.PerspectiveCamera(40, 1, 0.1, 300),
          O = {
            yaw: 0.7,
            pit: 0.35,
            d: 8,
            tx: 0,
            ty: 1,
            tz: 0
          },
          CM = {};
        const pvStep = (d) => {
          const n = PVC.kind == "k" ? SK.length : SKL[PVC.i].length;
          PVC.v = (PVC.v + d + n) % n;
          snd("ui");
          pvRender(true);
        };
        const navBtn = (cls, k, lb, fn) => {
          const b = btn(cls, "", fn);
          b.setAttribute("aria-label", lb);
          b.append(icon(k));
          return b;
        };
        pvTop.append(pvTag, pvHint);
        pvScreen.append(navBtn("l", "chevL", "Sebelumnya", () => pvStep(-1)), navBtn("r", "chevR", "Berikutnya", () => pvStep(1)), pvTop, pvBar);
        pvBox.append(pvScreen, pvInfo);
        pvw.append(pvBox);
        document.body.append(pvw);
        const pvClose = () => {
          pvw.classList.add("hide");
          window.PVON = false;
          document.body.classList.remove("pvon");
          cancelAnimationFrame(RAF);
          RAF = 0;
          if (FX) FX.dispose(), (FX = null);
          pvToolbar();
          if (PM) W && W.remove(PM), (PM = null);
          PVC = null;
        };
        pvw.onclick = (e) => e.target === pvw && pvClose();

        function pvOpen(kind, i, v) {
          PVC = {
            kind,
            i,
            v
          };
          window.PVON = true;
          document.body.classList.add("pvon");
          pvw.classList.remove("hide");
          if (!W) W = mkWorld();
          pvRender(true);
          if (!RAF) {
            last = performance.now();
            RAF = requestAnimationFrame(pvLoop);
          }
        }

        function pvBuy(sel) {
          const t = pcEl.querySelector(sel);
          if (t && pcEl.onclick) pcEl.onclick({
            target: t
          });
          pvRender(false);
        }
        /* lambang SVG tiap emote, semuanya tampil sekaligus (tanpa geser) */
        const EMI = {
          Jalan: "M12 5.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM12 10.5v5M5 8l4.5 2.5M19 8l-4.5 2.5M4 17l5-2M20 17l-5-2M8 21l2-5M16 21l-2-5",
          Berdiri: "M12 3v9M8 7l4-4 4 4M6 21h12M9 21v-6h6v6",
          "Push-up": "M3 16l14-4M17 9.5a2 2 0 104 0 2 2 0 00-4 0zM6 16v5M13 14v7M3 21h18",
          Sapa: "M7 12V6.5a1.5 1.5 0 013 0V11M10 11V4.5a1.5 1.5 0 013 0V11M13 11V6a1.5 1.5 0 013 0v7M16 12v-1a1.5 1.5 0 013 0v4c0 4-3 6-7 6-3 0-5-1.5-6.5-4L3.5 13a1.5 1.5 0 012.5-1.5L7 13",
          Putar: "M20 12a8 8 0 11-3-6.2M20 4v5h-5",
          Joget: "M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM20 16a3 3 0 11-6 0 3 3 0 016 0z",
          Cakar: "M5 3c3 6 3 12 0 18M11 3c3 6 3 12 0 18M17 3c3 6 3 12 0 18",
          Lompat: "M3 19c3-12 15-12 18 0M17 15.5l4 3.5-.5-5",
          Zigzag: "M3 18l5-10 4 8 4-12 5 14",
          Pusaran: "M12 11a1 1 0 100 2 1 1 0 000-2zM12 8a4 4 0 11-4 4M12 4a8 8 0 11-8 8",
        };
        const svgOf = (d) => {
          const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          s.setAttribute("viewBox", "0 0 24 24");
          s.setAttribute("class", "uic");
          s.setAttribute("aria-hidden", "true");
          s.setAttribute("fill", "none");
          s.setAttribute("stroke", "currentColor");
          s.setAttribute("stroke-width", "2");
          s.setAttribute("stroke-linecap", "round");
          s.setAttribute("stroke-linejoin", "round");
          s.innerHTML = '<path d="' + d + '"/>';
          return s;
        };

        function chips(list, cur, on, iconly) {
          pvBar.textContent = "";
          pvBar.classList.toggle("grid", !!iconly);
          list.forEach((n, k) => {
            const lb = Array.isArray(n) ? n[0] : n,
              ic = Array.isArray(n) ? n[1] : null,
              b = btn("pv-chip" + (ic ? "" : " txt") + (iconly ? " ico" : "") + (k == cur ? " on" : ""), "", () => {
                on(k);
                if (cur >= 0)[...pvBar.children].forEach((q, j) => q.classList.toggle("on", j == k));
                const d = pvBox.querySelector(".pv-desc");
                if (iconly && d) d.textContent = "Emote: " + lb;
              });
            if (ic) b.append(ic.startsWith("M") ? svgOf(ic) : icon(ic));
            b.append(el("span", "", lb));
            b.title = lb;
            b.setAttribute("aria-label", lb);
            pvBar.append(b);
          });
        }
        /* alat di preview skin: Hidup / Mati / Tangan / Drone (ikon) */
        const pvTools = el("div", "pv-tools");
        pvScreen.append(pvTools);
        let PVX = null;
        const TIC = {
          rev: "M12 21s-7-4.5-9.5-9A5.5 5.5 0 0112 6a5.5 5.5 0 019.5 6c-2.5 4.5-9.5 9-9.5 9zM12 10v4M10 12h4",
          die: "M12 3a8 8 0 00-8 8c0 2.6 1.2 4.4 3 5.6V20h3v-2h4v2h3v-3.6c1.8-1.2 3-3 3-5.4a8 8 0 00-8-8zM9 11.5h.01M15 11.5h.01",
          hand: "M7 11V6.5a1.5 1.5 0 013 0V10M10 10V4.5a1.5 1.5 0 013 0V10M13 10V6a1.5 1.5 0 013 0v7M7 11a1.5 1.5 0 00-3 0v2c0 4 3 7 7 7s6-3 6-7",
          drone: "M12 10.5v3M5 6.5a2 2 0 100 .01M19 6.5a2 2 0 100 .01M5 17.5a2 2 0 100 .01M19 17.5a2 2 0 100 .01M7 8l3.2 3.2M17 8l-3.2 3.2M7 16l3.2-3.2M17 16l-3.2-3.2",
          replay: "M20 12a8 8 0 11-3-6.2M20 4v5h-5",
          slow: "M6 3h12M6 21h12M7 3c0 6 10 6 10 12v6M17 3c0 6-10 6-10 12v6",
          fast: "M13 2L4 14h7l-1 8 9-12h-7z",
        };

        function pvExtraOff(k) {
          if (!PVX) return;
          if (!k || k == "drone")
            if (PVX.drone) {
              W.remove(PVX.drone.g);
              PVX.drone = null;
            }
          if (!k || k == "hand")
            if (PVX.arm) {
              W.remove(PVX.arm.g);
              PVX.arm = null;
            }
        }

        function mkPvArm(sk) {
          const body = new T.MeshStandardMaterial({
              color: sk.c,
              metalness: 0.65,
              roughness: 0.35
            }),
            trim = new T.MeshStandardMaterial({
              color: 0x9aa3b8,
              metalness: 0.8,
              roughness: 0.25
            }),
            glow = new T.MeshBasicMaterial({
              color: sk.g
            }),
            coinM = new T.MeshStandardMaterial({
              color: 0xffd34d,
              metalness: 0.9,
              roughness: 0.25,
              emissive: 0x663d00
            });
          const g = new T.Group(),
            cyl = (r, h, m, y) => {
              const q = new T.Mesh(new T.CylinderGeometry(r, r * 1.15, h, 10), m);
              q.position.y = y;
              return q;
            },
            sph = (r, m) => new T.Mesh(new T.SphereGeometry(r, 12, 8), m);
          const arms = [-1, 1].map((side) => {
            const root = new T.Group();
            root.position.set(side * 1.5, 2.1, 0.2);
            root.add(sph(0.34, trim));
            root.add(cyl(0.2, 1.5, body, -0.75));
            {
              const tq = new T.Mesh(new T.TorusGeometry(0.24, 0.05, 6, 14), glow);
              tq.rotation.x = Math.PI / 2;
              tq.position.y = -0.5;
              root.add(tq);
            }
            const el_ = new T.Group();
            el_.position.y = -1.5;
            el_.add(sph(0.28, trim), cyl(0.16, 1.4, body, -0.7));
            root.add(el_);
            const hand = new T.Group();
            hand.position.y = -1.4;
            el_.add(hand);
            {
              const sp = new T.Mesh(new T.SphereGeometry(0.14, 8, 6), glow);
              sp.position.set(0, 0.05, 0.28);
              hand.add(cyl(0.3, 0.3, trim, 0), sp);
            }
            const fs = [];
            for (let i = 0; i < 4; i++) {
              const b = new T.Group();
              b.rotation.y = (i * Math.PI) / 2 + Math.PI / 4;
              hand.add(b);
              const f1 = new T.Group();
              f1.position.set(0.3, -0.1, 0);
              b.add(f1);
              f1.add(cyl(0.07, 0.5, trim, -0.25));
              const f2 = new T.Group();
              f2.position.y = -0.5;
              f1.add(f2);
              {
                const tp = new T.Mesh(new T.ConeGeometry(0.06, 0.22, 6), glow);
                tp.position.y = -0.5;
                tp.rotation.x = Math.PI;
                f2.add(cyl(0.055, 0.45, body, -0.22), tp);
              }
              fs.push([f1, f2]);
            }
            const coin = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 0.07, 18), coinM);
            coin.position.set(0, -0.5, 0);
            coin.rotation.x = Math.PI / 2;
            hand.add(coin);
            g.add(root);
            return {
              side,
              root,
              el: el_,
              hand,
              fs,
              coin
            };
          });
          let t = 0;
          return {
            g,
            tick(dt) {
              t += dt;
              arms.forEach((a, k) => {
                const p = ((t + k * 1.4) % 4.2) / 4.2,
                  reach = p < 0.3 ? Math.sin((p / 0.3) * 1.57) : p < 0.55 ? 1 : p < 0.85 ? Math.cos(((p - 0.55) / 0.3) * 1.57) : 0,
                  grip = p < 0.42 ? 0 : p < 0.5 ? (p - 0.42) / 0.08 : p < 0.88 ? 1 : 1 - (p - 0.88) / 0.12;
                a.root.rotation.z = a.side * (0.25 + 1.0 * reach);
                a.root.rotation.x = -0.35 * reach;
                a.el.rotation.z = -a.side * (0.35 + 0.5 * reach);
                a.hand.rotation.z = -a.side * 0.2 * reach;
                for (const [f1, f2] of a.fs) {
                  f1.rotation.z = -0.15 - 0.7 * grip;
                  f2.rotation.z = -0.25 - 1.0 * grip;
                }
                a.coin.visible = p > 0.45 && p < 0.95;
                a.coin.rotation.z = t * 3;
              });
            },
          };
        }

        function pvToolbar() {
          pvTools.textContent = "";
          pvExtraOff();
          if (window.arPvStop) arPvStop();
          PVX = window.__pvx = {
            drone: null,
            arm: null
          };
          if (!PVC || PVC.kind != "k") return;
          const mk = (ic, lb, fn) => {
            const b = btn("pv-tl", "", () => {
              fn(b);
              snd("ui");
            });
            b.append(svgOf(TIC[ic]));
            b.title = lb;
            b.setAttribute("aria-label", lb);
            pvTools.append(b);
            return b;
          };
          mk("rev", "Hidup", () => window.arPv && arPv(W, PM, "rev", PVC.v));
          mk("die", "Mati", () => window.arPv && arPv(W, PM, "die", PVC.v));
          mk("hand", "Tangan robot", (b) => {
            if (PVX.arm) {
              pvExtraOff("hand");
              b.classList.remove("on");
              return;
            }
            PVX.arm = mkPvArm(SK[PVC.v]);
            PM.add(PVX.arm.g);
            PVX.arm.g.parent.remove(PVX.arm.g);
            W.add(PVX.arm.g);
            b.classList.add("on");
          });
          mk("drone", "Drone", (b) => {
            if (PVX.drone) {
              pvExtraOff("drone");
              b.classList.remove("on");
              return;
            }
            if (!window.arPvDrone) return;
            PVX.drone = arPvDrone(PVC.v);
            PVX.drone.g.position.set(2.4, 2.9, 0.5);
            W.add(PVX.drone.g);
            b.classList.add("on");
          });
        }

        function setScene(rebuild) {
          const {
            kind,
            i,
            v
          } = PVC;
          if (FX) FX.dispose(), (FX = null);
          if (rebuild) pvToolbar();
          if (kind == "k") {
            if (rebuild || !PM || PM.userData.sk != v) {
              PM && W.remove(PM);
              const s = SK[v];
              PM = CM["k" + v] || (CM["k" + v] = mk(s));
              PM.userData.sk = v;
              PM.scale.setScalar(Math.min(1.5, 1 + v * 0.02));
              PM.userData.bs = PM.scale.x;
              PM.position.set(0, 0, 0);
              PM.rotation.set(0, 0, 0);
              W.add(PM);
              animSafe(PM, 0.016, 0);
              const bx = new T.Box3().setFromObject(PM),
                sz = bx.getSize(new T.Vector3()),
                cn = bx.getCenter(new T.Vector3());
              O.tx = 0;
              O.tz = 0;
              O.ty = cn.y * 0.9 - sz.y * 0.32;
              O.d = Math.max(sz.x, sz.z, sz.y * 1.4) * 2.3;
              O.yaw = 0.7;
              O.pit = 0.3;
              EMO = 0;
            }
            chips(EM.map((q) => [q[0], EMI[q[0]]]), EMO, (k) => {
              EMO = k;
              tm = 0;
            }, true);
          } else {
            PM && W.remove(PM);
            const eq = S.eq || 0;
            PM = CM["k" + eq] || (CM["k" + eq] = mk(SK[eq]));
            PM.scale.setScalar(Math.min(1.5, 1 + eq * 0.02));
            PM.userData.bs = PM.scale.x;
            PM.userData.pose = 0;
            W.add(PM);
            FX = makeFx(fxSpec(i, v), W, PM);
            FX.reset();
            const sky = ["storm", "rain", "meteor"].includes(FX.spec.shape);
            O.tx = 0;
            O.ty = sky ? 4.6 : 1.2;
            O.tz = sky ? 5.4 : 4.2;
            O.d = sky ? 27 : 21;
            O.yaw = Math.PI + 0.55;
            O.pit = sky ? 0.32 : 0.5;
            chips([
              ["Ulangi", TIC.replay],
              ["Lambat", TIC.slow],
              ["Normal", TIC.fast]
            ], -1, (k) => {
              if (k == 0) FX.reset();
              else slow = k == 1 ? 1 : 0;
              if (k)[...pvBar.children].forEach((q, j) => q.classList.toggle("on", j == k));
            });
            slow = 0;
            pvBar.children[2].classList.add("on");
          }
        }
        /* baris statistik: ikon, label, batang isi, nilai */
        function stat(ik, lb, v, mx, txt) {
          const r = el("div", "pv-st"),
            tr = el("i", ""),
            fi = el("b", "");
          fi.style.setProperty("--w", Math.max(6, Math.min(100, ((+v || 0) / (mx || 1)) * 100)) + "%");
          tr.append(fi);
          r.append(icon(ik), el("span", "pv-sl", lb), tr, el("em", "", String(txt)));
          return r;
        }

        function pvRender(rebuild) {
          if (!PVC) return;
          const {
            kind,
            i,
            v
          } = PVC;
          if (rebuild) setScene(true);
          pvInfo.textContent = "";
          pvTag.textContent = "";
          const body = el("div", "pv-body"),
            acts = el("div", "pv-acts"),
            meta = el("div", "pv-meta"),
            chip = (k, txt) => {
              const q = el("span", "");
              if (k) q.append(icon(k));
              q.append(txt);
              return q;
            };
          let own, used, price, sel, acc, slot, name, desc, tagIc;
          if (kind == "k") {
            const k = SK[v];
            own = S.own.includes(v);
            used = S.eq == v;
            price = k.p;
            sel = '[data-s="' + v + '"]';
            acc = k.g;
            tagIc = "skin";
            slot = "Model " + (v + 1) + "/" + SK.length;
            name = k.n;
            desc = "Pilih emote di bawah layar untuk melihat gerakannya.";
            meta.className = "pv-stats";
            const mx = (f) => Math.max(1, ...SK.map((q) => +q[f] || 0));
            meta.append(stat("heart", "HP", k.hp, mx("hp"), k.hp), stat("skill", "Serang", k.at, mx("at"), k.at), stat("fast", "Cepat", k.sd, mx("sd"), Math.round(k.sd * 10) / 10));
          } else {
            const k = SKL[i][v];
            own = S.os[i].includes(v);
            used = S.q[i] == v;
            price = k.p;
            sel = '[data-v="' + i + ":" + v + '"]';
            acc = "#" + col(fxSpec(i, v).c).getHexString();
            tagIc = "skill";
            slot = (i == 2 ? "Ultimate" : "Skill " + (i + 1)) + " · " + (v + 1) + "/" + SKL[i].length;
            name = sn(i, v);
            desc = k.d;
            meta.className = "pv-stats";
            const mc = Math.max(1, ...SKL[i].map((q) => +q.cd || 0));
            meta.append(stat("clock", "Jeda", k.cd, mc, k.cd + " dtk"), stat("bars", "Level", S.sl[i], 5, S.sl[i] + "/5"));
          }
          pvBox.style.setProperty("--pa", acc);
          pvTag.append(icon(tagIc), el("span", "", name));
          const sl = el("div", "pv-slot");
          sl.append(icon(tagIc), slot);
          body.append(sl, el("b", "pv-name", name), el("p", "pv-desc", desc), meta);
          const main = btn("go", "", () => pvBuy(sel));
          main.append(icon(used || own ? "check" : "coin"), el("span", "", used ? "Sedang dipakai" : own ? "Pakai" : "Beli · " + price + " koin"));
          main.disabled = used || (kind == "k" && !LOBBY);
          const cl = btn("cl", "", pvClose);
          cl.setAttribute("aria-label", "Tutup");
          cl.append(icon("close"));
          acts.append(main, cl);
          pvInfo.append(body, acts);
        }
        /* kamera orbit: geser = putar, cubit/scroll = zoom */
        const ptrs = new Map();
        let pd = 0;
        pvScreen.addEventListener("pointerdown", (e) => {
          if (e.target.closest("button")) return;
          pvScreen.setPointerCapture(e.pointerId);
          ptrs.set(e.pointerId, [e.clientX, e.clientY]);
          drag = 1;
          pd = ptrs.size == 2 ? Math.hypot(...[...ptrs.values()].reduce((a, p) => [a[0] - p[0], a[1] - p[1]], [0, 0])) : 0;
        });
        pvScreen.addEventListener("pointermove", (e) => {
          const p = ptrs.get(e.pointerId);
          if (!p) return;
          const dx = e.clientX - p[0],
            dy = e.clientY - p[1];
          ptrs.set(e.pointerId, [e.clientX, e.clientY]);
          if (ptrs.size == 1) {
            O.yaw -= dx * 0.008;
            O.pit = clamp(O.pit + dy * 0.006, -0.1, 1.45);
          } else if (ptrs.size == 2) {
            const [a, b] = [...ptrs.values()],
            n = Math.hypot(a[0] - b[0], a[1] - b[1]);
            if (pd) O.d = clamp(O.d * (pd / n), 2, 60);
            pd = n;
          }
          idle = 0;
        });
        const pe = (e) => {
          ptrs.delete(e.pointerId);
          if (!ptrs.size) drag = 0;
          pd = 0;
        };
        pvScreen.addEventListener("pointerup", pe);
        pvScreen.addEventListener("pointercancel", pe);
        pvScreen.addEventListener(
          "wheel",
          (e) => {
            e.preventDefault();
            O.d = clamp(O.d * (1 + e.deltaY * 0.001), 2, 60);
          }, {
            passive: false
          },
        );

        function emoStep(dt) {
          const e = EM[EMO][1],
            u = PM.userData,
            bs = u.bs;
          tm += dt;
          let fv = 0,
            ry = 0;
          PM.position.set(0, 0, 0);
          if (e == 11) {
            u.pose = 2;
            u.spT = 1;
            PM.rotation.y += dt * 6.5;
          } else {
            u.spT = 0;
            u.pose = POSEMAP[e] || 0;
            u.fk = e == 4 ? 4 : e == 9 ? 3 : 0;
            if (e == 0) fv = 3;
            if (e == 4) PM.rotation.y = (tm * 1000 / 420) % 6.283;
            else if (e == 5) PM.rotation.y = Math.sin(tm * 4) * 0.5;
            else if (e == 9) {
              fv = 3;
              PM.rotation.y += Math.sin(tm * 3.4) * 3 * dt;
              PM.position.x = Math.sin(tm * 2.6) * 1.4;
            } else if (e != 0) PM.rotation.y = Math.sin(tm * 0.6) * 0.0;
            if (e == 6 && tm % 0.9 < dt) u.atk = 1;
            if (e == 7) {
              const j = Math.max(0, Math.sin(tm * 5)) * 1.2;
              u.jy = j;
              PM.position.y = j;
            } else u.jy = 0;
          }
          animSafe(PM, dt, fv);
        }

        function pvLoop(now) {
          RAF = requestAnimationFrame(pvLoop);
          if (!PVC || !PM || now - last < 29) return;
          const dt = Math.min(0.05, (now - last) / 1000);
          last = now;
          if (PVC.kind == "k") {
            emoStep(dt);
            if (PVX) {
              if (PVX.drone) PVX.drone.tick(dt);
              if (PVX.arm) {
                PVX.arm.g.position.copy(PM.position);
                PVX.arm.g.rotation.y = PM.rotation.y;
                PVX.arm.tick(dt);
              }
            }
            idle += dt;
            if (!drag && idle > 2.5 && EM[EMO][1] != 4 && EM[EMO][1] != 11) O.yaw += dt * 0.35;
          } else {
            const d2 = dt * (slow ? 0.35 : 1);
            animSafe(PM, d2, FX.run);
            if (FX.step(d2)) FX.reset();
          }
          const r = pvScreen.getBoundingClientRect();
          if (r.width < 4 || r.height < 4) return;
          cam3.aspect = r.width / r.height;
          cam3.updateProjectionMatrix();
          const cp = Math.cos(O.pit);
          cam3.position.set(O.tx + Math.sin(O.yaw) * cp * O.d, O.ty + Math.sin(O.pit) * O.d, O.tz + Math.cos(O.yaw) * cp * O.d);
          cam3.lookAt(O.tx, O.ty, O.tz);
          const y = innerHeight - r.bottom;
          R.setViewport(r.left, y, r.width, r.height);
          R.setScissor(r.left, y, r.width, r.height);
          R.setScissorTest(true);
          if (W.userData.tick) W.userData.tick(now / 1000);
          R.render(W, cam3);
          R.setScissorTest(false);
          R.setViewport(0, 0, innerWidth, innerHeight);
        }
        pcEl.addEventListener(
          "click",
          (e) => {
            const w = e.target.closest("[data-v]"),
              c = e.target.closest("[data-s]"),
              lead = e.target.closest(".tile.lead");
            if (!w && !c && !lead) return;
            e.stopPropagation();
            snd("ui");
            if (c) pvOpen("k", 0, +c.dataset.s);
            else if (w) pvOpen("s", ...w.dataset.v.split(":").map(Number));
            else {
              const i = $$pc(".slot").indexOf(lead.closest(".slot"));
              pvOpen("s", i, S.q[i]);
            }
          },
          true,
        );
        /* tautan langsung ?skin=N (dipakai README) dan pengaturan kamera */
        window.arSkinPreview = (v) => SK[v] && pvOpen("k", 0, v);
        window.arPvView = O;
        const _closeHubPv = closeHub;
        closeHub = function() {
          pvClose();
          _closeHubPv();
        };
      })();
    