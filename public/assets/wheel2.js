/* =====================================================================
   ARACHNOID - Undian Harian 2.0
   rarity per putaran, UI reel ala peti (pilih -> gulir -> CLAIM), konfeti realistis,
   model hadiah baru, aura VFX di roda, dan suara terpisah di assets/sound/
   ===================================================================== */
(function () {
  "use strict";
  if (window.ARW) return;
  const ARW = (window.ARW = {});
  const $ = (s, r) => (r || document).querySelector(s);
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[(Math.random() * a.length) | 0];
  const TAU = Math.PI * 2;

  /* ---------------- suara: tiap peristiwa = satu file sendiri ---------------- */
  const SND = {}, SB = "assets/sound/";
  const muted = () => { try { return !!(typeof S !== "undefined" && S.mu); } catch (e) { return false; } };
  ARW.play = function (name, vol, rate) {
    if (muted()) return;
    try {
      let a = SND[name];
      if (!a) { a = SND[name] = new Audio(SB + name + ".ogg"); a.preload = "auto"; }
      const c = a.paused || a.ended ? a : a.cloneNode();
      c.volume = clamp(vol == null ? 0.8 : vol, 0, 1); c.playbackRate = rate || 1; c.currentTime = 0;
      const p = c.play(); if (p && p.catch) p.catch(() => {});
    } catch (e) {}
  };
  ARW.preload = function () { ["wheel_tick", "wheel_start", "wheel_stop", "reel_tick", "reel_stop", "rarity_common", "rarity_rare", "rarity_epic", "rarity_legendary", "rarity_mythic", "confetti_pop", "claim", "coin_get", "skill_up", "skin_unlock", "ui_open"].forEach((n) => { try { const a = new Audio(SB + n + ".ogg"); a.preload = "auto"; SND[n] = a; } catch (e) {} }); };

  /* ---------------- rarity ---------------- */
  const RAR = [
    { id: "common", n: "COMMON", c: "#c4ccd8", c2: "#7d8798", h: 0xc4ccd8, snd: "rarity_common", conf: 70, shake: 0.2, theme: "stone", tag: "Biasa" },
    { id: "rare", n: "RARE", c: "#4db8ff", c2: "#1d6fb8", h: 0x4db8ff, snd: "rarity_rare", conf: 170, shake: 0.45, theme: "wood", tag: "Langka" },
    { id: "epic", n: "EPIC", c: "#c070ff", c2: "#6a2bb8", h: 0xc070ff, snd: "rarity_epic", conf: 300, shake: 0.8, theme: "amethyst", tag: "Epik" },
    { id: "legendary", n: "LEGENDARY", c: "#ffc83a", c2: "#c47a00", h: 0xffc83a, snd: "rarity_legendary", conf: 400, shake: 1.2, theme: "diamond", tag: "Legendaris" },
    { id: "mythic", n: "MYTHIC", c: "#ff4a6a", c2: "#8a0030", h: 0xff4a6a, snd: "rarity_mythic", conf: 520, shake: 1.8, theme: "mythic", tag: "Mitos" },
  ];
  ARW.RAR = RAR;
  const coinTier = (v) => (v <= 200 ? 0 : v <= 500 ? 1 : v <= 1500 ? 2 : v <= 2500 ? 3 : 4);
  const skinTier = (j) => (j < 16 ? 1 : j < 34 ? 2 : j < 52 ? 3 : 4);
  /* menentukan rarity & isi hadiah dari hasil undian */
  ARW.describe = function (idx, last, KIND, PR) {
    const k = KIND[idx];
    if (k == "c") return { kind: "c", amt: PR[idx], tier: coinTier(PR[idx]), idx };
    if (k == "s") {
      if (last && last.k == "s") return { kind: "s", slot: last.j, lv: last.lv, tier: 2, idx };
      return { kind: "c", amt: 600, tier: 1, idx };
    }
    if (last && last.k == "k") return { kind: "k", j: last.j, tier: skinTier(last.j), idx };
    return { kind: "c", amt: 1500, tier: 2, idx };
  };
  const itemName = (d) => d.kind == "c" ? d.amt + " Koin" : d.kind == "s" ? "Skill " + (d.slot + 1) + " · Lv " + d.lv : (SK[d.j] ? SK[d.j].n : "Skin") + " (Skin)";

  /* ---------------- ikon hadiah: koin / skill / skin ---------------- */
  function coinIcon(amt, size) {
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
    const n = amt >= 2500 ? 5 : amt >= 800 ? 4 : amt >= 300 ? 3 : amt >= 100 ? 2 : 1;
    const drawCoin = (cx, cy, r) => {
      const g = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r); g.addColorStop(0, "#fff2a8"); g.addColorStop(0.5, "#ffc83a"); g.addColorStop(1, "#b8700a");
      x.fillStyle = "#6a3a00"; x.beginPath(); x.ellipse(cx, cy + 4, r, r * 0.46, 0, 0, TAU); x.fill();
      x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, r, r * 0.46, 0, 0, TAU); x.fill(); x.strokeStyle = "#8a4e00"; x.lineWidth = 2; x.stroke();
      x.fillStyle = "#ffe27a"; x.beginPath(); x.ellipse(cx, cy, r * 0.72, r * 0.32, 0, 0, TAU); x.fill();
      x.fillStyle = "#c47a00"; x.font = "900 " + r * 0.6 + "px Bungee,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("$", cx, cy + 1);
    };
    for (let i = 0; i < n; i++) drawCoin(64 + (i % 2 ? 14 : -10) * (n > 1 ? 1 : 0), 96 - i * 11, 36);
    return c;
  }
  function skillIcon(slot, tier) {
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), cols = ["#a8ff5c", "#5cd0ff", "#ff7ad8"], col = cols[slot % 3];
    const g = x.createRadialGradient(64, 64, 4, 64, 64, 56); g.addColorStop(0, "#fff"); g.addColorStop(0.4, col); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    x.fillStyle = col; x.strokeStyle = "#1a0c47"; x.lineWidth = 5; x.beginPath(); x.moveTo(64, 14); x.lineTo(98, 52); x.lineTo(64, 114); x.lineTo(30, 52); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = "rgba(255,255,255,.55)"; x.beginPath(); x.moveTo(64, 14); x.lineTo(80, 52); x.lineTo(64, 114); x.closePath(); x.fill();
    x.fillStyle = "#fff"; x.font = "900 34px Bungee,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.lineWidth = 6; x.strokeText("+1", 64, 58); x.fillText("+1", 64, 58);
    return c;
  }
  function iconNode(d) {
    const w = document.createElement("div"); w.className = "wc-ic";
    if (d.kind == "k" && window.arPvImg) { try { const im = window.arPvImg("k" + d.j); w.appendChild(im); return w; } catch (e) {} }
    if (d.kind == "s" && window.arPvImg) { try { const im = window.arPvImg("s" + d.slot + "_" + ((typeof S !== "undefined" && S.q && S.q[d.slot]) || 0)); w.appendChild(im); return w; } catch (e) {} }
    w.appendChild(d.kind == "c" ? coinIcon(d.amt) : d.kind == "s" ? skillIcon(d.slot) : skillIcon(0));
    return w;
  }

  /* ---------------- konfeti realistis (kanvas 2D) ---------------- */
  const CF = { cv: null, x: null, p: [], run: 0, last: 0, W: 0, H: 0, dpr: 1 };
  function cfInit() {
    if (CF.cv) return;
    const c = (CF.cv = document.createElement("canvas")); c.id = "wconf"; document.body.appendChild(c); CF.x = c.getContext("2d");
    const fit = () => { CF.dpr = Math.min(2, window.devicePixelRatio || 1); CF.W = innerWidth; CF.H = innerHeight; c.width = CF.W * CF.dpr; c.height = CF.H * CF.dpr; };
    fit(); addEventListener("resize", fit);
  }
  const CFC = { std: ["#ff3b5c", "#ffd23f", "#2fd07a", "#27b4ff", "#9b5de5", "#ff8a1c", "#ffffff", "#ff7ad8"], gold: ["#fff2a8", "#ffd23f", "#ffb02e", "#e6a100", "#ffffff", "#ffe27a"], cool: ["#9fe8ff", "#4db8ff", "#ffffff", "#7a8cff", "#c8f4ff"], royal: ["#e0b0ff", "#c070ff", "#ffffff", "#ffd23f", "#7a3aff"], fire: ["#ff4a6a", "#ff8a1c", "#ffd23f", "#ffffff", "#ff2a4a"] };
  function cfSpawn(x, y, vx, vy, cols, o) {
    if (CF.p.length > 620) return;
    const sh = Math.random(), s = rnd(0.7, 1.35) * (o && o.s || 1) * Math.min(1.2, CF.W / 900 + 0.5);
    CF.p.push({ x, y, vx, vy, w: rnd(6, 13) * s, h: rnd(9, 20) * s, rot: rnd(0, TAU), vr: rnd(-9, 9), fp: rnd(0, TAU), fv: rnd(5, 15), c: pick(cols), t: 0, life: rnd(3.5, 7), sw: rnd(0, TAU), swf: rnd(1.5, 4), swa: rnd(10, 38), shape: sh < 0.62 ? 0 : sh < 0.76 ? 1 : sh < 0.9 ? 2 : sh < 0.96 ? 3 : 4, metal: Math.random() < 0.35, drag: rnd(1.6, 3.4) });
  }
  function cfBurst(kind, n, cols) {
    cfInit(); cols = cols || CFC.std; const W = CF.W, H = CF.H;
    if (kind == "cannons") for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1, x = side < 0 ? -8 : W + 8, y = H * rnd(0.82, 1.02), a = (side < 0 ? rnd(-78, -40) : rnd(-140, -102)) * Math.PI / 180, v = rnd(650, 1500) * (H / 700 + 0.4); cfSpawn(x, y, Math.cos(a) * v, Math.sin(a) * v, cols); }
    else if (kind == "rain") for (let i = 0; i < n; i++) cfSpawn(rnd(0, W), rnd(-H * 0.4, -10), rnd(-60, 60), rnd(40, 240), cols);
    else if (kind == "burst") for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(200, 1100) * (H / 700 + 0.3); cfSpawn(W / 2, H * 0.45, Math.cos(a) * v, Math.sin(a) * v - 260, cols); }
    if (!CF.run) { CF.run = 1; CF.last = performance.now(); requestAnimationFrame(cfLoop); }
  }
  ARW.confetti = cfBurst;
  function cfLoop(now) {
    const dt = Math.min(0.033, (now - CF.last) / 1000); CF.last = now; const x = CF.x, d = CF.dpr, H = CF.H;
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, CF.W, H);
    for (let i = CF.p.length - 1; i >= 0; i--) {
      const q = CF.p[i]; q.t += dt;
      /* gaya: gravitasi, hambatan udara (kuadrat, makin besar saat pipih menghadap bawah), goyangan melayang */
      const face = Math.abs(Math.cos(q.fp)), k = q.drag * (0.55 + 0.9 * face);
      q.vx -= q.vx * k * dt; q.vy += (1050 - q.vy * k * 1.1 * 1.0) * dt; if (q.vy > 330) q.vy -= (q.vy - 330) * Math.min(1, 5 * dt);
      q.sw += q.swf * dt; q.x += (q.vx + Math.sin(q.sw) * q.swa) * dt; q.y += q.vy * dt; q.rot += q.vr * dt * (0.4 + face); q.fp += q.fv * dt;
      if (q.y > H + 40 || q.t > q.life + 4 || q.x < -80 || q.x > CF.W + 80) { CF.p.splice(i, 1); continue; }
      const fade = q.t > q.life ? Math.max(0, 1 - (q.t - q.life) / 1.5) : 1, sy = Math.cos(q.fp);
      x.save(); x.globalAlpha = fade; x.translate(q.x, q.y); x.rotate(q.rot);
      const lit = 0.55 + 0.45 * Math.abs(sy);
      x.fillStyle = q.c;
      if (q.shape == 0) { x.scale(1, sy); x.fillRect(-q.w / 2, -q.h / 2, q.w, q.h); if (q.metal) { const g = x.createLinearGradient(-q.w / 2, -q.h / 2, q.w / 2, q.h / 2); g.addColorStop(0, "rgba(255,255,255,.75)"); g.addColorStop(0.5, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,.25)"); x.fillStyle = g; x.fillRect(-q.w / 2, -q.h / 2, q.w, q.h); } }
      else if (q.shape == 1) { x.scale(1, sy); x.lineWidth = Math.max(2, q.w * 0.42); x.strokeStyle = q.c; x.lineCap = "round"; x.beginPath(); x.moveTo(0, -q.h * 1.3); for (let s = 1; s <= 6; s++) x.quadraticCurveTo((s % 2 ? 1 : -1) * q.w * 1.1, -q.h * 1.3 + (s - 0.5) * q.h * 0.43, 0, -q.h * 1.3 + s * q.h * 0.43); x.stroke(); }
      else if (q.shape == 2) { x.scale(1, sy); x.beginPath(); x.arc(0, 0, q.w * 0.5, 0, TAU); x.fill(); }
      else if (q.shape == 3) { x.scale(1, sy); x.beginPath(); for (let s = 0; s < 10; s++) { const r = s % 2 ? q.w * 0.28 : q.w * 0.72, a = (s / 10) * TAU - Math.PI / 2; x[s ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); }
      else { x.scale(1, sy); x.beginPath(); x.moveTo(0, -q.h * 0.6); x.lineTo(q.w * 0.5, 0); x.lineTo(0, q.h * 0.6); x.lineTo(-q.w * 0.5, 0); x.closePath(); x.fill(); }
      x.globalAlpha = fade * (1 - lit) * 0.55; x.fillStyle = "#000"; if (q.shape == 0) x.fillRect(-q.w / 2, -q.h / 2, q.w, q.h);
      x.restore();
    }
    if (CF.p.length) requestAnimationFrame(cfLoop); else { CF.run = 0; x.clearRect(0, 0, CF.W, H); }
  }

  /* ---------------- UI peti: gulir hadiah, panel berbahan sesuai rarity, tombol CLAIM ---------------- */
  const CSS = `
#wconf{position:fixed;inset:0;width:100vw;height:100vh;z-index:120;pointer-events:none}
#wcrate{position:fixed;inset:0;z-index:110;display:none;align-items:center;justify-content:center;flex-direction:column;background:radial-gradient(ellipse at center,rgba(8,4,24,.35),rgba(4,2,14,.82));opacity:0;transition:opacity .35s;font-family:"Chakra Petch",sans-serif;--rc:#fff;--rc2:#888;--rh:min(13.4vh,80px)}
#wcrate.on{display:flex}#wcrate.show{opacity:1}
#wcrate .wc-title{font:400 clamp(22px,5.4vh,42px)/1 Bungee,"Chakra Petch",sans-serif;letter-spacing:.06em;color:var(--rc);text-shadow:0 3px 0 #120633,0 0 22px var(--rc);margin-bottom:1.2vh;position:relative;overflow:hidden;padding:0 8px}
#wcrate .wc-title::after{content:"";position:absolute;top:0;bottom:0;width:30%;left:-40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.85),transparent);transform:skewX(-20deg);animation:wcshine 2.2s ease-in-out infinite}
@keyframes wcshine{0%{left:-40%}60%,100%{left:130%}}
#wcrate .wc-panel{position:relative;padding:clamp(8px,1.8vh,14px);border:4px solid #e9edf2;border-radius:6px;box-shadow:0 0 0 3px #1a1426,0 0 34px color-mix(in srgb,var(--rc) 55%,transparent),inset 0 0 0 3px rgba(0,0,0,.35);transform:scale(.8) translateY(20px);transition:transform .45s cubic-bezier(.2,1.4,.3,1)}
#wcrate.show .wc-panel{transform:none}
#wcrate .wc-win{position:relative;width:min(62vw,330px);height:calc(var(--rh)*3);overflow:hidden;border:3px solid #dfe4ea;border-radius:3px;background:#0e1018;box-shadow:inset 0 0 0 3px #000,inset 0 10px 18px rgba(0,0,0,.55),inset 0 -10px 18px rgba(0,0,0,.55)}
#wcrate .wc-reel{position:absolute;left:0;right:0;top:0;will-change:transform}
#wcrate .wc-row{height:var(--rh);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;position:relative;color:#f4f4f8;font:700 clamp(10px,2.5vh,15px)/1.1 "Chakra Petch",sans-serif;text-shadow:0 2px 0 #000;opacity:.72}
#wcrate .wc-row::after{content:"";position:absolute;left:14%;right:14%;bottom:2px;height:3px;border-radius:3px;background:var(--ic,#888);opacity:.85;box-shadow:0 0 8px var(--ic,#888)}
#wcrate .wc-ic{width:calc(var(--rh)*.64);height:calc(var(--rh)*.64);display:flex;align-items:center;justify-content:center}
#wcrate .wc-ic canvas,#wcrate .wc-ic img{position:static!important;inset:auto!important;display:block;width:100%!important;height:100%!important;object-fit:contain;filter:drop-shadow(0 2px 0 rgba(0,0,0,.6))}
#wcrate .wc-row.hit{opacity:1;animation:wchit .5s ease-out}
@keyframes wchit{0%{transform:scale(.8)}45%{transform:scale(1.22)}100%{transform:scale(1)}}
#wcrate .wc-sel{position:absolute;left:0;right:0;top:var(--rh);height:var(--rh);border:3px solid var(--rc);box-shadow:0 0 14px var(--rc),inset 0 0 14px color-mix(in srgb,var(--rc) 40%,transparent);pointer-events:none;animation:wcsel 1.1s ease-in-out infinite}
@keyframes wcsel{50%{box-shadow:0 0 24px var(--rc),inset 0 0 22px color-mix(in srgb,var(--rc) 60%,transparent)}}
#wcrate .wc-arr{position:absolute;top:calc(50% - 16px);width:0;height:0;border:16px solid transparent;filter:drop-shadow(0 0 8px var(--rc))}
#wcrate .wc-arr.l{left:-34px;border-left:20px solid var(--rc);animation:wcarl .7s ease-in-out infinite}
#wcrate .wc-arr.r{right:-34px;border-right:20px solid var(--rc);animation:wcarr .7s ease-in-out infinite}
@keyframes wcarl{50%{transform:translateX(6px)}}@keyframes wcarr{50%{transform:translateX(-6px)}}
#wcrate .wc-claim{display:block;margin:clamp(8px,1.8vh,14px) auto 0;padding:clamp(6px,1.3vh,10px) clamp(22px,6vw,44px);border:3px solid #1a1426;border-radius:4px;background:linear-gradient(180deg,#f2f4f7,#9aa2ad);color:#1a1426;font:400 clamp(14px,3vh,20px)/1 Bungee,"Chakra Petch",sans-serif;letter-spacing:.08em;cursor:pointer;box-shadow:0 4px 0 #3a3f4a;opacity:.45;pointer-events:none;transition:opacity .3s,transform .1s}
#wcrate.done .wc-claim{opacity:1;pointer-events:auto;animation:wcpulse 1.1s ease-in-out infinite}
#wcrate .wc-claim:active{transform:translateY(3px);box-shadow:0 1px 0 #3a3f4a}
@keyframes wcpulse{50%{box-shadow:0 4px 0 #3a3f4a,0 0 22px var(--rc)}}
#wcrate .wc-sub{margin-top:1.2vh;color:#fff;font:700 clamp(11px,2.6vh,16px) "Chakra Petch",sans-serif;text-shadow:0 2px 0 #120633;min-height:1.4em;text-align:center;opacity:0;transition:opacity .4s}
#wcrate.done .wc-sub{opacity:1}
#wcrate .wc-skip{position:absolute;right:14px;bottom:14px;padding:7px 14px;border:2px solid #fff6;border-radius:999px;background:#0008;color:#fff;font:700 13px "Chakra Petch",sans-serif;cursor:pointer}
#wcrate.done .wc-skip{display:none}
/* bahan panel */
#wcrate.t-stone .wc-panel{background:#6d7078 repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 2px,transparent 2px 26px),repeating-linear-gradient(90deg,rgba(0,0,0,.13) 0 2px,transparent 2px 30px)}
#wcrate.t-wood .wc-panel{background:#5b3a1b repeating-linear-gradient(0deg,rgba(35,18,6,.7) 0 3px,transparent 3px 34px),repeating-linear-gradient(90deg,rgba(255,170,80,.08) 0 2px,rgba(0,0,0,.14) 2px 6px,transparent 6px 16px)}
#wcrate.t-amethyst .wc-panel{background:linear-gradient(135deg,#4a2088,#8d52d8 45%,#34125f),repeating-linear-gradient(60deg,rgba(255,255,255,.1) 0 2px,transparent 2px 24px),repeating-linear-gradient(-60deg,rgba(255,255,255,.08) 0 2px,transparent 2px 24px);background-blend-mode:normal,overlay,overlay}
#wcrate.t-diamond .wc-panel{background:linear-gradient(135deg,#1c8f9d,#35d6dc 45%,#126c7a);background-image:linear-gradient(135deg,#1c8f9d,#35d6dc 45%,#126c7a),repeating-linear-gradient(45deg,rgba(255,255,255,.16) 0 2px,transparent 2px 20px),repeating-linear-gradient(-45deg,rgba(0,0,0,.16) 0 2px,transparent 2px 20px)}
#wcrate.t-mythic .wc-panel{background:#12060e;border-color:#fff}
#wcrate.t-mythic .wc-panel::before{content:"";position:absolute;inset:0;background:conic-gradient(from 0deg,#ff2a5a,#ff9a1a,#ffe23a,#3aff8a,#2ab8ff,#8a3aff,#ff2a5a);opacity:.55;animation:wchue 3s linear infinite;mix-blend-mode:screen}
@keyframes wchue{to{filter:hue-rotate(360deg)}}
#wcrate .wc-panel>*{position:relative}
#wvig{position:fixed;inset:0;z-index:95;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center,transparent 35%,var(--vc,#fff) 130%);mix-blend-mode:screen}
#wvig.go{animation:wvig 2.4s ease-out forwards}
@keyframes wvig{0%{opacity:0}15%{opacity:.85}100%{opacity:0}}
#wban{position:fixed;left:0;right:0;top:19%;z-index:112;pointer-events:none;text-align:center;display:none}
#wban b{display:inline-block;font:400 clamp(30px,10vh,84px)/1 Bungee,"Chakra Petch",sans-serif;color:var(--rc);text-shadow:0 4px 0 #120633,0 0 30px var(--rc),0 0 70px var(--rc);letter-spacing:.04em}
#wban b i{display:inline-block;font-style:normal;opacity:0;transform:translateY(-60px) scale(2);animation:wbl .55s cubic-bezier(.2,1.5,.3,1) forwards}
@keyframes wbl{to{opacity:1;transform:none}}
#wban small{display:block;margin-top:6px;font:700 clamp(12px,3vh,20px) "Chakra Petch",sans-serif;color:#fff;letter-spacing:.3em;text-shadow:0 2px 0 #120633;opacity:0;animation:wbs .6s .7s forwards}
@keyframes wbs{to{opacity:1}}
#wban.out{transition:opacity .5s;opacity:0}
`;
  let crate = null;
  function buildUI() {
    if (crate) return;
    const st = document.createElement("style"); st.id = "gm-wheel2"; st.textContent = CSS; document.head.appendChild(st);
    crate = document.createElement("div"); crate.id = "wcrate";
    crate.innerHTML = '<div class="wc-title"></div><div class="wc-panel"><i class="wc-arr l"></i><i class="wc-arr r"></i><div class="wc-win"><div class="wc-reel"></div><div class="wc-sel"></div></div><button class="wc-claim" type="button">CLAIM</button></div><div class="wc-sub"></div><button class="wc-skip" type="button">Lewati ›</button>';
    document.body.appendChild(crate);
    const v = document.createElement("div"); v.id = "wvig"; document.body.appendChild(v);
    const b = document.createElement("div"); b.id = "wban"; document.body.appendChild(b);
  }
  const rowEl = (d, rt) => { const r = document.createElement("div"); r.className = "wc-row"; r.style.setProperty("--ic", RAR[rt].c); r.appendChild(iconNode(d)); const s = document.createElement("span"); s.textContent = itemName(d); r.appendChild(s); return r; };
  /* daftar gulir: pengecoh dari kategori yang sama, hadiah asli di posisi akhir */
  function buildList(d, N, PR) {
    const out = [], pool = ARW._pool || (ARW._pool = (function () { const a = [d.j]; while (a.length < 6) { const j = (Math.random() * SK.length) | 0; if (a.indexOf(j) < 0) a.push(j); } return a; })());
    const rndTier = () => { const r = Math.random(); return r < 0.45 ? 0 : r < 0.75 ? 1 : r < 0.9 ? 2 : r < 0.97 ? 3 : 4; };
    for (let i = 0; i < N; i++) {
      let x;
      if (d.kind == "c") { const a = pick(PR.filter((v) => v > 0)); x = { kind: "c", amt: a, tier: coinTier(a) }; }
      else if (d.kind == "s") { x = { kind: "s", slot: (Math.random() * 3) | 0, lv: 1 + ((Math.random() * 5) | 0), tier: 2 }; }
      else { const j = pool[(Math.random() * pool.length) | 0]; x = { kind: "k", j, tier: skinTier(j) }; }
      out.push(x);
    }
    return out;
  }
  let busyUI = 0, ctxLast = null;
  ARW.showReel = function (d, PR, onDone) {
    buildUI(); cfInit(); ARW._pool = null;
    const rt = d.tier, R = RAR[rt], N = 38, FIN = 33, list = buildList(d, N + 4, PR);
    list[FIN] = d;
    for (let i = 0; i < 4; i++) { const r2 = buildList(d, 1, PR)[0]; list[FIN + 1 + i] = r2; }
    crate.className = "on t-" + R.theme; crate.style.setProperty("--rc", R.c); crate.style.setProperty("--rc2", R.c2);
    $(".wc-title", crate).textContent = R.n; $(".wc-sub", crate).textContent = itemName(d);
    const reel = $(".wc-reel", crate), win = $(".wc-win", crate); reel.textContent = "";
    const rows = list.map((it) => { const r = rowEl(it, it.tier); reel.appendChild(r); return r; });
    requestAnimationFrame(() => crate.classList.add("show"));
    ARW.play("ui_open", 0.7);
    const rh = () => rows[0].offsetHeight || 70;
    const dur = 4300 + rt * 450, t0 = performance.now() + 450; let lastI = -1, done = 0;
    function fin() {
      if (done) return; done = 1; crate.classList.add("done");
      rows[FIN].classList.add("hit"); reel.style.transform = "translateY(" + -(FIN - 1) * rh() + "px)";
      ARW.play("reel_stop", 0.9);
      setTimeout(() => ARW.play(R.snd, 0.9), 120);
      cfBurst("cannons", R.conf, rt >= 4 ? CFC.fire.concat(CFC.gold) : rt == 3 ? CFC.gold : rt == 2 ? CFC.royal : rt == 1 ? CFC.cool : CFC.std);
      ARW.play("confetti_pop", 0.8);
      if (rt >= 2) setTimeout(() => { cfBurst("rain", R.conf * 0.5, rt >= 4 ? CFC.fire : rt == 3 ? CFC.gold : CFC.royal); }, 500);
      if (rt >= 3) setTimeout(() => { cfBurst("burst", 120, CFC.gold); ARW.play("confetti_pop", 0.6, 1.1); }, 900);
      setTimeout(() => ARW.play(d.kind == "k" ? "skin_unlock" : d.kind == "s" ? "skill_up" : "coin_get", 0.8), 700);
      if (onDone) onDone();
    }
    function step(now) {
      if (!crate.classList.contains("on") || done) return;
      const k = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 4), H = rh(), y = (FIN - 1) * H * e;
      reel.style.transform = "translateY(" + -y + "px)";
      const ci = Math.round(y / H) + 1;
      if (ci != lastI) { lastI = ci; ARW.play("reel_tick", 0.55, 0.9 + (1 - k) * 0.45 + Math.random() * 0.05); rows.forEach((r, i) => r.style.opacity = i == ci ? 1 : ""); }
      if (k >= 1) fin(); else requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    $(".wc-skip", crate).onclick = () => { if (!done) { done = 0; fin(); } };
    $(".wc-claim", crate).onclick = () => {
      ARW.play("claim", 0.9); cfBurst("burst", 60, CFC.gold);
      crate.classList.remove("show"); setTimeout(() => { crate.className = ""; }, 380);
      try { toast("Diterima: " + itemName(d), "coin"); } catch (e) {}
    };
  };

  /* ---------------- banner rarity + vinyet warna ---------------- */
  ARW.banner = function (rt) {
    buildUI(); const R = RAR[rt], b = $("#wban"), v = $("#wvig");
    b.style.setProperty("--rc", R.c); b.className = ""; b.style.display = "block"; b.innerHTML = "<b>" + R.n.split("").map((c, i) => '<i style="animation-delay:' + i * 0.06 + 's">' + c + "</i>").join("") + "</b><small>" + R.tag.toUpperCase() + "</small>";
    v.style.setProperty("--vc", R.c); v.classList.remove("go"); void v.offsetWidth; v.classList.add("go");
    setTimeout(() => b.classList.add("out"), 1900); setTimeout(() => { b.style.display = "none"; }, 2500);
  };

  /* ---------------- model hadiah 3D ---------------- */
  const T3 = () => window.THREE;
  const gold = () => new (T3().MeshStandardMaterial)({ color: 0xffc83a, metalness: 0.9, roughness: 0.22, emissive: 0x6a4300, emissiveIntensity: 0.45 });
  function coinTex() {
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 6, 64, 64, 64);
    g.addColorStop(0, "#fff4b0"); g.addColorStop(1, "#e0a020"); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    x.strokeStyle = "#8a5200"; x.lineWidth = 6; x.beginPath(); x.arc(64, 64, 52, 0, TAU); x.stroke(); x.fillStyle = "#b87500"; x.beginPath(); for (let s = 0; s < 10; s++) { const r = s % 2 ? 14 : 34, a = (s / 10) * TAU - Math.PI / 2; x[s ? "lineTo" : "moveTo"](64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } x.fill();
    return new (T3().CanvasTexture)(c);
  }
  function coinMesh(r) {
    const T = T3(), g = new T.Group(), side = gold(), top = new T.MeshStandardMaterial({ map: coinTex(), metalness: 0.7, roughness: 0.3, emissive: 0x5a3600, emissiveIntensity: 0.35 });
    const m = new T.Mesh(new T.CylinderGeometry(r, r, r * 0.2, 28), [side, top, top]); g.add(m);
    const rim = new T.Mesh(new T.TorusGeometry(r * 0.97, r * 0.07, 6, 28), side); rim.rotation.x = Math.PI / 2; rim.position.y = r * 0.1; g.add(rim); const rim2 = rim.clone(); rim2.position.y = -r * 0.1; g.add(rim2);
    return g;
  }
  function coinStack(n, r) { const T = T3(), g = new T.Group(); for (let i = 0; i < n; i++) { const c = coinMesh(r); c.position.set((Math.random() - 0.5) * r * 0.08, i * r * 0.21, (Math.random() - 0.5) * r * 0.08); c.rotation.y = Math.random() * 6; g.add(c); } return g; }
  function chest(big) {
    const T = T3(), g = new T.Group(), wood = new T.MeshStandardMaterial({ color: 0x7a4a22, roughness: 0.7 }), gd = gold();
    const base = new T.Mesh(new T.BoxGeometry(1.2, 0.6, 0.8), wood); base.position.y = 0.3; g.add(base);
    for (const x of [-0.5, 0.5]) { const b = new T.Mesh(new T.BoxGeometry(0.1, 0.62, 0.84), gd); b.position.set(x, 0.3, 0); g.add(b); }
    const lid = new T.Group(); lid.position.set(0, 0.6, -0.4); lid.rotation.x = -1.75; g.add(lid);
    const lm = new T.Mesh(new T.BoxGeometry(1.2, 0.1, 0.84), wood); lm.position.set(0, 0, 0.42); lid.add(lm);
    for (const x of [-0.5, 0.5]) { const b = new T.Mesh(new T.BoxGeometry(0.1, 0.13, 0.86), gd); b.position.set(x, 0, 0.42); lid.add(b); }
    const lk = new T.Mesh(new T.BoxGeometry(0.16, 0.14, 0.1), gd); lk.position.set(0, 0, 0.82); lid.add(lk);
    const pile = new T.Mesh(new T.SphereGeometry(0.5, 14, 8, 0, 6.283, 0, 1.3), new T.MeshStandardMaterial({ color: 0xffd23f, metalness: 0.8, roughness: 0.25, emissive: 0xffa000, emissiveIntensity: 0.9 })); pile.scale.set(1.0, 0.55, 0.7); pile.position.y = 0.58; g.add(pile);
    for (let i = 0; i < 8; i++) { const c = coinMesh(0.13); c.position.set((Math.random() - 0.5) * 0.9, 0.7 + Math.random() * 0.15, (Math.random() - 0.5) * 0.5); c.rotation.set(Math.random() * 2, Math.random() * 6, Math.random() * 2); g.add(c); }
    if (big) { const cr = crown(); cr.position.set(0, 1.0, 0); cr.scale.setScalar(0.75); g.add(cr); }
    return g;
  }
  function crown() {
    const T = T3(), g = new T.Group(), gd = gold(); const band = new T.Mesh(new T.CylinderGeometry(0.5, 0.42, 0.28, 16, 1, true), gd); band.material.side = 2; g.add(band);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, sp = new T.Mesh(new T.ConeGeometry(0.09, 0.34 + (i % 2) * 0.14, 5), gd); sp.position.set(Math.cos(a) * 0.46, 0.3 + (i % 2) * 0.07, Math.sin(a) * 0.46); g.add(sp); const gm = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), new T.MeshStandardMaterial({ color: [0xff3b5c, 0x4fe0ff, 0xa8ff5c, 0xff7ad8][i % 4], emissive: [0xff3b5c, 0x4fe0ff, 0xa8ff5c, 0xff7ad8][i % 4], emissiveIntensity: 1 })); gm.position.set(Math.cos(a) * 0.46, 0.5 + (i % 2) * 0.12, Math.sin(a) * 0.46); g.add(gm); }
    return g;
  }
  function sack() {
    const T = T3(), g = new T.Group(), cl = new T.MeshStandardMaterial({ color: 0xb8824a, roughness: 0.9 });
    const pts = [[0.001, 0], [0.28, 0.04], [0.5, 0.2], [0.55, 0.4], [0.46, 0.62], [0.24, 0.8], [0.15, 0.88], [0.3, 1.04]].map((q) => new T.Vector2(q[0], q[1]));
    const b = new T.Mesh(new T.LatheGeometry(pts, 18), cl); g.add(b);
    const tie = new T.Mesh(new T.TorusGeometry(0.17, 0.045, 6, 14), new T.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.6 })); tie.rotation.x = Math.PI / 2; tie.position.y = 0.86; g.add(tie);
    const em = document.createElement("canvas"); em.width = em.height = 64; const x = em.getContext("2d"); x.fillStyle = "#ffe27a"; x.font = "900 54px Bungee,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.strokeStyle = "#6a3a00"; x.lineWidth = 7; x.strokeText("$", 32, 34); x.fillText("$", 32, 34);
    const lb = new T.Mesh(new T.PlaneGeometry(0.5, 0.5), new T.MeshBasicMaterial({ map: new T.CanvasTexture(em), transparent: true })); lb.position.set(0, 0.42, 0.51); g.add(lb);
    for (let i = 0; i < 5; i++) { const c = coinMesh(0.15); c.position.set(Math.cos(i * 1.3) * 0.5, 0.1 + (i % 2) * 0.08, 0.5 + Math.sin(i * 2.1) * 0.25); c.rotation.set(1.2, i, 0); g.add(c); }
    return g;
  }
  function skillOrb(idx) {
    const T = T3(), g = new T.Group(), col = [0xa8ff5c, 0x5cd0ff, 0xff7ad8][(idx || 0) % 3];
    const core = new T.Mesh(new T.IcosahedronGeometry(0.42, 1), new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.1, metalness: 0.3, roughness: 0.15, transparent: true, opacity: 0.95, flatShading: true })); g.add(core);
    const inner = new T.Mesh(new T.OctahedronGeometry(0.2), new T.MeshBasicMaterial({ color: 0xffffff })); g.add(inner);
    const gd = gold(); const r1 = new T.Mesh(new T.TorusGeometry(0.66, 0.035, 8, 40), gd), r2 = new T.Mesh(new T.TorusGeometry(0.78, 0.028, 8, 40), gd); g.add(r1, r2);
    for (let i = 0; i < 3; i++) { const ar = new T.Mesh(new T.ConeGeometry(0.1, 0.22, 4), new T.MeshBasicMaterial({ color: 0xffffff })); const a = (i / 3) * TAU; ar.position.set(Math.cos(a) * 0.9, -0.2, Math.sin(a) * 0.9); g.add(ar); ar.userData.arr = a; }
    g.userData.tick = (t) => { core.rotation.y = t * 1.4; core.rotation.x = t * 0.7; inner.rotation.y = -t * 2; r1.rotation.set(t * 0.9, t * 0.5, 0.4); r2.rotation.set(0.9, -t * 0.8, t * 0.3); g.children.forEach((c) => { if (c.userData.arr != null) { c.position.y = -0.2 + ((t * 0.8 + c.userData.arr) % 1.4) * 0.8 - 0.2; c.rotation.y = t * 3; } }); };
    return g;
  }
  /* props roda & hadiah (menggantikan prop lama) */
  ARW.prop = function (i, KIND, PR) {
    const k = KIND[i], T = T3(), g = new T.Group();
    if (k == "c") {
      const a = PR[i];
      if (a <= 200) { g.add(coinStack(a <= 50 ? 2 : a <= 100 ? 3 : 4, 0.4)); g.scale.setScalar(1.15); }
      else if (a <= 500) { const s1 = coinStack(5, 0.34), s2 = coinStack(3, 0.34), s3 = coinStack(4, 0.34); s1.position.set(-0.35, 0, 0); s2.position.set(0.3, 0, 0.1); s3.position.set(0, 0, -0.3); g.add(s1, s2, s3); }
      else if (a <= 1500) { const s = sack(); s.scale.setScalar(0.9); g.add(s); }
      else if (a <= 2500) { g.add(chest(false)); }
      else { g.add(chest(true)); }
    } else if (k == "s") { g.add(skillOrb(i % 3)); }
    else {
      /* robot laba-laba mini: badan, kepala bermata menyala, 8 kaki bersendi, antena */
      const body = new T.MeshStandardMaterial({ color: 0x9fb4cc, metalness: 0.75, roughness: 0.3 }), dk = new T.MeshStandardMaterial({ color: 0x232a3c, metalness: 0.6, roughness: 0.4 }), em = new T.MeshBasicMaterial({ color: 0x4fe0ff });
      const ab = new T.Mesh(new T.SphereGeometry(0.34, 14, 10), body); ab.scale.set(1, 0.8, 1.2); ab.position.set(0, 0.28, 0.22); g.add(ab);
      const th = new T.Mesh(new T.BoxGeometry(0.38, 0.22, 0.34), dk); th.position.set(0, 0.26, -0.18); g.add(th);
      const hd = new T.Mesh(new T.SphereGeometry(0.2, 12, 9), body); hd.position.set(0, 0.28, -0.42); g.add(hd);
      for (const x of [-0.08, 0.08]) { const e = new T.Mesh(new T.SphereGeometry(0.045, 8, 6), em); e.position.set(x, 0.3, -0.58); g.add(e); }
      for (let s = -1; s <= 1; s += 2) for (let d = 0; d < 4; d++) { const z = -0.28 + d * 0.2, up = new T.Mesh(new T.CylinderGeometry(0.025, 0.03, 0.4, 5), dk); up.position.set(s * 0.34, 0.38, z); up.rotation.z = s * -0.9; g.add(up); const lo = new T.Mesh(new T.CylinderGeometry(0.02, 0.03, 0.42, 5), dk); lo.position.set(s * 0.52, 0.12, z); lo.rotation.z = s * 0.28; g.add(lo); }
      const an = new T.Mesh(new T.CylinderGeometry(0.01, 0.01, 0.3, 4), dk); an.position.set(0, 0.62, -0.4); g.add(an); const bl = new T.Mesh(new T.SphereGeometry(0.04, 8, 6), em); bl.position.set(0, 0.78, -0.4); g.add(bl);
      g.scale.setScalar(1.25);
    }
    if (k != "s") g.rotation.x = -0.5;
    const w = new T.Group(); w.add(g); return w;
  };
  /* model hadiah yang melayang setelah roda berhenti: skin asli bila yang didapat skin */
  ARW.reward = function (A, KIND, PR, d) {
    const T = T3();
    if (d && d.kind == "k" && typeof mk == "function" && SK[d.j]) { try { const m = mk(SK[d.j]); m.scale.setScalar(0.34); m.rotation.y = Math.PI; const g = new T.Group(); g.add(m); g.userData.skin = 1; return g; } catch (e) {} }
    if (d && d.kind == "s") return ARW.prop(KIND.indexOf("s"), KIND, PR);
    return ARW.prop(A.idx, KIND, PR);
  };

  /* ---------------- aura VFX di roda: memakai mesin aura robot (ARA) ---------------- */
  const RIGS = [];
  const RIG_REC = [
    { g: ["celestial", 0xc4ccd8, 0xffffff], m: [], p: [["sparkle", [0xffffff, 0xc4ccd8], 30]] },
    { g: ["rune", 0x4db8ff, 0xffffff], m: [["halo", { col: 0x4db8ff, r: 1.1, y: 3.1, z: 0 }], ["spears", { n: 10, r: 2.6, len: 1.8, col: 0x7ad0ff }]], p: [["sparkle", [0xffffff, 0x7ad0ff], 40], ["rise", [0x4db8ff], 20]] },
    { g: ["petal", 0xc070ff, 0xffffff, "celestial"], m: [["halo", { col: 0xc070ff, r: 1.3, y: 3.2, z: 0 }], ["spears", { n: 14, r: 2.8, len: 2.4, col: 0xd8a0ff }], ["orbit", { shape: "gem", n: 6, r: 2.2, col: 0xd8a0ff, size: 0.2, y: 2 }]], p: [["sparkle", [0xffffff, 0xd8a0ff], 50], ["swirl", [0xc070ff], 24]] },
    { g: ["celestial", 0xffc83a, 0xfff2c0, "rune"], m: [["wings", { kind: "angel", span: 4.4, col: 0xffb020, col2: 0xffd35a, lift: 0.34, sweep: -0.22, y: 2.3, z: 0 }], ["halo", { col: 0xffc83a, r: 1.3, y: 3.4, z: 0 }], ["beam", { col: 0xffd870, h: 14, r: 0.6 }], ["crown", { n: 9, col: 0xffe27a, r: 1.0, y: 2.6, z: 0 }]], p: [["sparkle", [0xffffff, 0xffe39a], 60], ["rise", [0xffd870], 30], ["burst", [0xffe39a], 26]] },
    { g: ["sun", 0xff3a50, 0xffb040, "celestial"], m: [["sun", { r: 1.1, y: 4.2, z: 0, col: 0xff4060, col2: 0xffc060 }], ["wings", { kind: "flame", span: 4.4, col: 0xff4a10, col2: 0xffd08a, add: true, lift: 0.3, y: 2.2, z: 0 }], ["flames", { n: 12, r: 2.8, h: 2.3, col: 0xff3050, col2: 0xffb040 }], ["chains", { n: 3, r: 2.6 }]], p: [["rise", [0xff5a30, 0xffc060, 0xff2a4a], 60], ["sparkle", [0xffffff, 0xffe0a0], 40], ["burst", [0xffb040], 34]] },
  ];
  ARW.aura = function (rt, ctx) {
    const A = window.ARA; if (!A || !A.mkRig || !ctx || !ctx.W) return;
    const R = RAR[rt], rec = RIG_REC[rt], s = { g: R.c, c: R.c }, o = { bw: 1.2, bh: 0.7, bd: 1.4, Y: 1.1, H: 0.6, hz: -1.2, az: 1.4, cz: 1, ax: 1, ay: 1 };
    const X = A.mkRig(s, o, 0, rec); X.yT = 1.8; X.yM = 1.1;
    if (rec.g) A.MOTIF.ground(X, { kind: rec.g[0], col: rec.g[1], col2: rec.g[2], kind2: rec.g[3], r: 3.4 });
    for (const [n, p] of rec.m) { try { if (A.MOTIF[n]) A.MOTIF[n](X, p || {}); } catch (e) {} }
    for (const [kd, cols, n, op] of rec.p) { try { A.addPart && A.addPart(X, kd, cols, n, op); } catch (e) {} }
    X.root.position.copy(ctx.pos); X.root.scale.setScalar(0.001);
    ctx.W.G.add(X.root); RIGS.push({ X, t0: performance.now(), life: 6800 + rt * 900 });
    if (!RIGS.run) { RIGS.run = 1; requestAnimationFrame(rigLoop); }
  };
  function rigLoop(now) {
    for (let i = RIGS.length - 1; i >= 0; i--) {
      const r = RIGS[i], k = (now - r.t0) / r.life, e = k < 0.12 ? k / 0.12 : k > 0.86 ? Math.max(0.001, (1 - k) / 0.14) : 1;
      r.X.root.scale.setScalar(Math.max(0.001, e * e * (3 - 2 * e)));
      if (k >= 1) { r.X.root.parent && r.X.root.parent.remove(r.X.root); RIGS.splice(i, 1); }
    }
    if (RIGS.length) requestAnimationFrame(rigLoop); else RIGS.run = 0;
  }

  /* ---------------- sambungan ke skrip roda lama ---------------- */
  ARW.tick = function (sp) { ARW.play("wheel_tick", 0.5 + 0.3 * sp, 0.85 + sp * 0.35 + Math.random() * 0.06); };
  ARW.onSpin = function () { buildUI(); ARW.preload(); ARW.play("wheel_start", 0.8); };
  /* efek rarity selama roda berputar: makin dekat berhenti, makin kuat cahaya warna rarity */
  ARW.frameSpin = function (ctx, A, k) {
    const W = ctx.W; if (!A.d || !W) return; const R = RAR[A.d.tier];
    if (k > 0.55 && !A.hint) { A.hint = 1; }
    if (A.hint && Math.random() < 0.35 + 0.4 * A.d.tier * 0.2) ctx.spark(1, (Math.random() - 0.5) * 2 * ctx.R, ctx.WH + 1.1 + (Math.random() - 0.5) * 2 * ctx.R, 0.8, 1.5, 4, R.h, 0xffffff);
  };
  ARW.finish = function (A, ctx) {
    const d = A.d || ARW.describe(A.idx, null, ctx.KIND, ctx.PR), rt = d.tier, R = RAR[rt];
    ARW.play("wheel_stop", 0.9); ctx.CN.shake = R.shake;
    ARW.banner(rt);
    const T = T3(); const pos = new T.Vector3(0, ctx.WH + 1.1 - 1.7, 1.2);
    ARW.aura(rt, { W: ctx.W, pos });
    cfBurst("cannons", Math.round(R.conf * 0.35), rt >= 3 ? CFC.gold : CFC.std);
    ARW.play("confetti_pop", 0.7);
    setTimeout(() => ARW.showReel(d, ctx.PR), 2500 + rt * 150);
    return d;
  };
  ARW.tickProps = function (g, t) { g.traverse(function (o) { if (o.userData && o.userData.tick) o.userData.tick(t); }); };
  ARW.testReel = function (kind, tier, j) { const PR = [50, 100, 200, 300, 500, 800, 1500, 2500, 10000]; const d = kind == "c" ? { kind: "c", amt: PR[tier * 2], tier } : kind == "s" ? { kind: "s", slot: 1, lv: 3, tier: 2 } : { kind: "k", j: j || 52, tier: skinTier(j || 52) }; ARW.banner(d.tier); setTimeout(() => ARW.showReel(d, PR), 900); };
})();
