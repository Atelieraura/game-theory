import type { TransitionId } from "../services/SettingsStore";
import { computeCurl, curlRadius, curlSpan } from "./curlMath";

export type TurnDirection = "forward" | "back";

export interface TurnContext {
  /** element that moves (the page being turned, or the previous page coming back) */
  turning: HTMLElement;
  /** element revealed underneath */
  under: HTMLElement;
  /** clipping container (the page box) */
  deck: HTMLElement;
  width: number;
  height: number;
  direction: TurnDirection;
}

/**
 * Strategy interface. A transition is driven by one scalar `c` in [0, span]:
 * 0 = the turning page lies flat on top, span = it has left the screen.
 */
export interface PageTransition {
  readonly id: TransitionId;
  span(width: number): number;
  begin(ctx: TurnContext): void;
  update(c: number): void;
  end(): void;
}

const el = (cls: string, parent?: HTMLElement) => {
  const d = document.createElement("div");
  d.className = cls;
  parent?.appendChild(d);
  return d;
};

function lift(ctx: TurnContext) {
  ctx.under.style.visibility = "visible";
  ctx.under.style.zIndex = "2";
  ctx.turning.style.visibility = "visible";
  ctx.turning.style.zIndex = "3";
}
function drop(ctx: TurnContext) {
  for (const e of [ctx.under, ctx.turning]) {
    e.style.removeProperty("visibility");
    e.style.removeProperty("z-index");
    e.style.removeProperty("clip-path");
    e.style.removeProperty("transform");
  }
}

/** iOS-Books-style page curl built from DOM strips on a cylinder, a mirrored flap and soft shadows. */
export class CurlTransition implements PageTransition {
  readonly id = "curl" as const;
  private static readonly STRIPS = 26;
  private ctx!: TurnContext;
  private R = 40;
  private layer!: HTMLElement;
  private underShade!: HTMLElement;
  private flapShadow!: HTMLElement;
  private strips: { host: HTMLElement; clone: HTMLElement; shade: HTMLElement; light: HTMLElement; back: HTMLElement }[] = [];
  private flapEl!: { host: HTMLElement; clone: HTMLElement; shade: HTMLElement; back: HTMLElement };

  span(width: number) { return curlSpan(width, curlRadius(width)); }

  begin(ctx: TurnContext) {
    this.ctx = ctx;
    this.R = curlRadius(ctx.width);
    lift(ctx);
    this.layer = el("curl-layer", ctx.deck);
    this.underShade = el("curl-undershade", this.layer);
    this.flapShadow = el("curl-flapshadow", this.layer);
    const group = el("curl-group", this.layer);
    const make = (parent: HTMLElement, cls: string) => {
      const host = el(cls, parent);
      host.style.height = ctx.height + "px";
      const clone = ctx.turning.cloneNode(true) as HTMLElement;
      clone.removeAttribute("data-role");
      clone.removeAttribute("aria-hidden");
      clone.style.cssText += ";position:absolute;top:0;left:0;visibility:visible;z-index:auto;clip-path:none;transform:none";
      clone.classList.add("curl-clone");
      host.appendChild(clone);
      const light = el("curl-light", host);
      const shade = el("curl-shade", host);
      const back = el("curl-back", host);
      return { host, clone, shade, light, back };
    };
    for (let i = 0; i < CurlTransition.STRIPS; i++) this.strips.push(make(group, "curl-strip"));
    const f = make(group, "curl-flap");
    this.flapEl = { host: f.host, clone: f.clone, shade: f.shade, back: f.back };
  }

  update(cRaw: number) {
    const { width: W } = this.ctx;
    const R = this.R;
    const c = Math.max(0, Math.min(this.span(W), cRaw));
    const L = computeCurl(c, R, CurlTransition.STRIPS);
    this.ctx.turning.style.clipPath = `inset(0 0 0 ${c.toFixed(2)}px)`;

    this.strips.forEach((s, i) => {
      const d = L.strips[i];
      if (!d) { s.host.style.display = "none"; return; }
      const w = d.x1 - d.x0;
      s.host.style.display = "block";
      // overlap both sides equally so mirrored (back-facing) strips never leave a hairline gap
      s.host.style.left = (d.x0 - 0.7).toFixed(2) + "px";
      s.host.style.width = (w + 1.4).toFixed(2) + "px";
      s.clone.style.left = (-(d.x0 - 0.7)).toFixed(2) + "px";
      s.host.style.transform = `translate3d(${d.tx.toFixed(2)}px,0,0) scaleX(${d.sx.toFixed(4)})`;
      s.shade.style.opacity = d.shade.toFixed(3);
      s.light.style.opacity = d.highlight.toFixed(3);
      s.back.style.opacity = d.back ? "0.9" : "0";
    });

    const fl = this.flapEl;
    if (L.flap) {
      fl.host.style.display = "block";
      fl.host.style.left = "0px";
      fl.host.style.width = (L.flap.width + 1.2).toFixed(2) + "px";
      fl.clone.style.left = "0px";
      fl.host.style.transformOrigin = "0 0";
      fl.host.style.transform = `translate3d(${L.flap.k.toFixed(2)}px,0,0) scaleX(-1)`;
      fl.shade.style.opacity = "1";
      fl.back.style.opacity = "0.9";
    } else fl.host.style.display = "none";

    // soft shadows: on the page underneath (left of the roll) and on the static page (right of the flap's edge)
    const us = this.underShade;
    us.style.opacity = String(Math.min(1, L.lift * 1.4));
    us.style.transform = `translate3d(${(c - R * 0.95 - 44).toFixed(1)}px,0,0)`;
    const fs = this.flapShadow;
    fs.style.opacity = String(Math.min(1, L.lift * 1.2));
    fs.style.transform = `translate3d(${Math.max(L.edge, c - R).toFixed(1)}px,0,0)`;
  }

  end() {
    this.layer?.remove();
    this.strips = [];
    drop(this.ctx);
  }
}

/** Plain slide with a parallax underlay — the accessible / reduced-motion alternative. */
export class SlideTransition implements PageTransition {
  readonly id = "slide" as const;
  private ctx!: TurnContext;
  private veil!: HTMLElement;
  span(width: number) { return width; }

  begin(ctx: TurnContext) {
    this.ctx = ctx;
    lift(ctx);
    this.veil = el("slide-veil", ctx.deck);
  }
  update(cRaw: number) {
    const W = this.ctx.width;
    const c = Math.max(0, Math.min(W, cRaw));
    this.ctx.turning.style.transform = `translate3d(${c}px,0,0)`;
    this.ctx.under.style.transform = `translate3d(${-(1 - c / W) * W * 0.2}px,0,0)`;
    this.veil.style.opacity = String((1 - c / W) * 0.18);
  }
  end() { this.veil?.remove(); drop(this.ctx); }
}

export function createTransition(id: TransitionId): PageTransition {
  return id === "curl" ? new CurlTransition() : new SlideTransition();
}
