import { cpSync, createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize, resolve, sep } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { buildEngine } from "./scripts/build-engine.mjs";

const TYPES: Record<string, string> = {
  ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml",
  ".ico": "image/x-icon", ".woff2": "font/woff2", ".ogg": "audio/ogg", ".webp": "image/webp",
  ".webmanifest": "application/manifest+json",
};

/**
 * src/assets tetap bisa dipanggil dengan alamat tetap /assets/... (dipakai engine, HTML, dan meta OG),
 * sekaligus bisa di-import dari TSX. Hasil kompilasi engine disajikan di /engine/...
 */
function gameFiles(): Plugin {
  const mounts: [string, string][] = [["/assets/", "src/assets"], ["/engine/", ".engine/engine"]];
  return {
    name: "arachnoid-files",
    buildStart() {
      buildEngine();
    },
    configureServer(server) {
      server.watcher.on("change", (file) => {
        if (file.includes(`${sep}src${sep}engine${sep}`)) {
          buildEngine();
          server.ws.send({ type: "full-reload" });
        }
      });
      server.middlewares.use((req, res, next) => {
        const url = decodeURIComponent((req.url ?? "").split("?")[0]);
        for (const [prefix, dir] of mounts) {
          if (!url.startsWith(prefix) || req.url?.includes("?")) continue;
          const base = resolve(dir);
          const file = normalize(join(base, url.slice(prefix.length)));
          if (file.startsWith(base + sep) && existsSync(file) && statSync(file).isFile()) {
            res.setHeader("Content-Type", TYPES[extname(file)] ?? "application/octet-stream");
            createReadStream(file).pipe(res);
            return;
          }
        }
        next();
      });
    },
    closeBundle() {
      // readme/ hanya untuk GitHub, tidak ikut ke hasil build
      cpSync("src/assets", "dist/assets", { recursive: true, filter: (f) => !f.includes(`assets${sep}readme`) });
      cpSync(".engine/engine", "dist/engine", { recursive: true });
    },
  };
}

export default defineConfig({
  publicDir: false,
  plugins: [react(), gameFiles()],
});
