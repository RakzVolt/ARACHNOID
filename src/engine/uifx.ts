// @ts-nocheck
/* =====================================================================
   UIFX: gerak UI memakai Motion (assets/motion.js).
   Efek ala Magic UI: muncul bertahap dengan kabur-lalu-tajam, pantulan
   tombol, riak, percikan, garis cahaya keliling panel, angka koin berjalan,
   toast memantul, dan miring 3D saat kursor di atas tombol.
   Hanya menulis opacity, filter, translate, dan scale, jadi tata letak
   lama tidak terganggu. Mati total bila pengguna meminta gerak dikurangi.
   ===================================================================== */
(function () {
  "use strict";
  const M = window.Motion;
  if (!M || !M.animate || window.UIFX) return;
  const UIFX = (window.UIFX = { err: null });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const safe = (f) =>
    function () {
      try {
        return f.apply(this, arguments);
      } catch (e) {
        UIFX.err = String((e && e.stack) || e);
      }
    };

  const css = document.createElement("style");
  css.textContent = [
    "@property --ufa{syntax:'<angle>';inherits:false;initial-value:0deg}",
    ".ufx-beam{position:fixed;left:0;top:0;pointer-events:none;z-index:2147483000;box-sizing:border-box;padding:3px;opacity:0;transition:opacity .25s;",
    "background:conic-gradient(from var(--ufa),transparent 0 58%,rgba(255,46,126,.0) 60%,#ff2e7e 70%,#ffb13d 77%,#fff 80%,transparent 81% 100%);",
    "-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:ufxBeam 3.4s linear infinite}",
    ".ufx-beam.on{opacity:1}",
    "@keyframes ufxBeam{to{--ufa:360deg}}",
    ".ufx-rip{position:fixed;pointer-events:none;overflow:hidden;z-index:2147483001}",
    ".ufx-rip i{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.85),rgba(255,255,255,.35) 55%,rgba(255,255,255,0) 70%)}",
    ".ufx-bit{position:fixed;pointer-events:none;z-index:2147483002;width:9px;height:9px;margin:-4.5px;clip-path:polygon(50% 0,64% 36%,100% 50%,64% 64%,50% 100%,36% 64%,0 50%,36% 36%)}",
    /* kilau berulang pada tombol utama */
    "html body :is(#pz .pzc button#pzr,#menu #go,#wcrate .wc-claim,#pvc button.go){animation:ufxSheen 2.8s ease-in-out infinite}",
    "@keyframes ufxSheen{0%,55%{background-position:130% 0,0 0}90%,100%{background-position:-40% 0,0 0}}",
  ].join("\n");
  document.head.append(css);

  /* ---------- pegas dasar ---------- */
  const free = (el, prop) => {
    const v = getComputedStyle(el)[prop];
    return !v || v === "none";
  };
  const enter = (el, delay, o) => {
    if (el._ufx) return;
    el._ufx = 1;
    const y = o.y || 0,
      x = o.x || 0,
      s = o.s == null ? 1 : o.s;
    const mv = (x || y) && free(el, "translate"),
      sc = s !== 1 && free(el, "scale");
    const base = getComputedStyle(el).opacity;
    const blur = o.blur || 0;
    const set = (v) => {
      el.style.opacity = String(Math.max(0, Math.min(1, v * 1.25)) * base);
      if (mv) el.style.translate = (x * (1 - v)).toFixed(1) + "px " + (y * (1 - v)).toFixed(1) + "px";
      if (sc) el.style.scale = (s + (1 - s) * v).toFixed(3);
      if (blur) el.style.filter = v < 0.97 ? "blur(" + (blur * Math.max(0, 1 - v)).toFixed(1) + "px)" : "";
    };
    const prev = [el.style.opacity, el.style.translate, el.style.scale, el.style.filter, el.style.transition];
    el.style.transition = "none";
    set(0);
    let done = 0;
    const end = () => {
      if (done) return;
      done = 1;
      [el.style.opacity, el.style.translate, el.style.scale, el.style.filter, el.style.transition] = prev;
      el._ufx = 0;
    };
    M.animate(0, 1, { type: "spring", stiffness: o.k || 380, damping: o.d || 26, delay, onUpdate: set, onComplete: end });
    setTimeout(end, delay * 1000 + 900);
  };

  /* ---------- panel: muncul bertahap ---------- */
  const PANELS = [
    ["#pz .pzc", ":scope > b, :scope > span, :scope button"],
    ["#hub .hub-box", ".hub-tabs button, .hub-body .hd > *, .hub-body button, .hub-body .hub-set > *"],
    ["#mp .soc-box", ".soc-head > *, .soc-tabs button, .soc-col > *"],
    ["#mp .mp-gchat", ":scope > *"],
    ["#mp .mp-ask", ":scope > *"],
    ["#mp .mp-mode > div", ":scope > *"],
    [".acc-card", ":scope > *"],
    ["#pvc > div", ":scope > *"],
    ["#pvres > div", ":scope > *"],
    ["#ew .ewh", "button"],
  ];
  const shown = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 24 || r.height < 24) return false;
    return getComputedStyle(el).visibility !== "hidden";
  };
  const stagger = (box, sel, from) => {
    const br = box.getBoundingClientRect();
    let n = 0;
    for (const el of $$(sel, box)) {
      if (n >= 18) break;
      const r = el.getBoundingClientRect();
      if (!r.width || r.top > br.bottom || r.bottom < br.top) continue;
      enter(el, from + n * 0.028, { y: 16, s: 0.86, blur: n < 10 ? 5 : 0 });
      n++;
    }
  };

  const open = new Map(); /* elemen -> selector isi, urutan = urutan dibuka */
  const beam = document.createElement("div");
  beam.className = "ufx-beam";
  document.body.append(beam);
  let beamAt = 0;
  const placeBeam = () => {
    let top = null;
    for (const el of open.keys()) top = el;
    const spin = document.querySelector("#wcrate.on");
    if (!top || spin || performance.now() < beamAt) {
      beam.classList.remove("on");
      return;
    }
    const r = top.getBoundingClientRect();
    beam.style.width = r.width + "px";
    beam.style.height = r.height + "px";
    beam.style.translate = r.left + "px " + r.top + "px";
    beam.style.borderRadius = getComputedStyle(top).borderTopLeftRadius;
    beam.classList.add("on");
  };
  const scan = safe(() => {
    const now = new Set();
    for (const [ps, inner] of PANELS)
      for (const el of $$(ps)) {
        if (!shown(el)) continue;
        now.add(el);
        if (!open.has(el)) {
          open.set(el, inner);
          enter(el, 0, { y: 26, s: 0.9, k: 420, d: 27 });
          stagger(el, inner, 0.05);
          beamAt = performance.now() + 430;
        }
      }
    for (const el of open.keys()) if (!now.has(el)) open.delete(el);
    placeBeam();
  });
  setInterval(scan, 200);
  const soon = () => requestAnimationFrame(scan);

  /* ganti tab: isi baru masuk bertahap */
  addEventListener(
    "click",
    (e) => {
      soon();
      const tab = e.target.closest && e.target.closest(".hub-tabs button, .soc-tabs button, .ewtabs button");
      if (!tab) return;
      requestAnimationFrame(
        safe(() => {
          const box = tab.closest(".hub-box, .soc-box, .ewh");
          if (!box) return;
          if (box.matches(".hub-box")) stagger(box, ".hub-body .hd > *, .hub-body button, .hub-body .hub-set > *", 0);
          else if (box.matches(".soc-box")) stagger(box, ".soc-col > *", 0);
          else stagger(box, "button:not(.ewtabs button)", 0);
        }),
      );
    },
    true,
  );

  /* ---------- tekan: riak, pantulan, percikan ---------- */
  const spring = (el) => {
    if (!free(el, "scale") && !el._sp) return;
    el._sp && el._sp.stop();
    el.style.scale = "0.9";
    el._sp = M.animate(0.9, 1, {
      type: "spring",
      stiffness: 520,
      damping: 13,
      onUpdate: (v) => (el.style.scale = v.toFixed(3)),
      onComplete: () => {
        el.style.scale = "";
        el._sp = null;
      },
    });
  };
  const ripple = (el, px, py) => {
    const r = el.getBoundingClientRect();
    const host = document.createElement("div");
    host.className = "ufx-rip";
    Object.assign(host.style, {
      left: r.left + "px",
      top: r.top + "px",
      width: r.width + "px",
      height: r.height + "px",
      borderRadius: getComputedStyle(el).borderRadius,
    });
    const dot = document.createElement("i");
    const R = Math.hypot(r.width, r.height);
    Object.assign(dot.style, { left: px - r.left - R + "px", top: py - r.top - R + "px", width: R * 2 + "px", height: R * 2 + "px" });
    host.append(dot);
    document.body.append(host);
    M.animate(0, 1, {
      duration: 0.45,
      ease: "easeOut",
      onUpdate: (v) => {
        dot.style.scale = (0.1 + v).toFixed(3);
        dot.style.opacity = (0.75 * (1 - v)).toFixed(3);
      },
    });
    setTimeout(() => host.remove(), 500);
  };
  const BITS = ["#fff", "#ffd257", "#ff2e7e", "#7ef0c4"];
  const burst = (px, py) => {
    for (let i = 0; i < 10; i++) {
      const b = document.createElement("i");
      b.className = "ufx-bit";
      b.style.cssText = "left:" + px + "px;top:" + py + "px;background:" + BITS[i % 4];
      document.body.append(b);
      const a = (i / 10) * 6.283 + Math.random() * 0.5,
        d = 34 + Math.random() * 34;
      M.animate(0, 1, {
        duration: 0.55,
        ease: "easeOut",
        onUpdate: (v) => {
          b.style.translate = (Math.cos(a) * d * v).toFixed(1) + "px " + (Math.sin(a) * d * v + 26 * v * v).toFixed(1) + "px";
          b.style.scale = (1.5 * (1 - v)).toFixed(2);
          b.style.rotate = (v * 220).toFixed(0) + "deg";
        },
      });
      setTimeout(() => b.remove(), 600);
    }
  };
  addEventListener(
    "pointerdown",
    safe((e) => {
      soon();
      const el = e.target.closest && e.target.closest("button");
      if (!el || el.disabled || el.closest("#hud .btns")) return;
      const face = getComputedStyle(el).getPropertyValue("--f").trim();
      if (!face) return;
      ripple(el, e.clientX, e.clientY);
      if (face === "#ee8a12" || face === "#1f9c5f") burst(e.clientX, e.clientY);
      const up = () => {
        removeEventListener("pointerup", up, true);
        removeEventListener("pointercancel", up, true);
        if (el.isConnected) spring(el);
      };
      addEventListener("pointerup", up, true);
      addEventListener("pointercancel", up, true);
    }),
    true,
  );

  /* ---------- hover mouse: tombol miring mengikuti kursor ---------- */
  if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
    let cur = null;
    const drop = () => {
      if (cur) cur.style.transform = "";
      cur = null;
    };
    addEventListener(
      "pointermove",
      safe((e) => {
        const el = e.target.closest && e.target.closest("button");
        if (el !== cur) drop();
        if (!el || el.disabled || el.closest("#hud .btns")) return;
        if (!cur) {
          if (!free(el, "transform") || !getComputedStyle(el).getPropertyValue("--f")) return;
          cur = el;
        }
        const r = el.getBoundingClientRect(),
          nx = (e.clientX - r.left) / r.width - 0.5,
          ny = (e.clientY - r.top) / r.height - 0.5;
        const k = r.width > 220 ? 7 : 16;
        el.style.transform = "perspective(420px) rotateX(" + (-ny * k).toFixed(1) + "deg) rotateY(" + (nx * k).toFixed(1) + "deg)";
      }),
      { passive: true },
    );
  }

  /* ---------- koin: angka berjalan ---------- */
  const ticker = (el) => {
    if (!el || el._tick) return;
    el._tick = 1;
    let val = parseInt(el.textContent, 10),
      goal = val,
      last = el.textContent,
      an = null;
    new MutationObserver(
      safe(() => {
        const t = el.textContent;
        if (t === last) return;
        if (!/^\d+$/.test(t)) {
          last = t;
          return;
        }
        const n = +t;
        if (n === goal && an) {
          el.textContent = last;
          return;
        }
        an && an.stop();
        goal = n;
        const from = isNaN(val) ? n : val;
        if (from === n) {
          val = n;
          last = t;
          return;
        }
        last = String(from);
        el.textContent = last;
        const pill = el.parentElement;
        if (pill && free(pill, "scale")) M.animate(0, 1, { duration: 0.45, onUpdate: (v) => (pill.style.scale = v >= 1 ? "" : (1 + Math.sin(v * Math.PI) * 0.22).toFixed(3)) });
        an = M.animate(from, n, {
          duration: 0.7,
          ease: "easeOut",
          onUpdate: (v) => {
            val = Math.round(v);
            last = String(val);
            el.textContent = last;
          },
          onComplete: () => (an = null),
        });
      }),
    ).observe(el, { childList: true, characterData: true, subtree: true });
  };

  /* ---------- toast memantul ---------- */
  const toast = document.getElementById("toast");
  if (toast)
    new MutationObserver(
      safe((list) => {
        for (const m of list)
          for (const n of m.addedNodes) {
            if (n.nodeType === 1) enter(n, 0, { y: -22, s: 0.8, k: 460, d: 20 });
          }
      }),
    ).observe(toast, { childList: true });

  /* ---------- HUD masuk sekali di awal ---------- */
  setTimeout(
    safe(() => {
      $$("#hud #bm, #mp .mp-soc, #mp .mp-gc").forEach((el, i) => enter(el, i * 0.07, { y: -46, s: 0.6, k: 300, d: 18 }));
      const mm = document.querySelector("#mp .mp-mini");
      mm && enter(mm, 0.12, { x: 60, s: 0.8, k: 300, d: 20 });
      ticker(document.querySelector("#mp .gcoin span, .gcoin span"));
    }),
    900,
  );
  /* pil koin bisa dibuat belakangan */
  let tries = 0;
  const wait = setInterval(() => {
    const el = document.querySelector(".gcoin span");
    if (el) ticker(el);
    if (el || ++tries > 30) clearInterval(wait);
  }, 700);
})();
