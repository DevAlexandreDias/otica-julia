// Procura elementos que saem da área visível (cortados por overflow) e textos colados na borda.
// uso: node scripts/qa/margens.mjs BASE
import { chromium } from "playwright";
const BASE = process.argv[2] ?? "http://localhost:3100";
const pages = ["/?exp=lite", "/colecao/", "/produto/ray-ban-aviador-metal/", "/provador/", "/privacidade/"];
const browser = await chromium.launch();
for (const w of [360, 390, 768, 1024, 1440]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, reducedMotion: "reduce", isMobile: w < 768, hasTouch: w < 768 });
  const page = await ctx.newPage();
  for (const p of pages) {
    await page.goto(BASE + p, { waitUntil: "networkidle" });
    const issues = await page.evaluate(() => {
      const out = [];
      const vw = document.documentElement.clientWidth;
      const scrollers = (el) => { for (let e = el.parentElement; e; e = e.parentElement) { const s = getComputedStyle(e); if (/(auto|scroll)/.test(s.overflowX) && e.scrollWidth > e.clientWidth) return true; } return false; };
      for (const el of document.querySelectorAll("main p, main h1, main h2, main h3, main li, main a, main button, main dd, main dt, footer p, footer a")) {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height || getComputedStyle(el).visibility === "hidden") continue;
        if (el.closest("[aria-hidden=true], .sr-only, [data-scene='2'] li.note")) continue;
        const txt = (el.textContent || "").trim().slice(0, 40);
        if (r.right > vw + 1 && !scrollers(el)) out.push(`sai da tela (${Math.round(r.right - vw)}px): ${el.tagName} "${txt}"`);
        else if (el.matches("p, h1, h2, h3, dd") && r.width > 40 && (r.left < 12 || vw - r.right < 12) && !el.closest("[data-fullbleed]")) out.push(`colado na borda (${Math.round(Math.min(r.left, vw - r.right))}px): ${el.tagName} "${txt}"`);
      }
      return [...new Set(out)].slice(0, 8);
    });
    if (issues.length) console.log(`${w}px ${p}\n  - ${issues.join("\n  - ")}`);
  }
  await ctx.close();
}
console.log("fim");
await browser.close();
