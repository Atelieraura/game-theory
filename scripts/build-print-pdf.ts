/**
 * Builds public/downloads/game-theory-print-a5.pdf — A5 landscape, two book pages per sheet,
 * paper-white and pure black, Vazirmatn embedded.
 *   npx tsx scripts/build-print-pdf.ts
 *
 * Sheet n holds pages (2n-1, 2n); in right-to-left reading the first page sits on the right.
 * Every topic has four pages, so every topic occupies exactly two sheets. Sheet 1 is the cover + title leaf.
 */
import { chromium } from "playwright";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { Book } from "../src/domain/Book.ts";
import type { BookData, ContentNode, TopicData } from "../src/domain/types.ts";
import { coverSvg } from "../src/design/brand.ts";
import { FaText } from "../src/lib/numerals.ts";

const meta: BookData = JSON.parse(readFileSync("content/book.json", "utf8"));
const topics: TopicData[] = readdirSync("content/topics").filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync("content/topics/" + f, "utf8")));
const book = new Book(meta, topics);

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const ser = (n: ContentNode): string => {
  if (n.x !== undefined) return esc(n.x);
  const attrs = [n.c ? `class="${n.c}"` : "", ...Object.entries(n.a ?? {}).filter(([k]) => !(n.t === "svg" && (k === "width" || k === "height"))).map(([k, v]) => `${k}="${esc(v).replace(/"/g, "&quot;")}"`)].filter(Boolean).join(" ");
  return `<${n.t}${attrs ? " " + attrs : ""}>${(n.k ?? []).map(ser).join("")}</${n.t}>`;
};

const frame = (inner: string, cover = false) =>
  `<article class="pg${cover ? " is-cover" : ""}" style="width:1080px;height:1350px;--u:1px;--fs:1"><i class="tick tl"></i><i class="tick tr"></i><i class="tick bl"></i><i class="tick br"></i><div class="pg-in"><div class="safe${cover ? " cover" : ""}">${inner}</div></div></article>`;
const hd = (right: string) => `<div class="hd"><span class="series">نظریه بازی‌ها</span><span class="no">${right}</span></div>`;
const ft = (n: number, of: number, label: string) => `<div class="ft"><span class="count">${FaText.digits(n)} از ${FaText.digits(of)}</span><span class="ticks">${Array.from({ length: of }, (_, i) => `<i class="${i === n - 1 ? "on" : ""}"></i>`).join("")}</span><span class="en">${esc(label)}</span></div>`;

const leaf = frame(`${hd("Game Theory")}<div class="main frontmatter"><svg viewBox="0 0 96 96" style="width:110px;height:110px">${"" /* mark injected below */}</svg><h1 class="fm-title">${esc(meta.titleFa)}</h1><div class="fm-en">${esc(meta.titleEn)}</div><div class="fm-rule"></div><p class="fm-lead">${esc(meta.descriptionFa)}</p><div class="fm-imprint" style="margin-top:auto;font-size:30px"><span>${esc(meta.author)}</span><span>ویراست ${FaText.digits(1)}</span></div></div>`);

const pages: string[] = [];
for (const t of book.topics) t.pages.forEach((p, i) => pages.push(frame(`${hd(`Game Theory / ${t.number}${t.suffix}`)}${ser(p.main)}${ft(i + 1, t.pageCount, t.titleEn)}`, i === 0)));

const coverArt = coverSvg({ palette: "mono", titleFa: meta.titleFa, titleEn: meta.titleEn, tagline: meta.subtitleFa, imprint: meta.author }).replace(' width="1200" height="1800"', ' preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%"').replaceAll("gt-", "pc-");
const coverPage = `<article class="pg coverpage" style="width:1080px;height:1350px;--u:1px;--fs:1">${coverArt}</article>`;
const all = [coverPage, leaf, ...pages];
if (all.length % 2) all.push(`<article class="pg" style="width:1080px;height:1350px"></article>`);

const K = (103 / 25.4) * 96 / 1080;
const fontDir = resolve("public/fonts");
const css = ["tokens", "page", "reader"].map((f) => readFileSync(`src/styles/${f}.css`, "utf8")).join("\n").replaceAll('url("../fonts/', `url("file://${fontDir}/`)
  // reader chrome/curl rules are irrelevant for print
  + `
@page { size: 210mm 148mm; margin: 0; }
:root, :root[data-theme] { --bg:#fff; --bg-raised:#fff; --fg:#000; --fg-2:#000; --fg-3:#000; --accent:#000; --ink-rgb:0 0 0; --accent-rgb:0 0 0; --hairline:#000; --hairline-strong:#000; --surface:transparent; --light:0; }
html, body { margin:0; background:#fff; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
.pg { position:absolute; left:0; top:0; background:#fff !important; }
.coverpage { background:#fff !important; }
.coverpage svg { display:block; }
.tick { border-color:#000 !important; border-width:0; }
.tick.tl { border-top-width:3px; border-left-width:3px; } .tick.tr { border-top-width:3px; border-right-width:3px; }
.tick.bl { border-bottom-width:3px; border-left-width:3px; } .tick.br { border-bottom-width:3px; border-right-width:3px; }
.row, .card { background:transparent !important; border:2px solid #000 !important; }
.row.best, .card.best { border-width:5px !important; }
.row.worst, .card.worst { border-style:dashed !important; }
.row.bad .t, .row.bad .r, .row.worst .t { opacity:1; }
.ticks i { opacity:.3; } .ticks i.on { opacity:1; }
.kicker::after, .fm-rule, .exit, .fm-tips, .part-list { border-color:#000 !important; }
.spread { width:210mm; height:148mm; display:flex; direction:rtl; position:relative; break-after:page; page-break-after:always; overflow:hidden; background:#fff; }
.spread:last-child { break-after:auto; page-break-after:auto; }
.half { width:105mm; height:148mm; display:flex; align-items:center; justify-content:center; }
.fit { width:103mm; height:128.75mm; position:relative; overflow:hidden; }
.fit .pg { zoom:${K}; }
.cut { position:absolute; left:104.75mm; width:0.5mm; height:4mm; background:#000; }
.cut.t { top:2mm; } .cut.b { bottom:2mm; }
`;
// logo mark for the title leaf (mono)
import { markShapes, PALETTES } from "../src/design/brand.ts";
const leafHtml = leaf.replace('<svg viewBox="0 0 96 96" style="width:110px;height:110px"></svg>', `<svg viewBox="0 0 96 96" style="width:110px;height:110px">${markShapes(PALETTES.mono)}</svg>`);
all[1] = leafHtml;

const sheets: string[] = [];
for (let i = 0; i < all.length; i += 2) sheets.push(`<div class="spread"><span class="cut t"></span><span class="cut b"></span>${[all[i], all[i + 1]].map((x) => `<div class="half"><div class="fit">${x}</div></div>`).join("")}</div>`);
const html = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>${esc(meta.titleFa)} — نسخه‌ی چاپی A5</title><style>${css}</style></head><body>${sheets.join("")}</body></html>`;

mkdirSync("public/downloads", { recursive: true });
writeFileSync("scripts/.cache-print.html", html);
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto("file://" + resolve("scripts/.cache-print.html"));
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: "public/downloads/game-theory-print-a5.pdf", preferCSSPageSize: true, printBackground: true });
await browser.close();
console.log(`print pdf: ${sheets.length} sheets (A5 landscape)`);
