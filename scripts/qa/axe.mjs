import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
const BASE = process.argv[2] ?? "http://localhost:3100";
const pages = ["/?exp=lite", "/colecao/", "/produto/ralph-lauren-gatinho-acetato/", "/provador/", "/privacidade/", "/rota-inexistente/"];
const browser = await chromium.launch();
for (const w of [1280, 390]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  const page = await ctx.newPage();
  for (const p of pages) {
    await page.goto(BASE + p, { waitUntil: "networkidle" });
    await page.waitForTimeout(600);
    const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    console.log(`${w}px ${p}: ${res.violations.length} violações | overflow ${overflow}`);
    for (const v of res.violations) console.log(`   - ${v.id} (${v.impact}) x${v.nodes.length}: ${v.nodes.slice(0, 2).map((n) => n.target.join(" ")).join(" | ")}`);
  }
  await ctx.close();
}
await browser.close();
