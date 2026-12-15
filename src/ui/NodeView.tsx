import { createElement, memo, type ReactNode } from "react";
import type { ContentNode } from "../domain/types";

/** Renders the JSON content tree (tags, classes, attributes) as React elements. No raw HTML is ever injected. */
const ALLOWED = new Set(["div", "span", "p", "h1", "h2", "b", "i", "svg", "path", "circle", "rect", "line", "g", "polygon", "ellipse"]);

function render(n: ContentNode, key?: number): ReactNode {
  if (n.x !== undefined) return n.x;
  const tag = n.t && ALLOWED.has(n.t) ? n.t : "div";
  const props: Record<string, unknown> = { key };
  if (n.c) props.className = n.c;
  if (n.a) Object.assign(props, n.a);
  if (tag === "svg") { props["aria-hidden"] = true; props.focusable = false; delete props.width; delete props.height; }
  return createElement(tag, props, ...(n.k ?? []).map((k, i) => render(k, i)));
}

export const NodeView = memo(function NodeView({ node }: { node: ContentNode }) {
  return <>{render(node)}</>;
});
