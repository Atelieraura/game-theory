/**
 * Production build: esbuild bundle + static assets + service worker → dist/
 *   npm run build
 * A virtual module ("virtual:catalog/*") globs content/ so adding a topic needs no code change.
 */
import * as esbuild from "esbuild";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { catalogPlugin } from "./catalog-plugin.ts";

const root = resolve(".");
const dist = join(root, "dist");
const pkg = JSON.parse(readFileSync("package.json", "utf8"));

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

const result = await esbuild.build({
  entryPoints: { app: "src/main.tsx" },
  bundle: true,
  minify: true,
  sourcemap: false,
  format: "esm",
  target: ["es2022", "safari15"],
  outdir: join(dist, "assets"),
  entryNames: "[name]-[hash]",
  assetNames: "[name]-[hash]",
  loader: { ".woff": "empty" },
  external: ["*.woff"],
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  metafile: true,
  plugins: [catalogPlugin()],
  logLevel: "info",
});

cpSync("public", dist, { recursive: true });
writeFileSync(join(dist, ".nojekyll"), "");

const outputs = Object.keys(result.metafile.outputs).map((p) => p.replace(/^dist\//, ""));
const js = outputs.find((f) => f.endsWith(".js"))!;
const css = outputs.find((f) => f.endsWith(".css"));
let html = readFileSync("index.html", "utf8");
html = html
  .replace("<!--ASSETS_CSS-->", css ? `<link rel="stylesheet" href="${css}" />` : "")
  .replace("<!--ASSETS_JS-->", `<script type="module" src="${js}"></script>`);
writeFileSync(join(dist, "index.html"), html);
writeFileSync(join(dist, "404.html"), html);

// Service worker: precache the app shell + fonts + icons; downloads are fetched on demand.
function walk(dir: string, base = ""): string[] {
  return readdirSync(dir).flatMap((f) => {
    const rel = base ? `${base}/${f}` : f;
    return statSync(join(dir, f)).isDirectory() ? walk(join(dir, f), rel) : [rel];
  });
}
const precache = walk(dist).filter((f) => !f.startsWith("downloads/") && !["sw.js", ".nojekyll", "404.html", "cover.png"].includes(f) && !f.endsWith(".ttf"));
const version = `${pkg.version}-${Date.now().toString(36)}`;
const sw = readFileSync("scripts/sw.template.js", "utf8").replace("__VERSION__", version).replace("__PRECACHE__", JSON.stringify(["./", ...precache]));
writeFileSync(join(dist, "sw.js"), sw);
console.log(`built → dist/  (${precache.length} precached files, sw ${version})`);
if (!existsSync(join(dist, "downloads"))) console.warn("warning: public/downloads is empty — run `npm run build:downloads`");
