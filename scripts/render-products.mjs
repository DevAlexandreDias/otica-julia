/**
 * Gera as imagens dos produtos demonstrativos a partir do modelo 3D.
 * Requer o servidor de desenvolvimento ativo (npm run dev) em STUDIO_URL.
 *
 *   node scripts/render-products.mjs            -> todos os produtos
 *   node scripts/render-products.mjs manaira    -> apenas um produto
 *   node scripts/render-products.mjs --extras   -> imagens editoriais e de compartilhamento
 */
import { chromium } from "playwright";
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STUDIO = process.env.STUDIO_URL ?? "http://localhost:3100/estudio/";
const args = process.argv.slice(2);
const onlyExtras = args.includes("--extras");
const only = args.filter((a) => !a.startsWith("--"));

// Lê a lista de produtos/variantes direto do arquivo de dados
const src = await fs.readFile(path.join(root, "src/data/products.ts"), "utf8");
const catalog = [];
for (const block of src.split(/\n  \{\n    slug: "/).slice(1)) {
  const slug = block.slice(0, block.indexOf('"'));
  const ids = [...block.matchAll(/\{ id: "([^"]+)"/g)].map((m) => m[1]);
  catalog.push({ slug, variants: ids });
}

const VIEWS = [
  { view: "frente", suffix: "frente", w: 1600, h: 1200, q: 82 },
  { view: "angulo", suffix: "angulo", w: 1600, h: 1200, q: 82 },
  { view: "provador", suffix: "provador", w: 1200, h: 460, q: 90 },
];

const browser = await chromium.launch({
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--enable-webgl"],
});

// Uma página por tamanho de quadro: os shaders ficam em cache entre renders.
const pages = new Map();
async function pageFor(w, h, firstUrl) {
  const key = `${w}x${h}`;
  if (pages.has(key)) return { page: pages.get(key), fresh: false };
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => console.error("  erro na página:", e.message));
  await page.goto(firstUrl, { waitUntil: "load", timeout: 120000 });
  await page.waitForFunction(() => window.__READY === true && typeof window.__render === "function", null, { timeout: 120000 });
  pages.set(key, page);
  return { page, fresh: true };
}

async function shot(url, w, h) {
  const { page, fresh } = await pageFor(w, h, url);
  if (!fresh) {
    const q = new URL(url).searchParams;
    await page.evaluate(([p, v, view]) => {
      window.__READY = false;
      window.__render(p, v, view);
    }, [q.get("p") ?? "", q.get("v") ?? "", q.get("view") ?? "frente"]);
    await page.waitForFunction(() => window.__READY === true, null, { timeout: 120000 });
  }
  await page.waitForTimeout(150);
  return page.screenshot({ omitBackground: true, type: "png" });
}

async function save(buf, outFile, quality) {
  await fs.mkdir(path.dirname(outFile), { recursive: true });
  // Recorta transparência excedente e mantém a proporção do quadro
  await sharp(buf).webp({ quality, alphaQuality: 90, effort: 5 }).toFile(outFile);
}

if (!onlyExtras) {
  const list = only.length ? catalog.filter((p) => only.includes(p.slug)) : catalog;
  for (const p of list) {
    for (const v of p.variants) {
      for (const view of VIEWS) {
        const url = `${STUDIO}?p=${p.slug}&v=${v}&view=${view.view}`;
        const out = path.join(root, "public/produtos", p.slug, `${v}-${view.suffix}.webp`);
        const t = Date.now();
        const buf = await shot(url, view.w, view.h);
        await save(buf, out, view.q);
        console.log(`✓ ${p.slug}/${v}-${view.suffix} (${Date.now() - t} ms)`);
      }
    }
  }
}

if (onlyExtras || !only.length) {
  const extras = [
    { url: `${STUDIO}?p=ralph-lauren-gatinho-acetato&v=tartaruga&view=hero`, out: "public/editorial/hero.webp", w: 1800, h: 1200 },
    { url: `${STUDIO}?p=ralph-lauren-gatinho-acetato&v=tartaruga&view=macro`, out: "public/editorial/detalhe.webp", w: 1400, h: 1400 },
    { url: `${STUDIO}?p=versace-redondo-oversized&v=vinho-rose&view=hero`, out: "public/editorial/still-areia-vermelha.webp", w: 1600, h: 1600 },
    { url: `${STUDIO}?p=ray-ban-redondo-metal&v=dourado&view=superior`, out: "public/editorial/still-cabo-branco.webp", w: 1600, h: 1600 },
    { url: `${STUDIO}?p=ray-ban-aviador-metal&v=dourado-verde&view=hero`, out: "public/editorial/still-tambau.webp", w: 1600, h: 1600 },
    { url: `${STUDIO}?p=ralph-lauren-gatinho-acetato&view=trio`, out: "public/editorial/trio.webp", w: 2000, h: 1000 },
  ];
  for (const e of extras) {
    const t = Date.now();
    const buf = await shot(e.url, e.w, e.h);
    await save(buf, path.join(root, e.out), 84);
    console.log(`✓ ${e.out} (${Date.now() - t} ms)`);
  }
}

await browser.close();
