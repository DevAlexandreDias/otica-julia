// Copia os arquivos WASM do MediaPipe (provador com câmera) para /public/mediapipe.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "node_modules/@mediapipe/tasks-vision/wasm");
const dest = path.join(root, "public/mediapipe");
if (!fs.existsSync(src)) process.exit(0);
fs.mkdirSync(dest, { recursive: true });
for (const f of fs.readdirSync(src)) {
  if (!/^vision_wasm_(nosimd_)?internal\.(js|wasm)$/.test(f)) continue;
  const to = path.join(dest, f);
  if (!fs.existsSync(to) || fs.statSync(to).size !== fs.statSync(path.join(src, f)).size) fs.copyFileSync(path.join(src, f), to);
}
