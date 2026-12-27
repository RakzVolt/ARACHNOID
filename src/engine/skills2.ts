// @ts-nocheck
/* =====================================================================
   SKILL 2.0
   - 8 kategori skill (Dasar, Api, Es, Alam, Petir, Cahaya, Gelap, Plasma)
   - harga dihitung dari kekuatan skill (jenis jurus x elemen), bukan urutan
   - SFX sintesis unik untuk tiap skill (suara elemen + gerak jurus + variasi per skill)
   - VFX partikel unik untuk tiap skill (mekar elemen + gerak jurus + variasi per skill)
   - kartu skill di menu dikelompokkan per kategori, ada filter dan label kelangkaan
   Dimuat setelah skrip game utama (memakai SKL, EL, P, S, sc, ac, MG dari skrip utama).
   ===================================================================== */
(function() {
  "use strict";
  if (window.__SK2) return;
  if (typeof SKL === "undefined" || typeof EL === "undefined" || typeof skSnd === "undefined") return;
  window.__SK2 = 1;

  /* ---------------------------------------------------------------
     DATA: kategori, kelangkaan, arketipe tiap skill
     --------------------------------------------------------------- */
  const CATS = [{
      k: "dasar",
      n: "Dasar",
      c: "#cfd6ff"
    },
    {
      k: "api",
      n: "Api",
      c: "#ff8a2a"
    },
    {
      k: "es",
      n: "Es",
      c: "#9fe8ff"
    },
    {
      k: "alam",
      n: "Alam",
      c: "#8aff4a"
    },
    {
      k: "petir",
      n: "Petir",
      c: "#8fb4ff"
    },
    {
      k: "cahaya",
      n: "Cahaya",
      c: "#ffe27a"
    },
    {
      k: "gelap",
      n: "Gelap",
      c: "#c07cff"
    },
    {
      k: "plasma",
      n: "Plasma",
      c: "#3dffd8"
    },
  ];
  const EL2CAT = ["api", "es", "alam", "petir", "alam", "cahaya", "gelap", "gelap", "cahaya", "plasma"];
  const TIERS = [{
      n: "Umum",
      c: "#b8c4d8",
      max: 1.2
    },
    {
      n: "Langka",
      c: "#5ab4ff",
      max: 1.45
    },
    {
      n: "Epik",
      c: "#c07cff",
      max: 1.7
    },
    {
      n: "Legenda",
      c: "#ffd23f",
      max: 9
    },
  ];
  /* skill bawaan (8 pertama tiap slot): [elemen, arketipe]; elemen null = netral */
  const BASE = [
    [
      [null, "D"],
      [4, "J"],
      [6, "B"],
      [null, "O"],
      [7, "H"],
      [0, "D"],
      [4, "L"],
      [null, "X"]
    ],
    [
      [null, "N"],
      [null, "G"],
      [0, "Q"],
      [null, "V"],
      [1, "N"],
      [2, "Z"],
      [0, "P"],
      [null, "M"]
    ],
    [
      [null, "F"],
      [3, "S"],
      [7, "R"],
      [6, "H"],
      [0, "T"],
      [4, "K"],
      [5, "B"],
      [1, "F"]
    ],
  ];
  /* kekuatan relatif jurus (berdasarkan efek di game) dan elemen */
  const APOW = [{
      D: 1.0,
      C: 1.15,
      H: 1.35,
      R: 1.2,
      X: 1.3,
      B: 1.25,
      L: 1.2,
      J: 1.2,
      O: 1.45
    },
    {
      N: 1.15,
      Z: 1.0,
      P: 1.35,
      M: 1.4,
      W: 1.35,
      Q: 1.3,
      V: 1.5,
      G: 1.0
    },
    {
      T: 1.3,
      K: 1.4,
      B: 1.4,
      S: 1.45,
      F: 1.5,
      A: 1.6,
      Z: 1.3,
      R: 1.5,
      H: 1.55
    },
  ];
  const EPOW = [1.0, 1.08, 1.0, 1.1, 1.05, 1.12, 1.12, 1.15, 1.18, 1.2];
  const SBASE = [260, 420, 900];

  const SG = [
    [],
    [],
    []
  ];
  const mulberry = (a) => () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const roundPrice = (p) => (p < 1000 ? Math.round(p / 10) * 10 : p < 5000 ? Math.round(p / 50) * 50 : Math.round(p / 100) * 100);
  for (let i = 0; i < 3; i++)
    SKL[i].forEach((D, v) => {
      let el, ar;
      if (D.ar) {
        el = D.el;
        ar = D.ar;
      } else {
        [el, ar] = (BASE[i][v] || [null, "D"]);
      }
      const sc_ = (APOW[i][ar] || 1.2) * (el == null ? 1 : EPOW[el]),
        tier = TIERS.findIndex((t) => sc_ < t.max),
        free = v == 0;
      const g = {
        i,
        v,
        el,
        ar,
        score: sc_,
        tier,
        cat: el == null ? "dasar" : EL2CAT[el],
        seed: i * 977 + v * 131 + 7,
        free,
      };
      SG[i][v] = g;
      /* harga baru: sebanding dengan kekuatan; skill awal gratis */
      D.p = free ? 0 : roundPrice(SBASE[i] * Math.pow(sc_, 3.4));
      D.cat = g.cat;
      D.tier = tier;
    });
  window.SK2 = {
    SG,
    CATS,
    TIERS
  };

  /* ---------------------------------------------------------------
     SUARA
     --------------------------------------------------------------- */
  const VOL = 1.0;
  const TRIM = [0.85, 0.8, 0.9, 0.55, 0.9, 0.9, 0.85, 0.9, 0.9, 0.7];
  const aok = () => typeof ac !== "undefined" && ac && typeof MG !== "undefined" && MG && !S.mu && ac.state !== "closed";
  let REV = null,
    NBUF = null;

  function noiseBuf() {
    if (NBUF && NBUF.sampleRate == ac.sampleRate) return NBUF;
    const n = ac.sampleRate * 2,
      b = ac.createBuffer(1, n, ac.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return (NBUF = b);
  }

  function reverb() {
    if (REV && REV.ctx == ac) return REV.n;
    const len = ac.sampleRate * 1.6,
      b = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    const cv = ac.createConvolver();
    cv.buffer = b;
    const g = ac.createGain();
    g.gain.value = 0.55;
    cv.connect(g);
    g.connect(MG);
    REV = {
      ctx: ac,
      n: cv
    };
    return cv;
  }

  function mkBus(big, pan) {
    const g = ac.createGain();
    g.gain.value = 1;
    let out = g;
    if (pan && ac.createStereoPanner) {
      const p = ac.createStereoPanner();
      p.pan.value = pan;
      g.connect(p);
      out = p;
    }
    out.connect(MG);
    if (big) {
      const s = ac.createGain();
      s.gain.value = 0.4;
      out.connect(s);
      s.connect(reverb());
    }
    setTimeout(() => {
      try {
        g.disconnect();
      } catch (e) {}
    }, 7000);
    return g;
  }
  /* osilator dengan amplop; o: a (attack), det, lp/lp2 (lowpass awal/akhir), vib (Hz), hp */
  function osc(B, type, f1, f2, t0, dur, vol, o) {
    o = o || {};
    const t = ac.currentTime + t0,
      x = ac.createOscillator(),
      g = ac.createGain();
    x.type = type;
    x.frequency.setValueAtTime(Math.max(20, f1), t);
    if (f2 && f2 != f1) x.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    if (o.det) x.detune.value = o.det;
    const a = Math.min(o.a || 0.006, dur * 0.5);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol * VOL, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let n = x;
    if (o.lp) {
      const f = ac.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.setValueAtTime(o.lp, t);
      if (o.lp2) f.frequency.exponentialRampToValueAtTime(Math.max(40, o.lp2), t + dur);
      n.connect(f);
      n = f;
    }
    if (o.vib) {
      const l = ac.createOscillator(),
        lg = ac.createGain();
      l.frequency.value = o.vib;
      lg.gain.value = f1 * 0.025;
      l.connect(lg);
      lg.connect(x.frequency);
      l.start(t);
      l.stop(t + dur + 0.05);
    }
    n.connect(g);
    g.connect(B);
    x.start(t);
    x.stop(t + dur + 0.05);
  }
  /* derau tersaring; o: a (attack), swell (0..1 puncak amplop), q */
  function nz(B, t0, dur, vol, f1, f2, type, q, o) {
    o = o || {};
    const t = ac.currentTime + t0,
      s = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      g = ac.createGain();
    s.buffer = noiseBuf();
    s.loop = true;
    f.type = type || "bandpass";
    f.Q.value = q || 1;
    f.frequency.setValueAtTime(Math.max(30, f1), t);
    f.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur);
    const pk = o.swell ? dur * o.swell : Math.min(o.a || 0.004, dur * 0.5);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol * VOL, t + pk);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f);
    f.connect(g);
    g.connect(B);
    s.start(t, Math.random() * 1.5);
    s.stop(t + dur + 0.05);
  }
  /* lonceng FM */
  function bell(B, t0, f, dur, vol, ratio, idx) {
    const t = ac.currentTime + t0,
      c = ac.createOscillator(),
      m = ac.createOscillator(),
      mg = ac.createGain(),
      g = ac.createGain();
    c.frequency.value = f;
    m.frequency.value = f * (ratio || 3.5);
    mg.gain.setValueAtTime(f * (idx || 5), t);
    mg.gain.exponentialRampToValueAtTime(f * 0.05, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol * VOL, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    m.connect(mg);
    mg.connect(c.frequency);
    c.connect(g);
    g.connect(B);
    c.start(t);
    m.start(t);
    c.stop(t + dur + 0.05);
    m.stop(t + dur + 0.05);
  }
  /* letupan acak (api berderak, batu jatuh, hujan) */
  function crackle(B, t0, span, n, vol, f, ty, r) {
    for (let k = 0; k < n; k++) nz(B, t0 + r() * span, 0.02 + r() * 0.04, vol * (0.4 + r() * 0.6), f * (0.7 + r() * 0.8), f * 0.4, ty || "highpass", 1);
  }
  const sub = (B, t0, f1, f2, dur, vol) => {
    osc(B, "sine", f1, f2, t0, dur, vol);
    osc(B, "triangle", f1 * 2, f2 * 2, t0, dur * 0.6, vol * 0.4);
  };

  /* --- suara tiap elemen (karakter bahan) --- */
  const EV = [
    /* 0 Api */
    (B, c) => {
      nz(B, 0, 0.7 * c.d, 0.55, 300 * c.pf, 2600 * c.pf, "bandpass", 0.9, {
        swell: 0.3
      });
      nz(B, 0.05, 0.9 * c.d, 0.3, 1800, 300, "lowpass", 0.7, {
        swell: 0.2
      });
      sub(B, 0, 95 * c.pf, 42, 0.5 * c.d, 0.55);
      crackle(B, 0.1, 0.8 * c.d, 7, 0.28, 4500, "highpass", c.r);
    },
    /* 1 Es */
    (B, c) => {
      const base = 1800 * c.pf;
      [1, 1.5, 2.01, 2.76].forEach((m, k) => bell(B, k * 0.035, base * m, 0.7 * c.d, 0.16 - k * 0.025, 3.1 + k * 0.3, 3));
      nz(B, 0, 0.18, 0.35, 9000, 5000, "highpass", 1);
      nz(B, 0.12, 0.35, 0.18, 6000, 2000, "bandpass", 4);
      osc(B, "triangle", 90, 50, 0, 0.3, 0.2, {
        lp: 400
      });
      if (c.big) crackle(B, 0.3, 0.5, 5, 0.2, 8000, "highpass", c.r);
    },
    /* 2 Racun */
    (B, c) => {
      const n = 5 + ((c.r() * 4) | 0);
      for (let k = 0; k < n; k++) osc(B, "sine", (260 + c.r() * 260) * c.pf, (700 + c.r() * 500) * c.pf, 0.02 + k * 0.07 * c.d, 0.09, 0.2);
      nz(B, 0, 0.6 * c.d, 0.35, 500, 150, "lowpass", 3, {
        swell: 0.4
      });
      nz(B, 0.15, 0.4 * c.d, 0.2, 1400, 400, "bandpass", 6);
      osc(B, "sawtooth", 70, 45, 0.05, 0.45, 0.14, {
        lp: 220
      });
    },
    /* 3 Petir */
    (B, c) => {
      nz(B, 0, 0.09, 0.9, 9000, 3000, "highpass", 0.8);
      osc(B, "sawtooth", 3400 * c.pf, 160, 0, 0.16, 0.22);
      osc(B, "square", 1200 * c.pf, 90, 0.02, 0.2, 0.1);
      nz(B, 0.07, 0.9 * c.d, 0.4, 700, 90, "lowpass", 0.8, {
        swell: 0.12
      });
      osc(B, "sawtooth", 58, 54, 0, 0.7 * c.d, 0.18, {
        lp: 400
      });
      crackle(B, 0.05, 0.5, 5, 0.3, 6000, "highpass", c.r);
    },
    /* 4 Bumi */
    (B, c) => {
      sub(B, 0, 120 * c.pf, 32, 0.55 * c.d, 0.8);
      nz(B, 0, 0.35, 0.6, 700 * c.pf, 100, "lowpass", 1.2);
      nz(B, 0.02, 0.2, 0.3, 3000, 800, "bandpass", 2);
      crackle(B, 0.12, 0.6 * c.d, 9, 0.3, 1400, "bandpass", c.r);
    },
    /* 5 Cahaya */
    (B, c) => {
      const f = 1046 * c.pf;
      [1, 1.5, 2, 3].forEach((m, k) => osc(B, "sine", f * m, f * m * 1.01, k * 0.05, 0.9 * c.d, 0.16 / (1 + k * 0.4), {
        a: 0.03,
        vib: 5.5
      }));
      osc(B, "sine", f * 0.5, f, 0, 0.5 * c.d, 0.18, {
        a: 0.05
      });
      nz(B, 0, 0.7 * c.d, 0.14, 5000, 9000, "highpass", 0.7, {
        swell: 0.4
      });
      bell(B, 0.1, f * 2, 0.8 * c.d, 0.1, 2.0, 2);
    },
    /* 6 Bayangan */
    (B, c) => {
      osc(B, "sawtooth", 55 * c.pf, 50, 0, 1 * c.d, 0.3, {
        lp: 180,
        lp2: 1200,
        a: 0.25
      });
      osc(B, "sawtooth", 58 * c.pf, 52, 0, 1 * c.d, 0.25, {
        lp: 160,
        lp2: 900,
        a: 0.25
      });
      nz(B, 0, 0.7 * c.d, 0.4, 300, 4500, "bandpass", 3, {
        swell: 0.85
      });
      nz(B, 0.2, 0.7 * c.d, 0.12, 1500 * c.pf, 800, "bandpass", 14);
      osc(B, "sine", 220 * c.pf, 60, 0.55 * c.d, 0.45, 0.3);
    },
    /* 7 Darah */
    (B, c) => {
      osc(B, "sine", 80, 45, 0, 0.22, 0.7);
      osc(B, "sine", 70, 40, 0.2, 0.28, 0.6);
      nz(B, 0, 0.25, 0.5, 900, 200, "lowpass", 2);
      nz(B, 0.05, 0.12, 0.4, 4000, 1500, "highpass", 1);
      for (let k = 0; k < 4; k++) osc(B, "sine", 260 * c.pf, 90, 0.25 + k * 0.06, 0.07, 0.15);
    },
    /* 8 Emas */
    (B, c) => {
      const f = 1568 * c.pf;
      [1, 1.335, 1.5, 2].forEach((m, k) => bell(B, k * 0.05, f * m, 0.6 * c.d, 0.15, 3.5, 4));
      nz(B, 0, 0.08, 0.4, 10000, 6000, "highpass", 1);
      osc(B, "triangle", 220, 110, 0, 0.22, 0.3, {
        lp: 600
      });
    },
    /* 9 Plasma */
    (B, c) => {
      osc(B, "sawtooth", 180 * c.pf, 2400 * c.pf, 0, 0.35 * c.d, 0.17, {
        lp: 900,
        lp2: 6000
      });
      osc(B, "square", 360 * c.pf, 4800 * c.pf, 0.01, 0.3 * c.d, 0.08);
      nz(B, 0, 0.4 * c.d, 0.28, 400, 7000, "bandpass", 5, {
        swell: 0.5
      });
      for (let k = 0; k < 4; k++) osc(B, "sine", (900 + k * 330) * c.pf, (2600 + k * 450) * c.pf, 0.3 * c.d + k * 0.045, 0.11, 0.1);
      sub(B, 0, 70, 38, 0.4 * c.d, 0.3);
    },
  ];
  /* netral (skill Dasar): tegas dan bersih */
  const EV_N = (B, c) => {
    nz(B, 0, 0.3 * c.d, 0.4, 500 * c.pf, 3500 * c.pf, "bandpass", 1.1);
    osc(B, "triangle", 440 * c.pf, 880 * c.pf, 0, 0.18, 0.18);
    sub(B, 0, 110, 55, 0.25, 0.3);
  };

  /* --- gerak jurus: slot 0 --- */
  const sw = (B, t0, d, v, f1, f2) => nz(B, t0, d, v, f1, f2, "bandpass", 1.1, {
    swell: 0.3
  });
  const MS = [{
      D: (B, c) => {
        sw(B, 0, 0.28, 0.5, 400, 5200);
        nz(B, 0, 0.12, 0.2, 6000, 2500, "highpass", 1);
      },
      C: (B, c) => {
        nz(B, 0, 0.14, 0.55, 2500, 9500, "highpass", 0.8);
        osc(B, "triangle", 1700 * c.pf, 650, 0.02, 0.2, 0.1);
        bell(B, 0.04, 3200 * c.pf, 0.25, 0.06, 4.1, 2);
      },
      H: (B, c) => {
        for (let k = 0; k < 3; k++) {
          nz(B, k * 0.085, 0.12, 0.45, (2200 + k * 500) * c.pf, 8500, "highpass", 0.9);
          osc(B, "triangle", (1500 - k * 160) * c.pf, 500, k * 0.085, 0.14, 0.07);
        }
      },
      R: (B, c) => {
        sub(B, 0, 140, 38, 0.4, 0.7);
        nz(B, 0, 0.5, 0.45, 300, 2600, "lowpass", 0.8, {
          swell: 0.15
        });
      },
      X: (B, c) => {
        [0, 0.14].forEach((t, k) => {
          nz(B, t, 0.14, 0.5, 2000 + k * 600, 9000, "highpass", 0.9);
          sub(B, t + 0.04, 130 - k * 20, 45, 0.18, 0.4);
        });
      },
      B: (B, c) => {
        nz(B, 0, 0.22, 0.4, 300, 7000, "bandpass", 3, {
          swell: 0.85
        });
        osc(B, "sine", 300, 1800, 0, 0.2, 0.2);
        osc(B, "sine", 1800, 300, 0.22, 0.15, 0.2);
        nz(B, 0.24, 0.08, 0.3, 8000, 2000, "highpass", 1);
      },
      L: (B, c) => {
        for (let k = 0; k < 6; k++) {
          osc(B, "square", (950 - k * 40) * c.pf, 300, k * 0.06, 0.09, 0.07);
          nz(B, k * 0.06, 0.06, 0.18, 3000, 1000, "bandpass", 2);
        }
      },
      J: (B, c) => {
        sw(B, 0, 0.3, 0.35, 300, 1800);
        sub(B, 0.34, 120 * c.pf, 30, 0.6, 0.9);
        nz(B, 0.34, 0.5, 0.5, 1200, 90, "lowpass", 1);
        crackle(B, 0.4, 0.4, 6, 0.25, 1200, "bandpass", c.r);
      },
      O: (B, c) => {
        const n = 9;
        for (let k = 0; k < n; k++) nz(B, k * 0.16, 0.16, 0.34 * (1 - k / (n + 3)), 1500 * c.pf, 6500, "bandpass", 2);
        osc(B, "sawtooth", 200 * c.pf, 330 * c.pf, 0, 1.5, 0.07, {
          lp: 1200,
          vib: 7
        });
      },
    },
    /* --- slot 1 --- */
    {
      N: (B, c) => {
        sub(B, 0, 100 * c.pf, 28, 0.6, 0.85);
        nz(B, 0, 0.6, 0.5, 400, 3500, "bandpass", 0.9, {
          swell: 0.1
        });
        bell(B, 0.02, 520 * c.pf, 0.7, 0.1, 1.5, 2);
      },
      Z: (B, c) => {
        nz(B, 0, 1.1 * c.d, 0.32, 250, 700, "bandpass", 5, {
          swell: 0.35
        });
        osc(B, "sine", 85 * c.pf, 70, 0, 1.2, 0.22, {
          a: 0.2
        });
        for (let k = 0; k < 3; k++) osc(B, "sine", (420 + k * 130) * c.pf, 900, 0.12 + k * 0.18, 0.12, 0.1);
      },
      P: (B, c) => {
        const n = 5;
        for (let k = 0; k < n; k++) {
          sub(B, k * 0.12, (150 + k * 12) * c.pf, 40, 0.22, 0.5);
          nz(B, k * 0.12, 0.2, 0.35, 1600, 250, "lowpass", 1);
        }
      },
      M: (B, c) => {
        nz(B, 0, 0.42, 0.55, 6000, 280, "bandpass", 2, {
          swell: 0.9
        });
        osc(B, "sawtooth", 800, 120, 0, 0.42, 0.12, {
          lp: 2000
        });
        sub(B, 0.42, 90, 32, 0.4, 0.8);
        nz(B, 0.42, 0.25, 0.4, 900, 150, "lowpass", 1);
      },
      W: (B, c) => {
        for (let k = 0; k < 3; k++) {
          nz(B, k * 0.25, 0.5, 0.4, 150 + k * 80, 1200 + k * 400, "lowpass", 1.4, {
            swell: 0.45
          });
          sub(B, k * 0.25, 70 + k * 12, 38, 0.4, 0.35);
        }
      },
      Q: (B, c) => {
        const n = 5 + ((c.r() * 3) | 0);
        for (let k = 0; k < n; k++) {
          const t = k * 0.11 + c.r() * 0.03;
          sub(B, t, (190 + c.r() * 150) * c.pf, 45, 0.16, 0.45);
          nz(B, t, 0.12, 0.3, 2500, 500, "bandpass", 1.5);
        }
      },
      V: (B, c) => {
        [0, 4, 7, 12, 16].forEach((st, k) => osc(B, "triangle", 520 * c.pf * Math.pow(2, st / 12), 520 * c.pf * Math.pow(2, st / 12), k * 0.07, 0.5, 0.13, {
          a: 0.01
        }));
        bell(B, 0.05, 1568 * c.pf, 1.0, 0.1, 2, 2);
        osc(B, "sine", 110 * c.pf, 112 * c.pf, 0, 0.9, 0.2, {
          a: 0.15
        });
      },
      G: (B, c) => {
        osc(B, "sawtooth", 700 * c.pf, 180, 0, 0.35, 0.16, {
          lp: 1600,
          lp2: 300
        });
        for (let k = 0; k < 5; k++) osc(B, "sine", (1100 + k * 190) * c.pf, 400, 0.04 + k * 0.05, 0.1, 0.1);
        nz(B, 0.1, 0.5, 0.25, 4000, 1200, "bandpass", 6);
      },
    },
    /* --- slot 2 (ultimate): panjang dan megah --- */
    {
      T: (B, c) => {
        nz(B, 0, 3.2, 0.3, 200, 500, "lowpass", 0.8, {
          swell: 0.3
        });
        for (let k = 0; k < 14; k++) {
          const t = 0.15 + k * 0.21 + c.r() * 0.08;
          sub(B, t, (140 + c.r() * 100) * c.pf, 36, 0.25, 0.55);
          nz(B, t, 0.18, 0.4, 2200, 400, "bandpass", 1.4);
        }
      },
      K: (B, c) => {
        for (let k = 0; k < 5; k++) {
          sub(B, k * 0.38, (95 - k * 5) * c.pf, 26, 0.5, 0.95);
          nz(B, k * 0.38, 0.45, 0.5, 900, 80, "lowpass", 1.2);
          crackle(B, k * 0.38 + 0.05, 0.3, 4, 0.22, 1200, "bandpass", c.r);
        }
        nz(B, 0, 2.2, 0.25, 120, 220, "lowpass", 1, {
          swell: 0.5
        });
      },
      B: (B, c) => {
        osc(B, "sawtooth", 120, 900 * c.pf, 0, 0.55, 0.18, {
          lp: 600,
          lp2: 6000,
          a: 0.3
        });
        nz(B, 0, 0.55, 0.3, 500, 9000, "bandpass", 3, {
          swell: 0.9
        });
        osc(B, "sawtooth", 220 * c.pf, 222 * c.pf, 0.55, 2.7, 0.2, {
          lp: 2200,
          vib: 6,
          a: 0.05
        });
        osc(B, "square", 110 * c.pf, 111 * c.pf, 0.55, 2.7, 0.1, {
          lp: 800
        });
        nz(B, 0.55, 2.7, 0.18, 2500, 3500, "bandpass", 1.5);
        sub(B, 0.55, 70, 40, 0.6, 0.6);
      },
      S: (B, c) => {
        for (let k = 0; k < 6; k++) {
          const t = 0.1 + k * 0.45 + c.r() * 0.1;
          nz(B, t, 0.08, 0.8, 9000, 2500, "highpass", 0.8);
          osc(B, "sawtooth", 3000 * c.pf, 150, t, 0.13, 0.16);
          nz(B, t + 0.06, 1.0, 0.45, 500, 70, "lowpass", 0.9, {
            swell: 0.1
          });
        }
        nz(B, 0, 3.2, 0.2, 120, 260, "lowpass", 1, {
          swell: 0.5
        });
      },
      F: (B, c) => {
        nz(B, 0, 0.4, 0.5, 400, 8000, "bandpass", 2, {
          swell: 0.9
        });
        osc(B, "sawtooth", 140, 1100, 0, 0.4, 0.15, {
          lp: 800,
          lp2: 7000,
          a: 0.3
        });
        sub(B, 0.4, 62 * c.pf, 22, 1.6, 1.3);
        nz(B, 0.4, 1.3, 0.8, 3200, 70, "lowpass", 1.1);
        nz(B, 0.4, 0.3, 0.6, 9000, 2000, "highpass", 1);
        crackle(B, 0.55, 1.1, 10, 0.25, 1500, "bandpass", c.r);
      },
      A: (B, c) => {
        for (let k = 0; k < 7; k++) {
          const f = Math.pow(2, k / 12);
          nz(B, k * 0.13, 0.12, 0.5, 2500 * f, 9000, "highpass", 0.9);
          sub(B, k * 0.13 + 0.03, 130 * f, 45, 0.2, 0.5);
        }
        sub(B, 0.95, 70, 25, 0.8, 0.9);
      },
      Z: (B, c) => {
        osc(B, "sawtooth", 62 * c.pf, 66 * c.pf, 0, 1.6, 0.26, {
          lp: 300,
          lp2: 900,
          a: 0.3
        });
        nz(B, 0, 1.6, 0.3, 300, 1500, "bandpass", 2, {
          swell: 0.5
        });
        crackle(B, 0.1, 1.4, 12, 0.25, 2500, "highpass", c.r);
      },
      R: (B, c) => {
        osc(B, "sawtooth", 110, 118, 0, 1.2, 0.3, {
          lp: 700,
          lp2: 1500,
          vib: 5.5,
          a: 0.08
        });
        osc(B, "sawtooth", 165, 175, 0.15, 1.05, 0.22, {
          lp: 900,
          vib: 6,
          a: 0.08
        });
        nz(B, 0, 1.0, 0.3, 300, 1200, "lowpass", 3);
        [0, 0.25, 0.5, 0.75].forEach((t) => sub(B, t, 100, 40, 0.2, 0.7));
      },
      H: (B, c) => {
        nz(B, 0, 0.9, 0.55, 7000, 150, "bandpass", 2, {
          swell: 0.92
        });
        osc(B, "sawtooth", 1100, 60, 0, 0.9, 0.12, {
          lp: 3000,
          lp2: 200,
          a: 0.5
        });
        sub(B, 0.9, 80, 22, 0.9, 1.2);
        nz(B, 0.9, 0.4, 0.5, 1500, 80, "lowpass", 1);
      },
    },
  ];
  const MS_ALIAS = [{}, {}, {}];

  /* sinar sambutan: tarik napas pendek sebelum ultimate */
  function playSkill(i, v) {
    if (!aok()) return;
    const g = SG[i][v],
      r = mulberry(g.seed),
      pick = Math.floor(r() * 9),
      pf = Math.pow(2, (pick - 4) / 12),
      big = i == 2;
    const c = {
      pf,
      r,
      d: 0.85 + r() * 0.5,
      big,
      i,
      v
    };
    const B = mkBus(big, (r() - 0.5) * 0.3);
    B.gain.value = g.el == null ? 0.9 : TRIM[g.el];
    try {
      (g.el == null ? EV_N : EV[g.el])(B, c);
      const mo = MS[i][g.ar];
      if (mo) mo(B, c);
      /* tanda pengenal kecil per skill: dua nada pendek unik */
      const sig = 700 * Math.pow(2, ((i * 5 + v * 7) % 13) / 12);
      osc(B, v % 2 ? "triangle" : "sine", sig, sig * (v % 3 ? 1.5 : 0.75), 0, 0.12, 0.07);
    } catch (e) {
      console.warn("sfx", e);
    }
  }
  /* suara kena per elemen */
  const HV = [
    () => {
      nz(HB(), 0, 0.2, 0.3, 2500, 500, "bandpass", 1);
      crackle(HB(), 0, 0.15, 3, 0.2, 5000, "highpass", Math.random);
    },
    () => {
      bell(HB(), 0, 3600, 0.25, 0.1, 3.3, 3);
      nz(HB(), 0, 0.08, 0.3, 9000, 4000, "highpass", 1);
    },
    () => {
      osc(HB(), "sine", 300, 700, 0, 0.08, 0.2);
      nz(HB(), 0, 0.16, 0.25, 900, 200, "lowpass", 3);
    },
    () => {
      nz(HB(), 0, 0.05, 0.5, 9000, 3000, "highpass", 1);
      osc(HB(), "sawtooth", 2400, 200, 0, 0.09, 0.14);
    },
    () => {
      sub(HB(), 0, 110, 40, 0.18, 0.6);
      nz(HB(), 0, 0.12, 0.3, 1500, 300, "bandpass", 1.3);
    },
    () => {
      bell(HB(), 0, 2093, 0.4, 0.1, 2, 1.5);
    },
    () => {
      osc(HB(), "sawtooth", 160, 60, 0, 0.25, 0.2, {
        lp: 500
      });
      nz(HB(), 0, 0.18, 0.2, 1200, 300, "bandpass", 5);
    },
    () => {
      osc(HB(), "sine", 90, 50, 0, 0.12, 0.5);
      nz(HB(), 0, 0.1, 0.3, 700, 200, "lowpass", 2);
    },
    () => {
      bell(HB(), 0, 2637, 0.3, 0.12, 3.5, 4);
      bell(HB(), 0.04, 3520, 0.3, 0.08, 3.5, 4);
    },
    () => {
      osc(HB(), "sawtooth", 3000, 400, 0, 0.12, 0.12);
      osc(HB(), "sine", 800, 2400, 0, 0.1, 0.1);
    },
  ];
  let _hb = null,
    _hbT = 0;

  function HB() {
    if (_hb && performance.now() - _hbT < 50) return _hb;
    _hbT = performance.now();
    return (_hb = mkBus(false, (Math.random() - 0.5) * 0.4));
  }
  let lastHit = 0;

  function playHit(el) {
    const n = performance.now();
    if (!aok() || n - lastHit < 70 || el == null || !HV[el]) return;
    lastHit = n;
    try {
      HV[el]();
    } catch (e) {}
  }
  /* skSnd lama (arketipe + elemen + nada generik) diganti total */
  skSnd = function(i, v) {
    try {
      playSkill(i, v);
    } catch (e) {}
  };

  /* ---------------------------------------------------------------
     VFX: partikel milik sendiri (kolam objek, tanpa alokasi saat bermain)
     --------------------------------------------------------------- */
  const GEOS = {
    shard: new T.OctahedronGeometry(1, 0),
    box: new T.BoxGeometry(1, 1, 1),
    streak: new T.BoxGeometry(0.06, 0.06, 1),
    tet: new T.TetrahedronGeometry(1, 0),
  };
  const glowTex = (() => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 64;
    const x = cv.getContext("2d"),
      g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,.55)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    return new T.CanvasTexture(cv);
  })();
  const POOL = {
    glow: [],
    shard: [],
    box: [],
    streak: [],
    tet: []
  };
  const POOLN = {
    glow: 140,
    shard: 50,
    box: 40,
    streak: 60,
    tet: 24
  };
  const LIVE = [];
  let rafId = 0,
    lastT = 0;

  function getObj(type) {
    const pl = POOL[type];
    let o = pl.pop();
    if (o) return o;
    if ((POOL["n" + type] = (POOL["n" + type] || 0) + 1) > POOLN[type]) return null;
    if (type == "glow") {
      o = new T.Sprite(new T.SpriteMaterial({
        map: glowTex,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending
      }));
    } else {
      o = new T.Mesh(GEOS[type], new T.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending
      }));
    }
    o.frustumCulled = false;
    return o;
  }
  const _c1 = new T.Color();
  /* p: x,y,z, vx,vy,vz, g (gravitasi), drag, life, s0, s1 (ukuran), c (warna), c2 (warna akhir), solid, spin, face */
  function em(type, p) {
    if (typeof st !== "undefined" && st != "play") return;
    const o = getObj(type);
    if (!o) return;
    const half = typeof GFX !== "undefined" && (GFX.half || GFX.slow);
    if (half && Math.random() < 0.4) {
      POOL[type].push(o);
      return;
    }
    o.material.blending = p.solid ? T.NormalBlending : T.AdditiveBlending;
    o.material.opacity = 1;
    o.material.color.set(p.c);
    o.position.set(p.x, p.y, p.z);
    o.visible = true;
    if (!o.parent) sc.add(o);
    LIVE.push({
      o,
      type,
      x: p.x,
      y: p.y,
      z: p.z,
      vx: p.vx || 0,
      vy: p.vy || 0,
      vz: p.vz || 0,
      g: p.g || 0,
      dr: p.drag == null ? 0 : p.drag,
      l: 0,
      L: p.life || 0.6,
      s0: p.s0 || 1,
      s1: p.s1 == null ? p.s0 || 1 : p.s1,
      c: new T.Color(p.c),
      c2: p.c2 != null ? new T.Color(p.c2) : null,
      sp: p.spin || 0,
      face: p.face || 0,
      fl: p.flat || 0,
      solid: !!p.solid,
      op: p.op == null ? 1 : p.op,
      rx: Math.random() * 6.28,
      ry: Math.random() * 6.28,
    });
    if (!rafId) {
      lastT = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    for (let i = LIVE.length - 1; i >= 0; i--) {
      const q = LIVE[i];
      q.l += dt;
      const u = q.l / q.L;
      if (u >= 1) {
        q.o.visible = false;
        POOL[q.type].push(q.o);
        LIVE[i] = LIVE[LIVE.length - 1];
        LIVE.pop();
        continue;
      }
      q.vy -= q.g * dt;
      const k = Math.max(0, 1 - q.dr * dt);
      q.vx *= k;
      q.vy *= k;
      q.vz *= k;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.z += q.vz * dt;
      const s = q.s0 + (q.s1 - q.s0) * u;
      q.o.position.set(q.x, Math.max(0.05, q.y), q.z);
      if (q.c2) q.o.material.color.copy(q.c).lerp(q.c2, u);
      q.o.material.opacity = q.op * (u < 0.12 ? u / 0.12 : 1 - Math.pow((u - 0.12) / 0.88, 1.6));
      if (q.type == "glow") q.o.scale.setScalar(s);
      else if (q.type == "streak") {
        const sp = Math.hypot(q.vx, q.vy, q.vz) || 1;
        q.o.scale.set(s, s, Math.max(0.3, q.fl || sp * 0.12));
        q.o.lookAt(q.x + q.vx, q.y + q.vy, q.z + q.vz);
      } else {
        q.rx += q.sp * dt;
        q.ry += q.sp * 0.7 * dt;
        q.o.rotation.set(q.rx, q.ry, 0);
        q.o.scale.setScalar(s);
      }
    }
    if (LIVE.length) rafId = requestAnimationFrame(loop);
    else rafId = 0;
  }
  /* segel tanah (rune berputar) */
  const SIG = {};

  function sigilTex(el) {
    const key = el == null ? "n" : el;
    if (SIG[key]) return SIG[key];
    const cv = document.createElement("canvas");
    cv.width = cv.height = 256;
    const x = cv.getContext("2d");
    x.translate(128, 128);
    x.strokeStyle = "#fff";
    x.fillStyle = "#fff";
    x.lineWidth = 4;
    x.lineCap = "round";
    const circ = (r, w) => {
      x.lineWidth = w || 3;
      x.beginPath();
      x.arc(0, 0, r, 0, 6.2832);
      x.stroke();
    };
    const poly = (n, r, rot, step) => {
      x.beginPath();
      for (let k = 0; k <= n; k++) {
        const a = rot + (k * (step || 1) * 6.2832) / n;
        k ? x.lineTo(Math.cos(a) * r, Math.sin(a) * r) : x.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      x.stroke();
    };
    circ(120, 5);
    circ(104, 2);
    if (key == 0) {
      for (let k = 0; k < 8; k++) {
        x.save();
        x.rotate((k * 6.2832) / 8);
        x.beginPath();
        x.moveTo(0, -104);
        x.quadraticCurveTo(14, -80, 0, -50);
        x.quadraticCurveTo(-14, -80, 0, -104);
        x.fill();
        x.restore();
      }
      poly(5, 60, -1.57, 2);
    } else if (key == 1) {
      for (let k = 0; k < 6; k++) {
        x.save();
        x.rotate((k * 6.2832) / 6);
        x.beginPath();
        x.moveTo(0, 0);
        x.lineTo(0, -100);
        x.moveTo(0, -70);
        x.lineTo(16, -86);
        x.moveTo(0, -70);
        x.lineTo(-16, -86);
        x.stroke();
        x.restore();
      }
      poly(6, 48, 0);
    } else if (key == 2) {
      for (let k = 0; k < 6; k++) {
        const a = (k * 6.2832) / 6;
        x.beginPath();
        x.arc(Math.cos(a) * 70, Math.sin(a) * 70, 20, 0, 6.2832);
        x.stroke();
      }
      circ(30, 3);
    } else if (key == 3) {
      x.beginPath();
      for (let k = 0; k < 10; k++) {
        const a = (k * 6.2832) / 10,
          r = k % 2 ? 40 : 102;
        k ? x.lineTo(Math.cos(a) * r, Math.sin(a) * r) : x.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      x.closePath();
      x.stroke();
    } else if (key == 4) {
      x.strokeRect(-70, -70, 140, 140);
      x.save();
      x.rotate(0.785);
      x.strokeRect(-70, -70, 140, 140);
      x.restore();
      circ(30);
    } else if (key == 5 || key == 8) {
      for (let k = 0; k < 12; k++) {
        x.save();
        x.rotate((k * 6.2832) / 12);
        x.beginPath();
        x.moveTo(0, -60);
        x.lineTo(k % 2 ? 6 : 10, -104);
        x.lineTo(k % 2 ? -6 : -10, -104);
        x.closePath();
        x.fill();
        x.restore();
      }
      circ(50, 4);
    } else if (key == 6) {
      for (let k = 0; k < 3; k++) {
        x.save();
        x.rotate((k * 6.2832) / 3);
        x.beginPath();
        x.arc(36, 0, 56, 1.1, 5.2);
        x.stroke();
        x.restore();
      }
      circ(18, 6);
    } else if (key == 7) {
      for (let k = 0; k < 6; k++) {
        x.save();
        x.rotate((k * 6.2832) / 6);
        x.beginPath();
        x.moveTo(0, -100);
        x.quadraticCurveTo(14, -78, 0, -60);
        x.quadraticCurveTo(-14, -78, 0, -100);
        x.fill();
        x.restore();
      }
      poly(3, 64, -1.57);
      poly(3, 64, 1.57);
    } else if (key == 9) {
      circ(80, 3);
      circ(56, 2);
      for (let k = 0; k < 12; k++) {
        const a = (k * 6.2832) / 12;
        x.beginPath();
        x.arc(Math.cos(a) * 92, Math.sin(a) * 92, 6, 0, 6.2832);
        x.fill();
      }
      poly(8, 56, 0, 3);
    } else {
      poly(6, 90, 0);
      poly(6, 90, 0, 2);
      circ(36);
    }
    return (SIG[key] = new T.CanvasTexture(cv));
  }
  const SGP = [];

  function sigil(x, z, r, c, life, el, spin, spinY) {
    if (typeof st !== "undefined" && st != "play") return;
    let o = SGP.pop();
    if (!o) {
      o = new T.Mesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: 2
      }));
      o.frustumCulled = false;
      o.renderOrder = 3;
    }
    o.material.map = sigilTex(el);
    o.material.color.set(c);
    o.material.needsUpdate = true;
    o.position.set(x, 0.3 + (typeof gH == "function" ? gH(x, z) : 0), z);
    o.rotation.y = 0;
    sc.add(o);
    const t0 = performance.now();
    (function step() {
      const u = (performance.now() - t0) / 1000 / life;
      if (u >= 1 || (typeof st !== "undefined" && st != "play")) {
        sc.remove(o);
        SGP.push(o);
        return;
      }
      const e = 1 - Math.pow(1 - Math.min(1, u * 3), 3);
      o.scale.setScalar(r * e);
      o.rotation.y = (spin || 1.5) * u * life * (spinY || 1);
      o.material.opacity = u < 0.15 ? u / 0.15 : Math.pow(1 - (u - 0.15) / 0.85, 1.4);
      requestAnimationFrame(step);
    })();
  }

  /* --- palet tiap elemen: [inti, tengah, gelap] dari palet api milik game --- */
  function pal(el, i) {
    if (el == null) {
      const b = [0xe6f2ff, 0x9fd3ff, 0x274a7a];
      const base = [
        [0xffffff, 0x9fd3ff, 0x24467a],
        [0xffffff, 0x7fe0ff, 0x1a5a7a],
        [0xfff3c0, 0xffd877, 0x7a5a1a]
      ][i || 0];
      return base || b;
    }
    const k = EL[el].fk;
    return typeof FRP !== "undefined" && FRP[k] ? FRP[k] : [0xffffff, EL[el].c, 0x202020];
  }
  const rr = (a, b) => a + Math.random() * (b - a);
  const circ = (n, f) => {
    for (let k = 0; k < n; k++) f((k / n) * 6.2832, k);
  };
  const later_ = (fn, ms) => (typeof later == "function" ? later(fn, ms) : setTimeout(fn, ms));
  const gy = (x, z) => (typeof gH == "function" ? gH(x, z) : 0);

  /* --- mekar elemen: bentuk partikel khas tiap bahan, di sekitar pemain --- */
  const BLOOM = [
    /* Api: bara berputar naik */
    (x, z, c, k) => circ(14, (a, n) => em("glow", {
      x: x + Math.cos(a) * 1.4,
      y: 0.4,
      z: z + Math.sin(a) * 1.4,
      vx: -Math.sin(a) * 4 * k,
      vz: Math.cos(a) * 4 * k,
      vy: rr(3, 7),
      drag: 0.8,
      life: rr(0.6, 1.1),
      s0: rr(0.7, 1.3),
      s1: 0.1,
      c: c[0],
      c2: c[2]
    })),
    /* Es: serpihan kristal menyebar lalu jatuh */
    (x, z, c, k) => {
      circ(9, (a) => em("shard", {
        x,
        y: 0.8,
        z,
        vx: Math.cos(a) * rr(5, 9),
        vz: Math.sin(a) * rr(5, 9),
        vy: rr(5, 9),
        g: 18,
        life: rr(0.7, 1),
        s0: rr(0.22, 0.42),
        s1: 0.05,
        c: c[0],
        c2: c[1],
        spin: 8
      }));
      for (let n = 0; n < 8; n++) em("glow", {
        x: x + rr(-3, 3),
        y: rr(2, 4),
        z: z + rr(-3, 3),
        vy: -1.4,
        vx: rr(-1, 1),
        life: 1.2,
        s0: 0.4,
        s1: 0.2,
        c: 0xffffff
      });
    },
    /* Racun: gelembung naik dan tetesan */
    (x, z, c) => {
      for (let n = 0; n < 12; n++) em("glow", {
        x: x + rr(-2.2, 2.2),
        y: 0.3,
        z: z + rr(-2.2, 2.2),
        vy: rr(1.5, 3.5),
        vx: rr(-0.5, 0.5),
        life: rr(0.7, 1.3),
        s0: rr(0.4, 0.9),
        s1: rr(0.7, 1.2),
        c: c[1],
        c2: c[2],
        op: 0.8
      });
      for (let n = 0; n < 5; n++) em("tet", {
        x: x + rr(-2, 2),
        y: 3,
        z: z + rr(-2, 2),
        vy: -2,
        g: 14,
        life: 0.7,
        s0: 0.2,
        s1: 0.1,
        c: c[1],
        spin: 6
      });
    },
    /* Petir: percikan zig-zag */
    (x, z, c) => circ(7, (a) => {
      const l = rr(2.5, 5);
      em("streak", {
        x,
        y: 1.2,
        z,
        vx: Math.cos(a) * l * 4,
        vz: Math.sin(a) * l * 4,
        vy: rr(-1, 3),
        life: 0.22,
        s0: 0.9,
        s1: 0.3,
        c: 0xffffff,
        c2: c[1],
        flat: l
      });
      em("streak", {
        x: x + Math.cos(a) * l * 0.8,
        y: 1.2,
        z: z + Math.sin(a) * l * 0.8,
        vx: Math.cos(a + 1.3) * 12,
        vz: Math.sin(a + 1.3) * 12,
        vy: rr(-1, 3),
        life: 0.16,
        s0: 0.7,
        s1: 0.2,
        c: c[1],
        flat: 1.6
      });
    }),
    /* Bumi: serpih batu terlempar */
    (x, z, c) => {
      circ(10, (a) => em("box", {
        x: x + Math.cos(a) * 1.5,
        y: 0.5,
        z: z + Math.sin(a) * 1.5,
        vx: Math.cos(a) * rr(3, 6),
        vz: Math.sin(a) * rr(3, 6),
        vy: rr(6, 11),
        g: 26,
        life: rr(0.7, 1),
        s0: rr(0.25, 0.55),
        s1: 0.2,
        c: [0x8a6a3a, 0x6a5a48, 0xa08860][(Math.random() * 3) | 0],
        solid: true,
        spin: 9
      }));
      for (let n = 0; n < 5; n++) em("glow", {
        x: x + rr(-2, 2),
        y: 0.5,
        z: z + rr(-2, 2),
        vy: 1.2,
        vx: rr(-2, 2),
        vz: rr(-2, 2),
        life: 1,
        s0: 1.2,
        s1: 3,
        c: 0xb89868,
        op: 0.35
      });
    },
    /* Cahaya: sinar bintang dan kilau naik */
    (x, z, c) => {
      circ(8, (a) => em("streak", {
        x,
        y: 1.4,
        z,
        vx: Math.cos(a) * 9,
        vz: Math.sin(a) * 9,
        life: 0.45,
        s0: 0.8,
        s1: 0.1,
        c: 0xffffff,
        c2: c[1],
        flat: 2.8
      }));
      for (let n = 0; n < 9; n++) em("glow", {
        x: x + rr(-2, 2),
        y: 0.5,
        z: z + rr(-2, 2),
        vy: rr(2, 5),
        life: rr(0.8, 1.4),
        s0: rr(0.3, 0.6),
        s1: 0.1,
        c: c[0]
      });
      em("glow", {
        x,
        y: 1.3,
        z,
        life: 0.4,
        s0: 1,
        s1: 8,
        c: 0xffffff,
        op: 0.7
      });
    },
    /* Bayangan: asap tersedot ke pusat */
    (x, z, c) => {
      circ(14, (a) => em("glow", {
        x: x + Math.cos(a) * 5,
        y: rr(0.4, 2),
        z: z + Math.sin(a) * 5,
        vx: -Math.cos(a) * 7,
        vz: -Math.sin(a) * 7,
        vy: 0.5,
        life: 0.7,
        s0: rr(1.2, 2),
        s1: 0.3,
        c: c[1],
        c2: c[2],
        op: 0.7
      }));
      em("glow", {
        x,
        y: 1.2,
        z,
        life: 0.7,
        s0: 3,
        s1: 0.4,
        c: 0x1a0830,
        solid: true,
        op: 0.9
      });
    },
    /* Darah: tetesan merah melengkung */
    (x, z, c) => {
      circ(12, (a) => em("glow", {
        x,
        y: 1.2,
        z,
        vx: Math.cos(a) * rr(3, 6),
        vz: Math.sin(a) * rr(3, 6),
        vy: rr(4, 8),
        g: 20,
        life: rr(0.6, 0.9),
        s0: rr(0.4, 0.7),
        s1: 0.15,
        c: c[1],
        c2: c[2]
      }));
      later_(() => circ(8, (a) => em("glow", {
        x,
        y: 0.5,
        z,
        vx: Math.cos(a) * 5,
        vz: Math.sin(a) * 5,
        life: 0.35,
        s0: 0.8,
        s1: 0.2,
        c: c[1]
      })), 200);
    },
    /* Emas: koin dan kilau */
    (x, z, c) => {
      for (let n = 0; n < 9; n++) em("box", {
        x: x + rr(-1, 1),
        y: 1,
        z: z + rr(-1, 1),
        vx: rr(-5, 5),
        vz: rr(-5, 5),
        vy: rr(7, 12),
        g: 24,
        life: 0.9,
        s0: 0.3,
        s1: 0.25,
        c: 0xffd23d,
        solid: true,
        spin: 12
      });
      circ(6, (a) => em("glow", {
        x: x + Math.cos(a) * 2.2,
        y: 1.6,
        z: z + Math.sin(a) * 2.2,
        life: 0.5,
        s0: 0.8,
        s1: 0.1,
        c: 0xffffff
      }));
    },
    /* Plasma: cincin partikel berputar */
    (x, z, c) => [1.6, 3.1, 4.6].forEach((r, ri) => circ(12, (a) => em("glow", {
      x: x + Math.cos(a) * r,
      y: 0.5 + ri * 0.6,
      z: z + Math.sin(a) * r,
      vx: -Math.sin(a) * (6 - ri * 1.5),
      vz: Math.cos(a) * (6 - ri * 1.5),
      vy: 1.5,
      life: 0.6,
      s0: 0.5,
      s1: 0.1,
      c: ri % 2 ? c[1] : c[0]
    }))),
  ];
  /* netral */
  const BLOOM_N = (x, z, c) => circ(10, (a) => em("streak", {
    x,
    y: 0.9,
    z,
    vx: Math.cos(a) * 8,
    vz: Math.sin(a) * 8,
    life: 0.3,
    s0: 0.6,
    s1: 0.1,
    c: c[0],
    c2: c[1],
    flat: 1.6
  }));

  /* --- gerak jurus: dipasang searah arah hadap pemain, selaras dengan area serangan di game --- */
  const fwd = () => [P.fx, P.fz];
  const MV = [{
      D: (x, z, c, g) => {
        const [fx, fz] = fwd();
        for (let k = 0; k < 8; k++) later_(() => {
          em("streak", {
            x: P.x + rr(-0.6, 0.6),
            y: rr(0.5, 1.6),
            z: P.z + rr(-0.6, 0.6),
            vx: -fx * 14,
            vz: -fz * 14,
            life: 0.3,
            s0: 0.8,
            s1: 0.1,
            c: c[0],
            c2: c[1],
            flat: 2.4
          });
          em("glow", {
            x: P.x,
            y: 0.9,
            z: P.z,
            life: 0.35,
            s0: 1.6,
            s1: 0.3,
            c: c[1],
            op: 0.6
          });
        }, k * 36);
        if (typeof PFX !== "undefined") [0, 70, 140].forEach((t) => later_(() => st == "play" && PFX.ghost && PFX.ghost(), t));
      },
      C: (x, z, c) => {
        const [fx, fz] = fwd(),
          a0 = Math.atan2(fz, fx);
        for (let k = 0; k < 11; k++) later_(() => {
          const a = a0 - 0.95 + (k / 10) * 1.9;
          [3.5, 6, 9].forEach((r, ri) => em("streak", {
            x: P.x + Math.cos(a) * r,
            y: 1 + ri * 0.15,
            z: P.z + Math.sin(a) * r,
            vx: Math.cos(a + 1.57) * 10,
            vz: Math.sin(a + 1.57) * 10,
            life: 0.28,
            s0: 0.9 - ri * 0.2,
            s1: 0.1,
            c: ri ? c[1] : 0xffffff,
            c2: c[1],
            flat: 2.2 + ri
          }));
        }, k * 9);
      },
      H: (x, z, c) => {
        const [fx, fz] = fwd(),
          sx = -fz,
          sz = fx;
        [-1, 0, 1].forEach((o, k) => later_(() => {
          for (let n = 0; n < 6; n++) {
            const u = n / 5;
            em("streak", {
              x: P.x + fx * (2 + u * 5) + sx * (o * 1.5 + (u - 0.5) * 2.4),
              y: 2.2 - u * 1.4,
              z: P.z + fz * (2 + u * 5) + sz * (o * 1.5 + (u - 0.5) * 2.4),
              vx: fx * 6,
              vz: fz * 6,
              vy: -3,
              life: 0.3,
              s0: 0.7,
              s1: 0.1,
              c: c[0],
              c2: c[1],
              flat: 2
            });
          }
          em("glow", {
            x: P.x + fx * 5 + sx * o * 1.5,
            y: 1.2,
            z: P.z + fz * 5 + sz * o * 1.5,
            life: 0.3,
            s0: 2,
            s1: 0.4,
            c: c[1]
          });
        }, k * 80));
      },
      R: (x, z, c) => {
        circ(16, (a) => em("shard", {
          x: P.x + Math.cos(a) * 3,
          y: 0.3,
          z: P.z + Math.sin(a) * 3,
          vx: Math.cos(a) * 9,
          vz: Math.sin(a) * 9,
          vy: 2.5,
          g: 9,
          life: 0.5,
          s0: 0.5,
          s1: 0.1,
          c: c[1],
          c2: c[2],
          spin: 5
        }));
        em("glow", {
          x: P.x,
          y: 0.4,
          z: P.z,
          life: 0.4,
          s0: 2,
          s1: 14,
          c: c[1],
          op: 0.5
        });
      },
      X: (x, z, c) => {
        const [fx, fz] = fwd();
        [
          [4, 10],
          [9, 150]
        ].forEach(([d, w]) => later_(() => {
          const cx = P.x + fx * d,
            cz = P.z + fz * d;
          [1, -1].forEach((s) => {
            for (let n = 0; n < 7; n++) {
              const u = n / 6 - 0.5;
              em("streak", {
                x: cx + (fx * s * 0 + -fz * u * 7 * s) + fx * u * 7,
                y: 1.4 + u * 2,
                z: cz + fx * u * 7 * s + fz * u * 7,
                vx: -fz * s * 5,
                vz: fx * s * 5,
                life: 0.25,
                s0: 0.8,
                s1: 0.1,
                c: n % 2 ? 0xffffff : c[1],
                flat: 2.2
              });
            }
          });
          em("glow", {
            x: cx,
            y: 1.3,
            z: cz,
            life: 0.3,
            s0: 1,
            s1: 6,
            c: c[0]
          });
        }, w));
      },
      B: (x, z, c) => {
        if (typeof PFX !== "undefined") [0, 60, 120].forEach((t) => later_(() => st == "play" && PFX.ghost && PFX.ghost(), t));
        circ(12, (a) => em("glow", {
          x: P.x,
          y: 1,
          z: P.z,
          vx: Math.cos(a) * 6,
          vz: Math.sin(a) * 6,
          life: 0.4,
          s0: 0.8,
          s1: 0.1,
          c: c[1]
        }));
      },
      L: (x, z, c) => {
        const [fx, fz] = fwd();
        for (let k = 0; k < 5; k++) later_(() => {
          const cx = P.x + fx * (3 + k * 3),
            cz = P.z + fz * (3 + k * 3);
          em("glow", {
            x: cx,
            y: 1,
            z: cz,
            life: 0.35,
            s0: 3,
            s1: 0.5,
            c: c[1]
          });
          for (let n = 0; n < 4; n++) em("shard", {
            x: cx,
            y: 0.5,
            z: cz,
            vx: rr(-3, 3),
            vz: rr(-3, 3),
            vy: rr(4, 8),
            g: 18,
            life: 0.5,
            s0: 0.25,
            s1: 0.05,
            c: c[0],
            spin: 8
          });
        }, k * 70);
      },
      J: (x, z, c) => {
        later_(() => {
          if (st != "play") return;
          circ(14, (a) => em("box", {
            x: P.x + Math.cos(a) * 2,
            y: 0.4,
            z: P.z + Math.sin(a) * 2,
            vx: Math.cos(a) * rr(4, 8),
            vz: Math.sin(a) * rr(4, 8),
            vy: rr(5, 10),
            g: 24,
            life: 0.8,
            s0: rr(0.25, 0.5),
            s1: 0.1,
            c: [0x8a6a3a, 0x9a8a70][(Math.random() * 2) | 0],
            solid: true,
            spin: 8
          }));
          em("glow", {
            x: P.x,
            y: 0.5,
            z: P.z,
            life: 0.7,
            s0: 2,
            s1: 12,
            c: 0xcdb892,
            op: 0.35
          });
          if (typeof shake !== "undefined") shake = Math.max(shake, 0.45);
        }, 340);
      },
      O: (x, z, c) => {
        for (let k = 0; k < 40; k++) later_(() => {
          if (st != "play") return;
          const a = k * 0.62;
          em("streak", {
            x: P.x + Math.cos(a) * 3.3,
            y: 1.1,
            z: P.z + Math.sin(a) * 3.3,
            vx: -Math.sin(a) * 12,
            vz: Math.cos(a) * 12,
            life: 0.22,
            s0: 0.8,
            s1: 0.1,
            c: 0xffffff,
            c2: c[1],
            flat: 2.4
          });
        }, k * 37);
      },
    },
    {
      N: (x, z, c) => {
        circ(16, (a) => em("streak", {
          x: P.x,
          y: 0.7,
          z: P.z,
          vx: Math.cos(a) * 20,
          vz: Math.sin(a) * 20,
          life: 0.35,
          s0: 0.8,
          s1: 0.1,
          c: c[0],
          c2: c[1],
          flat: 3
        }));
        em("glow", {
          x: P.x,
          y: 1,
          z: P.z,
          life: 0.45,
          s0: 2,
          s1: 16,
          c: c[1],
          op: 0.6
        });
      },
      Z: (x, z, c, g) => {
        const zx = P.x + P.fx * 5,
          zz = P.z + P.fz * 5;
        sigil(zx, zz, 7.2, c[1], 3.6, g.el, 0.6);
        for (let k = 0; k < 14; k++) later_(() => em("glow", {
          x: zx + rr(-5, 5),
          y: 0.3,
          z: zz + rr(-5, 5),
          vy: rr(1.5, 3.5),
          life: 1,
          s0: 0.6,
          s1: 0.1,
          c: c[1],
          c2: c[2]
        }), k * 220);
      },
      P: (x, z, c) => {
        const [fx, fz] = fwd();
        for (let k = 0; k < 6; k++) later_(() => {
          const cx = P.x + fx * (3 + k * 3),
            cz = P.z + fz * (3 + k * 3);
          for (let n = 0; n < 7; n++) em("glow", {
            x: cx + rr(-1, 1),
            y: 0.3 + n * 0.8,
            z: cz + rr(-1, 1),
            vy: 7 + n,
            life: 0.5,
            s0: 0.8,
            s1: 0.2,
            c: c[n % 2],
            c2: c[2]
          });
          em("glow", {
            x: cx,
            y: 0.4,
            z: cz,
            life: 0.35,
            s0: 1,
            s1: 6,
            c: c[1],
            op: 0.6
          });
        }, k * 120);
      },
      M: (x, z, c) => {
        circ(18, (a, n) => em("glow", {
          x: P.x + Math.cos(a) * 20,
          y: 1,
          z: P.z + Math.sin(a) * 20,
          vx: -Math.cos(a) * 55,
          vz: -Math.sin(a) * 55,
          life: 0.36,
          s0: 1.1,
          s1: 0.3,
          c: c[1],
          c2: c[0]
        }));
        later_(() => em("glow", {
          x: P.x,
          y: 1,
          z: P.z,
          life: 0.35,
          s0: 1,
          s1: 14,
          c: c[0],
          op: 0.7
        }), 300);
      },
      W: (x, z, c) => {
        for (let k = 0; k < 3; k++) later_(() => {
          const r = 6 + k * 4;
          circ(24, (a) => em("glow", {
            x: P.x + Math.cos(a) * r,
            y: 0.5,
            z: P.z + Math.sin(a) * r,
            vx: Math.cos(a) * 6,
            vz: Math.sin(a) * 6,
            vy: 1.5,
            life: 0.45,
            s0: 0.9,
            s1: 0.2,
            c: c[1],
            c2: c[2]
          }));
        }, k * 250);
      },
      Q: (x, z, c) => {
        const tg = (typeof LV == "function" ? LV() : []).slice(0, 7);
        tg.sort((p, q) => Math.hypot(p.x - P.x, p.z - P.z) - Math.hypot(q.x - P.x, q.z - P.z)).forEach((e, k) => later_(() => {
          for (let n = 0; n < 6; n++) em("streak", {
            x: e.x + rr(-0.5, 0.5),
            y: 8 + n,
            z: e.z + rr(-0.5, 0.5),
            vy: -40,
            life: 0.2,
            s0: 0.8,
            s1: 0.2,
            c: c[0],
            c2: c[1],
            flat: 3
          });
          later_(() => em("glow", {
            x: e.x,
            y: 1,
            z: e.z,
            life: 0.3,
            s0: 1,
            s1: 6,
            c: c[1]
          }), 160);
        }, k * 110));
      },
      V: (x, z, c) => {
        for (let k = 0; k < 20; k++) later_(() => circ(2, (a) => {
          const th = k * 0.9 + a;
          em("glow", {
            x: P.x + Math.cos(th) * 3.2,
            y: 0.4 + (k % 10) * 0.35,
            z: P.z + Math.sin(th) * 3.2,
            vy: 0.6,
            life: 0.5,
            s0: 0.5,
            s1: 0.1,
            c: c[0],
            c2: c[1]
          });
        }), k * 40);
        em("glow", {
          x: P.x,
          y: 1.4,
          z: P.z,
          life: 0.6,
          s0: 2,
          s1: 9,
          c: c[1],
          op: 0.4
        });
      },
      G: (x, z, c) => {
        circ(14, (a) => {
          for (let n = 0; n < 6; n++) em("streak", {
            x: P.x + Math.cos(a) * n * 2.4,
            y: 0.5 + n * 0.05,
            z: P.z + Math.sin(a) * n * 2.4,
            vx: Math.cos(a) * 3,
            vz: Math.sin(a) * 3,
            life: 0.8,
            s0: 0.5,
            s1: 0.3,
            c: 0xe8f0ff,
            op: 0.8,
            flat: 2.4
          });
        });
      },
    },
    {
      T: (x, z, c) => {
        for (let k = 0; k < 24; k++) later_(() => {
          if (st != "play") return;
          const a = rr(0, 6.28),
            r = rr(2, 17);
          em("streak", {
            x: P.x + Math.cos(a) * r,
            y: 18,
            z: P.z + Math.sin(a) * r,
            vy: -50,
            life: 0.38,
            s0: 1.2,
            s1: 0.3,
            c: c[0],
            c2: c[1],
            flat: 6
          });
          later_(() => em("glow", {
            x: P.x + Math.cos(a) * r,
            y: 0.6,
            z: P.z + Math.sin(a) * r,
            life: 0.35,
            s0: 1,
            s1: 6,
            c: c[1]
          }), 330);
        }, k * 120);
      },
      K: (x, z, c) => {
        for (let k = 0; k < 5; k++) later_(() => {
          if (st != "play") return;
          circ(26, (a) => em("glow", {
            x: P.x + Math.cos(a) * 3,
            y: 0.5,
            z: P.z + Math.sin(a) * 3,
            vx: Math.cos(a) * 36,
            vz: Math.sin(a) * 36,
            life: 0.5,
            s0: 1.6,
            s1: 0.4,
            c: c[1],
            c2: c[2]
          }));
          circ(10, (a) => em("box", {
            x: P.x + Math.cos(a) * 8,
            y: 0.5,
            z: P.z + Math.sin(a) * 8,
            vy: rr(7, 13),
            g: 24,
            life: 0.8,
            s0: 0.5,
            s1: 0.2,
            c: c[1],
            solid: false,
            spin: 9
          }));
        }, k * 380);
      },
      B: (x, z, c) => {
        for (let k = 0; k < 26; k++) later_(() => em("glow", {
          x: P.x + rr(-0.5, 0.5),
          y: 1.2,
          z: P.z + rr(-0.5, 0.5),
          life: 0.4,
          s0: rr(0.6, 1.4),
          s1: 0.1,
          c: c[0]
        }), k * 22);
        later_(() => em("glow", {
          x: P.x,
          y: 1.3,
          z: P.z,
          life: 0.5,
          s0: 1,
          s1: 9,
          c: 0xffffff,
          op: 0.7
        }), 560);
      },
      S: (x, z, c) => {
        for (let k = 0; k < 7; k++) later_(() => {
          if (st != "play") return;
          const a = rr(0, 6.28),
            r = rr(2, 14);
          for (let n = 0; n < 9; n++) em("streak", {
            x: P.x + Math.cos(a) * r + rr(-0.6, 0.6) * n,
            y: 18 - n * 2,
            z: P.z + Math.sin(a) * r + rr(-0.6, 0.6) * n,
            vy: -6,
            life: 0.18,
            s0: 0.9,
            s1: 0.2,
            c: 0xffffff,
            c2: c[1],
            flat: 2.4
          });
          em("glow", {
            x: P.x + Math.cos(a) * r,
            y: 0.8,
            z: P.z + Math.sin(a) * r,
            life: 0.3,
            s0: 1,
            s1: 8,
            c: c[1]
          });
        }, k * 420);
      },
      F: (x, z, c, g) => {
        sigil(P.x, P.z, 26, c[1], 1.6, g.el, 2.5);
        circ(36, (a) => em("glow", {
          x: P.x,
          y: 1,
          z: P.z,
          vx: Math.cos(a) * 44,
          vz: Math.sin(a) * 44,
          vy: 1,
          life: 0.7,
          s0: 2,
          s1: 0.4,
          c: c[0],
          c2: c[2]
        }));
        circ(20, (a) => em("streak", {
          x: P.x,
          y: 1,
          z: P.z,
          vx: Math.cos(a) * 52,
          vz: Math.sin(a) * 52,
          life: 0.5,
          s0: 1,
          s1: 0.1,
          c: 0xffffff,
          c2: c[1],
          flat: 5
        }));
      },
      A: (x, z, c) => {
        for (let k = 0; k < 10; k++) later_(() => {
          if (st != "play") return;
          circ(5, (a) => em("streak", {
            x: P.x,
            y: 1.3,
            z: P.z,
            vx: Math.cos(a + k) * 18,
            vz: Math.sin(a + k) * 18,
            life: 0.22,
            s0: 0.9,
            s1: 0.1,
            c: 0xffffff,
            c2: c[1],
            flat: 3
          }));
        }, k * 130);
      },
      Z: (x, z, c, g) => {
        const tg = (typeof LV == "function" ? LV() : []).slice(0, 12);
        tg.forEach((e) => sigil(e.x, e.z, 4.4, c[1], 4, g.el, 1.2));
      },
      R: (x, z, c) => {
        circ(18, (a) => em("glow", {
          x: P.x + Math.cos(a) * 1.2,
          y: 0.4,
          z: P.z + Math.sin(a) * 1.2,
          vx: Math.cos(a) * 4,
          vz: Math.sin(a) * 4,
          vy: rr(5, 10),
          drag: 1,
          life: 1.2,
          s0: 1.1,
          s1: 0.2,
          c: 0xff6a3a,
          c2: 0x4a0a0a
        }));
      },
      H: (x, z, c) => {
        const bx = P.x - P.fx * 2.6,
          bz = P.z - P.fz * 2.6;
        for (let k = 0; k < 30; k++) later_(() => {
          const a = rr(0, 6.28),
            r = rr(5, 14);
          em("glow", {
            x: bx + Math.cos(a) * r,
            y: rr(0.5, 3),
            z: bz + Math.sin(a) * r,
            vx: -Math.cos(a) * r * 2.2,
            vz: -Math.sin(a) * r * 2.2,
            life: 0.45,
            s0: 1,
            s1: 0.2,
            c: c[1],
            c2: c[2]
          });
        }, k * 28);
      },
    },
  ];

  function playVfx(i, v) {
    const g = SG[i][v],
      pl = pal(g.el, i),
      r = mulberry(g.seed + 99),
      k = r() > 0.5 ? 1 : -1;
    /* variasi per skill: sedikit menggeser warna tengah supaya tidak ada dua skill yang persis sama */
    const hue = (r() - 0.5) * 0.06;
    const c = [pl[0], _c1.set(pl[1]).offsetHSL(hue, 0, 0).getHex(), pl[2]];
    try {
      (g.el == null ? BLOOM_N : BLOOM[g.el])(P.x, P.z, c, k);
      sigil(P.x, P.z, i == 2 ? 9 : 4.5, c[1], i == 2 ? 1 : 0.7, g.el, 2 * k);
      const mv = MV[i][g.ar];
      if (mv) mv(P.x, P.z, c, g);
    } catch (e) {
      console.warn("vfx", e);
    }
  }
  const _skFx = skFx;
  skFx = function(i, v, gcol) {
    _skFx(i, v, gcol);
    playVfx(i, v);
  };
  /* efek kena per elemen */
  const HIT = [
    (x, z, c) => {
      for (let n = 0; n < 4; n++) em("glow", {
        x,
        y: 0.8,
        z,
        vx: rr(-2, 2),
        vz: rr(-2, 2),
        vy: rr(3, 6),
        life: 0.5,
        s0: 0.6,
        s1: 0.1,
        c: c[0],
        c2: c[2]
      });
    },
    (x, z, c) => {
      for (let n = 0; n < 4; n++) em("shard", {
        x,
        y: 1,
        z,
        vx: rr(-5, 5),
        vz: rr(-5, 5),
        vy: rr(3, 7),
        g: 16,
        life: 0.5,
        s0: 0.2,
        s1: 0.05,
        c: c[0],
        spin: 8
      });
    },
    (x, z, c) => {
      for (let n = 0; n < 4; n++) em("glow", {
        x,
        y: 0.6,
        z,
        vx: rr(-1, 1),
        vz: rr(-1, 1),
        vy: rr(1.5, 3),
        life: 0.7,
        s0: 0.5,
        s1: 0.9,
        c: c[1],
        c2: c[2],
        op: 0.7
      });
    },
    (x, z, c) => {
      for (let n = 0; n < 3; n++) em("streak", {
        x,
        y: 1.2,
        z,
        vx: rr(-12, 12),
        vz: rr(-12, 12),
        vy: rr(-2, 4),
        life: 0.16,
        s0: 0.7,
        s1: 0.1,
        c: 0xffffff,
        flat: 1.8
      });
    },
    (x, z, c) => {
      for (let n = 0; n < 4; n++) em("box", {
        x,
        y: 0.6,
        z,
        vx: rr(-4, 4),
        vz: rr(-4, 4),
        vy: rr(4, 8),
        g: 24,
        life: 0.6,
        s0: 0.22,
        s1: 0.1,
        c: 0x8a6a3a,
        solid: true,
        spin: 9
      });
    },
    (x, z, c) => em("glow", {
      x,
      y: 1.2,
      z,
      life: 0.3,
      s0: 0.5,
      s1: 3.2,
      c: 0xffffff,
      op: 0.8
    }),
    (x, z, c) => {
      for (let n = 0; n < 4; n++) em("glow", {
        x: x + rr(-1.5, 1.5),
        y: 0.8,
        z: z + rr(-1.5, 1.5),
        vx: (x - P.x) * -0.4,
        vz: (z - P.z) * -0.4,
        life: 0.4,
        s0: 0.9,
        s1: 0.1,
        c: c[1],
        c2: c[2]
      });
    },
    (x, z, c) => {
      for (let n = 0; n < 5; n++) em("glow", {
        x,
        y: 1.2,
        z,
        vx: rr(-3, 3),
        vz: rr(-3, 3),
        vy: rr(3, 6),
        g: 16,
        life: 0.5,
        s0: 0.35,
        s1: 0.1,
        c: c[1]
      });
    },
    (x, z, c) => {
      for (let n = 0; n < 3; n++) em("box", {
        x,
        y: 1.2,
        z,
        vx: rr(-3, 3),
        vz: rr(-3, 3),
        vy: rr(5, 9),
        g: 22,
        life: 0.6,
        s0: 0.2,
        s1: 0.15,
        c: 0xffd23d,
        solid: true,
        spin: 12
      });
    },
    (x, z, c) => {
      em("glow", {
        x,
        y: 1,
        z,
        life: 0.25,
        s0: 0.4,
        s1: 2.6,
        c: c[1]
      });
      for (let n = 0; n < 3; n++) em("streak", {
        x,
        y: 1,
        z,
        vx: rr(-8, 8),
        vz: rr(-8, 8),
        life: 0.2,
        s0: 0.6,
        s1: 0.1,
        c: c[0],
        flat: 1.4
      });
    },
  ];
  if (typeof elHit == "function") {
    const _elHit = elHit;
    let lh = 0;
    elHit = function(el, x, z) {
      _elHit(el, x, z);
      const n = performance.now();
      if (n - lh < 60 || el == null || !HIT[el]) return;
      lh = n;
      try {
        HIT[el](x, z, pal(el));
        playHit(el);
      } catch (e) {}
    };
  }

  /* ---------------------------------------------------------------
     MENU: kartu skill dikelompokkan per kategori, ada filter dan label kelangkaan
     --------------------------------------------------------------- */
  const SEL = ["all", "all", "all"];
  const css = document.createElement("style");
  css.textContent = `
.sk2bar{position:relative;z-index:6;padding:2px 2px 8px;max-width:340px}
.sk2bar.open{z-index:40}
.sk2dd,.sk2opt{display:flex;align-items:center;gap:9px;width:100%;min-height:44px;padding:0 12px;font:700 13px/1 var(--gfb,system-ui);color:#d8dcff;background:#1c1f45;border:2px solid #3a3aa8;cursor:pointer;text-align:left}
.sk2dd i,.sk2opt i{flex:0 0 auto;width:11px;height:11px;transform:rotate(45deg);background:var(--cc)}
.sk2dd span,.sk2opt span{flex:1}
.sk2dd b,.sk2opt b{font-weight:700;opacity:.7;font-size:12px}
.sk2dd em{width:8px;height:8px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg);margin:-4px 0 0 4px;transition:transform .12s ease-out}
.sk2bar.open .sk2dd em{transform:rotate(225deg);margin-top:4px}
.sk2list{display:none;position:absolute;left:2px;right:2px;top:46px;max-height:232px;overflow-y:auto;overscroll-behavior:contain;background:#12142f;border:2px solid #3a3aa8;box-shadow:0 10px 24px rgba(0,0,0,.55)}
.sk2bar.open .sk2list{display:block}
.sk2opt{border-width:0 0 1px}
.sk2opt[aria-selected=true]{background:#2a2a98;color:#fff}
.sk2dd:focus-visible,.sk2opt:focus-visible{outline:2px solid #ffd23f;outline-offset:-2px}
.sk2h{grid-column:1/-1;display:flex;align-items:center;gap:8px;margin:6px 2px 0;font:800 12px/1 var(--gfd,system-ui);letter-spacing:.08em;color:var(--cc);text-transform:uppercase}
.sk2h::after{content:"";flex:1;height:2px;background:linear-gradient(90deg,var(--cc),transparent);opacity:.5}
.sk2h i{width:10px;height:10px;transform:rotate(45deg);background:var(--cc);box-shadow:0 0 8px var(--cc)}
.vc[data-tier]{position:relative}
.vc[data-tier]::before{content:"";position:absolute;left:8px;right:8px;top:0;height:3px;border-radius:0 0 4px 4px;background:var(--tc);box-shadow:0 0 8px var(--tc)}
.sk2tag{display:inline-flex;gap:6px;align-items:center;margin:2px 0}
.sk2tag span{font:800 10px/1 var(--gfb,system-ui);letter-spacing:.06em;padding:3px 7px;border-radius:999px;color:#10122e;background:var(--cc)}
`;
  document.head.appendChild(css);

  function decorate() {
    document.querySelectorAll(".vs").forEach((box) => {
      if (box.dataset.sk2 == "1" && box.querySelector(".sk2h")) return;
      const first = box.querySelector("[data-v]");
      if (!first) return;
      const i = +first.dataset.v.split(":")[0];
      const btns = [...box.querySelectorAll("[data-v]")];
      const meta = btns.map((b) => {
        const [ii, vv] = b.dataset.v.split(":").map(Number);
        return {
          b,
          g: SG[ii][vv],
          D: SKL[ii][vv]
        };
      });
      /* urutkan: kategori, lalu harga */
      const ord = CATS.map((c) => c.k);
      meta.sort((a, b) => ord.indexOf(a.g.cat) - ord.indexOf(b.g.cat) || a.D.p - b.D.p);
      const cur = SEL[i];
      const counts = {};
      meta.forEach((m) => (counts[m.g.cat] = (counts[m.g.cat] || 0) + 1));
      box.textContent = "";
      let lastCat = "";
      meta.forEach((m) => {
        const cat = CATS.find((c) => c.k == m.g.cat);
        if (cur != "all" && cur != m.g.cat) return;
        if (cur == "all" && m.g.cat != lastCat) {
          const h = document.createElement("div");
          h.className = "sk2h";
          h.style.setProperty("--cc", cat.c);
          h.innerHTML = "<i></i>" + cat.n + " <span style='opacity:.6;font-weight:700'>" + counts[cat.k] + "</span>";
          box.appendChild(h);
        }
        lastCat = m.g.cat;
        m.b.dataset.tier = m.g.tier;
        m.b.style.setProperty("--tc", TIERS[m.g.tier].c);
        m.b.title = cat.n + " · " + TIERS[m.g.tier].n + " · jeda " + m.D.cd + " dtk";
        box.appendChild(m.b);
      });
      box.dataset.sk2 = "1";
      /* bilah filter */
      let bar = box.previousElementSibling;
      if (!bar || !bar.classList.contains("sk2bar")) {
        bar = document.createElement("div");
        bar.className = "sk2bar";
        box.parentNode.insertBefore(bar, box);
      }
      bar.textContent = "";
      bar.classList.remove("open");
      const items = [["all", "Semua kategori", "#c9ced6", meta.length]];
      CATS.forEach((c) => counts[c.k] && items.push([c.k, c.n, c.c, counts[c.k]]));
      const face = (el, n, c, cnt) => {
        el.type = "button";
        el.style.setProperty("--cc", c);
        el.innerHTML = "<i></i><span>" + n + "</span><b>" + cnt + "</b>";
      };
      const now = items.find((x) => x[0] == cur) || items[0];
      const head = document.createElement("button");
      face(head, now[1], now[2], now[3]);
      head.appendChild(document.createElement("em"));
      head.className = "sk2dd";
      head.setAttribute("aria-haspopup", "listbox");
      head.setAttribute("aria-expanded", "false");
      const list = document.createElement("div");
      list.className = "sk2list";
      list.setAttribute("role", "listbox");
      const host = bar;
      const toggle = (open) => {
        document.querySelectorAll(".sk2bar.open").forEach((o) => o !== host && o.classList.remove("open"));
        host.classList.toggle("open", open);
        head.setAttribute("aria-expanded", open ? "true" : "false");
      };
      head.onclick = (e) => {
        e.stopPropagation();
        toggle(!host.classList.contains("open"));
      };
      items.forEach(([k, n, c, cnt]) => {
        const o = document.createElement("button");
        face(o, n, c, cnt);
        o.className = "sk2opt";
        o.setAttribute("role", "option");
        o.setAttribute("aria-selected", cur == k ? "true" : "false");
        o.onclick = (e) => {
          e.stopPropagation();
          toggle(false);
          SEL[i] = k;
          box.dataset.sk2 = "";
          rebuildSlot(i);
        };
        list.appendChild(o);
      });
      host.onkeydown = (e) => {
        if (!host.classList.contains("open")) return;
        const opts = [...list.children];
        const at = opts.indexOf(document.activeElement);
        if (e.key == "Escape") {
          e.stopPropagation();
          toggle(false);
          head.focus();
        } else if (e.key == "ArrowDown" || e.key == "ArrowUp") {
          e.preventDefault();
          const d = e.key == "ArrowDown" ? 1 : -1;
          opts[at < 0 ? 0 : (at + d + opts.length) % opts.length].focus();
        }
      };
      bar.appendChild(head);
      bar.appendChild(list);
    });
  }
  /* sentuhan di luar menu menutupnya */
  document.addEventListener("pointerdown", (e) => {
    document.querySelectorAll(".sk2bar.open").forEach((o) => {
      if (!o.contains(e.target)) o.classList.remove("open");
    });
  }, true);
  /* render ulang hanya dengan memanggil render menu yang ada */
  function rebuildSlot() {
    try {
      if (!document.querySelector("#pzk.hide") && document.querySelector("#pzk") && typeof pkRender == "function") pkRender();
      else if (typeof rm == "function") rm();
    } catch (e) {}
    decorate();
  }
  if (typeof rm == "function") {
    const _rm = rm;
    rm = function() {
      _rm.apply(this, arguments);
      try {
        decorate();
      } catch (e) {
        console.warn(e);
      }
    };
  }
  if (typeof pkRender == "function") {
    const _pk = pkRender;
    pkRender = function() {
      _pk.apply(this, arguments);
      try {
        decorate();
      } catch (e) {
        console.warn(e);
      }
    };
  }
  /* kartu pratinjau skill: tambahkan kategori dan kelangkaan */
  const pvw = document.querySelector("#pvw");
  if (pvw) {
    new MutationObserver(() => {
      const sl = pvw.querySelector(".pv-slot");
      if (!sl || sl.dataset.sk2) return;
      const m = /(Skill (\d)|Ultimate) · (\d+)\//.exec(sl.textContent);
      if (!m) return;
      const i = m[2] ? +m[2] - 1 : 2,
        v = +m[3] - 1,
        g = SG[i] && SG[i][v];
      if (!g) return;
      sl.dataset.sk2 = "1";
      const cat = CATS.find((c) => c.k == g.cat),
        tr = TIERS[g.tier];
      const tag = document.createElement("div");
      tag.className = "sk2tag";
      tag.style.setProperty("--cc", cat.c);
      tag.innerHTML = "<span>" + cat.n.toUpperCase() + "</span><span style='background:" + tr.c + "'>" + tr.n.toUpperCase() + "</span>";
      sl.after(tag);
    }).observe(pvw, {
      childList: true,
      subtree: true
    });
  }
  try {
    decorate();
  } catch (e) {}
  window.SK2.play = (i, v) => {
    playSkill(i, v);
    playVfx(i, v);
  };
  window.SK2.sfx = playSkill;
  window.SK2.vfx = playVfx;
})();
