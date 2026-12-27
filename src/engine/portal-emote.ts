// @ts-nocheck

      /* ===== v6: siluet tembus, portal berwarna & sinematik, emote bertab, ikon skill, laut ===== */
      (() => {
        /* ---------- warna portal mengikuti dimensi tujuan ---------- */
        const THEME = {};
        BIO.forEach((b) => (THEME[b.dof] = {
          n: b.n,
          c: b.c,
          c2: b.c2
        }));
        THEME[2] = {
          n: "Nether",
          c: 0xff5a2a,
          c2: 0x7a0a0a
        };
        THEME[9] = {
          n: "Stone",
          c: 0xb8c8e0,
          c2: 0x3a465c
        };
        window.tintPortal = function(di) {
          const th = THEME[di] || THEME[0],
            c = new T.Color(th.c);
          PCOL = th.c;
          PVM.uniforms.uC.value.copy(c);
          portal.traverse((o) => {
            const m = o.material;
            if (!m || m === PVM || !m.color) return;
            if (m.userData.l0 == null) {
              const h = {};
              m.color.getHSL(h);
              m.userData.l0 = h.l;
            }
            const l = m.userData.l0;
            m.color.copy(c);
            if (l > 0.75) m.color.lerp(new T.Color(0xffffff), 0.55);
            else if (l < 0.2) m.color.set(th.c2).multiplyScalar(0.4);
          });
        };
        /* ---------- sinematik masuk dungeon: tiap dimensi punya adegan sendiri ---------- */
        const cv = document.createElement("canvas");
        cv.id = "cine";
        cv.className = "hide";
        document.body.append(cv);
        const hx = (n) => "#" + new T.Color(n).getHexString();
        const rgba = (n, a) => {
          const c = new T.Color(n);
          return "rgba(" + ((c.r * 255) | 0) + "," + ((c.g * 255) | 0) + "," + ((c.b * 255) | 0) + "," + a + ")";
        };
        const TXT = ["Menembus kanopi hijau", "Tersapu badai kelopak", "Jatuh ke jurang api", "Tertimbun pusaran pasir", "Meluncur di terowongan es", "Menerobos rimba liar", "Tenggelam ke palung", "Gerbang emas terbuka", "Terlempar ke kehampaan", "Turun ke perut batu"];

        function cine(di, done) {
          const th = THEME[di] || THEME[0],
            x = cv.getContext("2d"),
            W = (cv.width = innerWidth),
            H = (cv.height = innerHeight),
            cx = W / 2,
            cy = H / 2,
            M = Math.hypot(cx, cy),
            rn = Math.random,
            pts = Array.from({
              length: 150
            }, () => ({
              a: rn() * 6.283,
              r: rn(),
              s: 0.4 + rn(),
              x: rn(),
              y: rn()
            })),
            t0 = performance.now(),
            D = 2600;
          cv.classList.remove("hide");
          let skip = 0;
          cv.onpointerdown = () => performance.now() - t0 > 500 && (skip = 1);
          const poly = (px, py, r, n, rot) => {
            x.beginPath();
            for (let i = 0; i < n; i++) {
              const a = rot + (i / n) * 6.283;
              x.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r);
            }
            x.closePath();
          };
          /* gerak radial dari pusat: dipakai beberapa adegan */
          const fly = (t, f, sp) =>
            pts.forEach((p, i) => {
              const q = (p.r + t * sp * p.s) % 1,
                r = q * q * M * 1.15;
              f(cx + Math.cos(p.a) * r, cy + Math.sin(p.a) * r, q, p, i);
            });
          const SCN = [
            /* 0 overworld: daun berputar + cincin kayu */
            (t) => {
              for (let i = 0; i < 9; i++) {
                const q = (i / 9 + t * 0.35) % 1;
                x.strokeStyle = rgba(i % 2 ? 0x6b4a24 : 0x2f7a34, q);
                x.lineWidth = 4 + q * 40;
                poly(cx, cy, q * q * M * 1.2, 11, i + t * 0.4);
                x.stroke();
              }
              fly(t, (px, py, q, p, i) => {
                x.fillStyle = i % 3 ? "#7ddc5a" : "#d8ff9a";
                x.beginPath();
                x.ellipse(px, py, 3 + q * 16, 1 + q * 6, p.a + t * 5 * p.s, 0, 6.283);
                x.fill();
              }, 0.5);
            },
            /* 1 sakura: pusaran kelopak */
            (t) => {
              pts.forEach((p, i) => {
                const r = ((p.r + t * 0.18) % 1) * M,
                  a = p.a + t * (2.6 - r / M) * 1.6,
                  px = cx + Math.cos(a) * r,
                  py = cy + Math.sin(a) * r * 0.62,
                  s = 4 + (r / M) * 14;
                x.fillStyle = i % 4 ? "#ff9ac8" : "#fff0f6";
                x.save();
                x.translate(px, py);
                x.rotate(a * 2);
                x.beginPath();
                x.moveTo(0, -s);
                x.quadraticCurveTo(s, 0, 0, s);
                x.quadraticCurveTo(-s, 0, 0, -s);
                x.fill();
                x.restore();
              });
            },
            /* 2 nether: bara naik + retakan lava */
            (t) => {
              for (let i = 0; i < 12; i++) {
                x.strokeStyle = i % 2 ? "#ff7a1a" : "#ffd24a";
                x.lineWidth = 2 + (i % 3) * 2;
                x.beginPath();
                let px = cx,
                  py = cy;
                const a = (i / 12) * 6.283;
                x.moveTo(px, py);
                for (let k = 1; k < 8; k++) {
                  const r = k * M * 0.14 * Math.min(1, t * 1.2);
                  x.lineTo(cx + Math.cos(a + Math.sin(i * 7 + k * 3) * 0.2) * r, cy + Math.sin(a + Math.sin(i * 5 + k) * 0.2) * r);
                }
                x.stroke();
              }
              pts.forEach((p) => {
                x.fillStyle = p.s > 0.9 ? "#ffd24a" : "#ff5a1a";
                x.fillRect(p.x * W + Math.sin(t * 4 + p.a) * 12, H - ((p.y + t * 0.5 * p.s) % 1) * H, 3 + p.s * 3, 6 + p.s * 6);
              });
            },
            /* 3 desert: badai pasir mendatar + piramida mendekat */
            (t) => {
              const s = 0.12 + t * 0.11;
              x.fillStyle = "#8a4e12";
              x.beginPath();
              x.moveTo(cx, cy - H * s);
              x.lineTo(cx + H * s * 1.3, cy + H * s * 0.8);
              x.lineTo(cx - H * s * 1.3, cy + H * s * 0.8);
              x.fill();
              x.fillStyle = "#2a1404";
              x.fillRect(cx - H * s * 0.12, cy + H * s * 0.35, H * s * 0.24, H * s * 0.45);
              pts.forEach((p, i) => {
                const px = ((p.x + t * 1.6 * p.s) % 1.2) * W - W * 0.1;
                x.strokeStyle = rgba(i % 3 ? 0xffd890 : 0xe89a40, 0.75);
                x.lineWidth = 1 + p.s * 2;
                x.beginPath();
                x.moveTo(px, p.y * H);
                x.lineTo(px + 20 + p.s * 70, p.y * H + Math.sin(p.a + t * 9) * 7);
                x.stroke();
              });
            },
            /* 4 frozen: terowongan heksagon es + serpihan */
            (t) => {
              for (let i = 0; i < 12; i++) {
                const q = (i / 12 + t * 0.55) % 1;
                x.strokeStyle = rgba(i % 2 ? 0xd8f6ff : 0x5ac8ff, q);
                x.lineWidth = 1 + q * 14;
                poly(cx, cy, q * q * q * M * 1.4 + 6, 6, t * 0.9 + i * 0.12);
                x.stroke();
              }
              fly(t, (px, py, q, p) => {
                x.fillStyle = "rgba(255,255,255," + q + ")";
                poly(px, py, 1 + q * 9, 4, p.a);
                x.fill();
              }, 0.8);
            },
            /* 5 jungle: sulur menutup lalu tersibak + kunang-kunang */
            (t) => {
              const open = Math.max(0, (t - 0.9) / 1.4);
              for (let i = 0; i < 18; i++) {
                const side = i % 2 ? 1 : -1,
                  bx = cx + side * ((i / 18) * cx * 0.9 + open * cx);
                x.strokeStyle = i % 3 ? "#1f6a2a" : "#4aa83a";
                x.lineWidth = 9 + (i % 4) * 5;
                x.lineCap = "round";
                x.beginPath();
                x.moveTo(bx, -20);
                x.bezierCurveTo(bx + side * 50, H * 0.3, bx - 60 + Math.sin(t * 3 + i) * 30, H * 0.65, bx + Math.sin(i) * 40, H * Math.min(1.1, 0.3 + t));
                x.stroke();
              }
              pts.slice(0, 60).forEach((p) => {
                x.fillStyle = "rgba(220,255,110," + (0.5 + 0.5 * Math.sin(t * 8 + p.a)) + ")";
                x.beginPath();
                x.arc(p.x * W, p.y * H + Math.sin(t * 2 + p.a) * 14, 1.5 + p.s * 2, 0, 6.283);
                x.fill();
              });
            },
            /* 6 abyss: berkas cahaya, gelembung, siluet ikan */
            (t) => {
              for (let i = 0; i < 7; i++) {
                x.fillStyle = "rgba(150,220,255," + 0.1 * Math.max(0, 1 - t / 2.8) + ")";
                const bx = (i / 6) * W + Math.sin(t + i) * 30;
                x.beginPath();
                x.moveTo(bx - 14, 0);
                x.lineTo(bx + 24, 0);
                x.lineTo(bx + 120, H);
                x.lineTo(bx + 20, H);
                x.fill();
              }
              pts.slice(0, 24).forEach((p, i) => {
                const d = i % 2 ? 1 : -1,
                  fx = ((((p.x + d * t * 0.22 * p.s) % 1) + 1) % 1) * W,
                  fy = p.y * H,
                  s = 7 + p.s * 10;
                x.fillStyle = "#06203c";
                x.beginPath();
                x.ellipse(fx, fy, s, s * 0.45, 0, 0, 6.283);
                x.moveTo(fx - d * s * 0.8, fy);
                x.lineTo(fx - d * s * 1.7, fy - s * 0.55);
                x.lineTo(fx - d * s * 1.7, fy + s * 0.55);
                x.fill();
              });
              pts.forEach((p) => {
                x.strokeStyle = "rgba(210,242,255,.7)";
                x.lineWidth = 1.5;
                x.beginPath();
                x.arc(p.x * W + Math.sin(t * 5 + p.a) * 9, H - ((p.y + t * 0.42 * p.s) % 1) * H, 2 + p.s * 5, 0, 6.283);
                x.stroke();
              });
            },
            /* 7 kuil emas: dua daun pintu terbuka, sinar emas */
            (t) => {
              x.save();
              x.translate(cx, cy);
              x.rotate(t * 0.5);
              for (let i = 0; i < 18; i++) {
                x.rotate(6.283 / 18);
                x.fillStyle = i % 2 ? "rgba(255,220,100,.5)" : "rgba(255,245,190,.28)";
                x.beginPath();
                x.moveTo(0, 0);
                x.lineTo(M, -M * 0.09);
                x.lineTo(M, M * 0.09);
                x.fill();
              }
              x.restore();
              const o = Math.min(1, Math.max(0, (t - 0.5) / 1.3)),
                w = cx * (1 - o * o * (3 - 2 * o));
              [0, W - w].forEach((l) => {
                x.fillStyle = "#6a4a0c";
                x.fillRect(l, 0, w, H);
                x.strokeStyle = "#ffd23d";
                x.lineWidth = 4;
                for (let k = 0; k < 4; k++) x.strokeRect(l + 12, 12 + (k * H) / 4, Math.max(0, w - 24), H / 4 - 20);
              });
            },
            /* 8 the end: bintang melesat + retakan ungu */
            (t) => {
              fly(t, (px, py, q, p, i) => {
                x.strokeStyle = i % 3 ? "rgba(220,170,255," + q + ")" : "rgba(255,255,255," + q + ")";
                x.lineWidth = 1 + q * 2.5;
                x.beginPath();
                x.moveTo(px, py);
                x.lineTo(px + Math.cos(p.a) * q * t * 90, py + Math.sin(p.a) * q * t * 90);
                x.stroke();
              }, 0.9);
              for (let i = 0; i < 14; i++) {
                const p = pts[i],
                  s = 10 + p.s * 24;
                x.fillStyle = "#12061f";
                x.strokeStyle = "#c08cff";
                x.lineWidth = 2;
                poly(p.x * W, p.y * H + Math.sin(t * 2 + p.a) * 18, s, 4, p.a + t * p.s);
                x.fill();
                x.stroke();
              }
            },
            /* 9 stone: bongkah jatuh */
            (t) => {
              pts.slice(0, 70).forEach((p) => {
                x.fillStyle = p.s > 0.9 ? "#8a96aa" : "#4a5468";
                poly(p.x * W, ((p.y + t * 0.8 * p.s) % 1) * H, 6 + p.s * 22, 5, p.a + t * p.s * 2);
                x.fill();
              });
            },
          ];
          const BG = [0x0c2a14, 0x3a1030, 0x1c0402, 0x4a2806, 0x061c3a, 0x03170a, 0x021430, 0x2a1a02, 0x0a0214, 0x10141c];
          const step = (now) => {
            const k = skip ? 1 : Math.min(1, (now - t0) / D),
              t = (k * D) / 1000;
            const g = x.createRadialGradient(cx, cy, 0, cx, cy, M);
            g.addColorStop(0, rgba(th.c, 0.85));
            g.addColorStop(0.35, rgba(th.c2, 1));
            g.addColorStop(1, hx(BG[di]));
            x.fillStyle = g;
            x.fillRect(0, 0, W, H);
            SCN[di](t);
            const a = Math.min(1, t * 2.5, (D / 1000 - t) * 3);
            x.globalAlpha = Math.max(0, a);
            x.textAlign = "center";
            x.lineWidth = 6;
            x.strokeStyle = "rgba(0,0,0,.7)";
            x.fillStyle = "#fff";
            x.font = "400 " + Math.min(34, W / 18) + 'px Bungee, "Chakra Petch", sans-serif';
            x.strokeText(th.n.toUpperCase(), cx, H * 0.78);
            x.fillText(th.n.toUpperCase(), cx, H * 0.78);
            x.font = '700 13px "Chakra Petch", sans-serif';
            x.strokeText(TXT[di], cx, H * 0.78 + 24);
            x.fillText(TXT[di], cx, H * 0.78 + 24);
            x.globalAlpha = 1;
            /* kilat penutup */
            if (k > 0.9) {
              x.fillStyle = "rgba(255,255,255," + (k - 0.9) * 8 + ")";
              x.fillRect(0, 0, W, H);
            }
            if (k < 1) return requestAnimationFrame(step);
            done();
            cv.classList.add("fade");
            setTimeout(() => cv.classList.add("hide"), 380);
          };
          cv.classList.remove("fade");
          step(t0);
        }
        window.cineTest = cine;
        const _midway = midway;
        midway = function() {
          if (!PEND) return _midway();
          st = "portal";
          P.g.visible = false;
          setWipe(0);
          snd("portal");
          cine(PEND.dof % 10, () => {
            if (PEND && st == "portal") _midway();
          });
        };
        /* ---------- gaya lompatan portal berbeda-beda ---------- */
        PEN = function(t, E, o) {
          const k = cl(t / E, 0, 1),
            s = Math.sin(k * Math.PI),
            v = (DOF + F) % 5;
          if (v == 1) {
            o.ry += k * (1 - k) * 4 * Math.PI * 2;
            o.y += s * 1.2;
          } else if (v == 2) o.roll += Math.sin(k * Math.PI * 2) * 2.4;
          else if (v == 3) {
            o.sy *= 1 - s * 0.55;
            o.sx *= 1 + s * 0.3;
            o.y -= s * 0.5;
          } else if (v == 4) {
            o.y += Math.abs(Math.sin(k * Math.PI * 3)) * 1.8 * s;
            o.roll += Math.sin(k * 18) * 0.25 * s;
          }
          return o;
        };
        /* ---------- panel emote: tab Robot / Drone, tombol tutup kecil ---------- */
        {
          const ew = $("#ew"),
            hh = ew.querySelector(".ewh"),
            tabs = document.createElement("div");
          tabs.className = "ewtabs";
          const set = (d) => {
            ew.classList.toggle("tabd", d == 1);
            ew.classList.toggle("tabg", d == 2);
            [...tabs.children].forEach((b, i) => b.classList.toggle("on", i == +d));
          };
          ["Robot", "Drone", ""].forEach((n, i) => {
            const b = document.createElement("button");
            b.type = "button";
            if (i == 2) {
              b.className = "ewt-g";
              b.setAttribute("aria-label", "Emoji");
              const ic = document.createElement("i");
              ic.style.cssText = "display:block;width:19px;height:19px;margin:auto;transform:scale(1.25);image-rendering:pixelated;" + (window.arGlyphCss ? window.arGlyphCss(3) : "");
              b.append(ic);
            } else b.textContent = n;
            b.addEventListener("pointerdown", (e) => {
              e.preventDefault();
              e.stopPropagation();
              set(i);
              snd("ui");
            });
            b.onclick = (e) => e.stopPropagation();
            tabs.append(b);
          });
          hh.append(tabs);
          set(0);
        }
        /* ---------- ikon skill: lambang vektor sesuai bentuk serangan + warna elemen ---------- */
        const S0 = [
          ["dash", "slam", "blink", "spin", "chain", "dash:0", "lines:4", "cross"],
          ["ring", "zone::e8f4ff", "strike::ffb347", "shield", "ring:1", "zone:2", "pillars:0", "pull"],
          ["doom", "storm:3", "shield:7:ff4d3a", "pull:6", "meteor:0", "quakes:4", "beam:9", "doom:1"],
        ];
        const SAR = [{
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
        const L = (d, w = 6) => '<path d="' + d + '" fill="none" stroke="url(#G)" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
        const F_ = (d) => '<path d="' + d + '" fill="url(#G)"/>';
        const C = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#G)"/>';
        const O = (r, w, dash) => '<circle cx="50" cy="50" r="' + r + '" fill="none" stroke="url(#G)" stroke-width="' + w + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : "") + "/>";
        const rot = (n, s, off = 0) => Array.from({
          length: n
        }, (_, i) => '<g transform="rotate(' + (off + (i * 360) / n) + ' 50 50)">' + s + "</g>").join("");
        const GL = {
          dash: F_("M44 24L84 50 44 76 55 50Z") + L("M16 36H38M10 50H42M16 64H38"),
          slam: F_("M40 14H60V44H74L50 70 26 44H40Z") + L("M16 80Q50 62 84 80", 7) + L("M28 88H72", 4),
          blink: F_("M58 12L30 54H48L40 88 74 42H54Z") + O(36, 3, "6 12"),
          spin: rot(3, F_("M50 14C72 14 86 32 84 52 76 36 64 28 50 30Z")) + C(50, 50, 9),
          chain: L("M18 30L40 48 30 56 52 74") + C(18, 30, 9) + C(52, 74, 7) + L("M46 40L82 24M52 62L84 66", 5) + C(82, 24, 8) + C(84, 66, 8),
          cone: F_("M24 76L40 16Q74 24 86 60Z") + L("M24 76L56 36M24 76L72 52", 3),
          cross: L("M22 22L78 78M78 22L22 78", 10) + L("M50 10V24M50 76V90M10 50H24M76 50H90", 4),
          lines: L("M16 70L66 20M30 82L80 32M12 50L42 20", 6) + F_("M60 12L88 12 88 40Z") + F_("M78 22L90 22 90 34Z"),
          ring: O(14, 7) + O(28, 5) + O(40, 3, "10 8"),
          zone: '<ellipse cx="50" cy="68" rx="36" ry="15" fill="none" stroke="url(#G)" stroke-width="6"/>' + F_("M50 14C66 36 62 56 50 62 38 56 34 36 50 14Z") + C(28, 46, 4) + C(74, 40, 5),
          zoneAll: O(40, 4, "4 8") + rot(6, F_("M50 14L58 30H42Z")) + C(50, 50, 15),
          pillars: F_("M14 82V46L22 36 30 46V82ZM40 82V24L50 12 60 24V82ZM70 82V52L78 42 86 52V82Z") + L("M10 88H90", 5),
          pull: rot(4, F_("M50 34L38 14H62Z"), 45) + O(12, 6) + C(50, 50, 5),
          waves: L("M22 34Q38 50 22 66M40 22Q66 50 40 78M58 12Q94 50 58 88", 7),
          strike: F_("M50 8L58 38 90 30 66 52 88 76 56 66 50 92 44 66 12 76 34 52 10 30 42 38Z"),
          shield: F_("M50 10L82 22V48C82 70 66 82 50 90 34 82 18 70 18 48V22Z") + '<path d="M50 24V74M32 44H68" stroke="#08101f" stroke-width="7" fill="none" stroke-linecap="round"/>',
          rain: F_("M20 12L36 44A10 10 0 1 1 22 50ZM52 24L68 58A10 10 0 1 1 54 64ZM68 6L80 30A8 8 0 1 1 68 34Z") + L("M12 86H88", 5),
          meteor: C(62, 64, 20) + F_("M10 12L70 46 46 70Z") + L("M30 12L52 28M12 34L28 50", 4),
          quakes: L("M10 78H34L44 56 52 86 62 64 70 78H90", 6) + F_("M30 46L40 18 50 46ZM56 50L68 26 78 50Z"),
          beam: F_("M12 40H60V22L90 50 60 78V60H12Z") + L("M12 28H46M12 72H46", 4),
          storm: F_("M24 44A16 16 0 0 1 36 18 22 22 0 0 1 76 24 14 14 0 0 1 76 44Z") + F_("M46 46L32 70H44L36 92 66 62H52L60 46Z"),
          doom: rot(8, F_("M50 6L57 28H43Z")) + C(50, 50, 20) + '<circle cx="50" cy="50" r="9" fill="#08101f"/>',
        };
        /* tanda elemen kecil di pojok agar skill sebentuk tetap berbeda */
        /* lencana elemen di pojok kanan bawah: skill sebentuk tapi beda elemen kini terlihat jelas berbeda */
        const BD = [
          ["F", "M12 2C13 7 19 9 19 15A7 7 0 0 1 5 15C5 11 8 10 8 6 10 7 11 5 12 2Z"],
          ["S", "M12 2V22M3.3 7L20.7 17M3.3 17L20.7 7M9 3.5L12 6.5 15 3.5M9 20.5L12 17.5 15 20.5"],
          ["F", "M12 2C16 8 19 11 19 15A7 7 0 0 1 5 15C5 11 8 8 12 2ZM9 14.5h1.6v1.6H9ZM13.4 14.5H15v1.6h-1.6Z"],
          ["F", "M13 2L5 14H11L9 22 19 9H13Z"],
          ["S", "M2 14L8 11 11 17 15 7 18 13 22 10"],
          ["F", "M12 2L14.5 9H22L16 13.5 18.5 21 12 16.5 5.5 21 8 13.5 2 9H9.5Z"],
          ["S", "M12 3A9 9 0 1 1 3 12M12 8A4 4 0 1 1 8 12"],
          ["S", "M6 3L10 21M12 3L16 21M18 3L22 21"],
          ["S", "M12 3A9 9 0 1 0 12 21 9 9 0 0 0 12 3ZM12 7V17M9.5 9.5H14M9.5 14.5H14"],
          ["F", "M12 2L22 12 12 22 2 12ZM12 7L17 12 12 17 7 12Z"],
        ];
        const BDG = (el, v, light, dark) => {
          const q = el != null && BD[el] ? BD[el] : null;
          const st = ' fill="none" stroke="' + light + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
          const g = q ?
            q[0] == "F" ?
            '<path d="' + q[1] + '" fill="' + light + '"/>' :
            '<path d="' + q[1] + '"' + st + "/>" :
            '<path d="M5 14L12 7 19 14M5 20L12 13 19 20"' + st + "/>";
          return '<circle cx="79" cy="75" r="17" fill="' + dark + '" stroke="' + light + '" stroke-opacity=".7" stroke-width="1.6"/><g transform="translate(68 64) scale(.92)">' + g + "</g>";
        };
        const ORN = (k, lt) => {
          const st = (w, o, x = "") => ' fill="none" stroke="' + lt + '" stroke-opacity="' + o + '" stroke-width="' + w + '"' + x;
          return [
            '<circle cx="50" cy="50" r="46"' + st(2, 0.55, ' stroke-dasharray="3 7"') + "/>",
            '<path d="M50 3L97 50 50 97 3 50Z"' + st(2, 0.5) + "/>",
            '<path d="M50 4L90 27V73L50 96 10 73V27Z"' + st(2, 0.5) + "/>",
            '<path d="M6 30Q14 50 6 70M94 30Q86 50 94 70"' + st(3, 0.6, ' stroke-linecap="round"') + "/>",
            '<path d="M4 4H24M4 4V24M96 4H76M96 4V24M4 96H24M4 96V76M96 96H76M96 96V76"' + st(4, 0.6, ' stroke-linecap="round"') + "/>",
            '<circle cx="50" cy="50" r="44"' + st(1.5, 0.5) + '/><circle cx="50" cy="50" r="38"' + st(3, 0.5, ' stroke-dasharray="1 5"') + "/>",
            rot(6, '<circle cx="50" cy="6" r="3.2" fill="' + lt + '" fill-opacity=".7"/>'),
            rot(4, '<path d="M50 2L54 12H46Z" fill="' + lt + '" fill-opacity=".75"/>', 45),
          ][k];
        };

        function skSvg(i, v) {
          const D = SKL[i][v];
          let shape, el, col;
          if (D.ar) {
            shape = SAR[i][D.ar];
            el = D.el;
          } else {
            const q = (S0[i][v] || "ring").split(":");
            shape = q[0];
            el = q[1] ? +q[1] : null;
            col = q[2] ? parseInt(q[2], 16) : null;
          }
          const c0 = el != null && EL[el] ? EL[el].c : col || [0x9fd3ff, 0x7fe0ff, 0xffd877][i],
            c = new T.Color(c0).offsetHSL((((v * 53 + i * 31) % 36) - 18) / 360, 0.06, 0).getHex(),
            main = hx(c),
            light = "#" + new T.Color(c).lerp(new T.Color(0xffffff), 0.72).getHexString(),
            dark = "#" + new T.Color(c).multiplyScalar(0.34).getHexString(),
            id = "g" + i + "_" + v + "_" + ++SID,
            n = 1 + (v % 5),
            k8 = (v * 3 + i * 5 + (v >> 2)) % 8,
            ang = ((v + i * 2) % 5 - 2) * 5;
          const pips = Array.from({
            length: n
          }, (_, k) => '<circle cx="' + (50 + (k - (n - 1) / 2) * 8) + '" cy="93" r="2.6" fill="' + light + '"/>').join("");
          return (
            '<svg class="skv" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="30" y1="10" x2="70" y2="90"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="' + light + '"/><stop offset="1" stop-color="' + main + '"/></linearGradient>' +
            '<radialGradient id="b' + id + '" cx=".5" cy=".4" r=".65"><stop offset="0" stop-color="' + main + '" stop-opacity=".9"/><stop offset=".55" stop-color="' + dark + '"/><stop offset="1" stop-color="#070b16"/></radialGradient></defs>' +
            '<rect width="100" height="100" fill="url(#b' + id + ')"/>' +
            '<g opacity=".16" fill="' + light + '">' + rot(10, '<path d="M50 50L46 -8H54Z"/>', v * 7) + "</g>" +
            ORN(k8, light) +
            '<g transform="translate(14 12) scale(.72) rotate(' + ang + ' 50 50)" >' + GL[shape].split("url(#G)").join("url(#" + id + ")") + "</g>" +
            BDG(el, v, light, dark) +
            pips + "</svg>"
          );
        }
        let SID = 0;
        window.skSvg = skSvg;

        function skPut(node, i, v) {
          if (!node) return;
          node.removeAttribute("data-sh");
          node.classList.add("pv", "skn");
          node.innerHTML = skSvg(i, v);
        }
        const _ski = ski;
        ski = function() {
          _ski();
          SB.forEach((b, i) => skPut(b.children[0], i, S.q[i]));
        };
        const _rm = rm;
        rm = function() {
          _rm();
          const pc = $("#pc");
          pc.querySelectorAll("[data-v]").forEach((b) => skPut(b.querySelector(".tile"), ...b.dataset.v.split(":").map(Number)));
          pc.querySelectorAll(".slot").forEach((q, i) => skPut(q.querySelector(".lead"), i, S.q[i]));
        };
        ski();
        rm();
        /* ---------- laut: dasar dalam, arus, tenggelam, terumbu karang, ikan ---------- */
        let seaY = 0,
          sub = 0,
          wasWet = 0,
          bubT = 0;
        const SEAFOG = new T.Color(0x0f5f86),
          veil = document.createElement("div");
        veil.id = "veil";
        document.body.append(veil);
        /* ikan: tiga kawanan di sekitar pemain */
        const fishB = (c1, c2, st) =>
          build([
            ["ball", c1, 0, 0, 0, 0.5, 0.62, 1.35],
            ["ball", c2, 0, -0.1, 0.1, 0.42, 0.34, 1.1],
            ["ball", c1, 0, 0.02, 0.5, 0.42, 0.5, 0.5],
            ["box", c1, 0, 0.42, -0.05, 0.05, 0.4, 0.7],
            ["box", c1, 0, 0.36, 0.2, 0.05, 0.3, 0.4],
            ["box", c2, 0.27, -0.12, 0.2, 0.3, 0.05, 0.28, 0, 0.5],
            ["box", c2, -0.27, -0.12, 0.2, 0.3, 0.05, 0.28, 0, -0.5],
            ["ball", 0xffffff, 0.2, 0.1, 0.62, 0.17, 0.17, 0.12],
            ["ball", 0x111111, 0.22, 0.1, 0.66, 0.08, 0.08, 0.06],
            ["ball", 0xffffff, -0.2, 0.1, 0.62, 0.17, 0.17, 0.12],
            ["ball", 0x111111, -0.22, 0.1, 0.66, 0.08, 0.08, 0.06],
            ...(st ? [
              ["box", st, 0, 0.02, 0.28, 0.54, 0.62, 0.07],
              ["box", st, 0, 0.02, -0.12, 0.5, 0.58, 0.07]
            ] : []),
          ]),
          fishT = (c) => build([
            ["roof", c, 0, 0, -0.35, 0.06, 0.6, 0.55, 1.5708, 0],
            ["ball", c, 0, 0, -0.02, 0.1, 0.26, 0.3]
          ]),
          FP = [
            [0xff8a3a, 0xffd0a0, 0xffffff],
            [0xffe04a, 0xfff6b0, 0],
            [0x4ab8ff, 0xc8f0ff, 0],
            [0xff6ab0, 0xffc8e0, 0xffffff]
          ],
          FISH = [],
          fishW = new T.Group();
        LW.add(fishW);
        window.FISHD = FISH;
        FP.forEach(([c1, c2, st], s) => {
          const gb = fishB(c1, c2, st),
            gt = fishT(c1);
          for (let i = 0; i < 9; i++) {
            const f = new T.Group(),
              tail = new T.Group();
            tail.position.z = -0.65;
            const tm = new T.Mesh(gt, VS);
            tm.position.z = 0.6;
            tail.add(tm);
            f.add(new T.Mesh(gb, VS), tail);
            f.scale.setScalar(0.8 + Math.random() * 0.7);
            fishW.add(f);
            FISH.push({
              f,
              tail,
              s,
              a: (i / 9) * 6.283,
              r: 2 + Math.random() * 3.5,
              h: Math.random(),
              o: Math.random() * 9
            });
          }
        });
        /* ikan menyebar: tiap ikan berenang sendiri, berbelok pelan, dan tetap di air dalam */
        let fishLast = 0;

        function fishSpawn(o) {
          for (let n = 0; n < 14; n++) {
            const x = P.x + (Math.random() - 0.5) * 100,
              z = P.z + (Math.random() - 0.5) * 100;
            if (waterAt(x, z) > 5) {
              o.x = x;
              o.z = z;
              o.dir = Math.random() * 6.283;
              o.sp = 0.8 + Math.random() * 1.1;
              return;
            }
          }
          o.x = o.z = 1e9;
        }

        function fishTick(t) {
          const dt = Math.min(0.1, Math.max(0.001, t - fishLast || 0.016));
          fishLast = t;
          FISH.forEach((o) => {
            if (o.x == null || o.x > 1e8 || Math.hypot(o.x - P.x, o.z - P.z) > 62) {
              fishSpawn(o);
              if (o.x > 1e8) {
                o.f.visible = false;
                return;
              }
            }
            o.turn = (o.turn || 0) - dt;
            if (o.turn <= 0) {
              o.turn = 1 + Math.random() * 3;
              o.tv = (Math.random() - 0.5) * 1.4;
            }
            o.dir += o.tv * dt;
            let nx = o.x + Math.sin(o.dir) * o.sp * dt,
              nz = o.z + Math.cos(o.dir) * o.sp * dt;
            if (waterAt(nx, nz) < 4) {
              o.dir += 2.2 + Math.random();
              nx = o.x;
              nz = o.z;
            }
            o.x = nx;
            o.z = nz;
            const bed = bedY(o.x, o.z);
            o.f.visible = bed < -1.5;
            o.f.position.set(o.x, bed + 0.8 + o.h * Math.max(0, -bed - 1.8) + Math.sin(t * 2 + o.o) * 0.2, o.z);
            o.f.rotation.y = o.dir + Math.sin(t * 9 + o.o) * 0.12;
            o.tail.rotation.y = Math.sin(t * (8 + o.sp * 3) + o.o) * 0.55;
          });
        }
        const bubG = new T.SphereGeometry(1, 6, 5),
          bubM = new T.MeshBasicMaterial({
            color: 0xd8f6ff,
            transparent: true,
            opacity: 0.55,
            depthWrite: false
          }),
          BUB = [];
        /* dasar tertinggi di bawah badan, kepala, dan perut: anggota tubuh tidak lagi tembus lereng dasar air */
        const bedMax = () => {
          const dk = deckAt(P.x, P.z);
          if (dk > -90) return dk;
          let m = bedY(P.x, P.z);
          const r = (P.cr || 1) * 0.9;
          for (const a of [
              [r, 0],
              [-r, 0],
              [0, r],
              [0, -r]
            ]) m = Math.max(m, bedY(P.x + a[0], P.z + a[1]));
          if (P.body && P.body.c)
            for (let j = 1; j < P.body.c.length; j++) {
              const c = P.body.c[j];
              m = Math.max(m, bedY(P.x + P.fx * c[0], P.z + P.fz * c[0]));
            }
          return m;
        };
        const _arena = arenaUpd;
        arenaUpd = function(dt) {
          _arena(dt);
          if (!LOBBY) {
            seaY = sub = 0;
            veil.style.opacity = 0;
            return;
          }
          const t = performance.now() / 1000,
            wd = waterAt(P.x, P.z),
            bed = bedMax();
          seaY += (bed - seaY) * Math.min(1, dt * (bed < seaY ? 2.2 : 6));
          const dkc = deckAt(P.x, P.z);
          if (seaY < -0.02 || dkc > -90 || seaY > 0.02) GY = seaY;
          const inW = wd > 0.4 && dkc < -90;
          if (inW != !!wasWet) {
            wasWet = inW;
            ring(P.x, P.z, 7, 0xdff6ff, 0.7);
            burst(P.x, 0.5, P.z, 0xbfe8ff, 24);
            nse(0.6, 1800, 220, 0.4, 0, "lowpass");
          }
          /* arus mendorong robot */
          if (wd > 0.8 && dkc < -90 && st == "play") {
            const f = flowAt(P.x, P.z);
            P.x += f[0] * 1.5 * dt;
            P.z += f[1] * 1.5 * dt;
          }
          sub = cl((-seaY - 2.4) / 2, 0, 1);
          if (sub > 0) {
            sc.fog.color.lerp(SEAFOG, sub);
            sc.fog.near = 60 + (6 - 60) * sub;
            sc.fog.far = CH * VIEW + 18 + (62 - CH * VIEW - 18) * sub;
            sc.background.copy(sc.fog.color);
            SKY.visible = sub < 0.6;
            WATU.uF.value.copy(sc.fog.color);
          } else {
            SKY.visible = true;
            sc.fog.near = 60;
            sc.fog.far = CH * VIEW + 18;
          }
          veil.style.opacity = sub;
          fishTick(t);
          bubT -= dt;
          if (bubT <= 0 && seaY < -1.5) {
            bubT = 0.09;
            const m = new T.Mesh(bubG, bubM);
            m.scale.setScalar(0.04 + Math.random() * 0.1);
            m.position.set(P.x + (Math.random() - 0.5) * 5, seaY + 0.5 + Math.random() * 2, P.z + (Math.random() - 0.5) * 5);
            LW.add(m);
            BUB.push(m);
          }
          for (let i = BUB.length - 1; i >= 0; i--) {
            const m = BUB[i];
            m.position.y += dt * 2.2;
            m.position.x += Math.sin(t * 6 + i) * dt * 0.4;
            if (m.position.y > 0.15) {
              LW.remove(m);
              BUB.splice(i, 1);
            }
          }
        };
        /* ledakan sihir saat skill dipakai: cincin simbol, pilar cahaya, serpihan; ultimate lebih besar + kilat layar */
        {
          const prev = [0, 0, 0],
            live = [],
            flash = document.createElement("div"),
            add = {
              transparent: true,
              depthWrite: false,
              blending: T.AdditiveBlending,
              side: 2
            },
            flatG = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2),
            colG = new T.CylinderGeometry(1, 1.25, 1, 20, 1, true).translate(0, 0.5, 0),
            shardG = new T.OctahedronGeometry(1, 0);
          flash.style.cssText = "position:fixed;inset:0;pointer-events:none;opacity:0;z-index:1;transition:opacity .3s ease-out";
          document.body.append(flash);
          const cast = (slot) => {
            const s = SK[S.eq],
              big = [1, 1.35, 2.1][slot],
              col = new T.Color(s.g),
              g = new T.Group(),
              mat = (o) => new T.MeshBasicMaterial(Object.assign({
                color: col,
                opacity: o
              }, add)),
              ringM = new T.Mesh(flatG, mat(0.9)),
              ring2 = new T.Mesh(flatG, mat(0.55)),
              pil = new T.Mesh(colG, mat(0.4)),
              shards = [];
            ringM.material.map = ring2.material.map = skGlyph(skId(s));
            ringM.position.y = 0.15;
            ring2.position.y = 2.6 * big;
            g.add(ringM, ring2, pil);
            for (let k = 0; k < 8 + slot * 6; k++) {
              const m = new T.Mesh(shardG, mat(0.95)),
                a = (k / (8 + slot * 6)) * 6.283;
              m.scale.set(0.12 * big, 0.5 * big, 0.12 * big);
              g.add(m);
              shards.push([m, a, 0.6 + Math.random() * 0.7]);
            }
            g.position.set(P.x, GY, P.z);
            sc.add(g);
            live.push({
              g,
              t: 0,
              D: 0.7 + slot * 0.25,
              big,
              ringM,
              ring2,
              pil,
              shards
            });
            if (slot == 2) {
              flash.style.background = "radial-gradient(circle at 50% 55%, transparent 20%, " + s.g + " 140%)";
              flash.style.transition = "none";
              flash.style.opacity = 0.85;
              requestAnimationFrame(() => {
                flash.style.transition = "opacity .55s ease-out";
                flash.style.opacity = 0;
              });
              shake = Math.max(shake, 0.7);
            }
          };
          const _a = arenaUpd;
          arenaUpd = function(dt) {
            _a(dt);
            for (let i = 0; i < 3; i++) {
              const c = P.cd[i] || 0;
              if (st == "play" && prev[i] <= 0.001 && c > 0.5 && c >= cdOf(i) * 0.9) cast(i);
              prev[i] = c;
            }
            for (let n = live.length - 1; n >= 0; n--) {
              const q = live[n];
              q.t += dt;
              const k = q.t / q.D;
              if (k >= 1) {
                sc.remove(q.g);
                q.g.traverse((m) => m.isMesh && m.material.dispose());
                live.splice(n, 1);
                continue;
              }
              const e = 1 - Math.pow(1 - k, 3),
                f = 1 - k;
              q.ringM.scale.setScalar((1 + e * 5) * q.big);
              q.ringM.rotation.y = k * 4;
              q.ringM.material.opacity = f;
              q.ring2.scale.setScalar((2.8 - e * 1.6) * q.big);
              q.ring2.rotation.y = -k * 6;
              q.ring2.position.y = (0.4 + e * 3) * q.big;
              q.ring2.material.opacity = f * 0.8;
              q.pil.scale.set((0.5 + e * 1.1) * q.big, (7 - e * 2) * q.big, (0.5 + e * 1.1) * q.big);
              q.pil.material.opacity = f * f * 0.45;
              q.shards.forEach(([m, a, v]) => {
                const r = e * 5.5 * v * q.big;
                m.position.set(Math.cos(a) * r, 0.6 + Math.sin(k * 3.14) * 2.8 * v * q.big, Math.sin(a) * r);
                m.rotation.set(k * 9 * v, a, k * 7);
                m.material.opacity = f;
              });
            }
          };
        }
        /* kamera ikut menyelam */
        const UC = new T.Vector3();
        const _upd = upd;
        upd = function(dt) {
          _upd(dt);
          if (!LOBBY || sub <= 0 || st != "play") return;
          const d = cl(CD * 0.55, 8, 15);
          UC.set(P.x + Math.sin(CY) * d, Math.min(-0.7, seaY + 5.5), P.z + Math.cos(CY) * d);
          UC.y = Math.max(UC.y, bedY(UC.x, UC.z) + 1);
          cam.position.lerp(UC, sub);
          cam.lookAt(P.x - Math.sin(CY) * 3, seaY + 1.6, P.z - Math.cos(CY) * 3);
        };
      })();
      /* ===== GAME FEEL UI ===== */
      (() => {
        const RMo = matchMedia("(prefers-reduced-motion:reduce)").matches;
        const fx = document.createElement("div");
        fx.id = "gmFx";
        document.body.appendChild(fx);
        const pop = (el, soft) => {
          if (RMo || !el || el.id == "wipe" || el.id == "toast") return;
          el.classList.remove("gm-in", "gm-soft");
          void el.offsetWidth;
          el.classList.add("gm-in");
          if (soft) el.classList.add("gm-soft");
          const kids = el.querySelectorAll(":scope button, :scope .tile, :scope .sk, :scope .row, :scope .it, :scope > div > div, :scope li");
          let n = 0;
          kids.forEach((k) => {
            if (n > 40) return;
            k.style.setProperty("--gi", n++);
            k.classList.remove("gm-kid");
            void k.offsetWidth;
            k.classList.add("gm-kid");
          });
          setTimeout(() => {
            el.classList.remove("gm-in", "gm-soft");
            el.querySelectorAll(".gm-kid").forEach((k) => k.classList.remove("gm-kid"));
          }, 900 + n * 38);
        };
        // panel yang kehilangan class "hide" -> animasi masuk
        new MutationObserver((ms) => {
          for (const m of ms) {
            if (m.type == "attributes" && m.attributeName == "class") {
              const e = m.target,
                was = (m.oldValue || "").split(/\s+/),
                now = e.classList;
              if (was.includes("hide") && !now.contains("hide") && e.id && !/^(aj|acx|boss|psk)$/.test(e.id)) pop(e);
            } else if (m.type == "childList") m.addedNodes.forEach((n) => {
              if (n.nodeType == 1 && n.parentNode == document.body && n.id != "gmFx" && !n.classList.contains("hide")) pop(n, 1);
            });
          }
        }).observe(document.body, {
          subtree: true,
          attributes: true,
          attributeOldValue: true,
          attributeFilter: ["class"],
          childList: true
        });
        // ripple + getar halus saat tekan tombol
        addEventListener("pointerdown", (ev) => {
          if (RMo) return;
          const b = ev.target.closest && ev.target.closest("button,.btn,.ib,.fb,.tile,.sk,[role=button]");
          if (!b) return;
          const r = b.getBoundingClientRect();
          if (r.width < 8 || r.width > 420) return;
          const d = document.createElement("i");
          d.className = "gm-rip";
          d.style.left = ev.clientX - r.left + "px";
          d.style.top = ev.clientY - r.top + "px";
          const cs = getComputedStyle(b);
          if (cs.overflow == "visible") b.style.overflow = "hidden";
          b.appendChild(d);
          setTimeout(() => d.remove(), 600);
          try {
            navigator.vibrate && navigator.vibrate(8);
          } catch (e) {}
        }, {
          passive: true
        });
        // angka HUD "membal" saat berubah
        const bumpWatch = (sel) => document.querySelectorAll(sel).forEach((e) => {
          if (e._gm) return;
          e._gm = 1;
          new MutationObserver(() => {
            if (RMo) return;
            e.classList.remove("gm-bump");
            void e.offsetWidth;
            e.classList.add("gm-bump");
          }).observe(e, {
            childList: true,
            characterData: true,
            subtree: true
          });
        });
        setTimeout(() => bumpWatch("#hud [id*=sc],#hud [id*=gold],#hud [id*=coin],#hud [id*=lv],#hud [id*=fl]"), 1500);
        // layar merah + getar saat kena damage (pantau HP)
        let lastHp = null;
        setInterval(() => {
          try {
            if (typeof P == "undefined" || !P || typeof P.hp != "number") return;
            if (lastHp != null && P.hp < lastHp - 1 && !RMo) {
              fx.classList.remove("on");
              void fx.offsetWidth;
              fx.classList.add("on");
              const h = document.getElementById("hud");
              if (h) {
                h.classList.remove("gm-shake");
                void h.offsetWidth;
                h.classList.add("gm-shake");
              }
            }
            lastHp = P.hp;
          } catch (e) {}
        }, 120);
      })();
      /* ===== portal struktur di semua lantai + animasi bangkit pemain & muncul musuh ===== */
      (() => {
        const DPS = {};
        let pdi = 0,
          lastT = performance.now();
        const _tp = window.tintPortal;
        window.arCurPortal = () => DPS[pdi];
        window.tintPortal = function(di) {
          pdi = di;
          return _tp && _tp.apply(this, arguments);
        };
        const THEME2 = {};
        BIO.forEach((b) => (THEME2[b.dof] = {
          n: b.n,
          c: b.c,
          c2: b.c2
        }));
        THEME2[2] = {
          n: "Nether",
          c: 0xff5a2a,
          c2: 0x7a0a0a
        };
        THEME2[9] = {
          n: "Stone",
          c: 0xb8c8e0,
          c2: 0x3a465c
        };

        function getDP(di) {
          if (DPS[di]) return DPS[di];
          const th = THEME2[di] || THEME2[0],
            keep = BIO[0];
          BIO[0] = th;
          let d;
          try {
            d = makePortal({
              b: 0,
              x: 0,
              z: 0
            });
          } finally {
            BIO[0] = keep;
          }
          sc.add(d.g);
          d.g.traverse((o) => {
            if (o.geometry && o.geometry.type == "CylinderGeometry") o.visible = false;
            if (o.isSprite && o.parent === d.g) o.visible = false;
          });
          d.g.visible = false;
          return (DPS[di] = d);
        }
        const seenE = new WeakSet();
        let lastF = -1,
          lastSt = "";

        function loop(now) {
          requestAnimationFrame(loop);
          const dt = Math.min(0.05, (now - lastT) / 1000);
          lastT = now;
          try {
            if (typeof LOBBY !== "undefined" && LOBBY) {
              Object.values(DPS).forEach((d) => (d.g.visible = false));
              return;
            }
            /* portal lantai = struktur */
            const on = portal.visible,
              cur = DPS[pdi];
            Object.keys(DPS).forEach((k) => {
              if (+k != pdi) DPS[k].g.visible = false;
            });
            if (on) {
              portal.children.forEach((c) => (c.visible = false));
              const d = getDP(pdi),
                sx = portal.scale.x,
                k = sx * 0.7;
              d.g.visible = sx > 0.02;
              d.g.scale.setScalar(Math.max(0.001, k));
              d.g.position.set(portal.position.x, portal.position.y - 4.4 * k, portal.position.z);
              d.tick(dt, Math.hypot(P.x - portal.position.x, P.z - portal.position.z));
            } else if (cur) cur.g.visible = false;
            /* musuh muncul: tiang cahaya + percikan */
            for (const e of en) {
              if (seenE.has(e)) continue;
              seenE.add(e);
              if (e.born < 0.5) {
                const c = e.d && e.d.s ? e.d.s.g : 0xffffff;
                ring(e.x, e.z, 3.4, c, 0.7);
                setTimeout(() => ring(e.x, e.z, 2, 0xffffff, 0.5), 120);
                burst(e.x, 0.2, e.z, c, 10);
              }
            }
            /* mulai lantai (keluar portal): tidak ada efek kebangkitan; kebangkitan hanya untuk bangkit sungguhan (lobi / hidup kembali) */
            lastF = F;
            lastSt = st;
          } catch (err) {
            if (!window.__pe) {
              window.__pe = 1;
              console.error("portal/spawn", err);
            }
          }
        }
        requestAnimationFrame(loop);
      })();
      /* tema warna ikut skin yang dipakai */
      (() => {
        const hsl = (hex) => {
          const c = new T.Color(hex),
            h = {};
          c.getHSL(h);
          return h;
        };
        let last = -1;
        const apply = () => {
          try {
            if (last === S.eq) return;
            last = S.eq;
            const k = SK[S.eq],
              a = hsl(k.c),
              b = hsl(k.g),
              r = document.documentElement.style;
            r.setProperty("--th-h", Math.round(a.h * 360));
            r.setProperty("--th1", "hsl(" + Math.round(a.h * 360) + " 62% 46%)");
            r.setProperty("--th2", "hsl(" + Math.round(a.h * 360) + " 66% 30%)");
            r.setProperty("--th3", "hsl(" + Math.round(a.h * 360) + " 70% 15%)");
            r.setProperty("--thg", "hsl(" + Math.round(b.h * 360) + " 90% 62%)");
          } catch (e) {}
        };
        apply();
        setInterval(apply, 700);
      })();
      /* ===== cutscene mati & bangkit: gaya ikut skin, makin mahal makin megah ===== */
      (() => {
        const STY = "magma magma magma beam rune bloom rune rune beam bloom beam magma rune rune beam beam bloom beam bloom beam".split(" ");
        const NM = {
          beam: "CAHAYA",
          rune: "SEGEL",
          bloom: "MEKAR",
          magma: "LAVA"
        };
        const tierOf = (p) => (p < 1000 ? 1 : p < 3000 ? 2 : p < 9000 ? 3 : p < 25000 ? 4 : 5);
        const BX = new T.BoxGeometry(1, 1, 1),
          CY = new T.CylinderGeometry(1, 1, 1, 24, 1, true),
          CO = new T.ConeGeometry(1, 1, 5),
          TR = new T.TorusGeometry(1, 0.05, 6, 48),
          SP = new T.SphereGeometry(1, 12, 8);
        const ss = (a, b, x) => {
          x = Math.min(1, Math.max(0, (x - a) / (b - a)));
          return x * x * (3 - 2 * x);
        };
        const rnd = (a, b) => a + Math.random() * (b - a);
        let G, L = [],
          mats = [],
          run = null,
          used = 0;
        const M = (c, o, add = 1) => {
          const m = new T.MeshBasicMaterial({
            color: c,
            transparent: true,
            opacity: o == null ? 1 : o,
            blending: add ? T.AdditiveBlending : T.NormalBlending,
            depthWrite: false,
            side: 2
          });
          mats.push(m);
          return m;
        };
        const add = (geo, mat, o, f, par) => {
          const m = new T.Mesh(geo, mat);
          (par || G).add(m);
          L.push({
            m,
            o,
            f
          });
          return m;
        };
        const grp = (o, f) => {
          const g = new T.Group();
          G.add(g);
          L.push({
            m: g,
            o,
            f
          });
          return g;
        };
        const css = document.createElement("style");
        css.textContent = "#arcut{position:fixed;inset:0;pointer-events:none;z-index:9998;display:none}#arcut i{position:absolute;left:0;right:0;height:0;background:#000}#arcut .t{top:0}#arcut .b{bottom:0}#arcut b{position:absolute;left:0;right:0;bottom:15vh;text-align:center;font:400 clamp(26px,7vw,62px)/1.05 var(--fd,Bungee,sans-serif);letter-spacing:.06em;color:#fff;text-shadow:0 4px 0 rgba(0,0,0,.55),0 0 28px var(--ac);opacity:0}#arcut b small{display:block;font-size:.34em;letter-spacing:.3em;color:var(--ac);margin-top:8px}#arcut u{position:absolute;inset:0;background:radial-gradient(circle,var(--ac),transparent 65%);opacity:0;mix-blend-mode:screen}";
        document.head.appendChild(css);
        const ov = document.createElement("div");
        ov.id = "arcut";
        ov.innerHTML = '<u></u><i class="t"></i><i class="b"></i><b></b>';
        document.body.appendChild(ov);
        const [fl, bt, bb, tx] = [ov.children[0], ov.children[1], ov.children[2], ov.children[3]];
        /* ---- mati: pecahan voxel + jiwa naik + aksen gaya ---- */
        function die0(o, k, s, c, g, D) {
          for (let i = 0, n = 10 + k * 7; i < n; i++) {
            const vx = rnd(-5, 5),
              vz = rnd(-5, 5),
              vy = rnd(3, 8),
              rx = rnd(-6, 6),
              ry = rnd(-6, 6),
              mt = M(i % 3 ? c : g, 1, i % 3 ? 0 : 1);
            add(BX, mt, o, (t, m) => {
              m.position.set(vx * t * 0.6, Math.max(0.15, 1.1 + vy * t - 4.5 * t * t), vz * t * 0.6);
              m.rotation.set(rx * t, ry * t, 0);
              mt.opacity = 1 - ss(0.55 * D, D, t);
            }).scale.setScalar(rnd(0.2, 0.45));
          }
          const sm = M(g, 0.9);
          add(SP, sm, o + 0.15, (t, m) => {
            m.position.y = 1.2 + t * 2.4;
            m.scale.setScalar(0.05 + 0.5 * (1 - ss(0.3, 1, t / D)));
            sm.opacity = 1 - ss(0.5, 1, t / D);
          });
          if (s == "beam") {
            const mt = M(g, 0.4);
            add(CY, mt, o, (t, m) => {
              m.scale.set(0.9, 18, 0.9);
              m.position.y = 9;
              mt.opacity = 0.4 * ss(0, 0.25, t / D) * (1 - ss(0.7, 1, t / D));
            });
          } else if (s == "rune")
            for (let i = 0; i < 1 + (k > 2); i++) {
              const mt = M(g, 0.8);
              add(TR, mt, o, (t, m) => {
                m.rotation.set(Math.PI / 2, 0, t * (i ? -2 : 2));
                m.position.y = 0.15;
                m.scale.setScalar(0.01 + (2 + i * 1.4) * ss(0, 0.3, t / D));
                mt.opacity = 0.8 * (1 - ss(0.6, 1, t / D));
              });
            }
          else if (s == "bloom" || s == "magma")
            for (let i = 0; i < 3 + k * 3; i++) {
              const a = rnd(0, 6.28),
                r = rnd(0.5, 2),
                sp = rnd(1.2, 3),
                mt = M(s == "bloom" ? (i % 2 ? c : g) : 0xff8a2a, 0.9);
              add(BX, mt, o, (t, m) => {
                m.position.set(Math.cos(a + t * 2) * r, 0.2 + t * sp, Math.sin(a + t * 2) * r);
                m.scale.set(0.12, s == "bloom" ? 0.05 : 0.12, s == "bloom" ? 0.3 : 0.12);
                m.rotation.y = t * 3;
                mt.opacity = 0.9 * (1 - ss(0.4, 1, t / D));
              });
            }
        }
        /* ---- bangkit: empat gaya (cahaya, segel, mekar, lava) ---- */
        function rev0(o, k, s, c, g, R) {
          const u = (t) => t / R;
          if (s == "beam") {
            const m1 = M(g, 0.5),
              m2 = M(0xffffff, 0.6);
            add(CY, m1, o, (t, m) => {
              const x = u(t),
                w = 1.4 * (1 - 0.35 * ss(0.4, 1, x));
              m.scale.set(w, 22, w);
              m.position.y = 11;
              m1.opacity = 0.55 * ss(0, 0.15, x) * (1 - ss(0.7, 1, x));
            });
            add(CY, m2, o, (t, m) => {
              const x = u(t);
              m.scale.set(0.55, 22, 0.55);
              m.position.y = 11;
              m2.opacity = 0.7 * ss(0, 0.15, x) * (1 - ss(0.6, 0.95, x));
            });
            if (k >= 2)
              for (let i = 0, n = 10 + k * 4; i < n; i++) {
                const a = (i / n) * 6.283,
                  mt = M(i % 2 ? 0xffe9a0 : g, 0.9);
                add(BX, mt, o, (t, m) => {
                  const x = u(t),
                    r = 3.2 - 1.6 * ss(0.1, 0.6, x);
                  m.position.set(Math.cos(a + x * 3) * r, 8 - 7.2 * ss(0.05, 0.6, x), Math.sin(a + x * 3) * r);
                  m.scale.set(0.5, 0.22, 0.5);
                  m.rotation.y = a;
                  mt.opacity = 0.9 * (1 - ss(0.65, 0.95, x));
                });
              }
            if (k >= 2)
              for (const sd of [-1, 1]) {
                const w = grp(o, (t, m) => {
                  const x = u(t),
                    op = ss(0.2, 0.6, x) * (1 - ss(0.8, 1, x));
                  m.position.set(sd * 0.4, 2, 0);
                  m.rotation.z = sd * (1.3 - 1.0 * op);
                  m.scale.setScalar(0.01 + op * (0.7 + k * 0.12));
                });
                for (let j = 0; j < 3 + k; j++) {
                  const f = add(WGm, M(j % 2 ? 0xfff3d0 : g, 0.85), o, null, w);
                  f.scale.set(sd * (1.6 - j * 0.13), 1, 1.5);
                  f.position.set(sd * 0.1, -j * 0.14, 0);
                  f.rotation.z = sd * j * 0.2;
                }
              }
            if (k >= 3) {
              const mt = M(0xfff3b0, 0.9);
              add(TR, mt, o, (t, m) => {
                const x = u(t);
                m.rotation.set(Math.PI / 2, 0, x * 6);
                m.position.y = 3.6 - 1.1 * ss(0.2, 0.55, x);
                m.scale.setScalar(0.9);
                mt.opacity = 0.9 * ss(0.1, 0.4, x) * (1 - ss(0.8, 1, x));
              });
            }
            if (k >= 5)
              for (let i = 0; i < 8; i++) {
                const a = (i / 8) * 6.283,
                  mt = M(0xffffff, 0.9);
                add(BX, mt, o, (t, m) => {
                  const x = u(t);
                  m.position.set(Math.cos(a + x * 5) * 1.1, 3.3 + Math.sin(x * 9 + i) * 0.15, Math.sin(a + x * 5) * 1.1);
                  m.scale.set(0.16, 0.34, 0.16);
                  mt.opacity = ss(0.3, 0.5, x) * (1 - ss(0.8, 1, x));
                });
              }
          } else if (s == "rune") {
            for (let i = 0; i < 2 + (k > 2); i++) {
              const mt = M(i == 1 ? 0xffffff : g, 0.85),
                r = 3.4 + k * 0.3 - i * 0.9;
              add(TR, mt, o, (t, m) => {
                const x = u(t);
                m.rotation.set(Math.PI / 2, 0, x * (i % 2 ? -3 : 3));
                m.position.y = 0.12 + i * 0.02;
                m.scale.setScalar(0.01 + r * ss(0, 0.2, x));
                mt.opacity = 0.85 * (1 - ss(0.75, 1, x));
              });
            }
            for (let q = 0; q < 2; q++) {
              const w = grp(o, (t, m) => {
                const x = u(t);
                m.rotation.y = x * (q ? -2.5 : 2.5);
                m.position.y = 0.14;
                m.scale.setScalar(0.01 + ss(0, 0.25, x));
              });
              for (let i = 0; i < 3; i++) {
                const b = add(BX, M(g, 0.9), o, null, w),
                  a = q * 0.5236 + (i * 2.0944);
                b.scale.set(0.09, 0.05, 3.9 + k * 0.2);
                b.position.set(Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9);
                b.rotation.y = -a + Math.PI * 0.5 + 0.5236 * 0 + (i ? 0 : 0);
              }
            }
            for (let i = 0, n = 6 + k * 2; i < n; i++) {
              const a = (i / n) * 6.283,
                r = 3.2 + k * 0.25,
                mt = M(i % 2 ? 0xffe3e3 : g, 0.95);
              add(CO, mt, o, (t, m) => {
                const x = u(t),
                  h = (0.9 + k * 0.25) * ss(0.12 + i * 0.01, 0.35, x) * (1 - ss(0.75, 1, x));
                m.position.set(Math.cos(a) * r, h * 0.5, Math.sin(a) * r);
                m.scale.set(0.22, 0.01 + h, 0.22);
                mt.opacity = 0.95;
              });
            }
            for (let i = 0, n = 1 + Math.ceil(k / 2); i < n; i++) {
              const ax = rnd(0, 3),
                ay = rnd(0, 3),
                mt = M(i % 2 ? 0xffffff : g, 0.9);
              add(TR, mt, o, (t, m) => {
                const x = u(t);
                m.rotation.set(ax + x * 4, ay + x * 3, i);
                m.position.y = 1.3;
                m.scale.setScalar((1.3 + i * 0.4) * ss(0.1, 0.35, x));
                mt.opacity = 0.9 * (1 - ss(0.7, 1, x));
              });
            }
            const cm = M(c, 0.85, 0);
            add(BX, cm, o, (t, m) => {
              const x = u(t);
              m.position.y = 0.6 + 1.2 * ss(0.1, 0.5, x);
              m.rotation.set(x * 3, x * 4, 0);
              m.scale.setScalar(0.9 * (1 - ss(0.5, 0.62, x)) + 0.001);
              cm.opacity = 0.85;
            });
          } else if (s == "bloom") {
            const st = grp(o, (t, m) => {
                const x = u(t);
                m.position.y = 0;
                m.scale.set(1, 0.01 + ss(0, 0.35, x), 1);
              }),
              sm = M(0x3f9a3a, 0.95, 0);
            add(CY, sm, o, (t, m) => {
              m.scale.set(0.22, 3.4, 0.22);
              m.position.y = 1.7;
              sm.opacity = 0.95 * (1 - ss(0.85, 1, u(t)));
            }, st);
            const fl_ = grp(o, (t, m) => {
              const x = u(t);
              m.position.y = 3.4 * ss(0, 0.35, x);
              m.scale.setScalar(0.01 + (1 - ss(0.62, 0.95, x)));
            });
            for (let i = 0, n = 6 + k * 2; i < n; i++) {
              const a = (i / n) * 6.283,
                pv = grp(o, (t, m) => {
                  const x = u(t);
                  m.rotation.set(0, a, 1.5 - 1.15 * ss(0.15, 0.5, x));
                });
              fl_.add(pv);
              G.remove(pv);
              const mt = M(i % 2 ? g : c, 0.92, 0),
                p = add(BX, mt, o, null, pv);
              p.scale.set(1.6, 0.07, 0.7);
              p.position.x = 0.9;
            }
            for (let i = 0, n = 6 * k; i < n; i++) {
              const a = rnd(0, 6.28),
                r = rnd(0.4, 2.4),
                sp = rnd(1, 3),
                mt = M(i % 2 ? g : 0xffffff, 0.9);
              add(BX, mt, o, (t, m) => {
                const x = u(t);
                m.position.set(Math.cos(a + x * 2) * r, 0.3 + ((x * sp * 2.2) % 3), Math.sin(a + x * 2) * r);
                m.scale.setScalar(0.1);
                mt.opacity = 0.9 * ss(0.2, 0.4, x) * (1 - ss(0.8, 1, x));
              });
            }
          } else if (s == "magma") {
            const sm = M(0xe8d8a0, 1, 0);
            add(BX, sm, o, (t, m) => {
              const x = u(t),
                y = 14 * (1 - ss(0, 0.28, x) * ss(0, 0.28, x));
              m.position.y = Math.max(0.3, y);
              m.scale.set(1.6, 0.5, 1.6);
              m.rotation.y = x * 2;
              sm.opacity = 1 - ss(0.5, 0.62, x);
            });
            for (let i = 0, n = 8 + k * 3; i < n; i++) {
              const a = (i / n) * 6.283 + rnd(-0.1, 0.1),
                r = 2.2 + k * 0.15 + rnd(0, 0.5),
                mt = M(i % 3 ? 0xff8a2a : g, 1);
              add(BX, mt, o, (t, m) => {
                const x = u(t),
                  e = ss(0.28, 0.4, x);
                m.position.set(Math.cos(a) * r * e, 0.3 + Math.sin(e * 3.14) * 1.2 - 0.3 * ss(0.5, 0.9, x), Math.sin(a) * r * e);
                m.scale.setScalar(0.38);
                m.rotation.set(x * 5, x * 3, 0);
                mt.opacity = x < 0.28 ? 0 : 1 - ss(0.7, 1, x);
              });
            }
            for (let i = 0, n = 8; i < n; i++) {
              const a = (i / n) * 6.283,
                mt = M(g, 0.9);
              add(BX, mt, o, (t, m) => {
                const x = u(t);
                m.position.set(Math.cos(a) * 1.6, 0.06, Math.sin(a) * 1.6);
                m.scale.set(0.12, 0.04, 3.2 * ss(0.28, 0.36, x));
                m.rotation.y = -a + Math.PI / 2;
                mt.opacity = 0.95 * (1 - ss(0.65, 1, x));
              });
            }
            const gm = M(0xff7a1a, 0.7);
            add(TR, gm, o, (t, m) => {
              const x = u(t);
              m.rotation.x = Math.PI / 2;
              m.position.y = 0.1;
              m.scale.setScalar(0.01 + (2.8 + k * 0.4) * ss(0.28, 0.5, x));
              gm.opacity = x < 0.28 ? 0 : 0.8 * (1 - ss(0.6, 1, x));
            });
          }
          /* cincin kejut di titik bangkit */
          for (let i = 0; i < 2 + (k > 3); i++) {
            const mt = M(i ? 0xffffff : g, 0.8);
            add(TR, mt, o + R * 0.5 + i * 0.12, (t, m) => {
              const x = t / (R * 0.45);
              m.rotation.x = Math.PI / 2;
              m.position.y = 0.2;
              m.scale.setScalar(0.5 + x * (5 + k * 1.5 + i * 2));
              mt.opacity = 0.8 * (1 - Math.min(1, x));
            });
          }
        }
        const WGm = window.BLN ? blnG("wing") : BX,
          CRm = window.BLN ? blnG("crys") : CO,
          GEm = window.BLN ? blnG("gear") : CY;
        /* gaya per skin (nama skin -> gaya); sisanya ikut daftar STY */
        const TH = {
          Cryo: "frost",
          Glacier: "frost",
          Tundra: "frost",
          Frostbite: "frost",
          Ember: "magma",
          Magma: "magma",
          Blaze: "magma",
          Sandstorm: "magma",
          Netherlord: "rune",
          Crimson: "rune",
          Ruby: "rune",
          Voltra: "bolt",
          Thunder: "bolt",
          Neon: "bolt",
          Plasma: "bolt",
          Verdant: "flytrap",
          Mossback: "flytrap",
          Coral: "bloom",
          Jade: "bloom",
          Rosegold: "bloom",
          Scrapper: "forge",
          Copperline: "forge",
          Rustfang: "forge",
          Steelweave: "forge",
          Cobalt: "forge",
          Titan: "forge",
          Apex: "forge",
          Obsidian: "crystal",
          Amethyst: "crystal",
          Sapphire: "crystal",
          Emerald: "crystal",
          Citrine: "crystal",
          Quartz: "crystal",
          Onyx: "crystal",
          Phantom: "void",
          Wraith: "void",
          Midnight: "void",
          Void: "void",
          Nebula: "void",
          Omega: "void",
          Eclipse: "void",
          Aurum: "beam",
          Pharaoh: "beam",
          Ivory: "beam",
          Zenith: "beam",
          Solar: "beam",
          Toxin: "toxic",
          Venom: "toxic",
          Hydra: "toxic"
        };
        Object.assign(NM, {
          frost: "BEKU",
          bolt: "PETIR",
          forge: "RAKIT",
          crystal: "KRISTAL",
          void: "HAMPA",
          toxic: "RACUN",
          flytrap: "PEMANGSA"
        });
        const sty = (i) => {
          const n = SK[i] && SK[i].n;
          return TH[n] || STY[i] || "beam";
        };
        window.arSty = sty;
        window.__arStart = (r) => start(r);
        /* ---- bangkit gaya baru ---- */
        const NEWREV = {
          frost(o, k, c, g, R) {
            const u = (t) => t / R,
              ice = 0x9fe8ff,
              blk = M(ice, 0.5, 0);
            add(BX, blk, o, (t, m) => {
              const x = u(t),
                gw = ss(0, 0.12, x) * (1 - ss(0.5, 0.52, x));
              m.position.y = 1.1 * gw;
              m.scale.set(1.5 * gw + 0.001, 2.3 * gw + 0.001, 1.5 * gw + 0.001);
              m.rotation.y = 0.5;
            });
            for (let i = 0, n = 8 + k * 2; i < n; i++) {
              const a = (i / n) * 6.283 + rnd(-0.1, 0.1),
                r = 1.8 + rnd(0, 1.6) + k * 0.15,
                h = rnd(1.2, 2.6) + k * 0.3,
                tl = rnd(0.15, 0.4),
                dl = rnd(0, 0.1),
                mt = M(i % 3 ? ice : 0xffffff, 0.85, 0);
              add(CO, mt, o, (t, m) => {
                const x = u(t),
                  gr = ss(0.02 + dl, 0.3, x),
                  sh = ss(0.5, 0.58, x);
                m.position.set(Math.cos(a) * r * (1 + sh * 1.5), h * gr * 0.5 * (1 - sh), Math.sin(a) * r * (1 + sh * 1.5));
                m.scale.set(0.35 * (1 - sh) + 0.001, h * gr * (1 - sh) + 0.001, 0.35 * (1 - sh) + 0.001);
                m.rotation.set(Math.sin(a) * tl, 0, -Math.cos(a) * tl);
                mt.opacity = 0.85 * (1 - sh);
              });
            }
            for (let i = 0; i < 10 + k * 4; i++) {
              const a = rnd(0, 6.28),
                v = rnd(2, 6),
                vy = rnd(2, 6),
                mt = M(i % 2 ? ice : 0xffffff, 0.9, 0),
                rx = rnd(-8, 8);
              add(CO, mt, o + R * 0.5, (t, m) => {
                m.position.set(Math.cos(a) * v * t * 0.8, 1 + vy * t - 5 * t * t, Math.sin(a) * v * t * 0.8);
                m.rotation.set(rx * t, rx * t * 0.7, 0);
                mt.opacity = 0.9 * (1 - ss(0.3, 0.8, t));
              }).scale.set(0.18, 0.5, 0.18);
            }
            for (let i = 0, n = 10 + k * 5; i < n; i++) {
              const a = rnd(0, 6.28),
                r = rnd(0.5, 4),
                sp = rnd(0.6, 1.4),
                mt = M(0xffffff, 0.9);
              add(BX, mt, o, (t, m) => {
                const x = u(t);
                m.position.set(Math.cos(a + t) * r, 6 - ((t * sp * 3 + i) % 6), Math.sin(a + t) * r);
                m.rotation.set(t, t * 2, 0);
                mt.opacity = 0.9 * (1 - ss(0.8, 1, x));
              }).scale.setScalar(0.07);
            }
          },
          bolt(o, k, c, g, R) {
            const u = (t) => t / R,
              orb = M(g, 0.8);
            add(SP, orb, o, (t, m) => {
              const x = u(t);
              m.position.y = 1.1;
              m.scale.setScalar(ss(0, 0.45, x) * (0.5 + k * 0.08) * (1 + 0.2 * Math.sin(t * 40)) * (1 - ss(0.5, 0.54, x)) + 0.001);
            });
            const n = 3 + k;
            for (let i = 0; i < n; i++) {
              const st = R * (0.06 + 0.4 * (i / n)),
                a = rnd(0, 6.28),
                r = rnd(0.8, 2.8),
                mt = M(i % 2 ? 0xffffff : g, 1),
                m2 = M(g, 0.9);
              add(BX, mt, o + st, (t, m) => {
                m.position.set(Math.cos(a) * r + Math.sin(t * 90) * 0.12, 9, Math.sin(a) * r);
                m.scale.set(0.12 + 0.1 * Math.pow(Math.sin(t * 60), 2), 18, 0.12);
                mt.opacity = t < 0.16 ? 0.8 + 0.2 * Math.sin(t * 80) : 0;
              });
              add(TR, m2, o + st, (t, m) => {
                m.rotation.x = Math.PI / 2;
                m.position.set(Math.cos(a) * r, 0.1, Math.sin(a) * r);
                m.scale.setScalar(0.2 + t * 5);
                m2.opacity = 0.9 * (1 - ss(0, 0.4, t));
              });
            }
            const mb = M(0xffffff, 1),
              mb2 = M(g, 0.6);
            add(CY, mb, o + R * 0.48, (t, m) => {
              m.scale.set(0.9, 22, 0.9);
              m.position.y = 11;
              mb.opacity = 1 - ss(0, 0.35, t);
            });
            add(CY, mb2, o + R * 0.48, (t, m) => {
              m.scale.set(2.4, 22, 2.4);
              m.position.y = 11;
              mb2.opacity = 0.6 * (1 - ss(0, 0.5, t));
            });
            for (let i = 0; i < 8 + k * 2; i++) {
              const a = rnd(0, 6.28),
                mt = M(i % 2 ? 0xffffff : g, 1);
              add(BX, mt, o + R * 0.5, (t, m) => {
                const q = Math.floor(t * 18) + i,
                  aa = a + q * 1.9,
                  rr = 0.8 + ((q * 0.37) % 1.8);
                m.position.set(Math.cos(aa) * rr, 0.2 + ((q * 0.61) % 1) * 1.6, Math.sin(aa) * rr);
                m.rotation.set(q, q * 2, q * 3);
                m.scale.set(0.05, 0.9, 0.05);
                mt.opacity = 1 - ss(0.4, 0.9, t);
              });
            }
          },
          forge(o, k, c, g, R) {
            const u = (t) => t / R;
            for (let i = 0, n = 10 + k * 3; i < n; i++) {
              const a = rnd(0, 6.28),
                r = rnd(5, 9),
                h = rnd(2, 8),
                sp = rnd(0, 0.12),
                mt = M(i % 3 ? c : 0xc8d0da, 1, 0),
                sz = rnd(0.3, 0.7);
              add(BX, mt, o, (t, m) => {
                const x = u(t),
                  e = ss(0.05 + sp, 0.5, x),
                  rr = r * (1 - e),
                  aa = a + e * 3;
                m.position.set(Math.cos(aa) * rr, 1.1 + h * (1 - e), Math.sin(aa) * rr);
                m.rotation.set(x * 6, x * 4, 0);
                m.scale.set(sz, sz * 0.25, sz * 0.7);
                mt.opacity = 1 - ss(0.5, 0.54, x);
              });
            }
            for (let i = 0; i < 3; i++) {
              const mt = M(i ? g : c, 0.85, 0);
              add(GEm, mt, o, (t, m) => {
                const x = u(t);
                m.rotation.set(0, x * (i % 2 ? -5 : 5), 0);
                m.position.y = 0.08 + i * 0.03;
                m.scale.setScalar(0.01 + (1.2 + i * 1.1 + k * 0.15) * ss(0, 0.3, x) * (1 - ss(0.75, 1, x)));
                mt.opacity = 0.85 * (1 - ss(0.7, 1, x));
              });
            }
            for (const [sx, sz] of [
                [1, 1],
                [1, -1],
                [-1, 1],
                [-1, -1]
              ]) {
              const mt = M(0x9aa4b2, 1, 0),
                gl = M(g, 1),
                hh = (x) => 3 * ss(0, 0.25, x) * (1 - ss(0.55, 0.7, x));
              add(BX, mt, o, (t, m) => {
                const h = hh(u(t));
                m.position.set(sx * 2.2, h / 2, sz * 2.2);
                m.scale.set(0.35, h + 0.001, 0.35);
              });
              add(BX, gl, o, (t, m) => {
                m.position.set(sx * 2.2, hh(u(t)) + 0.1, sz * 2.2);
                m.scale.set(0.5, 0.12, 0.5);
              });
            }
            for (let i = 0; i < 14 + k * 4; i++) {
              const a = rnd(0, 6.28),
                v = rnd(1.5, 4),
                mt = M(0xffc860, 1);
              add(BX, mt, o + R * 0.5, (t, m) => {
                m.position.set(Math.cos(a) * v * t, 0.3 + (v * 1.4 * t - 4 * t * t) * 0.9, Math.sin(a) * v * t);
                m.scale.set(0.05, 0.05, 0.2);
                m.rotation.y = -a;
                mt.opacity = 1 - ss(0.2, 0.7, t);
              });
            }
          },
          crystal(o, k, c, g, R) {
            const u = (t) => t / R;
            for (let i = 0, n = 8 + k * 3; i < n; i++) {
              const a = (i / n) * 6.283 + rnd(-0.15, 0.15),
                r = 1.3 + rnd(0, 1.9),
                h = rnd(1.4, 3.2) + k * 0.25,
                tl = rnd(0.1, 0.4),
                dl = rnd(0, 0.15),
                mt = M(i % 2 ? g : c, 0.85, 1),
                w = rnd(0.5, 0.9);
              add(CRm, mt, o, (t, m) => {
                const x = u(t),
                  gr = ss(0.03 + dl, 0.28, x) * (1 - ss(0.5, 0.6, x));
                m.position.set(Math.cos(a) * r, h * gr * 0.5, Math.sin(a) * r);
                m.scale.set(w * 0.9 * gr + 0.001, h * gr + 0.001, w * 0.9 * gr + 0.001);
                m.rotation.set(Math.sin(a) * tl, a, -Math.cos(a) * tl);
              });
            }
            const cm = M(g, 0.8, 1),
              cw = M(0xffffff, 0.5, 1);
            add(CRm, cm, o, (t, m) => {
              const x = u(t),
                gr = ss(0, 0.3, x) * (1 - ss(0.46, 0.52, x));
              m.position.y = 1.5;
              m.rotation.y = x * 6;
              m.scale.set(1.3 * gr + 0.001, 3 * gr + 0.001, 1.3 * gr + 0.001);
            });
            add(CRm, cw, o, (t, m) => {
              const x = u(t),
                gr = ss(0.05, 0.3, x) * (1 - ss(0.46, 0.5, x));
              m.position.y = 1.5;
              m.rotation.y = -x * 6;
              m.scale.set(0.8 * gr + 0.001, 3.4 * gr + 0.001, 0.8 * gr + 0.001);
            });
            for (let i = 0; i < 12 + k * 4; i++) {
              const a = rnd(0, 6.28),
                v = rnd(2, 5),
                vy = rnd(2, 6),
                mt = M(i % 2 ? g : 0xffffff, 0.9, 1),
                rx = rnd(-8, 8);
              add(CRm, mt, o + R * 0.5, (t, m) => {
                m.position.set(Math.cos(a) * v * t, 1.4 + vy * t - 5 * t * t, Math.sin(a) * v * t);
                m.rotation.set(rx * t, rx * t * 0.6, 0);
                m.scale.set(0.2, 0.55, 0.2);
                mt.opacity = 0.9 * (1 - ss(0.3, 0.85, t));
              });
            }
          },
          void(o, k, c, g, R) {
            const u = (t) => t / R,
              core = M(0x05000d, 1, 0),
              shell = M(g, 0.28, 1),
              cl = (x) => 1 - ss(0.46, 0.52, x);
            add(SP, core, o, (t, m) => {
              const x = u(t);
              m.position.y = 1.3;
              m.scale.setScalar((0.2 + 1.5 * ss(0, 0.3, x)) * cl(x) + 0.001);
            });
            add(SP, shell, o, (t, m) => {
              const x = u(t);
              m.position.y = 1.3;
              m.scale.setScalar((0.3 + 1.9 * ss(0, 0.3, x)) * cl(x) * (1 + 0.06 * Math.sin(t * 20)) + 0.001);
            });
            for (let i = 0; i < 3; i++) {
              const mt = M(i ? 0xffffff : g, 0.8, 1);
              add(TR, mt, o, (t, m) => {
                const x = u(t);
                m.position.y = 1.3;
                m.rotation.set((Math.PI / 2) * (0.3 + i * 0.35), t * (3 + i), i * 1.1);
                m.scale.setScalar((1 + i * 0.55) * ss(0, 0.25, x) * cl(x) + 0.001);
              });
            }
            for (let i = 0, n = 18 + k * 5; i < n; i++) {
              const a = rnd(0, 6.28),
                r = rnd(3.5, 7),
                yy = rnd(-1, 3),
                dl = rnd(0, 0.25),
                mt = M(i % 2 ? g : 0xffffff, 0.9);
              add(BX, mt, o, (t, m) => {
                const x = u(t),
                  e = ss(dl, 0.46, x),
                  rr = r * (1 - e),
                  aa = a + e * 7;
                m.position.set(Math.cos(aa) * rr, 1.3 + yy * (1 - e), Math.sin(aa) * rr);
                m.rotation.y = -aa;
                m.scale.set(0.1, 0.1, 0.35);
                mt.opacity = 0.9 * (1 - ss(0.44, 0.5, x));
              });
            }
            for (let i = 0; i < 10; i++) {
              const a = (i / 10) * 6.283,
                mt = M(i % 2 ? g : 0xffffff, 0.9);
              add(BX, mt, o + R * 0.5, (t, m) => {
                const e = ss(0, 0.35, t);
                m.position.set(Math.cos(a) * e * 4, 0.2 + 0.2 * (1 - e), Math.sin(a) * e * 4);
                m.rotation.y = -a;
                m.scale.set(0.1, 0.1, 1.4 * (1 - e) + 0.01);
                mt.opacity = 0.9 * (1 - ss(0.1, 0.5, t));
              });
            }
            if (k >= 3)
              for (let i = 0; i < 6; i++) {
                const a = (i / 6) * 6.283,
                  mt = M(g, 0.7, 1);
                add(CO, mt, o, (t, m) => {
                  const x = u(t),
                    h = (1.6 + k * 0.3) * ss(0.1, 0.35, x) * (1 - ss(0.46, 0.55, x));
                  m.position.set(Math.cos(a) * 2.4, h / 2, Math.sin(a) * 2.4);
                  m.scale.set(0.3, h + 0.001, 0.3);
                  m.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
                });
              }
          },
          toxic(o, k, c, g, R) {
            const u = (t) => t / R,
              gr = 0x6aff3a,
              pd = M(gr, 0.7, 0),
              pd2 = M(g, 0.35, 1),
              sz = (x) => (2.4 + k * 0.25) * ss(0, 0.3, x) * (1 - ss(0.75, 1, x));
            add(SP, pd, o, (t, m) => {
              const s_ = sz(u(t)) + 0.2;
              m.position.y = 0.05;
              m.scale.set(s_, 0.06, s_);
            });
            add(SP, pd2, o, (t, m) => {
              const s_ = sz(u(t)) * 1.15;
              m.position.y = 0.07;
              m.scale.set(s_ + 0.001, 0.04, s_ + 0.001);
            });
            for (let i = 0, n = 14 + k * 4; i < n; i++) {
              const a = rnd(0, 6.28),
                r = rnd(0.2, 2.2),
                sp = rnd(1, 2.6),
                dl = rnd(0, 0.4),
                s_ = rnd(0.12, 0.3),
                mt = M(i % 2 ? gr : 0xd8ff9a, 0.75, 1);
              add(SP, mt, o, (t, m) => {
                const x = u(t),
                  q = (x - dl * 0.5) * sp * 2.2,
                  y = ((q % 1.6) + 1.6) % 1.6;
                m.visible = q > 0;
                m.position.set(Math.cos(a + q) * r * 0.6 + Math.cos(a) * r * 0.4, 0.1 + y * 1.8, Math.sin(a + q) * r * 0.6 + Math.sin(a) * r * 0.4);
                m.scale.setScalar(s_ * (1 + ss(1.3, 1.6, y) * 0.7) * (1 - ss(1.55, 1.6, y)) + 0.001);
                mt.opacity = 0.75 * (1 - ss(0.85, 1, x));
              });
            }
            const gy = M(gr, 0.5, 1);
            add(CY, gy, o, (t, m) => {
              const x = u(t),
                h = 9 * ss(0.3, 0.5, x) * (1 - ss(0.5, 0.68, x));
              m.position.y = h / 2;
              m.scale.set(0.9 * (1 - ss(0.5, 0.68, x) * 0.6) + 0.001, h + 0.001, 0.9);
            });
            for (let i = 0; i < 4 + k; i++) {
              const a = rnd(0, 6.28),
                r = rnd(0.3, 1.3),
                mt = M(i % 2 ? gr : g, 0.18, 1);
              add(SP, mt, o + R * 0.45, (t, m) => {
                m.position.set(Math.cos(a) * r, 1 + t * 3, Math.sin(a) * r);
                m.scale.setScalar(0.5 + t * 2);
                mt.opacity = 0.18 * (1 - ss(0.2, 0.8, t));
              });
            }
          },
          flytrap(o, k, c, g, R) {
            const u = (t) => t / R;
            for (const sd of [-1, 1]) {
              const pv = grp(o, (t, m) => {
                const x = u(t);
                let ang = 1.05 * ss(0, 0.2, x) + (-0.2 - 1.05) * ss(0.22, 0.42, x) + (1.15 + 0.2) * ss(0.5, 0.58, x);
                m.position.set(sd * 0.7, 0, 0);
                m.rotation.z = -sd * ang;
                m.scale.set(1 + (x > 0.42 && x < 0.5 ? 0.1 * Math.sin(t * 50) : 0), 0.01 + ss(0, 0.2, x) * (1 - ss(0.88, 1, x)), 1);
              });
              const out = add(SP, M(c, 0.95, 0), o, null, pv);
              out.position.y = 1.7;
              out.scale.set(0.24, 1.8, 1.2);
              const inn = add(SP, M(g, 0.95, 0), o, null, pv);
              inn.position.set(-sd * 0.14, 1.6, 0);
              inn.scale.set(0.18, 1.6, 1.0);
              for (let j = 0; j < 6; j++) {
                const th = add(CO, M(0xffffff, 1, 0), o, null, pv);
                th.position.set(-sd * 0.26, 0.5 + j * 0.5, j % 2 ? -0.55 : 0.55);
                th.scale.set(0.09, 0.5, 0.09);
                th.rotation.z = (sd * Math.PI) / 2;
              }
            }
            for (let i = 0; i < 5; i++) {
              const a = (i / 5) * 6.283 + 0.3,
                lm = M(0x2f9a3a, 0.95, 0);
              add(BX, lm, o, (t, m) => {
                const x = u(t),
                  gw = ss(0, 0.25, x) * (1 - ss(0.88, 1, x));
                m.position.set(Math.cos(a) * 1.9, 0.25 * gw, Math.sin(a) * 1.9);
                m.rotation.set(0, -a, 0.4);
                m.scale.set(1.8 * gw + 0.001, 0.06, 0.5 * gw + 0.001);
              });
            }
            for (let i = 0; i < 12 + k * 3; i++) {
              const a = rnd(0, 6.28),
                v = rnd(1.5, 4),
                vy = rnd(3, 6),
                mt = M(i % 3 ? c : 0x7bff5a, 0.95, i % 3 ? 0 : 1);
              add(BX, mt, o + R * 0.5, (t, m) => {
                m.position.set(Math.cos(a) * v * t, 1 + vy * t - 5 * t * t, Math.sin(a) * v * t);
                m.rotation.set(t * 5, t * 3, 0);
                m.scale.set(0.14, 0.05, 0.28);
                mt.opacity = 0.95 * (1 - ss(0.3, 0.8, t));
              });
            }
          },
        };
        /* ---- kematian aksen gaya baru ---- */
        function dieX(o, k, s, c, g, D) {
          const u = (t) => t / D;
          if (s == "frost") {
            const blk = M(0x9fe8ff, 0.55, 0);
            add(BX, blk, o, (t, m) => {
              const x = u(t),
                gw = ss(0, 0.25, x) * (1 - ss(0.5, 0.54, x));
              m.position.y = 1.1;
              m.scale.set(1.5 * gw + 0.001, 2.3 * gw + 0.001, 1.5 * gw + 0.001);
              m.rotation.y = 0.4;
            });
            for (let i = 0; i < 12 + k * 3; i++) {
              const a = rnd(0, 6.28),
                v = rnd(2, 5),
                vy = rnd(2, 6),
                mt = M(i % 2 ? 0x9fe8ff : 0xffffff, 0.9, 0);
              add(CO, mt, o + D * 0.5, (t, m) => {
                m.position.set(Math.cos(a) * v * t, 1 + vy * t - 5 * t * t, Math.sin(a) * v * t);
                m.rotation.set(t * 6, t * 4, 0);
                mt.opacity = 0.9 * (1 - ss(0.3, 0.8, t));
              }).scale.set(0.2, 0.55, 0.2);
            }
          } else if (s == "bolt") {
            for (let i = 0; i < 3 + (k > 2); i++) {
              const st = D * 0.08 * i * 1.6,
                a = rnd(0, 6.28),
                r = rnd(0.2, 1.6),
                mt = M(i % 2 ? 0xffffff : g, 1);
              add(BX, mt, o + st, (t, m) => {
                m.position.set(Math.cos(a) * r + Math.sin(t * 90) * 0.1, 9, Math.sin(a) * r);
                m.scale.set(0.14, 18, 0.14);
                mt.opacity = t < 0.18 ? 1 : 0;
              });
            }
          } else if (s == "forge") {
            const ex = M(0xff8a2a, 0.8, 1),
              ex2 = M(0xffe08a, 0.9, 1);
            add(SP, ex, o + D * 0.12, (t, m) => {
              const e = ss(0, 0.5, t / D);
              m.position.y = 1.2;
              m.scale.setScalar(0.2 + 2.2 * e + 0.001);
              ex.opacity = 0.8 * (1 - ss(0.2, 0.9, t / D));
            });
            add(SP, ex2, o + D * 0.12, (t, m) => {
              const e = ss(0, 0.3, t / D);
              m.position.y = 1.2;
              m.scale.setScalar(0.1 + 1.2 * e);
              ex2.opacity = 0.9 * (1 - ss(0.1, 0.5, t / D));
            });
            for (let i = 0; i < 2 + (k > 2); i++) {
              const a = rnd(0, 6.28),
                v = rnd(1, 3),
                mt = M(c, 1, 0);
              add(GEm, mt, o + D * 0.12, (t, m) => {
                m.position.set(Math.cos(a) * v * t, 1.2 + 7 * t - 6 * t * t, Math.sin(a) * v * t);
                m.rotation.set(t * 5, t * 7, t * 3);
                m.scale.setScalar(0.4);
                mt.opacity = 1 - ss(0.5, 1, t / D);
              });
            }
          } else if (s == "crystal") {
            for (let i = 0, n = 8 + k * 2; i < n; i++) {
              const a = (i / n) * 6.283,
                h = rnd(1.4, 2.8),
                tl = rnd(0.2, 0.5),
                mt = M(i % 2 ? g : c, 0.85, 1);
              add(CRm, mt, o, (t, m) => {
                const x = u(t),
                  gr = ss(0, 0.25, x) * (1 - ss(0.6, 0.95, x));
                m.position.set(Math.cos(a) * 1.5, h * gr * 0.5, Math.sin(a) * 1.5);
                m.scale.set(0.6 * gr + 0.001, h * gr + 0.001, 0.6 * gr + 0.001);
                m.rotation.set(Math.sin(a) * tl, a, -Math.cos(a) * tl);
              });
            }
          } else if (s == "void") {
            const core = M(0x05000d, 1, 0),
              sh = M(g, 0.3, 1);
            add(SP, core, o + D * 0.1, (t, m) => {
              const x = t / (D * 0.9);
              m.position.y = 1.3;
              m.scale.setScalar((0.2 + 1.5 * ss(0, 0.5, x)) * (1 - ss(0.75, 0.95, x)) + 0.001);
            });
            add(SP, sh, o + D * 0.1, (t, m) => {
              const x = t / (D * 0.9);
              m.position.y = 1.3;
              m.scale.setScalar((0.3 + 2.0 * ss(0, 0.5, x)) * (1 - ss(0.75, 0.95, x)) + 0.001);
            });
            const mt = M(g, 0.8, 1);
            add(TR, mt, o + D * 0.1, (t, m) => {
              const x = t / (D * 0.9);
              m.position.y = 1.3;
              m.rotation.set(1.1, t * 4, 0.3);
              m.scale.setScalar(1.5 * ss(0, 0.4, x) * (1 - ss(0.75, 0.95, x)) + 0.001);
            });
          } else if (s == "toxic") {
            const pd = M(0x6aff3a, 0.7, 0);
            add(SP, pd, o, (t, m) => {
              const e = (1.2 + k * 0.3) * ss(0, 0.4, t / D) * (1 - ss(0.8, 1, t / D));
              m.position.y = 0.05;
              m.scale.set(e + 0.001, 0.05, e + 0.001);
            });
            for (let i = 0; i < 10 + k * 3; i++) {
              const a = rnd(0, 6.28),
                r = rnd(0.2, 1.4),
                sp = rnd(1, 2.4),
                dl = rnd(0, 0.4),
                sz = rnd(0.1, 0.25),
                mt = M(i % 2 ? 0x6aff3a : 0xd8ff9a, 0.75, 1);
              add(SP, mt, o, (t, m) => {
                const q = (t / D - dl * 0.4) * sp * 2.2;
                m.visible = q > 0;
                m.position.set(Math.cos(a + q) * r, 0.1 + ((q % 1.4) + 1.4) % 1.4 * 1.6, Math.sin(a + q) * r);
                m.scale.setScalar(sz);
                mt.opacity = 0.75 * (1 - ss(0.7, 1, t / D));
              });
            }
          } else if (s == "flytrap") {
            for (const sd of [-1, 1]) {
              const pv = grp(o, (t, m) => {
                const x = u(t);
                m.position.set(sd * 0.7, 0, 0);
                m.rotation.z = -sd * (1.05 * (1 - ss(0.1, 0.4, x)) - 0.2 * ss(0.1, 0.4, x));
                m.scale.set(1, 0.01 + ss(0, 0.15, x) * (1 - ss(0.8, 1, x)), 1);
              });
              const out = add(SP, M(c, 0.95, 0), o, null, pv);
              out.position.y = 1.7;
              out.scale.set(0.24, 1.8, 1.2);
              const inn = add(SP, M(g, 0.95, 0), o, null, pv);
              inn.position.set(-sd * 0.14, 1.6, 0);
              inn.scale.set(0.18, 1.6, 1.0);
            }
          }
        }
        /* ===== 49 kebangkitan unik: gaya dasar + 3 modul efek yang dipilih per skin, bertekstur cahaya lembut ===== */
        const mkTex = (draw) => {
          const cv = document.createElement("canvas");
          cv.width = cv.height = 256;
          const x = cv.getContext("2d");
          draw(x);
          const q = new T.CanvasTexture(cv);
          return q;
        };
        const TG = mkTex((x) => {
          const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
          g.addColorStop(0, "rgba(255,255,255,1)");
          g.addColorStop(0.3, "rgba(255,255,255,.55)");
          g.addColorStop(1, "rgba(255,255,255,0)");
          x.fillStyle = g;
          x.fillRect(0, 0, 256, 256);
        });
        const TF = mkTex((x) => {
          x.translate(128, 128);
          const g = x.createRadialGradient(0, 0, 0, 0, 0, 128);
          g.addColorStop(0, "rgba(255,255,255,1)");
          g.addColorStop(0.15, "rgba(255,255,255,.6)");
          g.addColorStop(1, "rgba(255,255,255,0)");
          x.fillStyle = g;
          x.beginPath();
          x.arc(0, 0, 128, 0, 6.3);
          x.fill();
          x.fillStyle = "#fff";
          for (let i = 0; i < 4; i++) {
            x.save();
            x.rotate((i * Math.PI) / 2);
            x.beginPath();
            x.moveTo(-6, 0);
            x.lineTo(0, -126);
            x.lineTo(6, 0);
            x.closePath();
            x.fill();
            x.restore();
          }
        });
        const TV = mkTex((x) => {
          const g = x.createLinearGradient(0, 0, 0, 256);
          g.addColorStop(0, "rgba(255,255,255,0)");
          g.addColorStop(0.5, "rgba(255,255,255,.9)");
          g.addColorStop(1, "rgba(255,255,255,0)");
          x.fillStyle = g;
          x.fillRect(0, 0, 256, 256);
          const h = x.createLinearGradient(0, 0, 256, 0);
          h.addColorStop(0, "rgba(0,0,0,.9)");
          h.addColorStop(0.5, "rgba(0,0,0,0)");
          h.addColorStop(1, "rgba(0,0,0,.9)");
          x.globalCompositeOperation = "destination-out";
          x.fillStyle = h;
          x.fillRect(0, 0, 256, 256);
        });
        const TR2 = mkTex((x) => {
          x.translate(128, 128);
          const g = x.createRadialGradient(0, 0, 0, 0, 0, 128);
          g.addColorStop(0, "rgba(0,0,0,1)");
          g.addColorStop(0.55, "rgba(10,0,30,.9)");
          g.addColorStop(0.8, "rgba(255,255,255,.95)");
          g.addColorStop(1, "rgba(255,255,255,0)");
          x.fillStyle = g;
          x.beginPath();
          x.arc(0, 0, 128, 0, 6.3);
          x.fill();
        });
        const RT = [0, 1, 2, 3].map((v) => mkTex((x) => {
          x.translate(128, 128);
          x.strokeStyle = x.fillStyle = "#fff";
          x.shadowColor = "#fff";
          x.shadowBlur = 5;
          x.lineWidth = 3;
          [120, 112, 80 - v * 6, 46].forEach((r, i) => {
            x.beginPath();
            x.arc(0, 0, r, 0, 6.2832);
            x.lineWidth = i == 1 ? 1.5 : 3;
            x.stroke();
          });
          const n = 5 + v;
          x.beginPath();
          for (let i = 0; i <= n; i++) {
            const a = ((i * 2) % n) / n * 6.2832 - 1.5708 + (i == n ? 0 : 0);
            x.lineTo(Math.cos(((i * 2) / n) * 6.2832 - 1.5708) * 82, Math.sin(((i * 2) / n) * 6.2832 - 1.5708) * 82);
          }
          x.closePath();
          x.stroke();
          for (let i = 0; i < 24; i++) {
            x.save();
            x.rotate((i * 6.2832) / 24);
            if (i % 2) x.fillRect(-2, -116, 4, 10 + v * 2);
            else {
              x.beginPath();
              x.moveTo(0, -118);
              x.lineTo(-6, -100);
              x.lineTo(6, -100);
              x.closePath();
              x.fill();
            }
            x.restore();
          }
          for (let i = 0; i < 8 + v * 2; i++) {
            x.save();
            x.rotate((i * 6.2832) / (8 + v * 2));
            x.strokeRect(-5, -98, 10, 10);
            x.restore();
          }
        }));
        const SPM = (c, o) => {
          const m = new T.SpriteMaterial({
            map: TG,
            color: c,
            transparent: true,
            opacity: o,
            blending: T.AdditiveBlending,
            depthWrite: false,
            fog: false
          });
          mats.push(m);
          return m;
        };
        const spr = (c, o0, o, f, tex) => {
          const mm = SPM(c, o0);
          if (tex) mm.map = tex;
          const m = new T.Sprite(mm);
          G.add(m);
          L.push({
            m,
            o,
            f: (t, mh) => f(t, mh, mm)
          });
          return m;
        };
        const MAT_ = (c, o, tex) => {
          const m = new T.MeshBasicMaterial({
            color: c,
            map: tex,
            transparent: true,
            opacity: o,
            blending: T.AdditiveBlending,
            depthWrite: false,
            side: 2,
            fog: false
          });
          mats.push(m);
          return m;
        };
        const GM = window.BLN ? blnG("gem2") : SP,
          PLN = new T.PlaneGeometry(1, 1);
        let curI = 0;
        const hue = (c, d) => {
          const q = new T.Color(c);
          const h = {};
          q.getHSL(h);
          q.setHSL((h.h + d + 1) % 1, Math.min(1, h.s * 1.1 + 0.1), Math.min(0.8, h.l * 1.05 + 0.08));
          return q.getHex();
        };
        const MODS = [
          /* 0 sayap malaikat berlapis bulu */
          function wingsM(o, k, c, g, R) {
            const u = (t) => t / R;
            for (const sd of [-1, 1]) {
              const w = grp(o, (t, m) => {
                const x = u(t),
                  op = ss(0.12, 0.5, x) * (1 - ss(0.82, 1, x));
                m.position.set(sd * 0.3, 2.0, -0.2);
                m.rotation.z = sd * (1.5 - 1.05 * op);
                m.rotation.y = sd * 0.25;
                m.scale.setScalar(0.01 + op);
              });
              for (let j = 0; j < 5 + k; j++) {
                const mt = M(j % 2 ? 0xffffff : g, 0.8, 1),
                  f = add(WGm, mt, o, null, w);
                f.scale.set(sd * (2.5 - j * 0.24), 1, 1.8);
                f.position.set(sd * 0.1, -j * 0.15, 0);
                f.rotation.z = sd * j * 0.17;
              }
            }
          },
          /* 1 halo bercincin + permata mengorbit */
          function haloM(o, k, c, g, R) {
            const u = (t) => t / R;
            for (let i = 0; i < 2; i++) {
              const mt = M(i ? 0xffffff : g, 0.85);
              add(TR, mt, o, (t, m) => {
                const x = u(t),
                  a = ss(0.05, 0.3, x) * (1 - ss(0.8, 1, x));
                m.position.y = 3.6 + 0.2 * Math.sin(t * 3 + i);
                m.rotation.set(Math.PI / 2 + 0.25 * Math.sin(t * 2 + i), t * (i ? -2 : 1.5), 0);
                m.scale.setScalar((1.1 + i * 0.55) * a + 0.001);
              });
            }
            for (let i = 0, n = 6 + k; i < n; i++) {
              const mt = M(i % 2 ? g : 0xffffff, 0.95);
              add(GM, mt, o, (t, m) => {
                const x = u(t),
                  a = (i / n) * 6.283 + t * 2.2,
                  a2 = ss(0.05, 0.3, x) * (1 - ss(0.8, 1, x));
                m.position.set(Math.cos(a) * 1.5, 3.6 + Math.sin(a * 2) * 0.2, Math.sin(a) * 1.5);
                m.scale.setScalar(0.12 * a2 + 0.001);
                m.rotation.y = t * 4;
              });
            }
            spr(g, 0.9, o, (t, m, mm) => {
              const x = u(t);
              m.position.y = 3.6;
              m.scale.setScalar(2.6 * ss(0.05, 0.3, x) * (1 - ss(0.8, 1, x)) + 0.01);
            });
          },
          /* 2 pilar cahaya melingkar yang memusat */
          function pillarsM(o, k, c, g, R) {
            const u = (t) => t / R,
              n = 8 + k;
            for (let i = 0; i < n; i++) {
              const a = (i / n) * 6.283,
                mt = M(i % 2 ? g : 0xffffff, 0.5),
                dl = i * 0.012;
              add(CY, mt, o, (t, m) => {
                const x = u(t),
                  h = 16 * ss(0.04 + dl, 0.28, x),
                  r = 3.6 - 2.5 * ss(0.4, 0.62, x);
                m.position.set(Math.cos(a + x * 2) * r, h / 2, Math.sin(a + x * 2) * r);
                m.scale.set(0.16 + 0.25 * ss(0.4, 0.6, x), h + 0.001, 0.16 + 0.25 * ss(0.4, 0.6, x));
                mt.opacity = 0.55 * (1 - ss(0.65, 0.95, x));
              });
            }
          },
          /* 3 lingkaran sihir bertekstur 2 lapis */
          function circleM(o, k, c, g, R) {
            const u = (t) => t / R,
              v = curI % 4;
            for (let i = 0; i < 2; i++) {
              const mt = MAT_(i ? 0xffffff : g, 0.85, RT[(v + i * 2) % 4]);
              add(PLN, mt, o, (t, m) => {
                const x = u(t);
                m.rotation.set(-Math.PI / 2, 0, t * (i ? -0.9 : 0.7));
                m.position.y = 0.09 + i * 0.02;
                m.scale.setScalar((6.5 + k * 0.6 - i * 1.8) * ss(0, 0.22, x) * (1 + 0.5 * ss(0.5, 0.65, x) * (1 - i)));
                mt.opacity = 0.9 * (1 - ss(0.62, 0.95, x));
              });
            }
          },
          /* 4 kristal mengorbit lalu meledak */
          function orbitM(o, k, c, g, R) {
            const u = (t) => t / R,
              n = 6 + k * 2;
            for (let i = 0; i < n; i++) {
              const a0 = (i / n) * 6.283,
                mt = M(i % 2 ? g : 0xffffff, 0.92);
              add(CRm, mt, o, (t, m) => {
                const x = u(t),
                  e = ss(0.02, 0.5, x),
                  a = a0 + t * (2 + e * 6),
                  r = 5 - 4.2 * e + 5 * ss(0.5, 0.75, x);
                m.position.set(Math.cos(a) * r, 0.5 + e * 2.2 + 2 * ss(0.5, 0.75, x), Math.sin(a) * r);
                m.rotation.set(t * 3, a, 0.8);
                m.scale.set(0.4, 1.2, 0.4);
                mt.opacity = 0.92 * ss(0, 0.08, x) * (1 - ss(0.62, 0.9, x));
              });
            }
          },
          /* 5 petir bercabang acak */
          function lightM(o, k, c, g, R) {
            const u = (t) => t / R;
            for (let b = 0; b < 3 + k; b++) {
              const a = (b / (3 + k)) * 6.283,
                st = R * (0.04 + 0.08 * b);
              for (let sgm = 0; sgm < 6; sgm++) {
                const mt = M(sgm % 2 ? 0xffffff : g, 1);
                add(BX, mt, o + st, (t, m) => {
                  const q = Math.floor(t * 16),
                    rr = Math.sin(q * 12.9 + b * 4.1 + sgm * 7.7) * 0.5,
                    on = t < 0.22 ? 1 : 0,
                    hy = 16 - sgm * 2.9;
                  m.position.set(Math.cos(a) * 2.4 + rr * 1.4, hy - 1.4, Math.sin(a) * 2.4 + Math.cos(q * 5.3 + sgm) * 0.8);
                  m.rotation.z = rr * 0.8;
                  m.scale.set(0.13, 3.1, 0.13);
                  mt.opacity = on * (0.85 + 0.15 * Math.sin(t * 90));
                });
              }
            }
          },
          /* 6 pusaran heliks yang menyatu */
          function vortexM(o, k, c, g, R) {
            const u = (t) => t / R,
              n = 36 + k * 8;
            for (let i = 0; i < n; i++) {
              const s0 = i / n,
                mt = SPM(i % 3 ? g : 0xffffff, 0.9);
              const m = new T.Sprite(mt);
              G.add(m);
              L.push({
                m,
                o,
                f: (t) => {
                  const x = u(t),
                    p = (s0 + x * 1.4) % 1,
                    r = 3.2 * (1 - ss(0.35, 0.6, x)) * (1 - p * 0.4) + 0.2,
                    a = s0 * 40 + t * 4;
                  m.position.set(Math.cos(a) * r, p * 7, Math.sin(a) * r);
                  m.scale.setScalar(0.38 * (1 - ss(0.55, 0.65, x)) + 0.001);
                  mt.opacity = 0.9 * ss(0, 0.06, x) * (1 - ss(0.5, 0.6, x));
                }
              });
            }
          },
          /* 7 hujan meteor berekor api */
          function meteorM(o, k, c, g, R) {
            const u = (t) => t / R,
              n = 4 + k;
            for (let i = 0; i < n; i++) {
              const a = (i / n) * 6.283 + 0.4,
                r = 3 + (i % 3) * 0.9,
                st = R * (0.04 + i * 0.045),
                mt = M(0xff8a2a, 0.95),
                mt2 = M(g, 0.7);
              const tl = add(CO, mt, o + st, (t, m) => {
                const e = ss(0, 0.22, t / R),
                  y = 20 * (1 - e),
                  ex = Math.cos(a) * (r + 7 * (1 - e)),
                  ez = Math.sin(a) * (r + 7 * (1 - e));
                m.position.set(ex, y + 1.5, ez);
                m.lookAt(G.position.x + Math.cos(a) * r, G.position.y, G.position.z + Math.sin(a) * r);
                m.rotateX(-Math.PI / 2);
                m.scale.set(0.7, 3.5, 0.7);
                mt.opacity = e < 1 ? 0.95 : 0;
              });
              spr(g, 0.9, o + st, (t, m, mm) => {
                const e = ss(0, 0.22, t / R);
                m.position.set(Math.cos(a) * (r + 7 * (1 - e)), 20 * (1 - e) + 1.5, Math.sin(a) * (r + 7 * (1 - e)));
                m.scale.setScalar(e < 1 ? 2.4 : 0.001);
              });
              const ri = M(0xffd080, 0.9);
              add(TR, ri, o + st + R * 0.22, (t, m) => {
                m.rotation.x = Math.PI / 2;
                m.position.set(Math.cos(a) * r, 0.15, Math.sin(a) * r);
                m.scale.setScalar(0.3 + t * 6);
                ri.opacity = 0.9 * (1 - ss(0, 0.45, t));
              });
              spr(0xffa040, 0.9, o + st + R * 0.22, (t, m, mm) => {
                m.position.set(Math.cos(a) * r, 0.8, Math.sin(a) * r);
                m.scale.setScalar(2.4 * (1 - ss(0, 0.7, t)) + 0.001);
                mm.opacity = 0.9 * (1 - ss(0, 0.7, t));
              });
            }
          },
          /* 8 roda gigi hologram bertumpuk */
          function gearM(o, k, c, g, R) {
            const u = (t) => t / R;
            for (let i = 0; i < 3 + (k > 3); i++) {
              const mt = M(i % 2 ? g : c, 0.7, 1);
              add(GEm, mt, o, (t, m) => {
                const x = u(t),
                  a = ss(0.02 + i * 0.05, 0.25, x) * (1 - ss(0.6, 0.85, x));
                m.position.y = 0.5 + i * 1.1;
                m.rotation.set(0, t * (i % 2 ? -3 : 3), 0);
                m.scale.setScalar((1.2 + (i % 2) * 0.6) * (2 + i * 0.5) * a + 0.001);
                mt.opacity = 0.7 * a;
              });
            }
          },
          /* 9 pusaran kelopak / daun */
          function petalM(o, k, c, g, R) {
            const u = (t) => t / R,
              n = 24 + k * 6;
            for (let i = 0; i < n; i++) {
              const s0 = i / n,
                mt = M([c, g, 0xffffff, hue(g, 0.08)][i % 4], 0.9, 0);
              add(WGm, mt, o, (t, m) => {
                const x = u(t),
                  p = (s0 + x * 0.9) % 1,
                  r = (2.6 + 1.2 * Math.sin(s0 * 9)) * (1 - ss(0.5, 0.75, x)) + 0.3,
                  a = s0 * 28 + t * 2.5;
                m.position.set(Math.cos(a) * r, p * 6, Math.sin(a) * r);
                m.rotation.set(t * 3 + i, a, t * 2);
                m.scale.setScalar(0.45 * ss(0, 0.1, x) * (1 - ss(0.7, 0.9, x)) + 0.001);
              });
            }
          },
          /* 10 retakan dimensi */
          function riftM(o, k, c, g, R) {
            const u = (t) => t / R;
            spr(0xffffff, 1, o, (t, m, mm) => {
              const x = u(t),
                a = ss(0.02, 0.22, x) * (1 - ss(0.5, 0.62, x));
              m.position.y = 2.3;
              m.scale.set(2.8 * a + 0.001, 5.2 * a + 0.001, 1);
              mm.color.set(g);
              mm.opacity = a;
            }, TR2);
            spr(0xffffff, 0.8, o, (t, m, mm) => {
              const x = u(t),
                a = ss(0.02, 0.22, x) * (1 - ss(0.5, 0.62, x));
              m.position.y = 2.3;
              m.scale.set(4.2 * a + 0.001, 7 * a + 0.001, 1);
              mm.opacity = 0.35 * a;
              mm.color.set(g);
            });
            for (let i = 0; i < 10 + k * 2; i++) {
              const a = (i / (10 + k * 2)) * 6.283,
                mt = M(i % 2 ? 0xffffff : g, 1);
              add(BX, mt, o, (t, m) => {
                const x = u(t),
                  a2 = ss(0.05, 0.22, x) * (1 - ss(0.5, 0.62, x)),
                  q = Math.floor(t * 14);
                m.position.set(Math.cos(a) * 1.3 * a2, 2.3 + Math.sin(a) * 2.5 * a2, 0.05 * Math.sin(q + i));
                m.rotation.z = a + 1.57 + Math.sin(q * 3 + i) * 0.6;
                m.scale.set(0.05, 0.5 + 0.4 * Math.sin(q * 5 + i), 0.05);
                mt.opacity = a2;
              });
            }
          },
          /* 11 kubah kejut + cincin debu */
          function domeM(o, k, c, g, R) {
            const u = (t) => t / R,
              mt = M(g, 0.22, 1);
            add(SP, mt, o + R * 0.45, (t, m) => {
              const e = ss(0, 0.5, t / (R * 0.5));
              m.scale.setScalar(0.5 + e * (6 + k));
              m.position.y = 0.3;
              mt.opacity = 0.35 * (1 - ss(0.1, 1, t / (R * 0.5)));
            });
            for (let i = 0; i < 3; i++) {
              const r = M(i % 2 ? 0xffffff : g, 0.85);
              add(TR, r, o + R * 0.45 + i * 0.1, (t, m) => {
                m.rotation.x = Math.PI / 2;
                m.position.y = 0.2 + i * 0.3;
                m.scale.setScalar(0.5 + t * (7 + i * 3 + k));
                r.opacity = 0.85 * (1 - ss(0, 0.7, t));
              });
            }
            for (let i = 0; i < 20; i++) {
              const a = (i / 20) * 6.283 + rnd(-0.1, 0.1),
                sp = rnd(3, 6);
              spr(0xc8b898, 0.5, o + R * 0.45, (t, m, mm) => {
                m.position.set(Math.cos(a) * sp * t, 0.5 + t * 0.8, Math.sin(a) * sp * t);
                m.scale.setScalar(1.2 + t * 2);
                mm.opacity = 0.45 * (1 - ss(0, 0.9, t));
              });
            }
          },
          /* 12 tirai aurora */
          function auroraM(o, k, c, g, R) {
            const u = (t) => t / R;
            for (let i = 0; i < 3; i++) {
              const mt = MAT_(i ? hue(g, 0.15) : g, 0.5, TV);
              add(CY, mt, o, (t, m) => {
                const x = u(t),
                  a = ss(0.02, 0.25, x) * (1 - ss(0.65, 0.95, x));
                m.rotation.y = t * (0.6 + i * 0.3);
                m.position.y = 5;
                m.scale.set((3.2 + i * 0.9) * (1 - ss(0.45, 0.65, x) * 0.7), 10 * a + 0.001, 3.2 + i * 0.9);
                mt.opacity = 0.55 * a;
              });
            }
          },
          /* 13 ledakan bintang + kilau silang */
          function starM(o, k, c, g, R) {
            const u = (t) => t / R;
            spr(0xffffff, 1, o + R * 0.5, (t, m, mm) => {
              const e = ss(0, 0.25, t / R) * (1 - ss(0.25, 0.8, t / R));
              m.position.y = 1.5;
              m.scale.setScalar(7 * e + 0.001);
              mm.opacity = 0.7 * e;
              mm.color.set(g);
            }, TF);
            for (let i = 0, n = 26 + k * 6; i < n; i++) {
              const a = rnd(0, 6.283),
                v = rnd(2.5, 7),
                vy = rnd(-1, 4),
                dl = rnd(0, 0.08);
              spr([0xffffff, g, hue(g, 0.12)][i % 3], 0.95, o + R * 0.5 + dl, (t, m, mm) => {
                m.position.set(Math.cos(a) * v * t, 1.5 + vy * t - 1.5 * t * t, Math.sin(a) * v * t);
                m.scale.setScalar(0.5 * (1 - ss(0.2, 1, t / 1.6)) + 0.001);
                mm.opacity = 0.95 * (1 - ss(0.4, 1.4, t));
              }, TF);
            }
          },
        ];
        /* turun dari langit: awan emas, kolom cahaya menjulur, bola roh meluncur lalu robot muncul (gaya video malaikat) */
        function skyM(o, k, c, g, R) {
          const u = (t) => t / R,
            gold = 0xffe3a0;
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * 6.283 + 0.3,
              rr = 1.2 + (i % 3) * 0.7,
              sz = 2.6 + (i % 4) * 0.5;
            spr(i % 2 ? gold : 0xfff6dc, 0.0, o, (t, m, mm) => {
              const x = u(t),
                e = ss(0, 0.2, x) * (1 - ss(0.62, 0.9, x));
              m.position.set(Math.cos(a + x * 0.8) * rr, 9.6 + Math.sin(i * 2) * 0.35 + 0.5 * (1 - e), Math.sin(a + x * 0.8) * rr);
              m.scale.setScalar(sz * e + 0.001);
              mm.opacity = 0.85 * e;
            });
          }
          for (let i = 0; i < 2; i++) {
            const mt = MAT_(i ? 0xffffff : g, 0.6, TV);
            add(CY, mt, o, (t, m) => {
              const x = u(t),
                h = 10 * ss(0.04, 0.3, x),
                a = 1 - ss(0.52, 0.82, x);
              m.rotation.y = t * (0.5 + i * 0.4);
              m.scale.set((1.0 + i * 0.7) * (1 + 0.3 * ss(0.3, 0.5, x)), h + 0.001, 1.0 + i * 0.7);
              m.position.y = 10 - h / 2;
              mt.opacity = 0.7 * a * (i ? 0.7 : 1);
            });
          }
          spr(0xffffff, 0.0, o, (t, m, mm) => {
            const x = u(t),
              p = ss(0.1, 0.5, x),
              a = ss(0.08, 0.2, x) * (1 - ss(0.5, 0.58, x));
            m.position.set(0, 10 - 8.7 * p * p, 0);
            m.scale.setScalar((1.6 + 1.2 * p) * a + 0.001);
            mm.opacity = a;
          });
          for (let i = 0; i < 16; i++) {
            const a = rnd(0, 6.283),
              r = rnd(0.3, 1.1),
              dl = rnd(0.08, 0.4),
              sp = rnd(0.6, 1.2);
            spr(i % 3 ? g : 0xffffff, 0.0, o, (t, m, mm) => {
              const x = u(t),
                q = Math.min(1, Math.max(0, (x - dl) / 0.4));
              m.position.set(Math.cos(a + x * 3) * r, 10 - 9.5 * q * sp, Math.sin(a + x * 3) * r);
              m.scale.setScalar(0.28 * Math.sin(q * 3.14) + 0.001);
              mm.opacity = Math.sin(q * 3.14);
            });
          }
        }
        const picks = (i) => {
          const a = (i * 3 + 1) % 14;
          let b = (i * 5 + 7 + (i >> 3)) % 14;
          if (b == a) b = (b + 1) % 14;
          let d = (i * 9 + 4 + (i >> 2)) % 14;
          while (d == a || d == b) d = (d + 1) % 14;
          return [a, b, d];
        };
        window.arPicks = (i) => sty(i) + ":" + picks(i).join(",");
        const PL = new T.PointLight(0xffffff, 0, 24, 2);
        sc.add(PL);
        /* ---- kematian per skin: 4 jenis tambahan dipilih dari indeks skin ---- */
        function dieY(o, k, s, c, g, D) {
          const u = (t) => t / D,
            v = curI % 4;
          if (v == 0) {
            spr(g, 0.9, o + D * 0.35, (t, m, mm) => {
              const e = ss(0, 0.4, t / D);
              m.position.y = 1.2;
              m.scale.setScalar((2.4 * (1 - e) + 0.3) * (1 + 3 * ss(0.4, 0.5, t / D)) + 0.001);
              mm.opacity = 0.9 * (1 - ss(0.4, 0.9, t / D));
            });
          } else if (v == 1) {
            for (let i = 0; i < 8; i++) {
              const a = (i / 8) * 6.283;
              spr(i % 2 ? 0xffffff : g, 0.9, o + D * 0.3, (t, m, mm) => {
                const e = t / (D * 0.7);
                m.position.set(Math.cos(a + e * 4) * (0.5 + e * 0.8), 1 + e * 5, Math.sin(a + e * 4) * (0.5 + e * 0.8));
                m.scale.setScalar(0.7 * (1 - ss(0.5, 1, e)) + 0.001);
                mm.opacity = 0.9 * (1 - ss(0.6, 1, e));
              });
            }
          } else if (v == 2) {
            for (let i = 0; i < 9 + k * 2; i++) {
              const a = rnd(0, 6.283),
                vx = rnd(1, 3.5),
                vy = rnd(1, 4),
                mt = M(i % 2 ? c : g, 0.95, 0),
                rx = rnd(-3, 3);
              add(GM, mt, o + D * 0.3, (t, m) => {
                m.position.set(Math.cos(a) * vx * t, 1.2 + vy * t - 3 * t * t, Math.sin(a) * vx * t);
                m.rotation.set(rx * t, rx * t * 0.7, 0);
                m.scale.set(0.3, 0.45, 0.3);
                mt.opacity = 0.95 * (1 - ss(0.6, 1, t / (D * 0.7)));
              });
              spr(g, 0.5, o + D * 0.3, (t, m, mm) => {
                m.position.set(Math.cos(a) * vx * t, 1.2 + vy * t - 3 * t * t, Math.sin(a) * vx * t);
                m.scale.setScalar(0.8);
                mm.opacity = 0.5 * (1 - ss(0.4, 1, t / (D * 0.7)));
              });
            }
          } else {
            for (let i = 0; i < 14; i++) {
              const a = rnd(0, 6.283),
                r = rnd(0.2, 1.4);
              spr(0x80808a, 0.4, o + D * 0.3, (t, m, mm) => {
                m.position.set(Math.cos(a) * r, 0.6 + t * 1.2, Math.sin(a) * r);
                m.scale.setScalar(1 + t * 2);
                mm.opacity = 0.4 * (1 - ss(0, 1.2, t));
              });
            }
          }
        }

        function die(o, k, s, c, g, D) {
          die0(o, k, s, c, g, D);
          dieX(o, k, s, c, g, D);
          dieY(o, k, s, c, g, D);
        }

        function rev(o, k, s, c, g, R) {
          rev0(o, k, s, c, g, R);
          if (NEWREV[s]) NEWREV[s](o, k, c, g, R);
          const g2 = hue(g, 0.04 * ((curI * 7) % 5));
          skyM(o, k, c, g, R);
          for (const mi of picks(curI)) MODS[mi](o, k, curI % 2 ? c : g2, curI % 3 ? g : g2, R);
          /* inti cahaya + kilau bintang saat bangkit */
          spr(g, 0.8, o, (t, m, mm) => {
            const x = t / R,
              a = ss(0, 0.4, x) * (1 - ss(0.5, 0.56, x));
            m.position.y = 1.3;
            m.scale.setScalar(1.6 * a + 0.001);
            mm.opacity = 0.35 * a;
          });
          spr(0xffffff, 1, o + R * 0.5, (t, m, mm) => {
            const e = ss(0, 0.12, t / R) * (1 - ss(0.1, 0.55, t / R));
            m.position.y = 1.4;
            m.scale.setScalar(5.5 * e + 0.001);
            mm.opacity = 0.7 * e;
            mm.color.set(g);
          }, TF);
        }
        /* ---- kamera sinematik: orbit saat mati, tarik mundur saat muncul ---- */
        function camTick(r, dt) {
          if (!r.cam || !window.arCam || !r.b) return;
          const b = r.b,
            D = r.D || 0,
            R = r.R || 0,
            tt = r.tt;
          let y = b.y,
            d = b.d,
            p = b.p;
          if (D && tt < D) {
            const x = ss(0, 1, tt / D);
            y = b.y + 1.2 * x;
            d = Math.max(5, b.d * (1 - 0.45 * x));
            p = b.p * (1 - 0.35 * x);
          } else if (R) {
            const x = ss(0, 1, (tt - D) / (R * 1.05)),
              y0 = D ? b.y + 1.2 : b.y + 2.6,
              d0 = D ? Math.max(5, b.d * 0.55) : Math.min(b.d, 6.5),
              p0 = D ? b.p * 0.65 : 0.3;
            y = y0 + (b.y - y0) * x;
            d = d0 + (b.d - d0) * x;
            p = p0 + (b.p - p0) * x;
          }
          arCam.set(y, d, p);
        }

        function camSave(r) {
          if (r.cam && window.arCam) r.b = arCam.get();
        }

        function camEnd(r) {
          if (r && r.cam && r.b && window.arCam) arCam.end(r.b);
        }

        function clean() {
          camEnd(run);
          if (run && run.tgt) {
            run.tgt.visible = true;
            run.tgt.position.set(0, 0, 0);
          }
          if (G) {
            if (G.parent) G.parent.remove(G);
            mats.forEach((m) => m.dispose());
          }
          G = null;
          L = [];
          mats = [];
          run = null;
          window.ARCUT = null;
          ov.style.display = "none";
        }

        function start(r) {
          clean();
          G = new T.Group();
          G.position.set(P.x, LOBBY ? (typeof GY == "number" ? GY : 0) : gH(P.x, P.z), P.z);
          (r.host || sc).add(G);
          if (r.host) G.position.set(0, 0, 0);
          run = Object.assign({
            tt: 0,
            did: 0,
            shown: 0,
            rv: 0
          }, r);
          if (run.i == null) run.i = S.eq;
          curI = run.i;
          camSave(run);
          if (r.D) die(r.dly || 0, r.k, r.s, r.c, r.g, Math.max(0.8, r.D - (r.dly || 0)));
          if (r.R) rev(r.D || 0, r.k, r.s, r.c, r.g, r.R);
          if (r.bars) {
            ov.style.display = "block";
            ov.style.setProperty("--ac", r.g);
            tx.style.opacity = 0;
          }
          const S0 = SK[S.eq];
          run.nm = S0.n;
        }

        function reveal() {
          const r = run,
            k = r.k;
          if (r.show)(r.tgt || P.g).visible = true;
          if (r.live) {
            P.g.visible = true;
            P.hp = Math.min(P.mhp, Math.max(1, P.mhp * (0.4 + 0.12 * k)));
            P.inv = 2.5 + k * 0.3;
            try {
              en.forEach((e) => {
                if (!e.dead && Math.hypot(e.x - P.x, e.z - P.z) < 7 + k * 2) dmg(e, 25 * k, 12);
              });
            } catch (e_) {}
          }
          burst(P.x, 0.4, P.z, r.g, 18 + k * 8);
          burst(P.x, 0.4, P.z, 0xffffff, 8 + k * 3);
          try {
            shake = Math.max(shake, 0.4 + k * 0.1);
          } catch (e_) {}
          for (let i = 0; i < 3 + k; i++) {
            const f = 392 * Math.pow(1.26, i);
            setTimeout(() => {
              try {
                tn(f, 0.3, "triangle", 0.06, f * 1.01);
              } catch (e_) {}
            }, i * 90);
          }
        }

        function loop(now) {
          requestAnimationFrame(loop);
          const dt = Math.min(0.05, (now - (loop.t || now)) / 1000);
          loop.t = now;
          try {
            if (typeof LOBBY !== "undefined" && LOBBY && !(run && run.lobby)) {
              used = 0;
              if (run) {
                if ((run.live || run.show) && P.g) P.g.visible = true;
                clean();
              }
              return;
            }
            if (run && run.lobby && typeof LOBBY !== "undefined" && !LOBBY) {
              if (P.g) P.g.visible = true;
              clean();
              return;
            }
            if (!run) return;
            const r = run,
              tot = (r.D || 0) + (r.R || 0) + 0.3;
            r.tt += dt;
            window.ARCUT = r;
            if (r.follow && !r.host) G.position.set(P.x, LOBBY ? (typeof GY == "number" ? GY : 0) : gH(P.x, P.z), P.z);
            camTick(r, dt);
            const PG = r.tgt || P.g;
            if (r.dly && !r.gone) {
              const tq = r.tt / r.dly;
              if (tq < 1) {
                if (PG) {
                  PG.visible = Math.floor(r.tt * 28) % 2 == 0 || tq < 0.25;
                  PG.position.x += (Math.random() - 0.5) * 0.12 * tq;
                  PG.position.z += (Math.random() - 0.5) * 0.12 * tq;
                }
                try {
                  shake = Math.max(shake, 0.15 + tq * 0.45);
                } catch (e_) {}
                if (!r.pf && tq > 0.4) {
                  r.pf = 1;
                  try {
                    snd("hurt");
                  } catch (e_) {}
                }
              } else {
                r.gone = 1;
                if (PG) PG.visible = false;
                try {
                  snd("die");
                  burst(P.x, 1.2, P.z, "#ff4d5e", 30);
                  burst(P.x, 1.2, P.z, 0xffffff, 12);
                  shake = 0.9;
                } catch (e_) {}
                if (r.bars) {
                  tx.innerHTML = "ROBOT HANCUR<small>" + r.nm + " · " + NM[r.s] + "</small>";
                  r.shown = 1;
                }
              }
            }
            for (const e of L) {
              const t = r.tt - e.o;
              e.m.visible = t >= 0;
              if (t >= 0 && e.f) e.f(t, e.m);
            }
            if (r.R && !r.did && r.tt >= (r.D || 0) + r.R * 0.5) {
              r.did = 1;
              reveal();
              if (r.bars) {
                tx.innerHTML = (r.title || "BANGKIT!") + "<small>" + r.nm + " · " + NM[r.s] + "</small>";
                r.shown = 2;
              }
            }
            if (r.live && r.did && r.tt >= (r.D || 0) + r.R * 0.8 && st === "dead") st = "play";
            if (r.bars) {
              const x = r.tt / tot,
                k = ss(0, 0.08, x) * (1 - ss(0.9, 1, x)),
                tr = (r.D || 0) + (r.R || 0) * 0.5;
              bt.style.height = bb.style.height = 10 * k + "vh";
              if (r.D && !r.shown && r.tt > 0.15) {
                tx.innerHTML = "ROBOT HANCUR";
                r.shown = 1;
              }
              const ta = r.shown == 2 ? ss(tr, tr + 0.2, r.tt) * (1 - ss(tot - 0.7, tot - 0.1, r.tt)) : ss(0.15, 0.5, r.tt) * (1 - ss((r.D || 1) - 0.3, r.D || 1, r.tt));
              tx.style.opacity = ta;
              tx.style.transform = "scale(" + (1 + (1 - Math.min(1, ta)) * 0.35) + ")";
              fl.style.opacity = r.R ? (r.tt < tr ? ss(tr - 0.3, tr, r.tt) * 0.9 : Math.max(0, 1 - (r.tt - tr) * 2.2) * 0.9) : 0;
            }
            if (r.tt >= tot) {
              if (r.live && st === "dead") st = "play";
              if (r.show && P.g) P.g.visible = true;
              clean();
            }
          } catch (err) {
            if (!window.__cte) {
              window.__cte = 1;
              console.error("cutscene", err);
            }
            clean();
          }
        }
        requestAnimationFrame(loop);
        /* dipakai preview skin: jalankan animasi mati / bangkit pada model di scene preview */
        window.arPvStop = () => {
          try {
            if (run && run.tgt) clean();
          } catch (e) {}
        };
        window.arPv = (host, tgt, mode, i) => {
          try {
            const sk = SK[i],
              k = tierOf(sk.p),
              s = sty(i);
            clean();
            tgt.position.set(0, 0, 0);
            if (mode == "die") start({
              host,
              tgt,
              lobby: 1,
              i,
              k,
              s,
              c: sk.c,
              g: sk.g,
              D: 2.3 + 0.2 * k,
              dly: 0.75
            });
            else {
              tgt.visible = false;
              start({
                host,
                tgt,
                lobby: 1,
                show: 1,
                i,
                k,
                s,
                c: sk.c,
                g: sk.g,
                R: 2.2 + 0.2 * k
              });
            }
            return true;
          } catch (e) {
            tgt.visible = true;
            return false;
          }
        };
        /* mati: pertama kali bangkit (1x per permainan), setelah itu mati sungguhan dengan cutscene */
        window.arDeath = () => {
          try {
            if (typeof LOBBY !== "undefined" && LOBBY) return false;
            const sk = SK[S.eq],
              k = tierOf(sk.p),
              s = sty(S.eq),
              rv = !used;
            used = 1;
            const D = (rv ? 1.9 + 0.12 * k : 2.3 + 0.2 * k);
            start({
              k,
              s,
              c: sk.c,
              g: sk.g,
              D,
              dly: 0.75,
              R: rv ? 1.8 + 0.35 * k : 0,
              bars: 1,
              live: rv,
              cam: 1
            });
            st = "dead";
            GR = 0;
            if (rv) return true;
            bn("Robot hancur", "Koin tetap tersimpan");
            sv();
            later(openMenu, Math.max(3400, D * 1000 + 900));
            return true;
          } catch (e) {
            return false;
          }
        };
        /* masuk lobi: robot muncul dramatis dengan kamera sinematik */
        window.arLobby = () => {
          try {
            const sk = SK[S.eq],
              k = tierOf(sk.p);
            if (P.g) P.g.visible = false;
            start({
              k,
              s: sty(S.eq),
              c: sk.c,
              g: sk.g,
              R: 2.6 + 0.2 * k,
              bars: 1,
              follow: 1,
              cam: 1,
              lobby: 1,
              show: 1,
              title: "SELAMAT DATANG"
            });
            try {
              snd("blink");
            } catch (e_) {}
          } catch (e) {
            if (P.g) P.g.visible = true;
          }
        };
        /* mulai lantai: kemunculan ringan bergaya skin */
        window.arRise = (force) => {
          try {
            if (!force) return; /* animasi kebangkitan hanya untuk bangkit sungguhan, bukan awal lantai/portal */
            if (run) return;
            const sk = SK[S.eq],
              k = tierOf(sk.p);
            start({
              k,
              s: sty(S.eq),
              c: sk.c,
              g: sk.g,
              R: 1.5 + 0.15 * k,
              follow: 1,
              cam: 1
            });
          } catch (e) {}
        };
      })();
    