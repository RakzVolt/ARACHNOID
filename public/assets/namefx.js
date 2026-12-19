/* =====================================================================
   ARACHNOID - efek nama pemain per skin (60 skin, 17 keluarga animasi)
   dipakai di: HUD, peringkat, obrolan, daftar tim, dan label 3D pemain lain.
   ===================================================================== */
(function () {
  "use strict";
  if (window.ARN) return;
  const ARN = (window.ARN = {});
  const TAU = Math.PI * 2;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const hex2 = (h) => { h = String(h).replace("#", ""); if (h.length == 3) h = h.replace(/(.)/g, "$1$1"); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const mixc = (a, b, k) => { const x = hex2(a), y = hex2(b); return "#" + [0, 1, 2].map((i) => Math.round(x[i] + (y[i] - x[i]) * k).toString(16).padStart(2, "0")).join(""); };
  const light = (c, k) => mixc(c, "#ffffff", k);

  /* skin -> keluarga animasi; warna: p = palet, g = warna cahaya */
  const FAM = {
    Scrapper: "chain", Copperline: "neon", Rustfang: "fire", Steelweave: "chain", Cobalt: "wave", Verdant: "toxic", Obsidian: "glitch", Crimson: "fire", Cryo: "ice", Toxin: "toxic", Solar: "gold", Magma: "fire", Voltra: "storm", Phantom: "ghost", Titan: "gold", Aurum: "gold", Plasma: "rgb", Eclipse: "eclipse", Hydra: "wave", Omega: "neon",
    Ember: "fire", Glacier: "ice", Mossback: "toxic", Sandstorm: "wave", Amethyst: "gem", Neon: "rgb", Coral: "wave", Ivory: "gold", Midnight: "ink", Rosegold: "gold", Tundra: "ice", Thunder: "storm", Jade: "gem", Onyx: "glitch", Ruby: "gem", Sapphire: "gem", Emerald: "gem", Citrine: "gold", Quartz: "gem", Void: "glitch",
    Blaze: "fire", Frostbite: "ice", Venom: "toxic", Zenith: "neon", Nebula: "rgb", Apex: "neon", Pharaoh: "gold", Wraith: "ghost", Netherlord: "fire",
    Jester: "bounce", Joker: "glitch", Badut: "bounce", Celestial: "gold", Lotus: "lotus", Chronos: "chrono", Unbound: "chain", Unwritten: "ink", Valkyrie: "ice", Reaper: "ghost", Tempest: "storm",
  };
  const PAL = {
    Jester: ["#ffcf3d", "#a05aff", "#3ad8d0", "#ff5a9a"], Badut: ["#ff3a5a", "#ffe23a", "#3ad0ff", "#7aff5a", "#ff7ad8"], Joker: ["#7dff3a", "#b060ff", "#ffffff"], Celestial: ["#ffb020", "#fff2c0", "#ffd35a"], Lotus: ["#ff4fc8", "#ffd0f4", "#ff9ae6"], Chronos: ["#b46aff", "#ffd070", "#ffffff"],
    Unbound: ["#9aa6b8", "#ffffff", "#cfe0ff"], Unwritten: ["#ffffff", "#9aa0b0", "#ffffff"], Valkyrie: ["#6ad0ff", "#ffffff", "#ffe6a0"], Reaper: ["#55ffb0", "#b8ffe0", "#22cc88"], Tempest: ["#9fe8ff", "#ffffff", "#4a80ff"], Eclipse: ["#ff5a10", "#ffc060", "#ffffff"],
    Neon: ["#ff2ee6", "#00f5ff", "#ffffff"], Plasma: ["#3dffd8", "#7a5cff", "#ffffff"], Nebula: ["#ff6ad8", "#7a3aff", "#6ad8ff"],
  };
  const cache = {};
  function spec(sk) {
    sk = sk | 0; if (cache[sk]) return cache[sk];
    const s = (typeof SK != "undefined" && SK[sk]) || { n: "Scrapper", g: "#9fd3ff", c: "#6b7785" }, fam = FAM[s.n] || "pulse";
    let p = PAL[s.n];
    if (!p) { const g = s.g || "#9fd3ff", c = s.c || "#556"; p = [g, light(g, 0.55), mixc(g, c, 0.45)]; if (fam == "gold" || fam == "chain" || fam == "ice") p = [mixc(g, "#000000", 0.18), light(g, 0.7), g]; }
    return (cache[sk] = { fam, p, g: p[0], sp: 2.2 + ((sk * 37) % 17) / 10, n: s.n });
  }
  ARN.spec = spec;
  const pal = (p, u) => { u = ((u % 1) + 1) % 1; const n = p.length, f = u * n, i = Math.floor(f), k = f - i; return mixc(p[i % n], p[(i + 1) % n], k * k * (3 - 2 * k)); };

  /* ---------------- CSS (HTML) ---------------- */
  const CSS = `
.arn{display:inline-block;position:relative;white-space:nowrap;font-weight:inherit;vertical-align:baseline}
.arn i{font-style:normal;display:inline-block;white-space:pre}
.arn-g{background-image:var(--g);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent!important;animation:arn-flow var(--sp,3s) linear infinite;filter:drop-shadow(0 0 3px var(--c1))}
@keyframes arn-flow{to{background-position:300% 0}}
.arn-shine::after{content:attr(data-t);position:absolute;left:0;top:0;white-space:nowrap;background:linear-gradient(100deg,transparent 35%,rgba(255,255,255,.95) 50%,transparent 65%);background-size:260% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:arn-sh 2.4s ease-in-out infinite;pointer-events:none}
@keyframes arn-sh{0%{background-position:160% 0}60%,100%{background-position:-60% 0}}
.arn-fire{animation:arn-fl .9s ease-in-out infinite alternate}
@keyframes arn-fl{0%{filter:drop-shadow(0 -1px 3px var(--c1)) brightness(1)}50%{filter:drop-shadow(0 -3px 6px var(--c1)) brightness(1.25)}100%{filter:drop-shadow(0 -2px 4px var(--c1)) brightness(.95)}}
.arn-neon{color:#fff!important;text-shadow:0 0 4px #fff,0 0 8px var(--c1),0 0 16px var(--c1),0 0 28px var(--c1);animation:arn-nf 3.2s infinite}
@keyframes arn-nf{0%,18%,22%,62%,64%,100%{opacity:1}20%,63%{opacity:.55}}
.arn-glitch{color:var(--c0)!important}
.arn-glitch::before,.arn-glitch::after{content:attr(data-t);position:absolute;left:0;top:0;white-space:nowrap;mix-blend-mode:screen}
.arn-glitch::before,.arn-glitch::after{opacity:0}
.arn-glitch::before{color:var(--c1);animation:arn-g1 2.6s steps(1) infinite}.arn-glitch::after{color:var(--c2);animation:arn-g2 2.6s steps(1) infinite}
@keyframes arn-g1{0%,86%,100%{opacity:0;transform:none}88%{opacity:1;transform:translate(-2px,1px);clip-path:inset(10% 0 55% 0)}92%{opacity:1;transform:translate(2px,-1px);clip-path:inset(60% 0 8% 0)}96%{opacity:1;transform:translate(-1px,0);clip-path:inset(30% 0 30% 0)}}
@keyframes arn-g2{0%,84%,100%{opacity:0;transform:none}90%{opacity:1;transform:translate(2px,1px);clip-path:inset(50% 0 20% 0)}94%{opacity:1;transform:translate(-2px,-1px);clip-path:inset(5% 0 70% 0)}}
.arn-ghost i{color:var(--c0);animation:arn-gh 3s ease-in-out infinite;animation-delay:calc(var(--i)*.14s);text-shadow:0 0 6px var(--c0)}
@keyframes arn-gh{0%,100%{opacity:1;transform:translateY(0);filter:blur(0)}50%{opacity:.35;transform:translateY(-3px);filter:blur(1px)}}
.arn-wave i{background-image:var(--g);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:arn-wv 1.5s ease-in-out infinite,arn-flow 4s linear infinite;animation-delay:calc(var(--i)*.1s),0s}
@keyframes arn-wv{50%{transform:translateY(-4px)}}
.arn-bounce i{color:var(--c);animation:arn-bn .9s ease-in-out infinite;animation-delay:calc(var(--i)*.09s);text-shadow:0 2px 0 rgba(0,0,0,.4)}
@keyframes arn-bn{0%,100%{transform:translateY(0) scale(1)}35%{transform:translateY(-6px) scale(1.15) rotate(-5deg)}70%{transform:translateY(0) scale(.95) rotate(4deg)}}
.arn-ink i{color:var(--c0);animation:arn-ik 4s ease-in-out infinite;animation-delay:calc(var(--i)*.22s);text-shadow:0 0 5px var(--c1)}
@keyframes arn-ik{0%{opacity:0;transform:translateY(3px)}12%,70%{opacity:1;transform:none}85%,100%{opacity:0;filter:blur(2px)}}
.arn-eclipse{color:#050505!important;-webkit-text-stroke:1px var(--c2);text-shadow:0 0 5px var(--c0),0 0 14px var(--c1);animation:arn-ec 2.6s ease-in-out infinite}
@keyframes arn-ec{50%{text-shadow:0 0 9px var(--c0),0 0 24px var(--c1),0 0 34px var(--c0)}}
.arn-storm{color:var(--c2)!important;text-shadow:0 0 6px var(--c0);animation:arn-st 2.8s infinite}
@keyframes arn-st{0%,90%,100%{filter:brightness(1)}91%{filter:brightness(3) drop-shadow(0 0 8px #fff)}93%{filter:brightness(1)}95%{filter:brightness(2.4) drop-shadow(0 0 10px var(--c0))}}
.arn-chrono i{background-image:var(--g);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:arn-ct 2s steps(8) infinite,arn-flow 3s linear infinite;animation-delay:calc(var(--i)*.12s),0s;filter:drop-shadow(0 0 3px var(--c0))}
@keyframes arn-ct{0%,100%{transform:rotate(0)}50%{transform:rotate(0)}25%{transform:translateY(-2px) rotate(-4deg)}75%{transform:translateY(1px) rotate(4deg)}}
.arn-gem::after{content:"✦";position:absolute;right:-.7em;top:-.35em;font-size:.7em;color:#fff;text-shadow:0 0 6px var(--c0);animation:arn-tw 1.6s ease-in-out infinite}
@keyframes arn-tw{0%,100%{transform:scale(.2) rotate(0);opacity:0}50%{transform:scale(1) rotate(90deg);opacity:1}}
.arn-lotus::before{content:"❀";position:absolute;left:-.9em;top:0;color:var(--c0);font-size:.8em;animation:arn-lt 2.8s ease-in-out infinite;text-shadow:0 0 6px var(--c0)}
@keyframes arn-lt{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-3px) rotate(40deg)}}
.arn-pulse{color:var(--c0)!important;animation:arn-pl 2s ease-in-out infinite}
@keyframes arn-pl{50%{text-shadow:0 0 10px var(--c0),0 0 18px var(--c0)}}
`;
  let cssDone = 0;
  function css() { if (cssDone) return; cssDone = 1; const s = document.createElement("style"); s.id = "arn-css"; s.textContent = CSS; document.head.appendChild(s); }
  const PER = { wave: 1, bounce: 1, ghost: 1, ink: 1, chrono: 1 }, GRAD = { chain: 1, ice: 1, gold: 1, gem: 1, rgb: 1, lotus: 1, toxic: 1, fire: 1 }, SHINE = { chain: 1, ice: 1, gold: 1, gem: 1 };
  /* HTML nama berefek untuk skin sk */
  ARN.html = function (name, sk) {
    css(); name = String(name == null ? "" : name);
    if (sk == null || sk < 0 || isNaN(sk)) return esc(name);
    const sp = spec(sk), p = sp.p, fam = sp.fam;
    let g = "linear-gradient(90deg," + [].concat(p, p[0]).join(",") + ")";
    if (fam == "rgb") g = "linear-gradient(90deg,#ff3b5c,#ffd23f,#2fd07a,#27b4ff,#9b5de5,#ff3b5c)";
    if (fam == "fire") g = "linear-gradient(0deg," + p[0] + "," + p[1] + "," + p[2] + ")";
    const st = "--g:" + g + ";--c0:" + p[0] + ";--c1:" + (p[1] || p[0]) + ";--c2:" + (p[2] || "#fff") + ";--sp:" + sp.sp.toFixed(1) + "s";
    const cls = "arn arn-" + fam + (GRAD[fam] && fam != "fire" ? " arn-g" : fam == "fire" ? " arn-g" : "") + (SHINE[fam] ? " arn-shine" : "");
    let inner = esc(name);
    if (PER[fam]) inner = [...name].map((ch, i) => '<i style="--i:' + i + ";--c:" + p[i % p.length] + '">' + esc(ch) + "</i>").join("");
    return '<span class="' + cls + '" data-t="' + esc(name) + '" style="' + st + '">' + inner + "</span>";
  };
  ARN.paint = function (node, name, sk) { if (!node) return; const key = name + "|" + sk; if (node.dataset.arn == key) return; node.dataset.arn = key; node.innerHTML = ARN.html(name, sk); };

  /* ---------------- kanvas (label 3D) ---------------- */
  function drawName(x, text, cx, cy, sp, t, font) {
    const fam = sp.fam, p = sp.p, ch = [...text]; x.font = font; x.textAlign = "left"; x.textBaseline = "middle";
    const ws = ch.map((c) => x.measureText(c).width), W = ws.reduce((a, b) => a + b, 0); let px = cx - W / 2;
    const n = ch.length, speed = 0.18 + 0.05 * sp.sp;
    for (let i = 0; i < n; i++) {
      const u = i / Math.max(1, n - 1); let col = pal(p, u * 0.8 - t * speed), y = cy, a = 1, sc = 1, glow = 6, gc = p[0];
      if (fam == "rgb") col = "hsl(" + ((u * 300 - t * 90) % 360) + ",95%,62%)";
      else if (fam == "fire") { col = pal([p[2], p[0], p[1], p[0]], (1 - Math.abs(Math.sin(t * 3 + i))) * 0.6 + 0.2); y -= Math.abs(Math.sin(t * 6 + i * 1.3)) * 2; glow = 8 + 4 * Math.sin(t * 9 + i); }
      else if (fam == "wave") y += Math.sin(t * 4 + i * 0.7) * 4;
      else if (fam == "bounce") { col = p[i % p.length]; const q = Math.max(0, Math.sin(t * 6 + i * 0.6)); y -= q * 5; sc = 1 + q * 0.18; }
      else if (fam == "ghost") { a = 0.65 + 0.35 * Math.sin(t * 2.4 + i * 0.8); y += Math.sin(t * 2 + i) * 2; col = p[0]; }
      else if (fam == "ink") { const q = (t * 0.5 + i * -0.09) % 1; a = q < 0.1 ? q / 0.1 : q < 0.7 ? 1 : Math.max(0, 1 - (q - 0.7) / 0.2); col = p[0]; }
      else if (fam == "chrono") { y += (((Math.floor(t * 4 + i) % 3) - 1) * 1.5); }
      else if (fam == "neon") { col = "#ffffff"; gc = p[0]; glow = 12 + 6 * Math.sin(t * 5); a = (Math.sin(t * 1.7) > 0.95 ? 0.55 : 1); }
      else if (fam == "eclipse") { col = "#060606"; glow = 12 + 6 * Math.sin(t * 2.4); }
      else if (fam == "storm") { const f = Math.sin(t * 2.2) > 0.96 || Math.sin(t * 5.1) > 0.985; col = f ? "#ffffff" : p[2]; glow = f ? 18 : 6; }
      else if (fam == "glitch") { col = p[0]; }
      if (SHINE[fam]) { const sw = (t * 0.55) % 1.6 - 0.3, d = Math.abs(u - sw); if (d < 0.12) col = mixc(col.startsWith("#") ? col : "#ffffff", "#ffffff", 1 - d / 0.12); }
      x.save(); x.globalAlpha = a; x.translate(px + ws[i] / 2, y); x.scale(sc, sc);
      x.shadowColor = gc; x.shadowBlur = glow;
      if (fam == "glitch") { const j = Math.sin(t * 17) > 0.8 ? 2.5 : 0.8; x.fillStyle = p[1]; x.fillText(ch[i], -ws[i] / 2 - j, 0 - 1); x.fillStyle = p[2] || "#fff"; x.fillText(ch[i], -ws[i] / 2 + j, 1); }
      if (fam == "eclipse") { x.lineWidth = 3; x.strokeStyle = p[2]; x.strokeText(ch[i], -ws[i] / 2, 0); }
      x.fillStyle = col; x.fillText(ch[i], -ws[i] / 2, 0); x.restore(); px += ws[i];
    }
    if (fam == "gem" || fam == "gold" || fam == "rgb" || fam == "lotus") { /* kilau bintang kecil */
      x.save(); x.fillStyle = "#fff"; x.shadowColor = p[0]; x.shadowBlur = 8;
      for (let k = 0; k < 2; k++) { const ph = (t * 0.9 + k * 0.5) % 1, sx = cx - W / 2 + ((k * 0.61 + Math.floor(t * 0.9 + k * 0.5) * 0.37) % 1) * W, sy = cy - 14 + k * 20, r = Math.sin(ph * Math.PI) * 6; x.beginPath(); x.moveTo(sx, sy - r); x.lineTo(sx + r * 0.25, sy - r * 0.25); x.lineTo(sx + r, sy); x.lineTo(sx + r * 0.25, sy + r * 0.25); x.lineTo(sx, sy + r); x.lineTo(sx - r * 0.25, sy + r * 0.25); x.lineTo(sx - r, sy); x.lineTo(sx - r * 0.25, sy - r * 0.25); x.closePath(); x.fill(); }
      x.restore();
    }
  }
  /* sprite 3D beranimasi untuk label di atas robot pemain lain */
  ARN.sprite = function (text, sk, mate, size) {
    const T = THREE, sp = spec(sk), c = document.createElement("canvas"), x = c.getContext("2d"), f = "700 46px " + (typeof FONT_B != "undefined" ? FONT_B : "'Chakra Petch',sans-serif");
    x.font = f; const w = Math.ceil(x.measureText(text).width) + 64; c.width = w; c.height = 72;
    const tex = new T.CanvasTexture(c); tex.minFilter = T.LinearFilter;
    const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false })); size = size || 0.75; s.scale.set((size * w) / 72, size, 1); s.renderOrder = 20;
    let last = -1;
    s.userData.upd = (now) => {
      if (now - last < 50) return; last = now; const t = now / 1000;
      x.clearRect(0, 0, w, 72); x.fillStyle = "rgba(10,8,18,.62)"; x.beginPath(); x.moveTo(18, 4); x.lineTo(w - 4, 4); x.lineTo(w - 18, 68); x.lineTo(4, 68); x.fill();
      if (mate) { x.strokeStyle = "#7dffb0"; x.lineWidth = 3; x.stroke(); }
      drawName(x, text, w / 2, 39, sp, t, f); tex.needsUpdate = true;
    };
    s.userData.upd(performance.now() + 100);
    return s;
  };

  /* ---------------- pelukis otomatis untuk HUD ---------------- */
  setInterval(() => {
    try {
      const h = document.getElementById("gpn");
      if (h && typeof S != "undefined") { const sk = S.eq | 0, nm = String(S.nick || "Robot"); if (h.dataset.arn != nm + "|" + sk) { h.dataset.arn = nm + "|" + sk; h.innerHTML = ARN.html(nm, sk); } }
    } catch (e) {}
  }, 800);
})();
