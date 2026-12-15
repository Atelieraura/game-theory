/** Dev server with live reload: npm run dev → http://localhost:5173 */
import * as esbuild from "esbuild";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { catalogPlugin } from "./catalog-plugin.ts";

mkdirSync(".dev", { recursive: true });
cpSync("public", ".dev", { recursive: true });
const html = readFileSync("index.html", "utf8")
  .replace("<!--ASSETS_CSS-->", '<link rel="stylesheet" href="assets/app.css" />')
  .replace("<!--ASSETS_JS-->", '<script type="module" src="assets/app.js"></script><script>new EventSource("/esbuild").addEventListener("change",()=>location.reload())</script>');
writeFileSync(".dev/index.html", html);

const ctx = await esbuild.context({
  entryPoints: { app: "src/main.tsx" }, bundle: true, format: "esm", outdir: ".dev/assets", jsx: "automatic",
  loader: { ".woff": "empty" }, external: ["*.woff"], sourcemap: true, plugins: [catalogPlugin()], logLevel: "info",
});
await ctx.watch();
const { port } = await ctx.serve({ servedir: ".dev", port: 5173 });
console.log(`http://localhost:${port}`);
