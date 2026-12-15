/** Sanity-checks content/ before a build: unique slugs, 4 pages, parts cover every topic, known tags only. */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dir = "content/topics";
const book = JSON.parse(readFileSync("content/book.json", "utf8"));
const ALLOWED = new Set(["div", "span", "p", "h1", "h2", "b", "i", "svg", "path", "circle", "rect", "line", "g", "polygon", "ellipse"]);
const errors: string[] = [];
const seen = new Set<string>();
const walk = (n: any, where: string) => { if (n.x !== undefined) return; if (!ALLOWED.has(n.t)) errors.push(`${where}: tag <${n.t}> not allowed`); (n.k ?? []).forEach((k: any) => walk(k, where)); };

for (const f of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
  const t = JSON.parse(readFileSync(join(dir, f), "utf8"));
  if (t.slug + ".json" !== f) errors.push(`${f}: slug "${t.slug}" must match file name`);
  if (seen.has(t.slug)) errors.push(`${f}: duplicate slug`);
  seen.add(t.slug);
  if (!t.titleFa || !t.titleEn) errors.push(`${f}: missing title`);
  if (t.pages?.length !== 4) errors.push(`${f}: expected 4 pages, found ${t.pages?.length}`);
  if (!book.parts.some((p: any) => t.number >= p.from && t.number <= p.to)) errors.push(`${f}: number ${t.number} is outside every part range in content/book.json`);
  t.pages?.forEach((p: any, i: number) => walk(p.main, `${f} page ${i + 1}`));
}
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(`content ok: ${seen.size} topics`);
