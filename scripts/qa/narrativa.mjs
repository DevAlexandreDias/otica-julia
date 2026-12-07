import { chromium } from "playwright";
import sharp from "sharp";
const [url, w, h, ...ys] = process.argv.slice(2); // uso: node scripts/qa/narrativa.mjs URL largura altura y1 y2 ...
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, isMobile: +w < 768, hasTouch: +w < 768 });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 160)); });
await page.goto(url, { waitUntil: "networkidle", timeout: 180000 });
await page.waitForTimeout(6000);
const shots = [];
for (const y of ys) {
  await page.evaluate((y) => window.scrollTo({ top: +y, behavior: "instant" }), y);
  await page.waitForTimeout(4500);
  shots.push(await page.screenshot());
}
const tw = Math.round(+w / 2), th = Math.round(+h / 2);
const cols = Math.min(3, shots.length), rows = Math.ceil(shots.length / cols);
const tiles = await Promise.all(shots.map((s) => sharp(s).resize(tw, th).toBuffer()));
await sharp({ create: { width: tw * cols, height: th * rows, channels: 3, background: "#fff" } })
  .composite(tiles.map((t, i) => ({ input: t, left: (i % cols) * tw, top: Math.floor(i / cols) * th }))).png().toFile("/tmp/story.png");
console.log("exp:", await page.evaluate(() => document.documentElement.dataset.experience), "errors:", errors.slice(0, 8));
await browser.close();
