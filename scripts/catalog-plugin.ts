import type { Plugin } from "esbuild";
import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

/** Serves content/ as virtual modules so the bundle always reflects the content folder. */
export function catalogPlugin(): Plugin {
  return {
    name: "catalog",
    setup(build) {
      build.onResolve({ filter: /^virtual:catalog\// }, (a) => ({ path: a.path, namespace: "catalog" }));
      build.onLoad({ filter: /.*/, namespace: "catalog" }, (a) => {
        const content = resolve("content");
        const watchDirs = [content, join(content, "topics")];
        if (a.path.endsWith("/book")) {
          return { contents: readFileSync(join(content, "book.json"), "utf8"), loader: "json", watchDirs, watchFiles: [join(content, "book.json")] };
        }
        if (a.path.endsWith("/topics")) {
          const dir = join(content, "topics");
          const files = readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
          const body = "[" + files.map((f) => readFileSync(join(dir, f), "utf8")).join(",") + "]";
          return { contents: body, loader: "json", watchDirs, watchFiles: files.map((f) => join(dir, f)) };
        }
        if (a.path.endsWith("/downloads")) {
          const size = (f: string) => { const p = resolve("public/downloads", f); return existsSync(p) ? statSync(p).size : 0; };
          return { contents: `export default ${JSON.stringify({ pdf: size("game-theory-print-a5.pdf"), epub: size("game-theory.epub") })}`, loader: "js", watchDirs: [resolve("public/downloads")] };
        }
        return { errors: [{ text: `unknown virtual module ${a.path}` }] };
      });
    },
  };
}
