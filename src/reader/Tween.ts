export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/** requestAnimationFrame tween with cancel / finish-now semantics. */
export class Tween {
  private raf = 0;
  private active: { from: number; to: number; start: number; ms: number; step: (v: number) => void; done: () => void } | null = null;

  get running() { return this.active !== null; }

  run(from: number, to: number, ms: number, step: (v: number) => void, done: () => void) {
    this.cancel();
    this.active = { from, to, start: performance.now(), ms: Math.max(1, ms), step, done };
    const tick = (now: number) => {
      const a = this.active;
      if (!a) return;
      const t = Math.min(1, (now - a.start) / a.ms);
      a.step(a.from + (a.to - a.from) * easeOutCubic(t));
      if (t < 1) this.raf = requestAnimationFrame(tick);
      else { this.active = null; a.done(); }
    };
    this.raf = requestAnimationFrame(tick);
  }

  /** jump to the end value and fire `done` synchronously */
  finishNow() {
    const a = this.active;
    if (!a) return;
    cancelAnimationFrame(this.raf);
    this.active = null;
    a.step(a.to);
    a.done();
  }

  cancel() { cancelAnimationFrame(this.raf); this.active = null; }
}
