import { chromium } from "playwright";
import sharp from "sharp";
const BASE = "http://localhost:3100";
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const log = (...a) => console.log(...a);
const shots = [];
async function snap(page, label) { shots.push({ label, buf: await page.screenshot() }); }

// 1) Guia de estilo + WhatsApp
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
  const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(`${BASE}/?exp=lite`, { waitUntil: "networkidle" });
  await page.locator("#estilo").scrollIntoViewIfNeeded();
  const q = page.locator("#estilo");
  await q.getByText("Moderno", { exact: true }).click(); await q.getByRole("button", { name: "Continuar" }).click();
  await q.getByText("Marcante", { exact: true }).click(); await q.getByRole("button", { name: "Continuar" }).click();
  await q.getByText("Tartaruga", { exact: true }).click(); await q.getByText("Vinho", { exact: true }).click(); await q.getByRole("button", { name: "Continuar" }).click();
  await q.getByText("Óculos de sol", { exact: true }).click(); await q.getByRole("button", { name: "Continuar" }).click();
  await q.getByText("Gatinho", { exact: true }).click(); await q.getByRole("button", { name: "Ver sugestões" }).click();
  await page.waitForTimeout(800);
  log("quiz summary:", await q.locator("h3").first().textContent());
  log("quiz picks:", (await q.locator("li a span.font-display").allTextContents()).join(", "));
  await snap(page, "quiz-result");
  await q.getByRole("button", { name: /Quero ajuda para escolher/ }).click();
  await page.waitForTimeout(500);
  log("whatsapp preview:", (await page.locator("dialog[open] p.select-all").textContent())?.slice(0, 160));
  await snap(page, "whatsapp-sheet");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  log("dialog closed:", (await page.locator("dialog[open]").count()) === 0);
  log("errors:", errs);
  await page.close();
}

// 2) Assistente
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
  await page.goto(`${BASE}/colecao/`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Assistente" }).first().click();
  await page.waitForTimeout(400);
  await page.locator("#assistente").getByRole("button", { name: "Vocês têm óculos de sol?" }).click();
  await page.waitForTimeout(900);
  await page.fill("#assistente-campo", "quanto custa o Aviador Metal?");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(900);
  await page.fill("#assistente-campo", "vocês têm mormaii?");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(900);
  const bot = await page.locator("#assistente p.w-fit").allTextContents();
  log("assistant replies:", bot.slice(-3).map((t) => t.replace("Assistente: ", "").slice(0, 90)));
  await snap(page, "assistente");
  await page.close();
}

// 3) Catálogo: filtros, URL, visualização rápida, favoritos
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
  await page.goto(`${BASE}/colecao/`, { waitUntil: "networkidle" });
  const aside = page.locator("aside");
  await aside.getByText("Óculos de sol", { exact: true }).click();
  await page.waitForTimeout(500);
  await aside.getByText("Gatinho", { exact: true }).click();
  await page.waitForTimeout(700);
  log("catalog url:", page.url().replace(BASE, ""), "| count:", await page.locator("p[aria-live=polite]").first().textContent());
  await page.fill("#busca", "ray ban");
  await page.waitForTimeout(800);
  log("search url:", page.url().replace(BASE, ""), "| count:", await page.locator("p[aria-live=polite]").first().textContent());
  await page.getByRole("button", { name: "Limpar filtros" }).first().click();
  await page.waitForTimeout(700);
  log("after clear:", await page.locator("p[aria-live=polite]").first().textContent());
  await page.getByRole("button", { name: "Favoritar Vogue Eyewear Gatinho Oversized" }).click();
  await page.waitForTimeout(400);
  log("fav header:", await page.locator("header a[href*='favoritos']").getAttribute("aria-label"));
  await page.getByRole("button", { name: /Visualização rápida de Ralph Lauren Gatinho Acetato/ }).click();
  await page.waitForTimeout(600);
  await snap(page, "quick-view");
  await page.keyboard.press("Escape");
  await page.goto(`${BASE}/colecao/?favoritos=1`, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  log("favorites page:", await page.locator("h1").textContent(), "|", await page.locator("p[aria-live=polite]").first().textContent());
  await page.close();
}

// 4) Mobile: menu e provador
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/provador/?p=vogue-gatinho-oversized`, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  await snap(page, "provador-mobile");
  await page.getByRole("button", { name: "Abrir menu" }).click();
  await page.waitForTimeout(700);
  await snap(page, "menu-mobile");
  await page.keyboard.press("Escape");
  await page.goto(`${BASE}/colecao/`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /^Filtros/ }).click();
  await page.waitForTimeout(600);
  await snap(page, "filtros-mobile");
  await ctx.close();
}

const W = 640, H = 430;
const tiles = await Promise.all(shots.map(async (s) => sharp(s.buf).resize(W, H, { fit: "contain", background: "#fff" }).toBuffer()));
await sharp({ create: { width: W * 4, height: H * Math.ceil(tiles.length / 4), channels: 3, background: "#fff" } })
  .composite(tiles.map((t, i) => ({ input: t, left: (i % 4) * W, top: Math.floor(i / 4) * H }))).png().toFile("/tmp/flows.png");
log("shots:", shots.map((s) => s.label).join(", "));
await browser.close();
