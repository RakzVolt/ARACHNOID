(function () {
  "use strict";
  if (window.ARW) return;
  const ARW = (window.ARW = {});
  const $ = (s, r) => (r || document).querySelector(s);
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[(Math.random() * a.length) | 0];
  const TAU = Math.PI * 2;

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
  const itemName = (d) => d.kind == "c" ? d.amt + " Koin" : d.kind == "s" ? ((function () { try { return String((SK[S.eq | 0] || SK[0]).k || "").split("|")[d.slot]; } catch (e) { return ""; } })() || "Skill " + (d.slot + 1)) + " · Lv " + d.lv : (SK[d.j] ? SK[d.j].n : "Skin") + " (Skin)";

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

  const CSS = `
#wconf{position:fixed;inset:0;width:100vw;height:100vh;z-index:120;pointer-events:none}
#wcrate{position:fixed;inset:0;z-index:110;display:none;opacity:0;transition:opacity .35s;pointer-events:none;overflow:hidden;font-family:"Chakra Petch",sans-serif;--rc:#fff;--rc2:#888;--bh:min(84vh,340px);--bw:calc(var(--bh)*.76);--wv:calc(var(--bh)*.64);--rh:calc(var(--wv)/3)}
#wcrate.on{display:block}
#wcrate.show{opacity:1;pointer-events:auto}
#wcrate .wc-dim{position:absolute;inset:0;background:linear-gradient(180deg,rgba(4,2,14,.72),rgba(4,2,14,.42) 30%,rgba(4,2,14,.5) 70%,rgba(4,2,14,.8));transition:opacity .7s}
#wcrate.rev .wc-dim{opacity:.5}
#wcrate .wc-fade{position:absolute;left:0;right:0;bottom:0;height:46%;background:linear-gradient(0deg,rgba(6,3,20,.92),rgba(6,3,20,.55) 55%,transparent);opacity:0;transition:opacity .7s}
#wcrate.rev .wc-fade{opacity:1}
#wcrate .wc-rays{position:absolute;left:50%;top:46%;width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;background:repeating-conic-gradient(from 0deg,color-mix(in srgb,var(--rc) 42%,transparent) 0 5deg,transparent 5deg 15deg);-webkit-mask:radial-gradient(circle,#000 0,rgba(0,0,0,.5) 14%,transparent 34%);mask:radial-gradient(circle,#000 0,rgba(0,0,0,.5) 14%,transparent 34%);animation:wcrot 30s linear infinite;opacity:.55;will-change:transform}
#wcrate.rev .wc-rays{opacity:.3}
@keyframes wcrot{to{transform:rotate(360deg)}}
#wcrate .wc-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#wcrate .wc-ic{width:100%;height:100%;display:flex;align-items:center;justify-content:center}
#wcrate .wc-ic canvas,#wcrate .wc-ic img{position:static!important;inset:auto!important;display:block;width:100%!important;height:100%!important;object-fit:contain;filter:drop-shadow(0 3px 0 rgba(0,0,0,.55))}
#wcrate .wc-box{position:absolute;left:50%;top:50%;width:var(--bw);height:var(--bh);margin:calc(var(--bh)/-2) 0 0 calc(var(--bw)/-2);padding:calc(var(--bh)*.045) calc(var(--bh)*.05) 0;box-sizing:border-box;transition:opacity .5s,transform .6s cubic-bezier(.5,0,.8,.3);filter:drop-shadow(0 12px 28px rgba(0,0,0,.65));animation:wcbox .6s cubic-bezier(.2,1.4,.3,1) both}
@keyframes wcbox{0%{opacity:0;transform:scale(.7) translateY(30px)}100%{opacity:1;transform:none}}
#wcrate.rev .wc-box{opacity:0;transform:scale(1.18);pointer-events:none}
#wcrate .wc-box::before{content:"";position:absolute;inset:0;clip-path:polygon(0 12px,12px 0,calc(100% - 12px) 0,100% 12px,100% calc(100% - 12px),calc(100% - 12px) 100%,12px 100%,0 calc(100% - 12px));background:linear-gradient(180deg,#fff,var(--rc) 7%,var(--rc2) 93%,#fff)}
#wcrate .wc-box::after{content:"";position:absolute;inset:4px;clip-path:polygon(0 10px,10px 0,calc(100% - 10px) 0,100% 10px,100% calc(100% - 10px),calc(100% - 10px) 100%,10px 100%,0 calc(100% - 10px));background:repeating-linear-gradient(180deg,transparent 0 calc(var(--bh)*.19),rgba(0,0,0,.4) calc(var(--bh)*.19) calc(var(--bh)*.19 + 3px)),repeating-linear-gradient(90deg,rgba(255,255,255,.04) 0 6px,transparent 6px 14px),linear-gradient(90deg,color-mix(in srgb,var(--rc2) 45%,#160a06),color-mix(in srgb,var(--rc) 24%,#2c170c) 50%,color-mix(in srgb,var(--rc2) 45%,#160a06))}
#wcrate .wc-box>*{position:relative;z-index:1}
#wcrate .wc-bt{height:calc(var(--bh)*.075);display:flex;align-items:center;justify-content:center;font:400 clamp(11px,3.4vh,18px)/1 Bungee,"Chakra Petch",sans-serif;letter-spacing:.14em;color:#fff;text-shadow:0 2px 0 #000,0 0 12px var(--rc)}
#wcrate .wc-vwrap{position:relative;margin-top:calc(var(--bh)*.012)}
#wcrate .wc-vw{position:relative;height:var(--wv);width:84%;margin:0 auto;overflow:hidden;border:3px solid #eceff6;background:linear-gradient(180deg,rgba(0,0,0,.6),rgba(0,0,0,.18) 50%,rgba(0,0,0,.6)),#170c08;box-shadow:inset 0 0 24px #000,0 0 0 2px #000}
#wcrate .wc-vreel{position:absolute;left:0;right:0;top:0;will-change:transform}
#wcrate .wc-row{height:var(--rh);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(var(--rh)*.03);transform:scale(var(--s,.8));opacity:var(--o,.5);will-change:transform}
#wcrate .wc-row .rn{font:700 clamp(9px,2.5vh,14px)/1.05 "Chakra Petch",sans-serif;color:#fff;text-shadow:0 2px 0 #000;white-space:nowrap;max-width:96%;overflow:hidden;text-overflow:ellipsis;padding:.1em 0}
#wcrate .wc-row .ri{width:calc(var(--rh)*.6);height:calc(var(--rh)*.6)}
#wcrate .wc-row.hit{animation:wchit .7s ease-out}
@keyframes wchit{0%{filter:brightness(2.6)}100%{filter:none}}
#wcrate .wc-sel{position:absolute;left:0;right:0;top:var(--rh);height:var(--rh);border:3px solid #ff2d3a;box-shadow:0 0 14px #ff2d3a,inset 0 0 18px rgba(255,45,58,.35);pointer-events:none;z-index:2;animation:wcsel 1s ease-in-out infinite}
@keyframes wcsel{50%{box-shadow:0 0 24px #ff2d3a,inset 0 0 26px rgba(255,45,58,.5)}}
#wcrate .wc-ar{position:absolute;top:calc(var(--rh) + var(--rh)/2 - var(--bh)*.045);width:8.5%;height:calc(var(--bh)*.09);background:linear-gradient(135deg,#f2c4ff,#b04cff 45%,#4a12a8);clip-path:polygon(0 0,100% 50%,0 100%,32% 50%);filter:drop-shadow(0 0 8px #b04cff);animation:wcar .8s ease-in-out infinite}
#wcrate .wc-ar.l{left:-.5%}#wcrate .wc-ar.r{right:-.5%;transform:scaleX(-1);animation-name:wcar2}
@keyframes wcar{50%{transform:translateX(4px)}}@keyframes wcar2{0%,100%{transform:scaleX(-1)}50%{transform:scaleX(-1) translateX(4px)}}
#wcrate .wc-bclaim{display:block;margin:calc(var(--bh)*.03) auto 0;padding:.4em 1.7em;border:3px solid #1a1a22;border-radius:3px;background:linear-gradient(180deg,#f2f3f8,#a4a6b6 55%,#82849a);color:#14141c;font:400 clamp(12px,3.6vh,19px)/1 Bungee,"Chakra Petch",sans-serif;letter-spacing:.1em;cursor:pointer;box-shadow:0 3px 0 #000,inset 0 2px 0 #fff;opacity:.75}
#wcrate .wc-bclaim.rd{opacity:1;background:linear-gradient(180deg,#fff,var(--rc) 50%,var(--rc2));animation:wcpulse 1.1s ease-in-out infinite}
#wcrate .wc-bclaim:active{transform:translateY(2px)}
#wcrate .wc-skip{position:absolute;right:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));padding:7px 14px;border:2px solid #fff6;border-radius:999px;background:#0008;color:#fff;font:700 13px "Chakra Petch",sans-serif;cursor:pointer;transition:opacity .3s}
#wcrate.rev .wc-skip{opacity:0;pointer-events:none}
#wcrate .wc-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}
#wcrate .wc-flash.go{animation:wcfl .9s ease-out}
@keyframes wcfl{0%{opacity:.95}100%{opacity:0}}
#wcrate .wc-plate{position:absolute;left:50%;bottom:calc(2.2vh + env(safe-area-inset-bottom,0px));width:min(94vw,740px);height:clamp(92px,28vh,150px);transform:translate(-50%,140%);transition:transform .75s cubic-bezier(.2,1.2,.3,1);display:flex;align-items:stretch}
#wcrate.rev .wc-plate{transform:translate(-50%,0)}
#wcrate .wc-plate::before{content:"";position:absolute;inset:0;clip-path:polygon(0 14%,3% 0,97% 0,100% 14%,100% 86%,97% 100%,3% 100%,0 86%);background:conic-gradient(from var(--ang,0deg),var(--rc),#fff,var(--rc2),var(--rc),var(--rc2),#fff,var(--rc));animation:wcang 5s linear infinite}
@property --ang{syntax:"<angle>";inherits:false;initial-value:0deg}
@keyframes wcang{to{--ang:360deg}}
#wcrate .wc-plate::after{content:"";position:absolute;inset:3px;clip-path:polygon(0 14%,3% 0,97% 0,100% 14%,100% 86%,97% 100%,3% 100%,0 86%);background:linear-gradient(100deg,rgba(14,8,36,.97),rgba(32,14,66,.95) 55%,rgba(14,8,36,.97));box-shadow:inset 0 0 40px color-mix(in srgb,var(--rc) 22%,transparent)}
#wcrate .wc-plate>*{position:relative;z-index:1}
#wcrate .wc-crest{flex:0 0 clamp(76px,24vh,128px);margin:0 0 0 clamp(8px,2vw,18px);align-self:center;height:clamp(76px,24vh,128px);position:relative;display:flex;align-items:center;justify-content:center}
#wcrate .wc-crest::before{content:"";position:absolute;inset:0;clip-path:polygon(50% 0,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%);background:linear-gradient(160deg,#fff,var(--rc) 40%,var(--rc2))}
#wcrate .wc-crest::after{content:"";position:absolute;inset:4px;clip-path:polygon(50% 0,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%);background:radial-gradient(circle at 50% 40%,color-mix(in srgb,var(--rc) 40%,#241a52),#0d0828 75%)}
#wcrate .wc-crest .wc-ic{position:relative;z-index:1;width:74%;height:74%;animation:wcfloat 2.6s ease-in-out infinite}
@keyframes wcfloat{50%{transform:translateY(-4%)}}
#wcrate .wc-info{flex:1;min-width:0;padding:0 clamp(8px,2vw,18px);display:flex;flex-direction:column;justify-content:center;gap:.5vh}
#wcrate .wc-lab{font:700 clamp(9px,2.3vh,13px)/1 "Chakra Petch",sans-serif;letter-spacing:.26em;color:var(--rc);text-shadow:0 0 12px var(--rc);opacity:0;transform:translateX(-14px);transition:all .5s .5s}
#wcrate.rev .wc-lab{opacity:1;transform:none}
#wcrate .wc-name{font:400 clamp(22px,7.4vh,50px)/1.1 Bungee,"Chakra Petch",sans-serif;letter-spacing:.03em;color:#fff;filter:drop-shadow(0 3px 0 rgba(8,2,28,.95));opacity:0;white-space:nowrap;overflow:visible;padding:.1em 0}
#wcrate.rev .wc-name{animation:wcnm .85s .55s cubic-bezier(.2,1.5,.3,1) both}
@keyframes wcnm{0%{opacity:0;transform:scale(2.6) translateY(-12px);filter:blur(14px) drop-shadow(0 0 20px #fff)}55%{opacity:1}100%{opacity:1;transform:none;filter:blur(0) drop-shadow(0 3px 0 rgba(8,2,28,.95))}}
#wcrate .wc-chips{display:flex;flex-wrap:wrap;gap:.6vh 6px;opacity:0;transform:translateY(10px);transition:all .5s 1.1s}
#wcrate.rev .wc-chips{opacity:1;transform:none}
#wcrate .wc-chips b{font:700 clamp(9px,2.2vh,12px)/1 "Chakra Petch",sans-serif;color:#fff;padding:.4em .9em;background:linear-gradient(180deg,color-mix(in srgb,var(--rc) 30%,#1a1240),#0f0a2c);clip-path:polygon(0 0,calc(100% - 7px) 0,100% 50%,calc(100% - 7px) 100%,0 100%);border-left:3px solid var(--rc);letter-spacing:.04em}
#wcrate .wc-chips b em{font-style:normal;color:var(--rc)}
#wcrate .wc-chips b.lv{display:inline-flex;gap:3px;align-items:center}
#wcrate .wc-chips b.lv u{width:9px;height:9px;background:#3a2f66;transform:rotate(45deg);display:inline-block}
#wcrate .wc-chips b.lv u.on{background:linear-gradient(135deg,#fff,var(--rc));box-shadow:0 0 8px var(--rc)}
#wcrate .wc-chips b.lv u.nw{animation:wcpip 1s .9s ease-in-out infinite}
@keyframes wcpip{50%{transform:rotate(45deg) scale(1.5);box-shadow:0 0 14px #fff}}
#wcrate .wc-claim{flex:0 0 auto;align-self:center;margin:0 clamp(10px,2.4vw,22px) 0 0;padding:clamp(9px,2.2vh,16px) clamp(18px,4vw,36px);border:0;background:linear-gradient(180deg,#fff,var(--rc) 45%,var(--rc2));color:#120633;font:400 clamp(14px,3.6vh,22px)/1 Bungee,"Chakra Petch",sans-serif;letter-spacing:.08em;cursor:pointer;clip-path:polygon(0 50%,12px 0,calc(100% - 12px) 0,100% 50%,calc(100% - 12px) 100%,12px 100%);position:relative;overflow:hidden;opacity:0;transform:scale(.6);transition:opacity .4s 1.3s,transform .5s 1.3s cubic-bezier(.2,1.6,.3,1);animation:wcpulse 1.3s ease-in-out infinite;pointer-events:none;text-shadow:0 1px 0 rgba(255,255,255,.6)}
#wcrate.fin .wc-claim{opacity:1;transform:none;pointer-events:auto}
#wcrate .wc-claim::after{content:"";position:absolute;top:0;bottom:0;width:36%;left:-50%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.9),transparent);transform:skewX(-20deg);animation:wcshine 2.2s ease-in-out infinite}
@keyframes wcshine{0%{left:-50%}60%,100%{left:140%}}
@keyframes wcpulse{50%{filter:drop-shadow(0 0 14px var(--rc))}}
#wcrate .wc-claim:active{transform:scale(.94)}
@media (max-aspect-ratio:1/1){#wcrate{--cw:min(30vw,22vh,150px)}#wcrate .wc-plate{flex-wrap:wrap;height:auto;min-height:150px;padding:10px 0}#wcrate .wc-info{flex-basis:50%}#wcrate .wc-claim{margin:6px auto 4px;flex-basis:100%}}
#wtoast{position:fixed;left:50%;top:calc(9vh + env(safe-area-inset-top,0px));z-index:112;pointer-events:none;display:none;transform:translateX(-50%);--rc:#ffd23f;--rc2:#c47a00}
#wtoast.go{display:flex;animation:wtin 3.6s cubic-bezier(.2,1.3,.3,1) forwards}
@keyframes wtin{0%{opacity:0;transform:translate(-50%,-40px) scale(.6)}10%{opacity:1;transform:translate(-50%,0) scale(1.08)}16%{transform:translate(-50%,0) scale(1)}84%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,-22px) scale(.94)}}
#wtoast .tw{position:relative;display:flex;align-items:center;gap:10px;padding:8px 22px 8px 10px;color:#fff;font:700 13px "Chakra Petch",sans-serif}
#wtoast .tw::before{content:"";position:absolute;inset:0;clip-path:polygon(0 50%,12px 0,calc(100% - 12px) 0,100% 50%,calc(100% - 12px) 100%,12px 100%);background:linear-gradient(180deg,#fff,var(--rc) 40%,var(--rc2))}
#wtoast .tw::after{content:"";position:absolute;inset:3px;clip-path:polygon(0 50%,10px 0,calc(100% - 10px) 0,100% 50%,calc(100% - 10px) 100%,10px 100%);background:linear-gradient(90deg,#1a0d44,#34166e 60%,#1a0d44)}
#wtoast .tw>*{position:relative;z-index:1}
#wtoast .ti{width:38px;height:38px;animation:wcfloat 1.4s ease-in-out infinite}
#wtoast .ti canvas{width:100%;height:100%}
#wtoast .tn{font:400 clamp(18px,4.4vh,26px)/1 Bungee,"Chakra Petch",sans-serif;color:var(--rc);text-shadow:0 2px 0 #120633,0 0 14px var(--rc)}
#wtoast .tl{display:block;font:700 10px/1 "Chakra Petch",sans-serif;letter-spacing:.26em;color:#cdbdff;margin-bottom:3px}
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
@media (prefers-reduced-motion:reduce){#wcrate .wc-rays,#wcrate .wc-plate::before{animation:none}}
`;
  let crate = null;
  function buildUI() {
    if (crate) return;
    const st = document.createElement("style"); st.id = "gm-wheel2"; st.textContent = CSS; document.head.appendChild(st);
    crate = document.createElement("div"); crate.id = "wcrate";
    crate.innerHTML =
      '<div class="wc-dim"></div><div class="wc-fade"></div><div class="wc-rays"></div><canvas class="wc-fx"></canvas>' +
      '<div class="wc-box"><div class="wc-bt"></div><div class="wc-vwrap"><div class="wc-vw"><div class="wc-vreel"></div><i class="wc-sel"></i></div><i class="wc-ar l"></i><i class="wc-ar r"></i></div><button class="wc-bclaim" type="button">CLAIM</button></div>' +
      '<div class="wc-plate"><div class="wc-crest"></div><div class="wc-info"><div class="wc-lab"></div><div class="wc-name"></div><div class="wc-chips"></div></div><button class="wc-claim" type="button">TERIMA</button></div>' +
      '<div class="wc-flash"></div><button class="wc-skip" type="button">Lewati ›</button>';
    document.body.appendChild(crate);
    const v = document.createElement("div"); v.id = "wvig"; document.body.appendChild(v);
    const b = document.createElement("div"); b.id = "wban"; document.body.appendChild(b);
    const t = document.createElement("div"); t.id = "wtoast"; document.body.appendChild(t);
  }

  /* ---------- nama + efek: dipakai di kartu, panel reveal, dan tag 3D ---------- */
  const skIdx = (n) => { try { return SK.findIndex((s) => s.n == n); } catch (e) { return -1; } };
  const SLOT_FX = ["Venom", "Tempest", "Nebula"];
  const skillName = (slot) => { try { const k = String((SK[S.eq | 0] || SK[0]).k || "").split("|"); return k[slot] || "Skill " + (slot + 1); } catch (e) { return "Skill " + (slot + 1); } };
  const fxSkin = (d) => (d.kind == "k" ? d.j : Math.max(0, skIdx(SLOT_FX[(d.slot | 0) % 3])));
  const baseName = (d) => (d.kind == "c" ? d.amt + " Koin" : d.kind == "s" ? skillName(d.slot) : SK[d.j] ? SK[d.j].n : "Skin");
  const nameHTML = (d) => { try { if (window.ARN && d.kind != "c") return ARN.html(baseName(d), fxSkin(d)); } catch (e) {} const s = document.createElement("span"); s.textContent = baseName(d); return s.innerHTML; };

  /* ---------- lapisan VFX 2D di belakang panel (mengikuti keluarga efek skin: api, es, petir, racun, dst.) ---------- */
  const FX = { cv: null, x: null, p: [], run: 0, on: 0, last: 0, W: 0, H: 0, d: 1, fam: "gold", pal: ["#ffd23f", "#fff2a8", "#ff9a1a"], rt: 0, acc: 0, spr: {}, boost: 0.5 };
  function glowSpr(col) {
    let s = FX.spr[col]; if (s) return s;
    s = FX.spr[col] = document.createElement("canvas"); s.width = s.height = 48;
    const x = s.getContext("2d"), g = x.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, "#fff"); g.addColorStop(0.28, col); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 48, 48);
    return s;
  }
  function fxFit() { if (!FX.cv) return; FX.d = Math.min(1.5, window.devicePixelRatio || 1); FX.W = innerWidth; FX.H = innerHeight; FX.cv.width = FX.W * FX.d; FX.cv.height = FX.H * FX.d; }
  function fxStart(sp, rt) {
    if (!FX.cv) { FX.cv = $(".wc-fx", crate); FX.x = FX.cv.getContext("2d"); addEventListener("resize", fxFit); }
    fxFit(); FX.fam = sp.fam; FX.pal = sp.p.slice(); if (FX.fam == "rgb") FX.pal = ["#ff3b5c", "#ffd23f", "#2fd07a", "#27b4ff", "#9b5de5"];
    FX.rt = rt; FX.p.length = 0; FX.boost = 0.5; FX.on = 1;
    if (!FX.run) { FX.run = 1; FX.last = performance.now(); requestAnimationFrame(fxLoop); }
  }
  function fxStop() { FX.on = 0; }
  function fxSpawn() {
    const W = FX.W, H = FX.H, f = FX.fam, P = FX.pal, c = () => pick(P);
    const add = (o) => FX.p.push(Object.assign({ t: 0, life: 2, vx: 0, vy: 0, r: 4, a: 1, k: "g", rot: 0, vr: 0, sw: rnd(0, 6), swa: 0 }, o));
    if (f == "fire") add({ x: rnd(W * 0.12, W * 0.88), y: H + 8, vx: rnd(-30, 30), vy: rnd(-140, -360), r: rnd(6, 17), life: rnd(1.4, 3), c: c(), swa: rnd(10, 46) });
    else if (f == "eclipse") { const a = rnd(0, TAU), v = rnd(30, 140); add({ x: W / 2 + Math.cos(a) * 40, y: H * 0.4 + Math.sin(a) * 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, r: rnd(4, 12), life: rnd(1.2, 2.6), c: c() }); }
    else if (f == "ice") add({ k: "s", x: rnd(0, W), y: -12, vx: rnd(-25, 25), vy: rnd(40, 120), r: rnd(3, 8), life: rnd(5, 9), c: c(), rot: rnd(0, 6), vr: rnd(-2, 2) });
    else if (f == "storm") { add({ x: rnd(0, W), y: rnd(0, H), vx: rnd(-240, 240), vy: rnd(-240, 240), r: rnd(3, 8), life: rnd(0.25, 0.6), c: c() }); if (Math.random() < 0.06) add({ k: "b", x: rnd(W * 0.15, W * 0.85), y: 0, life: 0.26, c: "#ffffff", seed: Math.random() * 99 }); }
    else if (f == "toxic" || f == "wave") add({ k: "o", x: rnd(0, W), y: H + 10, vx: rnd(-15, 15), vy: rnd(-50, -130), r: rnd(4, 13), life: rnd(2, 4.5), c: c(), swa: rnd(8, 26) });
    else if (f == "ghost") add({ x: rnd(0, W), y: rnd(H * 0.35, H), vx: rnd(-14, 14), vy: rnd(-34, -80), r: rnd(16, 34), life: rnd(2.5, 4.5), c: c(), a: 0.42, swa: 18 });
    else if (f == "neon" || f == "rgb") add({ x: rnd(0, W), y: rnd(H * 0.1, H * 0.95), vx: rnd(-110, 110), vy: rnd(-50, 50), r: rnd(3, 9), life: rnd(0.8, 1.8), c: f == "rgb" ? "hsl(" + ((Math.random() * 360) | 0) + ",95%,62%)" : c() });
    else if (f == "bounce" || f == "lotus") add({ k: "p", x: rnd(0, W), y: -12, vx: rnd(-30, 30), vy: rnd(50, 120), r: rnd(5, 10), life: rnd(5, 8), c: c(), rot: rnd(0, 6), vr: rnd(-3, 3), swa: rnd(14, 34) });
    else if (f == "ink") add({ k: "o", x: rnd(0, W), y: -10, vx: 0, vy: rnd(80, 190), r: rnd(3, 8), life: rnd(2, 4), c: c() });
    else if (f == "glitch") add({ k: "r", x: rnd(0, W), y: rnd(0, H), r: rnd(20, 90), life: rnd(0.08, 0.22), c: c(), a: 0.5 });
    else add({ k: "s", x: rnd(0, W), y: rnd(0, H), r: rnd(4, 11), life: rnd(0.8, 1.8), c: Math.random() < 0.4 ? "#ffffff" : c(), vy: rnd(-14, 6) });
  }
  function fxLoop(now) {
    if (!FX.on && !FX.p.length) { FX.run = 0; try { FX.x.clearRect(0, 0, FX.W, FX.H); } catch (e) {} return; }
    const dt = Math.min(0.05, (now - FX.last) / 1000); FX.last = now; const x = FX.x, W = FX.W, H = FX.H, f = FX.fam, t = now / 1000;
    x.setTransform(FX.d, 0, 0, FX.d, 0, 0); x.clearRect(0, 0, W, H);
    if (FX.on) {
      FX.boost += (1 - FX.boost) * Math.min(1, dt * 0.8);
      const rate = (f == "fire" || f == "storm" || f == "neon" || f == "rgb" ? 46 : 26) * (0.6 + 0.2 * FX.rt) * FX.boost * Math.min(1, innerWidth / 700 + 0.4);
      FX.acc += dt * rate; while (FX.acc > 1 && FX.p.length < 170) { FX.acc -= 1; fxSpawn(); } if (FX.acc > 1) FX.acc = 0;
    }
    x.globalCompositeOperation = "lighter";
    /* cahaya latar sesuai keluarga */
    if (f == "fire") { const g = x.createLinearGradient(0, H, 0, H * 0.45); g.addColorStop(0, FX.pal[0] + "88"); g.addColorStop(0.5, FX.pal[0] + "22"); g.addColorStop(1, "rgba(0,0,0,0)"); x.globalAlpha = (0.55 + 0.25 * Math.sin(t * 7) + 0.15 * Math.sin(t * 13)) * FX.boost; x.fillStyle = g; x.fillRect(0, H * 0.45, W, H * 0.55); }
    else if (f == "ice") { const g = x.createLinearGradient(0, 0, 0, H * 0.5); g.addColorStop(0, FX.pal[1] + "55"); g.addColorStop(1, "rgba(0,0,0,0)"); x.globalAlpha = 0.6 * FX.boost; x.fillStyle = g; x.fillRect(0, 0, W, H * 0.5); }
    else if (f == "eclipse") { const g = x.createRadialGradient(W / 2, H * 0.4, 6, W / 2, H * 0.4, Math.min(W, H) * 0.55); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.3, FX.pal[0] + "66"); g.addColorStop(0.55, FX.pal[1] + "22"); g.addColorStop(1, "rgba(0,0,0,0)"); x.globalAlpha = (0.7 + 0.2 * Math.sin(t * 2.4)) * FX.boost; x.fillStyle = g; x.fillRect(0, 0, W, H); }
    else if (f == "storm" && Math.sin(t * 2.3) > 0.97) { x.globalAlpha = 0.22; x.fillStyle = FX.pal[0]; x.fillRect(0, 0, W, H); }
    for (let i = FX.p.length - 1; i >= 0; i--) {
      const q = FX.p[i]; q.t += dt; const u = q.t / q.life; if (u >= 1) { FX.p.splice(i, 1); continue; }
      q.sw += dt * 3; q.x += (q.vx + Math.sin(q.sw) * q.swa) * dt; q.y += q.vy * dt; q.rot += q.vr * dt;
      const al = q.a * Math.sin(Math.PI * Math.min(1, u * 1.15));
      x.globalAlpha = Math.max(0, al);
      if (q.k == "g") { const r = q.r * (f == "fire" ? 1 - u * 0.6 : 1); x.drawImage(glowSpr(q.c), q.x - r, q.y - r, r * 2, r * 2); }
      else if (q.k == "s") { const r = q.r * (0.6 + 0.4 * Math.sin(q.t * 9)); x.save(); x.translate(q.x, q.y); x.rotate(q.rot); x.fillStyle = q.c; x.beginPath(); x.moveTo(0, -r); x.lineTo(r * 0.2, -r * 0.2); x.lineTo(r, 0); x.lineTo(r * 0.2, r * 0.2); x.lineTo(0, r); x.lineTo(-r * 0.2, r * 0.2); x.lineTo(-r, 0); x.lineTo(-r * 0.2, -r * 0.2); x.closePath(); x.fill(); x.restore(); }
      else if (q.k == "o") { x.strokeStyle = q.c; x.lineWidth = 1.6; x.beginPath(); x.arc(q.x, q.y, q.r, 0, TAU); x.stroke(); x.globalAlpha *= 0.25; x.fillStyle = q.c; x.fill(); }
      else if (q.k == "p") { x.save(); x.translate(q.x, q.y); x.rotate(q.rot); x.fillStyle = q.c; x.beginPath(); x.ellipse(0, 0, q.r, q.r * 0.45, 0, 0, TAU); x.fill(); x.restore(); }
      else if (q.k == "r") { x.fillStyle = q.c; x.fillRect(q.x, q.y, q.r, 3 + (q.seed || 4)); }
      else if (q.k == "b") { x.strokeStyle = "#fff"; x.lineWidth = 2.6; x.shadowColor = FX.pal[0]; x.shadowBlur = 16; x.lineJoin = "round"; x.beginPath(); let px = q.x, py = 0; x.moveTo(px, py); const sd = q.seed; for (let j = 1; j <= 9; j++) { px += (Math.sin(sd * j * 7.3) - 0.5 * 0) * 22; py += H / 9; x.lineTo(px, py); } x.stroke(); x.shadowBlur = 0; }
    }
    x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
    requestAnimationFrame(fxLoop);
  }

  /* ---------- kartu + reel horizontal ---------- */
  const KIND_TAG = { k: "SKIN", s: "SKILL", c: "KOIN" };
  function cardEl(d) {
    const c = document.createElement("div"); c.className = "wc-row"; c.style.setProperty("--ic", RAR[d.tier].c);
    c.innerHTML = '<div class="rn"></div><div class="ri"></div>';
    $(".ri", c).appendChild(iconNode(d)); $(".rn", c).textContent = baseName(d) + (d.kind == "s" ? " · Lv " + d.lv : "");
    c._d = d; return c;
  }
  function buildList(d, N) {
    const out = [], rndTier = () => { const r = Math.random(); return r < 0.34 ? 0 : r < 0.64 ? 1 : r < 0.86 ? 2 : r < 0.96 ? 3 : 4; };
    const pool = []; while (pool.length < 7) { const j = (Math.random() * SK.length) | 0; if (pool.indexOf(j) < 0) pool.push(j); }
    for (let i = 0; i < N; i++) {
      if (d.kind == "s") out.push({ kind: "s", slot: (Math.random() * 3) | 0, lv: 1 + ((Math.random() * 5) | 0), tier: rndTier() });
      else { const j = pool[(Math.random() * pool.length) | 0]; out.push({ kind: "k", j, tier: skinTier(j) }); }
    }
    return out;
  }
  function fillPlate(d) {
    const R = RAR[d.tier], crest = $(".wc-crest", crate); crest.textContent = ""; crest.appendChild(iconNode(d));
    $(".wc-lab", crate).textContent = (d.kind == "k" ? "SKIN BARU" : "SKILL NAIK LEVEL") + "  ·  " + R.tag.toUpperCase();
    $(".wc-name", crate).innerHTML = nameHTML(d);
    const ch = $(".wc-chips", crate); ch.textContent = "";
    const chip = (h, cls) => { const b = document.createElement("b"); if (cls) b.className = cls; b.innerHTML = h; ch.appendChild(b); };
    if (d.kind == "k") {
      const s = SK[d.j] || {};
      chip("HP <em>" + (s.hp || 0) + "</em>"); chip("ATK <em>" + (s.at || 0) + "</em>");
      String(s.k || "").split("|").filter(Boolean).forEach((k) => chip(k.replace(/</g, "")));
    } else {
      let pips = ""; for (let i = 1; i <= 5; i++) pips += '<u class="' + (i <= d.lv ? "on" : "") + (i == d.lv ? " nw" : "") + '"></u>';
      chip("LEVEL " + pips, "lv"); chip("<em>" + d.lv + "</em> / 5"); chip("Slot <em>" + (d.slot + 1) + "</em>");
    }
  }

  let busyUI = 0;
  ARW.showReel = function (d, PR, onDone) {
    buildUI(); cfInit(); if (busyUI) return; busyUI = 1;
    const rt = d.tier, R = RAR[rt], N = 40, FIN = 34, list = buildList(d, N + 6);
    list[FIN] = d;
    crate.className = "on"; crate.style.setProperty("--rc", R.c); crate.style.setProperty("--rc2", R.c2);
    const reel = $(".wc-vreel", crate), win = $(".wc-vw", crate); reel.textContent = ""; reel.style.transition = "none";
    $(".wc-bt", crate).textContent = d.kind == "k" ? "PETI SKIN" : "PETI SKILL";
    const bcl = $(".wc-bclaim", crate); bcl.classList.remove("rd"); bcl.onclick = () => { if (!done) fin(); };
    const cards = list.map((it) => { const c = cardEl(it); reel.appendChild(c); return c; });
    fillPlate(d);
    const sp = (window.ARN && ARN.spec) ? ARN.spec(fxSkin(d)) : { fam: "gold", p: [R.c, "#ffffff", R.c2] };
    fxStart(sp, rt);
    requestAnimationFrame(() => crate.classList.add("show"));
    ARW.play("ui_open", 0.7);
    let winH = 200, step = 66;
    const measure = () => { winH = win.clientHeight || 200; step = cards[0].offsetHeight || 66; };
    const centerY = (i) => i * step + step / 2 - winH / 2;
    const jit = rnd(-0.3, 0.3) * step;
    const dur = 4600 + rt * 420, t0 = performance.now() + 500; let revd = 0, lastI = -1, done = 0, prevNm = null, claimed = 0;
    const shine = (c, on) => { if (!c) return; const nm = $(".rn", c); if (on) nm.innerHTML = nameHTML(c._d) + (c._d.kind == "s" ? ' <small style="font-size:.72em;color:#cfe">Lv ' + c._d.lv + "</small>" : ""); else nm.textContent = baseName(c._d) + (c._d.kind == "s" ? " · Lv " + c._d.lv : ""); };
    const lay = (y) => {
      const mid = y + winH / 2 - step / 2, ci = Math.round(mid / step);
      for (let i = Math.max(0, ci - 3); i <= Math.min(cards.length - 1, ci + 3); i++) {
        const dd = Math.abs(i * step - mid) / step, f = Math.max(0, 1 - dd);
        cards[i].style.setProperty("--s", (0.78 + 0.26 * f).toFixed(3)); cards[i].style.setProperty("--o", (0.5 + 0.5 * f).toFixed(3));
      }
      return ci + 0;
    };
    measure(); reel.style.transform = "translateY(" + -centerY(0) + "px)"; lay(centerY(0));
    function fin() {
      if (done) return; done = 1;
      measure(); reel.style.transition = "transform .45s cubic-bezier(.2,1.5,.35,1)"; const fx0 = centerY(FIN); reel.style.transform = "translateY(" + -fx0 + "px)"; lay(fx0); bcl.classList.add("rd");
      cards[FIN].classList.add("hit"); shine(prevNm, 0); shine(cards[FIN], 1);
      ARW.play("reel_stop", 0.9); setTimeout(() => ARW.play(R.snd, 0.9), 120);
      $(".wc-flash", crate).classList.remove("go"); void crate.offsetWidth; $(".wc-flash", crate).classList.add("go");
      cfBurst("cannons", R.conf, rt >= 4 ? CFC.fire.concat(CFC.gold) : rt == 3 ? CFC.gold : rt == 2 ? CFC.royal : rt == 1 ? CFC.cool : CFC.std);
      ARW.play("confetti_pop", 0.8);
      const goRev = () => {
        if (revd || !crate.classList.contains("on")) return; revd = 1;
        crate.classList.add("rev"); FX.boost = 1.4; ARW.reveal(d); ARW.play(d.kind == "k" ? "skin_unlock" : "skill_up", 0.85);
        if (rt >= 2) cfBurst("rain", Math.round(R.conf * 0.4), rt >= 4 ? CFC.fire : rt == 3 ? CFC.gold : CFC.royal);
        if (rt >= 3) setTimeout(() => { cfBurst("burst", 110, CFC.gold); ARW.play("confetti_pop", 0.6, 1.1); }, 500);
        setTimeout(() => { crate.classList.add("fin"); }, 1500);
      };
      bcl.onclick = goRev; setTimeout(goRev, 1900);
      if (onDone) onDone();
    }
    let ci0 = -1;
    function step_(now) {
      if (!crate.classList.contains("on") || done) return;
      const k = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 4);
      const x = (centerY(FIN) + jit) * e + centerY(0) * (1 - e);
      reel.style.transform = "translateY(" + -x + "px)";
      const ci = lay(x);
      if (ci != lastI) { lastI = ci; ARW.play("reel_tick", 0.5, 0.9 + (1 - k) * 0.45 + Math.random() * 0.05); if (cards[ci]) { shine(prevNm, 0); shine(cards[ci], 1); prevNm = cards[ci]; } }
      if (k >= 1) fin(); else requestAnimationFrame(step_);
    }
    requestAnimationFrame(step_);
    $(".wc-skip", crate).onclick = () => { if (!done) fin(); };
    const claim = () => {
      if (claimed || !crate.classList.contains("fin")) return; claimed = 1;
      removeEventListener("keydown", onKey);
      ARW.play("claim", 0.9); cfBurst("burst", 70, CFC.gold);
      crate.classList.remove("show"); ARW.release();
      setTimeout(() => { crate.className = ""; fxStop(); busyUI = 0; }, 420);
      try { toast("Diterima: " + itemName(d), "coin"); } catch (e) {}
    };
    const onKey = (e) => { if (e.code == "Enter" || e.code == "NumpadEnter") { e.preventDefault(); claim(); } };
    addEventListener("keydown", onKey);
    $(".wc-claim", crate).onclick = claim;
    /* pengaman: bila tidak ditekan, tutup sendiri (hadiah sudah masuk sejak undian) */
    setTimeout(() => { if (!claimed && crate.classList.contains("on")) { crate.classList.add("fin"); claim(); } }, 150000);
  };

  ARW.banner = function (rt) {
    buildUI(); const R = RAR[rt], b = $("#wban"), v = $("#wvig");
    b.style.setProperty("--rc", R.c); b.className = ""; b.style.display = "block"; b.innerHTML = "<b>" + R.n.split("").map((c, i) => '<i style="animation-delay:' + i * 0.06 + 's">' + c + "</i>").join("") + "</b><small>" + R.tag.toUpperCase() + "</small>";
    v.style.setProperty("--vc", R.c); v.classList.remove("go"); void v.offsetWidth; v.classList.add("go");
    setTimeout(() => b.classList.add("out"), 1700); setTimeout(() => { b.style.display = "none"; }, 2300);
  };
  /* hadiah koin: tidak memakai panel reel, cukup kartu kecil */
  ARW.coinToast = function (d) {
    buildUI(); const t = $("#wtoast"), R = RAR[d.tier]; t.className = "";
    const col = d.tier >= 2 ? R.c : "#ffd23f", col2 = d.tier >= 2 ? R.c2 : "#c47a00";
    t.style.setProperty("--rc", col); t.style.setProperty("--rc2", col2);
    t.innerHTML = '<div class="tw"><div class="ti"></div><div><span class="tl">UNDIAN HARIAN</span><b class="tn">+0</b></div></div>';
    $(".ti", t).appendChild(coinIcon(d.amt)); const tn = $(".tn", t); void t.offsetWidth; t.className = "go";
    const t0 = performance.now() + 250; (function cnt(now) { const k = clamp((now - t0) / 1000, 0, 1); tn.textContent = "+" + Math.round(d.amt * (1 - Math.pow(1 - k, 3))) + " KOIN"; if (k < 1) requestAnimationFrame(cnt); })(performance.now());
    ARW.play("coin_get", 0.85); setTimeout(() => ARW.play("coin_get", 0.6, 1.15), 220);
  };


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
  function glowTexW() { const A = window.ARA; try { if (A && A.tGlow) return A.tGlow(); } catch (e) {} if (!glowTexW.t) { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "#fff"); g.addColorStop(0.3, "rgba(255,255,255,.5)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); glowTexW.t = new (T3().CanvasTexture)(c); } return glowTexW.t; }
  /* kristal skill: inti berfaset, tiga cincin emas bergimbal, permata mengorbit, tanda level; tanpa kerucut */
  function skillOrb(idx, lv, big) {
    const T = T3(), g = new T.Group(), col = [0xa8ff5c, 0x5cd0ff, 0xff7ad8][(idx || 0) % 3], gd = gold();
    const cm = new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1, metalness: 0.2, roughness: 0.1, transparent: true, opacity: 0.93, flatShading: true });
    const core = new T.Mesh(new T.IcosahedronGeometry(0.5, 0), cm); core.scale.set(0.88, 1.3, 0.88); g.add(core);
    const inner = new T.Mesh(new T.OctahedronGeometry(0.26, 0), new T.MeshBasicMaterial({ color: 0xffffff })); inner.scale.y = 1.4; g.add(inner);
    const rings = [0.82, 0.98, 1.14].map((r, i) => { const m = new T.Mesh(new T.TorusGeometry(r, 0.04 - i * 0.006, 8, 56), gd); g.add(m); return m; });
    const gm = new T.MeshStandardMaterial({ color: 0xffffff, emissive: col, emissiveIntensity: 1.1, metalness: 0.3, roughness: 0.15, flatShading: true });
    const gems = []; for (let i = 0; i < 6; i++) { const m = new T.Mesh(new T.OctahedronGeometry(0.1, 0), gm); m.scale.y = 1.5; g.add(m); gems.push(m); }
    const glow = new T.Sprite(new T.SpriteMaterial({ map: glowTexW(), color: col, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.85, fog: false })); const gsz = big ? 3.4 : 1.8; glow.scale.setScalar(gsz); glow.position.z = -0.3; g.add(glow);
    const pips = []; const pg = new T.Group(); pg.position.y = -1.5; g.add(pg);
    if (lv) for (let i = 0; i < 5; i++) { const on = i < lv, m = new T.Mesh(new T.OctahedronGeometry(0.1, 0), new T.MeshStandardMaterial({ color: on ? 0xffffff : 0x3a2f66, emissive: on ? col : 0x000000, emissiveIntensity: on ? 1.3 : 0, metalness: 0.3, roughness: 0.2, flatShading: true })); m.position.x = (i - 2) * 0.3; m.scale.y = 1.3; pg.add(m); pips.push(m); }
    g.userData.tick = (t) => {
      core.rotation.y = t * 1.2; core.rotation.x = Math.sin(t * 0.8) * 0.25; inner.rotation.y = -t * 2.4;
      rings[0].rotation.set(t * 0.9, t * 0.5, 0.3); rings[1].rotation.set(1.1, -t * 0.7, t * 0.4); rings[2].rotation.set(-t * 0.5, 0.6, -t * 0.8);
      gems.forEach((m, i) => { const a = t * 1.5 + (i / 6) * TAU, r = 1.3 + 0.12 * Math.sin(t * 2 + i); m.position.set(Math.cos(a) * r, Math.sin(a * 0.7 + i) * 0.45, Math.sin(a) * r); m.rotation.y = t * 3 + i; });
      glow.material.opacity = 0.65 + 0.25 * Math.sin(t * 3); const s = gsz - 0.2 + 0.3 * Math.sin(t * 2.2) * (big ? 1 : 0.4); glow.scale.set(s, s, 1);
      pips.forEach((m, i) => { if (i == lv - 1) m.scale.setScalar(1.3 + 0.35 * Math.sin(t * 6)); m.rotation.y = t * 2 + i; });
    };
    if (big) g.scale.setScalar(1.15);
    return g;
  }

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
  const idle = (m, dt) => {
    if (typeof anim != "function") return;
    let o = null, sw = 0; try { o = OB; OB = []; sw = 1; } catch (e) {}
    try { anim(m, dt || 0.016, 0); } catch (e) {} finally { if (sw) { try { OB = o; } catch (e) {} } }
  };
  const SKIN_S = 0.8;
  let _bd = null;
  function backdrop() {
    const T = T3();
    if (!_bd) { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, "rgba(6,2,22,.9)"); g.addColorStop(0.55, "rgba(6,2,22,.62)"); g.addColorStop(1, "rgba(6,2,22,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); _bd = new T.CanvasTexture(c); }
    const m = new T.Mesh(new T.PlaneGeometry(17, 13), new T.MeshBasicMaterial({ map: _bd, transparent: true, depthWrite: false, fog: false })); m.position.set(0, 1.2, -0.7); m.renderOrder = -5; m.frustumCulled = false; return m;
  }
  ARW.reward = function (A, KIND, PR, d) {
    const T = T3();
    if (d && d.kind == "k" && typeof mk == "function" && SK[d.j]) {
      try {
        const m = mk(SK[d.j]); m.scale.setScalar(SKIN_S); m.rotation.y = Math.PI;
        const g = new T.Group(); g.add(backdrop()); g.add(m); g.userData.skin = 1; g.userData.aura = m.userData && m.userData.aura;
        let tag = null; try { if (window.ARN && ARN.sprite) { tag = ARN.sprite(SK[d.j].n, d.j, false, 0.62); tag.position.set(0, 3.5, 0); g.add(tag); } } catch (e) {}
        g.userData.tick = (t, dt) => { idle(m, dt); if (tag && tag.userData.upd) tag.userData.upd(performance.now()); };
        return g;
      } catch (e) { console.warn("reward skin", e); }
    }
    if (d && d.kind == "s") {
      const g = new T.Group(), o = skillOrb(d.slot, d.lv, 1); o.position.y = 0.2; g.add(backdrop()); g.add(o);
      let tag = null; try { if (window.ARN && ARN.sprite) { tag = ARN.sprite(skillName(d.slot), fxSkin(d), false, 0.62); tag.position.set(0, 2.0, 0); g.add(tag); } } catch (e) {}
      g.userData.tick = () => { if (tag && tag.userData.upd) tag.userData.upd(performance.now()); };
      return g;
    }
    return ARW.prop(A.idx, KIND, PR);
  };
  /* hadiah skin/skill baru muncul setelah reel berhenti dan ditahan sampai tombol TERIMA ditekan */
  ARW.reveal = function (d) {
    const c = ARW._ctx; if (!c || !c.W) return; const W = c.W, R = RAR[d.tier];
    while (W.rew.children.length) W.rew.remove(W.rew.children[0]);
    let pp; try { pp = ARW.reward({ idx: ARW._idx }, c.KIND, c.PR, d); } catch (e) { console.warn("reveal", e); return; }
    W.rew.add(pp); W.rew.position.set(0, c.WH + 1.1, 1.2); W.rew.rotation.y = 0; W.rew.scale.setScalar(0.001); W.rew.visible = true;
    W.revT = performance.now(); W.hold = 1; W.holdY = d.kind == "k" ? 2.0 : 2.6; W.holdLook = d.kind == "k" ? 0.55 : 0.2; W.holdDist = d.kind == "k" ? 1.6 : 0;
    c.CN.shake = Math.max(c.CN.shake || 0, 0.45 + d.tier * 0.2);
    try { c.spark(120, 0, c.WH + 1.1 + 2.4, 1, 6, 9, R.h, 0xffffff); } catch (e) {}
    try { if (pp.userData.aura && window.ARA && ARA.bloom) ARA.bloom(pp.userData.aura, 2.4); } catch (e) {}
  };
  ARW.release = function () { const c = ARW._ctx; if (!c || !c.W) return; c.W.hold = 0; c.W.rewT = performance.now() - 3600; };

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


  ARW.tick = function (sp) { ARW.play("wheel_tick", 0.5 + 0.3 * sp, 0.85 + sp * 0.35 + Math.random() * 0.06); };
  ARW.onSpin = function () { buildUI(); ARW.preload(); ARW.play("wheel_start", 0.8); };
  ARW.frameSpin = function (ctx, A, k) {
    const W = ctx.W; if (!A.d || !W) return; const R = RAR[A.d.tier];
    if (k > 0.55 && !A.hint) { A.hint = 1; }
    if (A.hint && Math.random() < 0.35 + 0.4 * A.d.tier * 0.2) ctx.spark(1, (Math.random() - 0.5) * 2 * ctx.R, ctx.WH + 1.1 + (Math.random() - 0.5) * 2 * ctx.R, 0.8, 1.5, 4, R.h, 0xffffff);
  };
  ARW.finish = function (A, ctx) {
    const d = A.d || ARW.describe(A.idx, null, ctx.KIND, ctx.PR), rt = d.tier, R = RAR[rt];
    ARW._ctx = ctx; ARW._idx = A.idx;
    ARW.play("wheel_stop", 0.9); ctx.CN.shake = R.shake;
    const T = T3(), pos = new T.Vector3(0, ctx.WH + 1.1 - 1.7, 1.2);
    if (d.kind == "c") {
      /* koin: tanpa panel reel, hanya kartu kecil dan hujan koin */
      ARW.aura(rt, { W: ctx.W, pos });
      cfBurst("cannons", Math.round(R.conf * 0.3), rt >= 3 ? CFC.gold : CFC.std);
      ARW.play("confetti_pop", 0.7); ARW.coinToast(d);
    } else {
      /* skin / skill: banner rarity, lalu reel horizontal, lalu hadiah 3D ditahan sampai TERIMA */
      ctx.W.hold = 1;
      ARW.banner(rt);
      if (d.kind == "s") ARW.aura(rt, { W: ctx.W, pos });
      cfBurst("cannons", Math.round(R.conf * 0.35), rt >= 3 ? CFC.gold : CFC.std);
      ARW.play("confetti_pop", 0.7);
      setTimeout(() => ARW.showReel(d, ctx.PR), 2100 + rt * 150);
    }
    return d;
  };
  ARW.tickProps = function (g, t, dt) { g.traverse(function (o) { if (o.userData && o.userData.tick) o.userData.tick(t, dt); }); };
  ARW.testReel = function (kind, tier, j) { const PR = [50, 100, 200, 300, 500, 800, 1500, 2500, 10000]; const d = kind == "s" ? { kind: "s", slot: 1, lv: 3, tier: tier == null ? 2 : tier } : { kind: "k", j: j || 40, tier: skinTier(j || 40) }; ARW.banner(d.tier); setTimeout(() => ARW.showReel(d, PR), 900); };
})();
