import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const outDir = process.argv[2] ?? "shots";
mkdirSync(outDir, { recursive: true });
const pages = JSON.parse(process.argv[3] ?? "[]");

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/opt/pw-browsers/chromium" });
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  colorScheme: "dark",
});

for (const { path, name, fullPage = false, desktop = false, scrollTo } of pages) {
  const page = await ctx.newPage();
  if (desktop) await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`http://localhost:3100${path}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  if (scrollTo) {
    await page.evaluate((sel) => {
      document.querySelector(sel)?.scrollIntoView({ block: "start" });
    }, scrollTo);
    await page.waitForTimeout(400);
  }
  await page.screenshot({ path: `${outDir}/${name}.png`, fullPage });
  await page.close();
  console.log("✔", name);
}
await browser.close();
