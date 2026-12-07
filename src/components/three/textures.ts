import * as THREE from "three";

/** Gerador pseudoaleatório determinístico (mesmo padrão em todo render). */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const cache = new Map<string, THREE.Texture>();

/** Textura de acetato tartaruga, desenhada em canvas (sem arquivos externos). */
export function tortoiseTexture(base: string, dark: string, seed = 7): THREE.Texture {
  const key = `tortoise:${base}:${dark}:${seed}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const rand = mulberry32(seed);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  const blob = (color: string, alpha: number, minR: number, maxR: number, count: number, blur: number) => {
    ctx.filter = `blur(${blur}px)`;
    for (let i = 0; i < count; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const rx = minR + rand() * (maxR - minR);
      const ry = rx * (0.3 + rand() * 0.45);
      ctx.globalAlpha = alpha * (0.5 + rand() * 0.5);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, (rand() - 0.5) * 0.7, 0, Math.PI * 2);
      ctx.fill();
      // Repete nas bordas para a textura emendar sem costura
      for (const [dx, dy] of [[size, 0], [-size, 0], [0, size], [0, -size]] as const) {
        if (x + dx > -maxR && x + dx < size + maxR && y + dy > -maxR && y + dy < size + maxR) {
          ctx.beginPath();
          ctx.ellipse(x + dx, y + dy, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  };
  // Manchas grandes e alongadas, depois manchas menores e reflexos âmbar
  blob(dark, 0.7, 40, 110, 22, 18);
  blob(dark, 0.85, 14, 46, 40, 9);
  blob("#d9963f", 0.28, 20, 60, 16, 14);
  blob(dark, 0.9, 4, 12, 36, 3);
  ctx.filter = "none";
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.6, 2.6);
  tex.anisotropy = 4;
  cache.set(key, tex);
  return tex;
}

/** Máscara de opacidade vertical para lentes degradê (escura em cima, clara embaixo). */
export function gradientAlphaTexture(): THREE.Texture {
  const key = "lens-gradient";
  const hit = cache.get(key);
  if (hit) return hit;
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.35, "#f0f0f0");
  g.addColorStop(1, "#3a3a3a");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(canvas);
  cache.set(key, tex);
  return tex;
}
