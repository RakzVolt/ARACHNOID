// @ts-nocheck
/* =====================================================================
   SKY2: langit realistis untuk seluruh dunia
   - awan volumetrik semu: dua lapis (kumulus berbentuk lukisan + sirus tipis),
     bayangan sendiri menghadap matahari, tepi perak, bagian bawah kebiruan,
     warna oranye dan merah muda saat fajar dan senja, gelap diterangi bulan saat malam
   - matahari: cakram bergradasi, korona, kilau lebar, tembus di balik awan
   - bulan: kawah dan lautan batu (maria) prosedural, fase asli, cahaya bumi, lingkaran halo
   - di Arena Elysium langit berubah jadi biru pekat berawan besar seperti video
   Semua dihitung di shader kubah langit yang sudah ada (ENV.dome).
   ===================================================================== */
(function() {
  "use strict";
  if (window.__SKY2 || typeof ENV === "undefined" || !ENV.dome) return;
  window.__SKY2 = 1;
  const LOWQ = typeof GFX !== "undefined" && (GFX.half || GFX.slow);

  /* ---------- tekstur derau yang bisa diulang ---------- */
  function noiseTex() {
    const N = 256,
      data = new Uint8Array(N * N * 4);
    let seed = 90210;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const lattice = (L) => {
      const g = new Float32Array(L * L);
      for (let i = 0; i < g.length; i++) g[i] = rnd();
      return (x, y) => {
        const fx = x * L,
          fy = y * L,
          ix = Math.floor(fx),
          iy = Math.floor(fy),
          tx = fx - ix,
          ty = fy - iy,
          sx = tx * tx * (3 - 2 * tx),
          sy = ty * ty * (3 - 2 * ty);
        const x0 = ix % L,
          x1 = (ix + 1) % L,
          y0 = iy % L,
          y1 = (iy + 1) % L;
        const a = g[y0 * L + x0],
          b = g[y0 * L + x1],
          c = g[y1 * L + x0],
          d = g[y1 * L + x1];
        return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
      };
    };
    const chans = [
      [4, 8, 16, 32, 64],
      [8, 16, 32, 64, 128],
      [16, 32, 64, 128, 128],
      [2, 4, 8, 16, 32]
    ].map((o) => o.map(lattice));
    const wts = [0.5, 0.26, 0.13, 0.07, 0.04];
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const u = x / N,
          v = y / N;
        for (let c = 0; c < 4; c++) {
          let s = 0;
          for (let o = 0; o < 5; o++) {
            let n = chans[c][o](u, v);
            if (c == 2) n = 1 - Math.abs(n * 2 - 1);
            s += n * wts[o];
          }
          data[(y * N + x) * 4 + c] = Math.max(0, Math.min(255, Math.round(s * 255 * 1.02)));
        }
      }
    for (let c = 0; c < 4; c++) {
      let mn = 255,
        mx = 0;
      for (let i = 0; i < N * N; i++) {
        const v = data[i * 4 + c];
        if (v < mn) mn = v;
        if (v > mx) mx = v;
      }
      for (let i = 0; i < N * N; i++) {
        let v = (data[i * 4 + c] - mn) / Math.max(1, mx - mn);
        v = v * v * (3 - 2 * v) * 0.55 + v * 0.45;
        data[i * 4 + c] = Math.round(v * 255);
      }
    }
    const t = new T.DataTexture(data, N, N, T.RGBAFormat);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.magFilter = T.LinearFilter;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    return t;
  }
  const NT = noiseTex();

  /* ---------- kubah langit ---------- */
  const M = ENV.dome.material;
  M.uniforms.uTex = {
    value: NT
  };
  M.uniforms.uT = {
    value: 0
  };
  M.uniforms.uAr = {
    value: 0
  };
  M.uniforms.uCov = {
    value: 0.5
  };
  M.defines = Object.assign(M.defines || {}, {
    LOWQ: LOWQ ? 1 : 0
  });
  M.fragmentShader = `
  varying vec3 vP;
  uniform vec3 uH,uZ,uSc,uS,uM;
  uniform float uW,uN,uT,uAr,uCov;
  uniform sampler2D uTex;
  float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  /* kepadatan awan di bidang langit */
  float dens(vec2 p,float cov,float t){
    vec2 w=vec2(t*.0075,t*.0028);
    float a=texture2D(uTex,p*.11+w).r;
    float b=texture2D(uTex,p*.30+w*1.6+.31).g;
    float c=texture2D(uTex,p*.85+w*2.7+.77).b;
    float f=a*.62+b*.28+c*.10;
    float thr=1.-cov;
    float d=smoothstep(thr-.04,thr+.22,f+(c-.5)*.10);
    return d;
  }
  void main(){
    vec3 rd=normalize(vP);
    float e=rd.y,ep=max(e,0.);
    vec3 sd=normalize(uS),md=normalize(uM);
    float day=1.-uN;
    /* palet arena Elysium */
    vec3 aH=vec3(.68,.89,.95),aM=vec3(.20,.56,.96),aZ=vec3(.05,.25,.78);
    /* gradasi dasar: horizon terang, biru mendalam di atas */
    vec3 mid=mix(uH,uZ,.5);
    vec3 col=mix(uH,mix(mid,uZ,smoothstep(.2,.95,ep)),smoothstep(0.,.5,ep));
    vec3 arC=mix(aH,mix(aM,aZ,smoothstep(.35,1.,ep)),smoothstep(0.,.42,ep));
    col=mix(col,arC,uAr);
    /* fajar dan senja: sabuk jingga ke merah muda ke ungu */
    float sdot0=max(dot(rd,sd),0.);
    vec3 sunset=mix(vec3(1.,.40,.14),vec3(.96,.42,.58),smoothstep(0.,.55,ep));
    float sband=uW*exp(-ep*3.6)*(.28+.72*pow(sdot0,1.3));
    col=mix(col,sunset,clamp(sband*.85,0.,.88));
    col=mix(col,vec3(.30,.26,.62),uW*smoothstep(.15,.8,ep)*(1.-sdot0*.6)*.35);
    /* cahaya hamburan ke depan dari matahari */
    float sdot=dot(rd,sd),sc=max(sdot,0.);
    vec3 scat=mix(uSc,vec3(1.,.9,.7),.35);
    col+=scat*pow(sc,8.)*.12*day*(1.-ep*.5);
    col+=scat*pow(sc,3.)*.07*day;
    col=mix(col,col*vec3(1.,.98,.93)+vec3(.05,.04,.02),uAr*pow(sc,2.)*.5);
    /* ----- awan ----- */
    float fade=smoothstep(0.,.13,e);
    vec3 sunDir=sd;
    vec2 sflat=normalize(sunDir.xz+1e-4)*1.;
    float covU=mix(uCov,.66,uAr);
    float cloudA=0.;vec3 cloudC=vec3(0.);
    if(e>-.02){
      /* lapisan rendah: kumulus */
      vec2 p=rd.xz/(ep+.10)*1.15;
      float d=dens(p,covU,uT);
      if(d>.002){
        float s1=dens(p+sflat*.55,covU,uT),s2=dens(p+sflat*1.35,covU,uT);
        #if LOWQ
        float occ=s1*1.3;
        #else
        float occ=s1*.9+s2*.9;
        #endif
        float tr=mix(.34,1.,exp(-occ*(1.7+uAr*.5)));
        /* tinggi: bagian atas awan lebih terang daripada dasar */
        float core=smoothstep(.15,1.,d);
        vec3 sunC=mix(vec3(1.,.97,.9),uSc*1.15+vec3(.12,.06,.02),uW*.9);
        sunC=mix(sunC,vec3(1.,.93,.84),uAr*.6);
        vec3 amb=mix(vec3(.62,.72,.92),uZ*1.5+vec3(.28,.32,.40),.35);
        amb=mix(amb,vec3(.46,.62,.92),uAr);
        amb=mix(amb,mix(uH,uZ,.4)*1.1,uW*.55);
        vec3 lit=amb*(.56+.22*core)+sunC*tr*(.80+.34*(1.-core*.4));
        /* tepi perak dan cahaya tembus dekat matahari */
        float rim=(1.-core)*pow(max(sdot,0.),5.);
        lit+=sunC*rim*1.6*day;
        lit+=sunC*pow(max(sdot,0.),26.)*d*1.4*day;
        /* tepi bawah gelap kebiruan, dasar pipih */
        lit*=mix(.88,1.,smoothstep(0.,.5,core+tr*.5));
        /* tinted merah muda saat arena */
        lit+=vec3(1.,.74,.80)*uAr*.05*(1.-tr)*core;
        /* malam: awan gelap diterangi bulan */
        float mdot=max(dot(rd,md),0.);
        vec3 nightC=vec3(.025,.035,.08)+vec3(.45,.52,.72)*(.1+.9*pow(mdot,6.))*tr*.38;
        lit=mix(lit,nightC+amb*.04,uN);
        float a=d*fade*(.97-.08*(1.-core));
        cloudC=lit;cloudA=a;
      }
      /* lapisan tinggi: sirus tipis memanjang */
      vec2 q=rd.xz/(ep+.34)*vec2(.55,1.35);
      float ci=texture2D(uTex,q*.30+vec2(uT*.004,.2)).a*.55+texture2D(uTex,q*.9+vec2(uT*.007,.5)).g*.45;
      ci=smoothstep(.48,.86,ci)*fade*.62*(1.-cloudA)*(1.-uAr*.35);
      vec3 cic=mix(mix(vec3(.95,.97,1.),uSc*1.2,uW),vec3(.08,.10,.2)+vec3(.3,.34,.5)*.2,uN);
      col=mix(col,cic,ci);
    }
    col=mix(col,cloudC,cloudA);
    /* ----- matahari ----- */
    float vis=day*(1.-cloudA*.85);
    float c0=.99885,c1=.99935;
    float disc=smoothstep(c0,c1,sdot);
    float limb=.82+.18*smoothstep(c0,1.,sdot);
    vec3 sunDisc=mix(vec3(1.,.97,.82),mix(vec3(1.,.55,.2),vec3(1.),1.-uW),1.-uW*.0)*limb;
    sunDisc=mix(sunDisc,vec3(1.,.62,.28)*limb,uW*.85);
    float core2=smoothstep(c0,1.,sdot);
    vec3 sunHot=mix(sunDisc,vec3(1.,.99,.92),core2*.8);
    col+=sunHot*disc*vis*(1.7+uAr*.6);
    col+=vec3(1.,.55,.2)*smoothstep(c0-.0012,c0,sdot)*(1.-disc)*vis*uW*.9;
    float corona=pow(max(sdot,0.),300.)*.9+pow(max(sdot,0.),80.)*.38+pow(max(sdot,0.),20.)*.10;
    vec3 glowC=mix(vec3(1.,.93,.72),uSc,uW*.8);
    col+=glowC*corona*day*(.5+.5*(1.-cloudA*.5))*(1.+uAr*.5);
    /* ----- bulan: halo dan lingkaran tipis ----- */
    float mdt=max(dot(rd,md),0.);
    float mv=uN*(1.-cloudA*.7);
    col+=vec3(.55,.66,1.)*(pow(mdt,90.)*.5+pow(mdt,22.)*.12)*mv;
    float ringM=exp(-pow((acos(clamp(dot(rd,md),-1.,1.))-.38)*18.,2.));
    col+=vec3(.5,.62,.95)*ringM*.05*mv;
    /* horizon: kabut menyatu dengan fog */
    float below=smoothstep(0.,-.12,e);
    col=mix(col,mix(uH,aH,uAr),below);
    float hz=exp(-ep*14.)*.16;
    col=mix(col,mix(uH,aH,uAr)*1.05,hz*(1.-cloudA*.4));
    /* dither halus agar tidak ada banding */
    col+=(hs(gl_FragCoord.xy)-.5)/255.;
    gl_FragColor=vec4(col,1.);
  }`;
  M.needsUpdate = true;

  /* ---------- bulan realistis ---------- */
  const mm = ENV.moonM.material;
  mm.uniforms.uTex = {
    value: NT
  };
  mm.fragmentShader = `
  varying vec3 vN;uniform vec3 uL;uniform sampler2D uTex;
  float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float crater(vec2 p,float sc,float sd){
    vec2 q=p*sc,i=floor(q),f=fract(q);float h=0.;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
      vec2 g=vec2(float(x),float(y)),id=i+g;
      float r1=hs(id+sd),r2=hs(id*1.7+sd+3.1),r3=hs(id*2.3+sd+7.7);
      vec2 c=g+vec2(r1,r2)-f;float rad=.14+.32*r3*r3;float d=length(c)/rad;
      if(r3>.3)h+=-(1.-smoothstep(.15,1.,d))*.5+exp(-pow((d-1.)*5.5,2.))*.55;
    }
    return h;
  }
  void main(){
    vec3 N=normalize(vN);vec2 p=N.xy;
    float m1=texture2D(uTex,p*.5+vec2(.3,.1)).r,m2=texture2D(uTex,p*1.3+vec2(.6,.4)).g;
    float maria=smoothstep(.50,.62,m1*.7+m2*.3);
    float h=clamp(crater(p,4.,1.)*.45+crater(p,9.,7.)*.35+crater(p,20.,3.)*.25+crater(p,44.,5.)*.15,-.55,.5);
    float grain=texture2D(uTex,p*5.).b-.5;
    vec3 hi=vec3(.86,.84,.79),lo=vec3(.36,.38,.43);
    vec3 alb=mix(hi,lo,maria*.9);
    alb*=1.+h*.42+grain*.16;alb=max(alb,vec3(.22));
    /* sinar dari kawah besar */
    float ray=smoothstep(.55,.9,texture2D(uTex,p*vec2(.9,.9)+.5).b)*.08*(1.-maria);
    alb+=ray;
    vec3 L=normalize(uL);
    float ndl=dot(N,L);
    float lit=smoothstep(-.035,.16,ndl);
    float lam=.45+.55*max(ndl,0.);
    vec3 earth=vec3(.045,.06,.11)*(.4+alb*1.2);
    vec3 c=mix(earth,alb*(lam*1.25+.1),lit);
    float limb=.86+.14*N.z;
    c*=limb;
    /* tepi cakram lembut */
    gl_FragColor=vec4(c,1.);
  }`;
  mm.needsUpdate = true;
  /* halo bulat sprite lebih halus, bola matahari lama disembunyikan (digantikan shader) */
  ENV.sunM.material.visible = false;
  ENV.sunG.material.visible = false;
  ENV.moonG.material.opacity = 0;
  ENV.moonG.material.visible = false;
  /* bola langit polos lama menimpa kubah; sembunyikan materialnya, kubah ikut status SKY (bawah air) */
  SKY.material.visible = false;

  /* ---------- per frame ---------- */
  const ARSUN = new T.Vector3(0.55, 0.5, -0.62).normalize();
  const _env2 = envTick;
  let cov = 0.5,
    covT = 0.5,
    covAt = 0;
  envTick = function(dt, t) {
    _env2(dt, t);
    try {
      const U = M.uniforms,
        a = window.ELY && ELY.atm ? ELY.atm : 0;
      U.uT.value = t;
      ENV.dome.visible = SKY.visible;
      U.uAr.value = a;
      /* tutupan awan berubah pelan-pelan, lebih berawan saat hujan/dingin tetap natural */
      if (t > covAt) {
        covAt = t + 40 + Math.random() * 60;
        covT = 0.38 + Math.random() * 0.34;
      }
      cov += (covT - cov) * Math.min(1, dt * 0.05);
      U.uCov.value = cov;
      if (a > 0.01) {
        /* Elysium: siang abadi, matahari rendah di kanan atas, tanpa bulan */
        const R = 300;
        const sp = ENV.sunM.position;
        sp.lerp(_v.copy(ARSUN).multiplyScalar(R), a);
        U.uS.value.copy(sp);
        U.uN.value *= 1 - a;
        U.uW.value *= 1 - a * 0.85;
        if (a > 0.5) ENV.moonM.visible = false;
      }
    } catch (e) {
      console.warn("sky2", e);
    }
  };
  const _v = new T.Vector3();
  /* sekat sky lama milik arena (kubah statis) agar tidak menimpa */
  if (window.ELY && ELY.group) {
    ELY.group.traverse(() => {});
  }
  window.SKY2 = {
    uniforms: M.uniforms
  };
})();
