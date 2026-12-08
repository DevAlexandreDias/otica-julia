// Captura a página inteira em vários tamanhos (versão leve, sem 3D) para revisar margens.
// uso: node scripts/qa/paginas.mjs URL largura1,largura2 saida.png
import { chromium } from "playwright";
import sharp from "sharp";
const [url, widths = "390,1440", out = "/tmp/paginas.png"] = process.argv.slice(2);
const browser = await chromium.launch();
const cols = [];
for (const w of widths.split(",").map(Number)) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, isMobile: w < 768, hasTouch: w < 768, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo(0, 0); });
  await page.waitForTimeout(800);
  const buf = await page.screenshot({ fullPage: true });
  const scale = 420 / w;
  cols.push(await sharp(buf).resize(420).toBuffer());
  const meta = await sharp(cols[cols.length - 1]).metadata();
  console.log(w, "px -> altura", Math.round(meta.height / scale), "| overflow", await page.evaluate(() => document.documentElement.scrollWidth - innerWidth));
  await ctx.close();
}
const metas = await Promise.all(cols.map((c) => sharp(c).metadata()));
const H = Math.max(...metas.map((m) => m.height));
await sharp({ create: { width: 440 * cols.length, height: H, channels: 3, background: "#888" } })
  .composite(cols.map((c, i) => ({ input: c, left: i * 440, top: 0 }))).png().toFile(out);
await browser.close();
