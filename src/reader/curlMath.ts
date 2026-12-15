/**
 * Page-curl geometry (pure functions, unit-tested).
 *
 * The turning page is a sheet whose free edge (left, because the book is right-to-left) is lifted
 * and rolled over a cylinder of radius R towards the spine on the right. `c` is the x position of
 * the roll's contact line. Everything left of `c` is lifted; the sheet length s = c - x follows:
 *
 *    s <= πR : on the cylinder   x' = c - R·sin(s/R),   normal angle α = s/R
 *    s >  πR : flat, face-down   x' = 2c - πR - x       (a mirror image lying on the static part)
 */

export interface CurlStrip {
  /** original x range of the strip on the page */
  x0: number; x1: number;
  /** horizontal translation to the strip's rendered position */
  tx: number;
  /** foreshortening; negative once the strip faces away */
  sx: number;
  alpha: number;
  /** 0..1 black overlay */
  shade: number;
  /** 0..1 white overlay */
  highlight: number;
  /** showing the reverse of the paper */
  back: boolean;
}

export interface CurlLayout {
  strips: CurlStrip[];
  /** flat flap: original width and mirror constant K (x' = K - x) */
  flap: { width: number; k: number } | null;
  /** x of the free edge after folding */
  edge: number;
  /** 0..1 how far the page is lifted */
  lift: number;
}

export const curlRadius = (pageWidth: number) => Math.max(24, Math.min(60, pageWidth * 0.1));
/** control range: the roll must clear the right edge completely */
export const curlSpan = (pageWidth: number, R: number) => pageWidth + R + 2;

const smooth = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

export function computeCurl(c: number, R: number, stripCount: number): CurlLayout {
  const curved = Math.min(c, Math.PI * R);
  const strips: CurlStrip[] = [];
  if (curved > 0.5) {
    const ds = curved / stripCount;
    for (let i = 0; i < stripCount; i++) {
      const sa = i * ds, sb = sa + ds, sm = (sa + sb) / 2;
      const alpha = sm / R;
      const cos = Math.cos(alpha);
      const xa = c - sb, xb = c - sa;
      const xMid = c - R * Math.sin(alpha);
      strips.push({
        x0: xa, x1: xb,
        tx: xMid - (xa + xb) / 2,
        sx: cos,
        alpha,
        shade: 0.42 * smooth(0.5, Math.PI, alpha) + 0.05 * smooth(0, 0.6, alpha),
        highlight: 0.34 * Math.exp(-Math.pow((alpha - 1.25) / 0.42, 2)),
        back: cos < 0,
      });
    }
  }
  const flatLen = c - Math.PI * R;
  const flap = flatLen > 0.5 ? { width: flatLen, k: 2 * c - Math.PI * R } : null;
  const edge = flap ? flap.k : c - R * Math.sin(Math.min(c, Math.PI * R) / R);
  return { strips, flap, edge, lift: Math.min(1, c / (Math.PI * R)) };
}
