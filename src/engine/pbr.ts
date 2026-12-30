// @ts-nocheck
/* =====================================================================
   PBR untuk seluruh game. Dimuat paling awal:
   - semua material Lambert menjadi material PBR (Standard)
   - detail prosedural (variasi warna, kekasaran, tonjolan) per permukaan
   Dimatikan pada mode "Super Hemat".
   ===================================================================== */
(function () {
  "use strict";
  const T = window.THREE;
  if (!T || window.PBR) return;
  let lite = false;
  try { lite = +localStorage.getItem("arachnoid-gfx3") === 2; } catch (e) {}
  const PBR = (window.PBR = { on: !lite, envK: { value: 0.35 }, count: 0 });
  if (lite) return;

  /* derau halus 128px, diulang tanpa sambungan */
  const N = 128, grid = [8, 16, 32].map((n) => ({ n, v: Array.from({ length: n * n }, Math.random) }));
  const d = new Uint8Array(N * N * 4);
  const noise = (x, y) => grid.reduce((s, g, i) => {
    const fx = (x / N) * g.n, fy = (y / N) * g.n, ix = fx | 0, iy = fy | 0, a = fx - ix, b = fy - iy;
    const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), at = (p, q) => g.v[(q % g.n) * g.n + (p % g.n)];
    return s + ((at(ix, iy) * (1 - u) + at(ix + 1, iy) * u) * (1 - v) + (at(ix, iy + 1) * (1 - u) + at(ix + 1, iy + 1) * u) * v) / 2 ** (i + 1);
  }, 0) / 0.875;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4;
    d[i] = d[i + 1] = noise(x, y) * 255;
    d[i + 2] = noise((x + 53) % N, (y + 29) % N) * 255;
    d[i + 3] = 255;
  }
  const det = new T.DataTexture(d, N, N, T.RGBAFormat);
  det.wrapS = det.wrapT = T.RepeatWrapping;
  det.magFilter = T.LinearFilter;
  det.minFilter = T.LinearMipmapLinearFilter;
  det.generateMipmaps = true;
  det.needsUpdate = true;

  const P = T.MeshStandardMaterial.prototype;
  P.onBeforeCompile = function (sh, r) {
    const bump = r.capabilities.isWebGL2 && !this.transparent;
    sh.uniforms.uDet = { value: det };
    sh.uniforms.uEnvK = PBR.envK;
    sh.vertexShader = "varying vec3 vPbrP;\n" + sh.vertexShader.replace("#include <project_vertex>",
      "#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\n" +
      "vPbrP=q.xyz*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));}");
    sh.fragmentShader = "uniform sampler2D uDet;uniform float uEnvK;varying vec3 vPbrP;float pbrH;\n" + sh.fragmentShader
      .replace("#include <map_fragment>", "#include <map_fragment>\n" +
        "{vec3 w=abs(normalize(cross(dFdx(vPbrP),dFdy(vPbrP))));w/=w.x+w.y+w.z;\n" +
        "vec4 s=texture2D(uDet,vPbrP.zy*.19)*w.x+texture2D(uDet,vPbrP.xz*.19)*w.y+texture2D(uDet,vPbrP.xy*.19)*w.z;\n" +
        "pbrH=s.r;diffuseColor.rgb*=.84+s.b*.32;}")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*(.7+pbrH*.6),.06,1.);")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n" + (bump ?
        "{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),bA=cross(sy,normal),bB=cross(normal,sx);float bD=dot(sx,bA)+1e-9;\n" +
        "vec2 dh=vec2(dFdx(pbrH),dFdy(pbrH))*.55;normal=normalize(abs(bD)*normal-sign(bD)*(dh.x*bA+dh.y*bB)+normal*1e-9);}\n" : ""))
      .replace("#include <lights_fragment_maps>", "#include <lights_fragment_maps>\n" +
        "{vec3 rd=inverseTransformDirection(reflect(-geometry.viewDir,geometry.normal),viewMatrix);radiance+=mix(vec3(.1,.12,.13),vec3(.6,.76,.98),smoothstep(-.3,.7,rd.y))*uEnvK;}");
    PBR.count++;
  };
  P.customProgramCacheKey = function () {
    return "pbr" + (this.transparent ? 1 : 0) + this.onBeforeCompile.toString();
  };

  /* Lambert lama -> Standard: rujukan material tetap sama, jadi kode game tidak berubah */
  T.MeshLambertMaterial = class extends T.MeshStandardMaterial {
    constructor(p) {
      const q = Object.assign({ roughness: 0.86, metalness: 0.02 }, p);
      delete q.reflectivity;
      delete q.combine;
      delete q.refractionRatio;
      super(q);
    }
  };
})();
