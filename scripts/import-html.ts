/**
 * Imports slide HTML files (the 4-slide "Atelier Aura" format) into content/topics/<slug>.json.
 *
 *   npx tsx scripts/import-html.ts path/to/Html            # whole folder
 *   npx tsx scripts/import-html.ts path/to/new-topic.html  # single file
 *
 * Needs Playwright (dev dependency) only for DOM parsing. The app itself never reads HTML.
 */
import { chromium } from "playwright";
import { readdirSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const OUT = resolve("content/topics");
const input = process.argv[2];
if (!input) throw new Error("usage: import-html.ts <file-or-folder>");
const files = statSync(input).isDirectory()
  ? readdirSync(input).filter((f) => f.endsWith(".html")).map((f) => join(input, f))
  : [input];

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
await page.addInitScript("window.__name = (f) => f;"); // tsx helper shim

for (const file of files) {
  await page.goto(pathToFileURL(resolve(file)).href);
  const topic = await page.evaluate(() => {
    type N = { t?: string; c?: string; a?: Record<string, string>; k?: N[]; x?: string };
    const walk = (el: Node): N | null => {
      if (el.nodeType === 3) {
        const x = (el.textContent ?? "").replace(/[ \t\r\n]+/g, " ");
        return x.trim() ? { x } : null;
      }
      if (el.nodeType !== 1) return null;
      const e = el as Element;
      const n: N = { t: e.tagName.toLowerCase() };
      const c = e.getAttribute("class");
      if (c) n.c = c.trim();
      const a: Record<string, string> = {};
      for (const at of Array.from(e.attributes)) if (!["class", "style", "id", "aria-hidden"].includes(at.name)) a[at.name] = at.value;
      if (Object.keys(a).length) n.a = a;
      const k = Array.from(e.childNodes).map(walk).filter(Boolean) as N[];
      if (k.length) n.k = k;
      return n;
    };
    const slides = Array.from(document.querySelectorAll("section.slide"));
    const q = (s: Element, sel: string) => s.querySelector(sel)?.textContent?.trim() ?? "";
    const cover = slides[0];
    const hdNo = q(cover, ".hd .no");
    const m = /(\d+)([A-Z]?)\s*$/.exec(hdNo);
    return {
      number: m ? Number(m[1]) : 0,
      suffix: m ? m[2] : "",
      titleFa: q(cover, "h1"),
      titleEn: q(cover, ".en-title"),
      lead: q(cover, ".lead"),
      summary: q(cover, ".rest"),
      examples: Array.from(cover.querySelectorAll(".eg > span:not(.k)")).map((s) => s.textContent!.trim()),
      pages: slides.map((s) => {
        const main = s.querySelector(".main")!;
        return { cover: s.classList.contains("cover"), main: walk(main) };
      }),
    };
  });
  const slug = basename(file, ".html");
  const json = { slug, ...topic };
  writeFileSync(join(OUT, slug + ".json"), JSON.stringify(json));
  console.log("imported", slug, topic.number + topic.suffix, topic.titleFa);
}
await browser.close();
