// @ts-nocheck
/* =====================================================================
   PVP ELYSIUM
   - tantang pemain lain dari daftar pemain (tombol PVP)
   - lawan bisa Terima atau Tolak (popup dengan hitung mundur)
   - taruhan koin opsional (0 / 100 / 500 / 2000)
   - duel di Arena Elysium, semua skill dan serangan dasar mengenai lawan
   - hasil menang / kalah / seri, catatan W-L tersimpan
   Protokol lewat toMate -> onDirect:
     pvq {r,s}  tantangan      pva {r}   diterima     pvd {r,y}  ditolak/sibuk
     pvx {r}    dibatalkan     pvh {r,m,x,z} pukulan   pve {r,l,d,nf} selesai
   ===================================================================== */
(function() {
  "use strict";
  if (window.PVP || typeof onDirect === "undefined" || !window.ELY || !ELY.open || typeof toMate === "undefined") return;
  const PVP = (window.PVP = {});
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const STAKES = [0, 100, 500, 2000];
  const DUR = 90000,
    COUNT = 3200,
    REQ_T = 20000,
    ASK_T = 15000;
  const dmgK = 0.045,
    capHit = 0.4,
    capSec = 0.5;
  const now = () => performance.now();
  let out = null,
    inn = null,
    F = null,
    seq = 0;
  const muted = new Map();
  const rid = () => (MYID.slice(-4) + (++seq).toString(36) + Math.floor(Math.random() * 1296).toString(36)).replace(/[^A-Za-z0-9]/g, "").slice(0, 10);
  const rec = () => (S.pvp = S.pvp || {
    w: 0,
    l: 0,
    d: 0
  });
  const coins = () => (Number.isFinite(S.coins) ? S.coins : 0);
  const canFight = () => LOBBY && st == "play" && !F;
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  /* ---------- gaya ---------- */
  const css = document.createElement("style");
  css.textContent = `
  body.lobby.pvp #hud .btns{display:block !important}
  body.pvp #wprompt,body.pvp #tod{display:none !important}
  .pvm{position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:rgba(2,6,16,.62);backdrop-filter:blur(3px);animation:pvIn .25s ease-out both}
  @keyframes pvIn{from{opacity:0}to{opacity:1}}
  .pvm.hide{display:none}
  .pvc{width:min(420px,92vw);padding:0;border:2px solid transparent;border-radius:0;background:linear-gradient(170deg,#173266,#080f24 70%) padding-box,linear-gradient(#fff0b8,#a8661a) border-box;clip-path:polygon(16px 0,100% 0,100% calc(100% - 16px),calc(100% - 16px) 100%,0 100%,0 16px);color:#fff;font-family:var(--fb,system-ui),sans-serif}
  .pvc h2{margin:0;padding:10px 16px;font:400 18px/1.1 var(--fd,"Bungee"),sans-serif;letter-spacing:.04em;color:#2a1700;background:linear-gradient(#fff0b8,#a8661a);text-transform:uppercase}
  .pvc .pvb{padding:14px 16px 6px;font-size:13px;line-height:1.35;color:#cfe0ff}
  .pvc .pvb b{color:#ffe27a}
  .pvs{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:6px 16px 10px}
  .pvs button{min-height:44px;border:2px solid #34508c;background:#0c1a3a;color:#cfe0ff;font:400 12px/1.1 var(--fd,"Bungee"),sans-serif;letter-spacing:.04em;text-transform:uppercase;cursor:pointer;clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%)}
  .pvs button small{display:block;font:400 10px/1.2 system-ui,sans-serif;color:#8fb0ee;text-transform:none;margin-top:2px}
  .pvs button.on{border-color:#ffd24a;background:linear-gradient(#5a4310,#2c2108);color:#fff4c4}
  .pvs button.off{opacity:.35;pointer-events:none}
  .pvr{display:flex;gap:8px;padding:6px 16px 16px}
  .pvr button{flex:1;min-height:44px;border:0;font:400 13px/1 var(--fd,"Bungee"),sans-serif;letter-spacing:.05em;text-transform:uppercase;cursor:pointer;clip-path:polygon(10px 0,100% 0,calc(100% - 10px) 100%,0 100%)}
  .pvr .go{background:linear-gradient(#e3ff7a,#9fd424 48%,#4f8a0a);color:#102300;box-shadow:inset 0 -4px 0 rgba(0,0,0,.22)}
  .pvr .no{background:linear-gradient(#6a2630,#2a0c12);color:#ffc2c8;box-shadow:inset 0 -4px 0 rgba(0,0,0,.3)}
  .pvw{position:fixed;left:50%;top:calc(76px + var(--sa,0px));transform:translateX(-50%);z-index:39;display:flex;align-items:center;gap:10px;padding:8px 12px;background:linear-gradient(#173266,#080f24);border:2px solid #ffd24a;color:#fff;font:400 12px/1.2 var(--fd,"Bungee"),sans-serif;letter-spacing:.04em;clip-path:polygon(10px 0,100% 0,calc(100% - 10px) 100%,0 100%)}
  .pvw i{width:14px;height:14px;border:3px solid #ffd24a;border-right-color:transparent;border-radius:50%;animation:pvSp .8s linear infinite}
  @keyframes pvSp{to{transform:rotate(360deg)}}
  .pvw button{border:0;padding:6px 10px;background:#6a2630;color:#ffc2c8;font:inherit;cursor:pointer}
  #pvh{position:fixed;left:50%;top:calc(62px + var(--sa,0px));transform:translateX(-50%);z-index:12;display:none;pointer-events:none;text-align:center;font-family:var(--fd,"Bungee"),sans-serif}
  body.pvp #pvh{display:block}
  #pvh .tm{font-size:28px;line-height:1;color:#ffe27a;-webkit-text-stroke:5px #1a0c47;paint-order:stroke;text-shadow:0 3px 0 rgba(0,0,0,.55)}
  #pvh .tm small{display:block;font-size:9px;color:#b8d0ff;margin-top:4px;letter-spacing:.1em;-webkit-text-stroke:3px #1a0c47;paint-order:stroke}
  #pvh .sr{display:block;margin:6px auto 0;pointer-events:auto;border:0;padding:5px 12px;background:rgba(106,38,48,.85);color:#ffc2c8;font:400 10px/1 var(--fd,"Bungee"),sans-serif;letter-spacing:.06em;cursor:pointer;clip-path:polygon(6px 0,100% 0,calc(100% - 6px) 100%,0 100%)}
  body.pvp .mp-mini,body.pvp #tod{display:none !important}
  #pvr{position:absolute;display:none;width:236px;height:98px;z-index:6;pointer-events:none;transform:scaleX(-1)}
  body.pvp #pvr{display:block}
  #pvr .nmb,#pvr .hpl{transform:scaleX(-1)}
  #pvr .hpn{transform:translateY(-50%) scaleX(-1)}
  #pvc{position:fixed;inset:0;z-index:13;display:none;align-items:center;justify-content:center;pointer-events:none;font:400 min(30vw,150px)/1 var(--fd,"Bungee"),sans-serif;color:#fff;text-shadow:0 6px 0 #1c3a8a,0 0 30px rgba(120,200,255,.8)}
  #pvc.on{display:flex}
  #pvc.go{font-size:min(14vw,72px);color:#ffe27a;text-shadow:0 5px 0 #7a4c06,0 0 30px rgba(255,210,90,.9)}
  #pvc span{animation:pvPop .6s cubic-bezier(.2,.9,.3,1.3) both}
  @keyframes pvPop{from{transform:scale(2.2);opacity:0}to{transform:scale(1);opacity:1}}
  #pvres{position:fixed;inset:0;z-index:41;display:none;flex-direction:column;align-items:center;justify-content:center;gap:6px;pointer-events:none;font-family:var(--fd,"Bungee"),sans-serif;text-align:center;background:radial-gradient(circle,rgba(0,0,0,0) 20%,rgba(2,6,16,.7))}
  #pvres.on{display:flex;animation:pvIn .3s both}
  #pvres h1{margin:0;font:400 min(15vw,76px)/1 var(--fd,"Bungee"),sans-serif;letter-spacing:.05em;animation:pvPop .6s both}
  #pvres.win h1{color:#ffe27a;text-shadow:0 6px 0 #7a4c06,0 0 36px rgba(255,210,90,.9)}
  #pvres.lose h1{color:#ff8a94;text-shadow:0 6px 0 #5a0c18,0 0 30px rgba(255,60,80,.7)}
  #pvres.draw h1{color:#cfe6ff;text-shadow:0 6px 0 #1c3a8a}
  #pvres p{margin:0;font-size:14px;color:#fff;text-shadow:0 2px 0 #000;letter-spacing:.05em}
  `;
  document.head.append(css);
  const mkEl = (tag, cls, txt) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  };
  const hud = mkEl("div");
  hud.id = "pvh";
  hud.innerHTML = '<div class="tm"><span id="pvt">90</span><small>DETIK</small></div>';
  const surBtn = mkEl("button", "sr", "Menyerah");
  hud.append(surBtn);
  const cdBox = mkEl("div");
  cdBox.id = "pvc";
  const resBox = mkEl("div");
  resBox.id = "pvres";
  document.body.append(hud, cdBox, resBox);
  const $p = (id) => document.getElementById(id);

  /* ---------- kirim pesan ---------- */
  const send = (id, o) => {
    try {
      toMate(id, o);
    } catch (e) {}
  };
  const peerName = (id) => {
    const p = PEERS.get(id);
    return (p && p.n) || "Lawan";
  };

  /* ---------- tantangan keluar ---------- */
  let modal = null;
  const closeModal = () => {
    if (modal) modal.remove();
    modal = null;
  };
  PVP.challenge = (id) => {
    if (!okId(id)) return;
    if (!MQ.up) return toast("Belum tersambung");
    if (!LOBBY || st != "play") return toast("PVP hanya bisa dari lobby");
    if (F) return toast("Kamu sedang duel");
    if (out) return toast("Tantangan sebelumnya masih menunggu");
    const p = PEERS.get(id);
    if (!p || p.w != "L" || !p.v) return toast(peerName(id) + " tidak ada di lobby");
    if (typeof closeSocial == "function") closeSocial();
    closeModal();
    let pick = 0;
    modal = mkEl("div", "pvm");
    const card = mkEl("div", "pvc"),
      grid = mkEl("div", "pvs");
    const name = peerName(id);
    const r = rec();
    card.append(mkEl("h2", "", "Tantang " + name));
    const body = mkEl("div", "pvb");
    body.innerHTML = "Duel 1 lawan 1 di <b>Arena Elysium</b>. Semua skill dan serangan dasarmu bisa dipakai. Catatanmu: <b>" + r.w + " menang · " + r.l + " kalah</b>.";
    card.append(body);
    const bs = STAKES.map((s, i) => {
      const b = mkEl("button", i == 0 ? "on" : "");
      b.innerHTML = (s ? fmt(s) + " koin" : "Tanpa taruhan") + "<small>" + (s ? "pemenang ambil " + fmt(s) : "hanya adu skill") + "</small>";
      if (s > coins()) b.classList.add("off");
      b.onclick = () => {
        pick = i;
        snd("ui");
        bs.forEach((x, j) => x.classList.toggle("on", j == i));
      };
      grid.append(b);
      return b;
    });
    const row = mkEl("div", "pvr"),
      go = mkEl("button", "go", "Kirim tantangan"),
      no = mkEl("button", "no", "Batal");
    go.onclick = () => {
      snd("ui");
      const s = STAKES[pick];
      if (s > coins()) return toast("Koinmu kurang");
      closeModal();
      sendChallenge(id, s);
    };
    no.onclick = () => {
      snd("ui");
      closeModal();
    };
    row.append(go, no);
    card.append(grid, row);
    modal.append(card);
    document.body.append(modal);
  };
  let waitBox = null;

  function sendChallenge(id, stake) {
    out = {
      id,
      r: rid(),
      stake,
      t: now()
    };
    send(id, {
      k: "pvq",
      r: out.r,
      s: stake
    });
    waitBox = mkEl("div", "pvw");
    const b = mkEl("button", "", "Batalkan");
    b.onclick = () => cancelOut(1);
    waitBox.append(mkEl("i"), mkEl("span", "", "Menunggu " + peerName(id) + "..."), b);
    document.body.append(waitBox);
    snd("ui");
  }

  function clearOut() {
    if (waitBox) waitBox.remove();
    waitBox = null;
    out = null;
  }

  function cancelOut(tell, msg) {
    if (!out) return;
    if (tell) send(out.id, {
      k: "pvx",
      r: out.r
    });
    clearOut();
    if (msg) toast(msg);
  }

  /* ---------- tantangan masuk ---------- */
  let askEl = null,
    askTm = 0;
  const closeAsk = () => {
    clearTimeout(askTm);
    if (askEl) askEl.remove();
    askEl = null;
    inn = null;
  };

  function showAsk(o, name) {
    closeAsk();
    inn = {
      id: o.i,
      r: o.r,
      stake: o.s,
      name
    };
    const box = mkEl("div", "mp-ask ask-inv"),
      hd = mkEl("div", "ask-hd"),
      bd = mkEl("div", "ask-bd"),
      tm = mkEl("div", "ask-time"),
      row = mkEl("div", "mp-acts");
    hd.append(typeof icon == "function" ? icon("team") : mkEl("span"), mkEl("b", "", "Tantangan PVP"));
    bd.append(mkEl("i", "ask-av", (name.trim()[0] || "?").toUpperCase()), mkEl("p", "", name + " menantangmu duel di Arena Elysium" + (o.s ? " · taruhan " + fmt(o.s) + " koin" : "")));
    const s = mkEl("s");
    s.style.animationDuration = ASK_T / 1000 + "s";
    tm.append(s);
    const yes = mkEl("button", "mp-b", "Terima"),
      no = mkEl("button", "mp-q", "Tolak");
    yes.type = no.type = "button";
    yes.onclick = () => {
      snd("ui");
      acceptIn();
    };
    no.onclick = () => {
      snd("ui");
      declineIn("no");
    };
    row.append(yes, no);
    box.append(hd, bd, tm, row);
    (typeof ui != "undefined" ? ui : document.body).append(box);
    askEl = box;
    askTm = setTimeout(() => declineIn("t"), ASK_T);
    snd("ui");
  }

  function declineIn(why) {
    if (!inn) return;
    const i = inn;
    closeAsk();
    muted.set(i.id, now() + 8000);
    send(i.id, {
      k: "pvd",
      r: i.r,
      y: why
    });
  }

  function acceptIn() {
    if (!inn) return;
    const i = inn;
    if (!canFight()) {
      closeAsk();
      send(i.id, {
        k: "pvd",
        r: i.r,
        y: "busy"
      });
      return toast("Kamu tidak bisa duel sekarang");
    }
    if (i.stake > coins()) {
      closeAsk();
      send(i.id, {
        k: "pvd",
        r: i.r,
        y: "coin"
      });
      return toast("Koinmu kurang untuk taruhan ini");
    }
    closeAsk();
    if (out) cancelOut(1);
    send(i.id, {
      k: "pva",
      r: i.r
    });
    begin(i.id, i.r, i.stake, i.name);
  }

  /* ---------- pesan masuk ---------- */
  const _od = onDirect;
  onDirect = function(o) {
    if (o && typeof o.k == "string" && o.k.charCodeAt(0) == 112 && o.k.charCodeAt(1) == 118) {
      try {
        pvMsg(o);
      } catch (e) {
        console.warn("pvp", e);
      }
      return;
    }
    return _od(o);
  };

  function pvMsg(o) {
    if (!okId(o.i) || o.i == MYID) return;
    const r = clean(o.r, 12);
    if (!r) return;
    const name = clean(o.n, 14) || peerName(o.i);
    if (o.k == "pvq") {
      const stake = STAKES.includes(num(o.s)) ? num(o.s) : 0;
      if ((muted.get(o.i) || 0) > now()) return;
      if (!canFight() || (inn && inn.id != o.i) || (F && !F.over)) return send(o.i, {
        k: "pvd",
        r,
        y: "busy"
      });
      if (stake > coins()) return send(o.i, {
        k: "pvd",
        r,
        y: "coin"
      });
      showAsk({
        i: o.i,
        r,
        s: stake
      }, name);
    } else if (o.k == "pvx") {
      if (inn && inn.id == o.i && inn.r == r) {
        closeAsk();
        toast(name + " membatalkan tantangan");
      }
    } else if (o.k == "pva") {
      if (!out || out.id != o.i || out.r != r) return;
      const s = out.stake;
      clearOut();
      if (!canFight()) return send(o.i, {
        k: "pve",
        r,
        l: MYID,
        nf: 1
      });
      begin(o.i, r, s, name);
    } else if (o.k == "pvd") {
      if (!out || out.id != o.i || out.r != r) return;
      const y = clean(o.y, 6);
      clearOut();
      toast(y == "busy" ? name + " sedang sibuk" : y == "coin" ? "Koin " + name + " kurang untuk taruhan" : y == "t" ? name + " tidak menjawab" : name + " menolak tantanganmu");
    } else if (o.k == "pvh") {
      onHit(o, r);
    } else if (o.k == "pve") {
      if (!F || F.over || F.id != o.i || F.r != r) return;
      const nf = o.nf ? 1 : 0;
      if (o.d) finish("draw", nf);
      else if (clean(o.l, 12) == MYID.slice(0, 12) || o.l == MYID) finish("lose", nf);
      else finish("win", nf);
    }
  }

  /* ---------- mulai duel ---------- */
  let proxyHp = 1;

  function makeProxy() {
    const n0 = en.length;
    spawn("sw", 1);
    let e = en[en.length - 1];
    if (!e || en.length == n0) return null;
    e.pvp = 1;
    e.net = 1;
    e.hp = e.mh = 1e9;
    e.born = 1;
    e.r = 1.3;
    e.cr = 1.5;
    e.fx_ = e.x;
    e.fz_ = e.z;
    e.bs = 0;
    try {
      sc.remove(e.g);
      sc.remove(e.hb);
    } catch (err) {}
    return e;
  }

  /* kartu HP lawan: salinan HP bar pemain yang dicerminkan ke kanan, isinya cairan */
  let card = null,
    eL = null,
    eP = null;
  const oppHp = () => {
    const o = F && PEERS.get(F.id);
    return o ? clamp(o.hp, 0, 1) : 1;
  };

  function mkCard(name) {
    const src = document.querySelector("#hud .chip.hp.gp"),
      hd = document.getElementById("hud");
    if (!src || !hd) return;
    if (eL) eL.destroy();
    if (card) card.remove();
    const w = mkEl("div");
    w.id = "pvr";
    const c = src.cloneNode(true);
    c.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id"));
    c.querySelectorAll(".hpl-cv,.gcoin").forEach((e) => e.remove());
    const o = PEERS.get(F.id),
      sk = o && o.s != null ? o.s : 0,
      nm = c.querySelector(".nmb span");
    eP = c.querySelector(".hpn");
    if (nm) nm.innerHTML = window.ARN ? ARN.html(name, sk) : "";
    if (nm && !window.ARN) nm.textContent = name;
    try {
      c.querySelector(".hw").style.setProperty("--gl", SK[sk].g);
      const av = c.querySelector(".hp-av-img");
      av.textContent = "";
      delete av.dataset.pv;
      if (window.arPvImg) av.append(arPvImg("p" + sk));
    } catch (e) {}
    w.append(c);
    hd.append(w);
    card = w;
    const r = src.getBoundingClientRect(),
      hr = hd.getBoundingClientRect();
    w.style.top = r.top - hr.top + "px";
    w.style.right = r.left - hr.left + "px";
    eL = HPL.make(c.querySelector(".hpt"), {
      get: oppHp,
      col: "red"
    });
    eL.v = eL.gh = eL.tg = oppHp();
  }

  function begin(id, r, stake, name) {
    closeModal();
    closeAsk();
    if (typeof closeSocial == "function") closeSocial();
    const side = MYID < id ? 1 : 0,
      sp = ELY.spawnPoint(side);
    F = {
      id,
      r,
      stake,
      name,
      side,
      go: 0,
      over: 0,
      goAt: now() + COUNT,
      endAt: 0,
      ret: {
        x: P.x,
        z: P.z
      },
      acc: 0,
      accAt: 0,
      kb: 0,
      ox: null,
      oz: null,
      hud: 0,
      cdN: 4,
      win: [],
      hitSnd: 0,
      hurtSnd: 0,
      waitEnd: 0
    };
    P.x = sp.x;
    P.z = sp.z;
    P.hp = P.mhp;
    P.inv = 0;
    P.dash = 0;
    P.cd = [0, 0, 0];
    P.fx = side ? 1 : -1;
    P.fz = 0;
    P.ry = Math.atan2(-P.fx, -P.fz);
    GR = 0;
    document.body.classList.add("pvp");
    ELY.open(r);
    ELY.setFight(1);
    if (ELY.setOpp) ELY.setOpp(id);
    F.e = makeProxy();
    mkCard(name);
    bn("Arena Elysium", "Bersiap duel melawan " + name);
    presence();
    F.pt = setInterval(() => {
      if (F && !F.over) presence();
    }, 250);
  }

  /* ---------- pukulan keluar ---------- */
  const _dmg2 = dmg;
  dmg = function(e, d, kb) {
    if (e && e.pvp) return pvOut(e, d, kb);
    return _dmg2(e, d, kb);
  };

  function pvOut(e, d, kb) {
    if (!F || F.over || !F.go || !(d > 0)) return;
    F.acc += d / Math.max(1, P.at);
    F.kb = Math.max(F.kb, kb || 0);
    if (!F.accAt) F.accAt = now();
    e.hit = 0.12;
    burst(e.x, 1.3, e.z, SK[S.eq].g, 5);
    if (now() - F.hitSnd > 90) {
      F.hitSnd = now();
      snd("hit");
    }
    const pe = PEERS.get(F.id);
    if (pe && pe.g) pe.g.userData.fl = 1;
  }

  function flush() {
    if (!F || !F.acc) return;
    const o = F.e,
      dx = (o ? o.x : P.x + 1) - P.x,
      dz = (o ? o.z : P.z) - P.z,
      l = Math.hypot(dx, dz) || 1;
    send(F.id, {
      k: "pvh",
      r: F.r,
      m: +Math.min(F.acc, 24).toFixed(2),
      x: +((dx / l) * Math.min(F.kb, 12)).toFixed(2),
      z: +((dz / l) * Math.min(F.kb, 12)).toFixed(2)
    });
    F.acc = 0;
    F.kb = 0;
    F.accAt = 0;
  }

  /* ---------- pukulan masuk ---------- */
  function onHit(o, r) {
    if (!F || F.over || !F.go || F.id != o.i || F.r != r) return;
    if (P.inv > 0) return;
    let m = clamp(num(o.m), 0, 24);
    if (!(m > 0)) return;
    let frac = Math.min(m * dmgK, capHit);
    const t = now();
    F.win = F.win.filter((q) => t - q[0] < 1000);
    const used = F.win.reduce((a, q) => a + q[1], 0),
      room = Math.max(0, capSec - used);
    frac = Math.min(frac, room);
    if (frac <= 0) return;
    F.win.push([t, frac]);
    let amt = frac * P.mhp;
    if (guarding()) {
      amt *= 0.5;
      snd("block");
      gf = 1;
    }
    P.hp -= amt;
    P.g.userData.fl = 1;
    shake = Math.max(shake, Math.min(0.5, 0.15 + frac * 2));
    if (t - F.hurtSnd > 120) {
      F.hurtSnd = t;
      snd("hurt");
    }
    const v = $("#vg");
    if (v) {
      v.style.transition = "none";
      v.style.opacity = 0.55;
      setTimeout(() => {
        v.style.transition = "opacity .4s";
        v.style.opacity = 0;
      }, 40);
    }
    const kx = clamp(num(o.x), -12, 12),
      kz = clamp(num(o.z), -12, 12);
    P.x += kx * 0.12;
    P.z += kz * 0.12;
    burst(P.x, 1.2, P.z, "#ff6a78", 4);
    if (P.hp <= 0) {
      P.hp = 0;
      send(F.id, {
        k: "pve",
        r: F.r,
        l: MYID
      });
      finish("lose", 0);
    }
  }

  /* ---------- selesai ---------- */
  function finish(res, nf) {
    if (!F || F.over) return;
    F.over = 1;
    F.go = 0;
    clearInterval(F.pt);
    flush();
    const r = rec();
    let sub = "";
    if (res == "win") {
      r.w++;
      if (F.stake && !nf) {
        S.coins = coins() + F.stake;
        sub = "+" + fmt(F.stake) + " koin";
      }
    } else if (res == "lose") {
      r.l++;
      if (F.stake && !nf) {
        S.coins = Math.max(0, coins() - F.stake);
        sub = "-" + fmt(F.stake) + " koin";
      }
    } else r.d++;
    if (nf) sub = "Duel dihentikan, taruhan dikembalikan";
    try {
      setTx("#co", S.coins);
    } catch (e) {}
    try {
      sv();
    } catch (e) {}
    const win = res == "win";
    resBox.className = "on " + res;
    resBox.innerHTML = "<h1>" + (win ? "MENANG" : res == "lose" ? "KALAH" : "SERI") + "</h1><p>Melawan " + F.name.replace(/[<>&]/g, "") + (sub ? " · " + sub : "") + "</p><p>Catatan " + r.w + " menang · " + r.l + " kalah" + (r.d ? " · " + r.d + " seri" : "") + "</p>";
    snd(win ? "kill" : res == "lose" ? "die" : "ui");
    if (win) {
      burst(P.x, 1.5, P.z, "#ffe27a", 30);
      ring(P.x, P.z, 5, 0xffe27a, 0.8);
    }
    P.inv = 99;
    cdBox.className = "";
    const f = F;
    setTimeout(() => leave(f), 3400);
  }

  function leave(f) {
    if (F !== f) return;
    clearInterval(f.pt);
    resBox.className = "";
    if (f.e) {
      f.e.dead = 1;
      en = en.filter((q) => !q.pvp);
    }
    ELY.setFight(0);
    ELY.close();
    document.body.classList.remove("pvp");
    if (LOBBY) {
      P.x = f.ret.x;
      P.z = f.ret.z;
    }
    P.hp = P.mhp;
    P.inv = 2;
    P.cd = [0, 0, 0];
    P.dash = 0;
    F = null;
    presKey = "";
    presence();
    toast("Kembali ke lobby");
  }
  surBtn.onclick = () => {
    if (!F || F.over) return;
    if (!surBtn.dataset.c) {
      surBtn.dataset.c = 1;
      surBtn.textContent = "Yakin? Tekan lagi";
      setTimeout(() => {
        delete surBtn.dataset.c;
        surBtn.textContent = "Menyerah";
      }, 2500);
      return;
    }
    send(F.id, {
      k: "pve",
      r: F.r,
      l: MYID
    });
    finish("lose", 0);
  };

  /* ---------- per frame ---------- */
  const _u2 = upd;
  upd = function(dt) {
    if (F && !F.over && F.e) pvPre(dt);
    _u2(dt);
    if (F) pvPost(dt);
    pvIdle();
  };

  function pvPre(dt) {
    const opp = PEERS.get(F.id),
      e = F.e;
    if (opp && Number.isFinite(opp.x)) {
      if (F.ox == null) {
        F.ox = opp.x;
        F.oz = opp.z;
      }
      const k = Math.min(1, dt * 14);
      F.ox += (opp.x - F.ox) * k;
      F.oz += (opp.z - F.oz) * k;
    }
    if (F.ox != null) {
      e.x = F.ox;
      e.z = F.oz;
    }
    e.fx_ = e.x;
    e.fz_ = e.z;
    e.kx = e.kz = 0;
    e.dead = 0;
    e.hp = e.mh = 1e9;
    e.born = 1;
    e.sl = 0;
  }

  function pvPost(dt) {
    const t = now(),
      e = F.e;
    if (F.over) return;
    if (e && F.ox != null) {
      e.x = F.ox;
      e.z = F.oz;
      e.kx = e.kz = 0;
    }
    /* batas arena */
    const dx = P.x - ELY.x,
      dz = P.z - ELY.z,
      r = Math.hypot(dx, dz);
    if (r > ELY.R) {
      P.x = ELY.x + (dx / r) * ELY.R;
      P.z = ELY.z + (dz / r) * ELY.R;
    }
    /* keluar dari lobby = menyerah */
    if (!LOBBY || st == "menu" || st == "dead") {
      send(F.id, {
        k: "pve",
        r: F.r,
        l: MYID
      });
      return finish("lose", 0);
    }
    /* lawan terputus */
    const opp = PEERS.get(F.id);
    if (!opp || t - opp.at > 5500 || (opp.w != "L" && opp.w != "A" + F.r)) {
      if (!F.dcAt) F.dcAt = t;
      if (t - F.dcAt > 2500) return finish("win", 1);
    } else F.dcAt = 0;
    /* hitung mundur */
    if (!F.go) {
      const n = Math.ceil((F.goAt - t) / 1000);
      if (t >= F.goAt) {
        F.go = 1;
        F.endAt = t + DUR;
        P.inv = 0.3;
        cdBox.className = "on go";
        cdBox.innerHTML = "<span>BERTARUNG!</span>";
        snd("kill");
        setTimeout(() => {
          if (cdBox.classList.contains("go")) cdBox.className = "";
        }, 900);
      } else if (n != F.cdN && n >= 1 && n <= 3) {
        F.cdN = n;
        cdBox.className = "on";
        cdBox.innerHTML = "<span>" + n + "</span>";
        snd("ui");
      }
      P.inv = Math.max(P.inv, 0.1);
    } else {
      if (F.accAt && t - F.accAt > 70) flush();
      /* waktu habis: yang id-nya lebih kecil memutuskan */
      const left = F.endAt - t;
      if (left <= 0) {
        if (MYID < F.id) {
          const mine = P.hp / P.mhp,
            theirs = opp ? opp.hp : 1,
            dif = mine - theirs;
          if (Math.abs(dif) < 0.03) {
            send(F.id, {
              k: "pve",
              r: F.r,
              d: 1
            });
            finish("draw", 0);
          } else if (dif > 0) {
            send(F.id, {
              k: "pve",
              r: F.r,
              l: F.id
            });
            finish("win", 0);
          } else {
            send(F.id, {
              k: "pve",
              r: F.r,
              l: MYID
            });
            finish("lose", 0);
          }
        } else if (!F.waitEnd) F.waitEnd = t + 8000;
        else if (t > F.waitEnd) finish("draw", 1);
      }
    }
    /* HUD */
    if (t - F.hud > 80) {
      F.hud = t;
      const mine = clamp(P.hp / P.mhp, 0, 1),
        theirs = opp ? clamp(opp.hp, 0, 1) : 1;
      if (eP) eP.textContent = Math.ceil(theirs * 100) + "%";
      $p("pvt").textContent = F.go ? Math.max(0, Math.ceil((F.endAt - t) / 1000)) : DUR / 1000;
    }
  }
  /* tantangan kedaluwarsa dan pembersih */
  function pvIdle() {
    if (out && now() - out.t > REQ_T) cancelOut(1, peerName(out.id) + " tidak menjawab");
    if (out && (!LOBBY || st != "play")) cancelOut(1);
    if (inn && (!LOBBY || st != "play")) declineIn("busy");
  }

  /* ---------- skill & serangan di lobby saat duel ---------- */
  const wrapLobby = (name, fn) => {
    return function(...a) {
      if (F && !F.over && F.go) {
        const l = LOBBY;
        LOBBY = 0;
        try {
          return fn.apply(this, a);
        } finally {
          LOBBY = l;
        }
      }
      return fn.apply(this, a);
    };
  };
  {
    const du = doAtk,
      uu = use,
      fa = fireAim;
    doAtk = wrapLobby("doAtk", du);
    use = wrapLobby("use", uu);
    fireAim = wrapLobby("fireAim", fa);
  }
  PVP.state = () => (F ? (F.over ? "end" : F.go ? "fight" : "count") : out ? "out" : inn ? "in" : "idle");
  PVP.rec = rec;
  PVP.debug = () => ({
    F,
    out,
    inn
  });
})();
