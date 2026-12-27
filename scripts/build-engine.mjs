// Mengompilasi src/engine/*.ts dengan tsc 7 (compiler Go) menjadi skrip klasik di .engine/engine.
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const tsc = join(dirname(require.resolve("typescript/package.json")), "bin", "tsc");
const out = ".engine/engine";

export function buildEngine() {
  rmSync(".engine", { recursive: true, force: true });
  execFileSync(process.execPath, [tsc, "-p", "tsconfig.engine.json"], { stdio: "inherit" });
  // tsc 7 selalu menambahkan "use strict"; engine lama ditulis untuk mode biasa, jadi dibuang.
  for (const file of readdirSync(out)) {
    const path = join(out, file);
    writeFileSync(path, readFileSync(path, "utf8").replace(/^"use strict";\r?\n/, ""));
  }
}

if (process.argv[1]?.endsWith("build-engine.mjs")) buildEngine();
