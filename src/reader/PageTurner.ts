import { createTransition, type PageTransition, type TurnDirection } from "./PageTransition";
import { Tween } from "./Tween";
import type { TransitionId } from "../services/SettingsStore";

export type TapZone = "next" | "prev" | "center";

/** Everything the turner needs from the outside world; implemented by the React Pager. */
export interface TurnerHost {
  deck(): HTMLElement | null;
  /** the element holding the page in a given role, or null if there is none */
  slot(role: "prev" | "current" | "next"): HTMLElement | null;
  size(): { width: number; height: number };
  transitionId(): TransitionId;
  canTurn(dir: TurnDirection): boolean;
  /** state change; must flush synchronously */
  commit(dir: TurnDirection): void;
  onTap(zone: TapZone): void;
  onTurnStart?(): void;
}

type Phase = "idle" | "pending" | "dragging" | "animating";

/**
 * Pointer gesture + animation state machine. The book is right-to-left: dragging to the right
 * turns forward (the page lifts off the left edge and rolls over the spine); dragging to the left
 * brings the previous page back from the spine side. Taps on the outer thirds also turn.
 */
export class PageTurner {
  private phase: Phase = "idle";
  private tween = new Tween();
  private transition: PageTransition | null = null;
  private dir: TurnDirection = "forward";
  private x0 = 0; private y0 = 0; private t0 = 0; private c0 = 0;
  private span = 1;
  private c = 0;
  private samples: { x: number; t: number }[] = [];
  private pointerId = -1;
  private el: HTMLElement | null = null;

  constructor(private host: TurnerHost) {}

  attach(el: HTMLElement) {
    this.el = el;
    el.addEventListener("pointerdown", this.down);
    el.addEventListener("pointermove", this.move);
    el.addEventListener("pointerup", this.up);
    el.addEventListener("pointercancel", this.cancel);
  }
  detach() {
    const el = this.el;
    if (el) {
      el.removeEventListener("pointerdown", this.down);
      el.removeEventListener("pointermove", this.move);
      el.removeEventListener("pointerup", this.up);
      el.removeEventListener("pointercancel", this.cancel);
    }
    this.tween.cancel();
    this.transition?.end();
    this.transition = null;
    this.phase = "idle";
  }

  get busy() { return this.phase === "animating" || this.phase === "dragging"; }

  /** Programmatic turn (keyboard, tap, scrubber). */
  turn(dir: TurnDirection) {
    if (this.phase === "animating") this.tween.finishNow();
    if (this.phase !== "idle" || !this.host.canTurn(dir)) return;
    if (!this.begin(dir)) return;
    const from = dir === "forward" ? 6 : this.span - 6;
    this.c = from;
    this.transition!.update(from);
    this.settle(true);
  }

  private local(e: PointerEvent) {
    const r = this.host.deck()!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width };
  }

  private down = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if ((e.target as HTMLElement).closest("a,button,input,[data-no-turn]")) return;
    if (this.phase === "animating") this.tween.finishNow();
    if (this.phase !== "idle") return;
    const p = this.local(e);
    this.phase = "pending";
    this.pointerId = e.pointerId;
    this.x0 = p.x; this.y0 = p.y; this.t0 = performance.now();
    this.samples = [{ x: e.clientX, t: this.t0 }];
  };

  private move = (e: PointerEvent) => {
    if (e.pointerId !== this.pointerId) return;
    const now = performance.now();
    this.samples.push({ x: e.clientX, t: now });
    if (this.samples.length > 8) this.samples.shift();
    const p = this.local(e);
    const dx = p.x - this.x0, dy = p.y - this.y0;

    if (this.phase === "pending") {
      if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) { this.phase = "idle"; return; }
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) * 1.1) return;
      const dir: TurnDirection = dx > 0 ? "forward" : "back";
      if (!this.host.canTurn(dir) || !this.begin(dir)) { this.phase = "idle"; return; }
      try { this.el?.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      this.c0 = dir === "forward" ? Math.min(this.x0, 28) : this.host.size().width - 6;
      this.phase = "dragging";
    }
    if (this.phase === "dragging") {
      this.c = Math.max(0, Math.min(this.span, this.c0 + dx));
      this.transition!.update(this.c);
    }
  };

  private up = (e: PointerEvent) => {
    if (e.pointerId !== this.pointerId) return;
    try { this.el?.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    if (this.phase === "pending") {
      this.phase = "idle";
      const p = this.local(e);
      if (performance.now() - this.t0 < 450 && Math.hypot(p.x - this.x0, p.y - this.y0) < 12) {
        const r = p.x / p.w;
        // RTL: the left edge goes forward, the right edge goes back
        this.host.onTap(r < 0.3 ? "next" : r > 0.7 ? "prev" : "center");
      }
      return;
    }
    if (this.phase !== "dragging") return;
    const first = this.samples[0], last = this.samples[this.samples.length - 1];
    const v = last.t > first.t ? (last.x - first.x) / (last.t - first.t) : 0; // px/ms, + = rightwards
    const towards = this.dir === "forward" ? v : -v;
    const progress = this.dir === "forward" ? this.c / this.span : 1 - this.c / this.span;
    const complete = towards > -0.35 && (progress > 0.38 || towards > 0.45);
    this.settle(complete);
  };

  private cancel = (e: PointerEvent) => {
    if (e.pointerId !== this.pointerId || this.phase !== "dragging") { if (this.phase === "pending") this.phase = "idle"; return; }
    this.settle(false);
  };

  /** Create the transition and mark the turning/under elements. */
  private begin(dir: TurnDirection): boolean {
    const deck = this.host.deck();
    const turning = this.host.slot(dir === "forward" ? "current" : "prev");
    const under = this.host.slot(dir === "forward" ? "next" : "current");
    if (!deck || !turning || !under) return false;
    const { width, height } = this.host.size();
    this.dir = dir;
    this.transition = createTransition(this.host.transitionId());
    this.span = this.transition.span(width);
    this.transition.begin({ turning, under, deck, width, height, direction: dir });
    this.host.onTurnStart?.();
    this.phase = "dragging";
    return true;
  }

  /**
   * Animate to the resolved end state. Forward completes at c = span (page gone),
   * back completes at c = 0 (previous page flat on top); cancelling is the opposite.
   */
  private settle(finishing: boolean) {
    const t = this.transition!;
    const target = this.dir === "forward" ? (finishing ? this.span : 0) : (finishing ? 0 : this.span);
    const dist = Math.abs(target - this.c) / this.span;
    this.phase = "animating";
    this.tween.run(this.c, target, 160 + 300 * dist, (v) => { this.c = v; t.update(v); }, () => {
      if (finishing) this.host.commit(this.dir);
      t.end();
      this.transition = null;
      this.phase = "idle";
    });
  }
}
