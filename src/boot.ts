import threeUrl from "three/build/three.min.js?url";
import motionUrl from "./assets/vendor/motion.js?url";
import skins from "./data/skins.json";
import order from "./engine/order.json";

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const el = document.createElement("script");
    el.src = src;
    el.async = false; // jaga urutan eksekusi
    el.onload = () => resolve();
    el.onerror = () => reject(new Error(`Gagal memuat ${src}`));
    document.body.appendChild(el);
  });
}

/** Memuat three.js r128 lalu seluruh skrip engine sesuai urutan aslinya. */
export async function bootEngine(): Promise<void> {
  window.SKINS_DATA = skins;
  await loadScript(threeUrl);

  const urls = order.map((name) => (name === "vendor/motion" ? motionUrl : `/${name}.js`));
  await Promise.all(urls.map(loadScript));

  const theme = document.createElement("link");
  theme.rel = "stylesheet";
  theme.href = "/assets/theme.css";
  document.head.appendChild(theme);
  openLinkedSkin();
}

/** `?skin=17` langsung membuka jendela preview 3D untuk skin ke-17. */
function openLinkedSkin(): void {
  const q = new URLSearchParams(location.search).get("skin");
  if (q === null) return;
  const i = Number(q);
  if (Number.isInteger(i) && i >= 0) window.arSkinPreview?.(i);
}
