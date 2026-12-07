// Gera public/og.jpg (imagem de compartilhamento) a partir de scripts/og.html
import { chromium } from "playwright";
import sharp from "sharp";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(pathToFileURL(path.join(root, "scripts/og.html")).href, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
const png = await page.screenshot({ type: "png" });
await sharp(png).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(root, "public/og.jpg"));
await browser.close();
console.log("og.jpg pronto");
