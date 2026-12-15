export interface PageBox {
  x: number; y: number; width: number; height: number;
  /** design unit in CSS px: page width / 1080 */
  u: number;
  /** true when the page fills the whole viewport (phones) */
  bleed: boolean;
}

export const DESIGN_WIDTH = 1080;
const PLATE_ASPECT = 0.74; // width / height of the page "plate" on large screens

/** Decides how big a page is for a given viewport. Phones get full-bleed pages; larger screens get a centred plate. */
export class PageGeometry {
  static compute(vw: number, vh: number): PageBox {
    if (vw / vh <= 0.8) return { x: 0, y: 0, width: vw, height: vh, u: vw / DESIGN_WIDTH, bleed: true };
    const margin = Math.max(12, Math.min(vw, vh) * 0.03);
    let h = vh - margin * 2;
    let w = h * PLATE_ASPECT;
    if (w > vw - margin * 2) { w = vw - margin * 2; h = w / PLATE_ASPECT; }
    return { x: (vw - w) / 2, y: (vh - h) / 2, width: w, height: h, u: w / DESIGN_WIDTH, bleed: false };
  }
}
