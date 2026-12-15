/**
 * Renders brand artwork to the static files the PWA needs:
 *   public/favicon.svg, public/icons/*.png (apple-touch, 192, 512, maskable), assets/cover.png, public/og.png
 * Run after changing src/design/brand.ts:   npm run build:assets
 */
import { chromium } from "playwright";
import { writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { appIconSvg, coverSvg, faviconSvg, logoSvg, PALETTES } from "../src/design/brand.ts";

const pub = resolve("public");
mkdirSync(pub + "/icons", { recursive: true });
const fontCss = (w: number, f: string) => `@font-face{font-family:Vazirmatn;font-weight:${w};src:url("file://${resolve("public/fonts/" + f)}")}`;
const FONTS = [fontCss(400, "Vazirmatn-Regular.woff"), fontCss(500, "Vazirmatn-Medium.woff"), fontCss(800, "Vazirmatn-ExtraBold.woff")].join("");

writeFileSync(pub + "/favicon.svg", faviconSvg());
writeFileSync(pub + "/icons/mark.svg", logoSvg("paper"));

const browser = await chromium.launch();
async function png(svg: string, w: number, h: number, out: string) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.setContent(`<style>${FONTS}html,body{margin:0}svg{display:block;width:${w}px;height:${h}px}</style>${svg}`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: out, omitBackground: false });
  await page.close();
  console.log("wrote", out);
}
const icon = appIconSvg("paper");
await png(icon, 180, 180, pub + "/icons/apple-touch-icon.png");
await png(icon, 192, 192, pub + "/icons/icon-192.png");
await png(icon, 512, 512, pub + "/icons/icon-512.png");
await png(appIconSvg("paper", { padding: 0.3 }), 512, 512, pub + "/icons/icon-maskable-512.png");
await png(coverSvg({ palette: "paper" }), 1200, 1800, resolve("assets/cover.png"));
const p = PALETTES.paper;
const og = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" font-family="Vazirmatn"><rect width="1200" height="630" fill="${p.paper}"/><g transform="translate(90 120) scale(4.2)">${logoSvg("paper").replace(/<\/?svg[^>]*>/g, "")}</g><text x="1110" y="330" text-anchor="start" direction="rtl" font-size="128" font-weight="800" fill="${p.ink}">نظریه بازی‌ها</text><text x="1110" y="400" text-anchor="end" font-size="34" letter-spacing="14" font-weight="500" fill="${p.accent}">GAME THEORY</text><text x="1110" y="470" text-anchor="start" direction="rtl" font-size="38" fill="${p.ink}">هر مبحث، چهار صفحه</text></svg>`;
await png(og, 1200, 630, pub + "/og.png");
await browser.close();
