/**
 * Brand artwork as pure SVG-string builders. One source of truth shared by the React app,
 * the EPUB/PDF build scripts and the icon/cover exporter.
 *
 * Visual language: Swiss / International Typographic Style. A normal-form payoff matrix is the
 * recurring figure (the same one used in the book's page icons): ink strokes with round caps,
 * a single diamond accent marking the equilibrium cell.
 */

export interface BrandPalette {
  paper: string;
  ink: string;
  accent: string;
  accentSoft: string;
}

export const PALETTES = {
  paper: { paper: "#e6e3da", ink: "#08090b", accent: "#4a6a84", accentSoft: "#94bcd8" },
  night: { paper: "#0d1013", ink: "#e6e3da", accent: "#94bcd8", accentSoft: "#4a6a84" },
  /** Pure black on white, for the print edition. */
  mono: { paper: "#ffffff", ink: "#000000", accent: "#000000", accentSoft: "#000000" },
} satisfies Record<string, BrandPalette>;

export type PaletteName = keyof typeof PALETTES;

/** The mark: a 2x2 payoff matrix with a circle, a cross and the equilibrium diamond. 96x96 box. */
export function markShapes(p: BrandPalette, stroke = 5): string {
  const s = `fill="none" stroke="${p.ink}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"`;
  return [
    `<rect x="12" y="12" width="72" height="72" ${s}/>`,
    `<path d="M48 12V84M12 48H84" ${s}/>`,
    `<circle cx="66" cy="30" r="9.5" ${s}/>`,
    `<path d="M22 58L38 74M38 58L22 74" ${s}/>`,
    `<path d="M66 54.5L77.5 66L66 77.5L54.5 66Z" fill="${p.accent}" stroke="${p.accent}" stroke-width="${stroke * 0.5}" stroke-linejoin="round"/>`,
  ].join("");
}

export function logoSvg(name: PaletteName = "paper", opts: { size?: number; transparent?: boolean } = {}): string {
  const p = PALETTES[name];
  const size = opts.size ?? 96;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="${size}" height="${size}" role="img" aria-label="نظریه بازی‌ها">${markShapes(p)}</svg>`;
}

/** Full-bleed square app icon (iOS applies its own rounded mask, so no corners are drawn). */
export function appIconSvg(name: PaletteName = "paper", opts: { padding?: number } = {}): string {
  const p = PALETTES[name];
  const pad = opts.padding ?? 0.17; // share of the canvas kept empty around the mark
  const scale = (1 - pad * 2) * (1024 / 96);
  const off = pad * 1024;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
<rect width="1024" height="1024" fill="${p.paper}"/>
<g transform="translate(${off} ${off}) scale(${(scale).toFixed(4)})">${markShapes(p, 5.2)}</g>
</svg>`;
}

/** Browser-tab favicon; adapts to the OS colour scheme. */
export function faviconSvg(): string {
  const l = PALETTES.paper, d = PALETTES.night;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><style>.i{stroke:${l.ink};fill:none}.a{fill:${l.accent};stroke:${l.accent}}@media (prefers-color-scheme:dark){.i{stroke:${d.ink}}.a{fill:${d.accent};stroke:${d.accent}}}</style>
<g class="i" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><rect x="12" y="12" width="72" height="72"/><path d="M48 12V84M12 48H84"/><circle cx="66" cy="30" r="9.5"/><path d="M22 58L38 74M38 58L22 74"/></g>
<path class="a" stroke-width="3" stroke-linejoin="round" d="M66 54.5L77.5 66L66 77.5L54.5 66Z"/></svg>`;
}

export interface CoverOptions {
  palette?: PaletteName;
  titleFa?: string;
  titleEn?: string;
  tagline?: string;
  imprint?: string;
}

/**
 * The cover: a 1200x1800 poster. An oversized payoff matrix bleeds off a lattice of dots; halos
 * radiate from the empty cell; the equilibrium diamond is the only colour on the page.
 */
export function coverSvg(o: CoverOptions = {}): string {
  const p = PALETTES[o.palette ?? "paper"];
  const fa = o.titleFa ?? "نظریه بازی‌ها";
  const en = o.titleEn ?? "Game Theory";
  const tag = o.tagline ?? "هر مبحث، چهار صفحه";
  const imp = o.imprint ?? "Atelier Aura";
  const ink = p.ink;
  const X0 = 250, Y0 = 215, S = 780, C = S / 2; // matrix box
  const cx = (i: number) => X0 + C * i + C / 2;
  const cy = (j: number) => Y0 + C * j + C / 2;
  const halos = [90, 170, 260, 360, 470, 590, 720, 860]
    .map((r, i) => `<circle cx="${cx(0)}" cy="${cy(0)}" r="${r}" fill="none" stroke="${ink}" stroke-width="2" opacity="${(0.55 - i * 0.055).toFixed(3)}"/>`)
    .join("");
  const stroke = `fill="none" stroke="${ink}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"`;
  const dia = (x: number, y: number, r: number) => `M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1800" width="1200" height="1800" font-family="Vazirmatn, system-ui, sans-serif">
<defs>
<pattern id="gt-dots" width="60" height="60" patternUnits="userSpaceOnUse"><circle cx="30" cy="30" r="2" fill="${ink}" opacity="0.28"/></pattern>
<radialGradient id="gt-fade" cx="50%" cy="34%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<mask id="gt-mask"><rect width="1200" height="1800" fill="url(#gt-fade)"/></mask>
<clipPath id="gt-clip"><rect width="1200" height="1800"/></clipPath>
</defs>
<rect width="1200" height="1800" fill="${p.paper}"/>
<g clip-path="url(#gt-clip)">
<rect width="1200" height="1800" fill="url(#gt-dots)" mask="url(#gt-mask)"/>
${halos}
</g>
<rect x="${X0}" y="${Y0}" width="${S}" height="${S}" ${stroke}/>
<path d="M${X0 + C} ${Y0}V${Y0 + S}M${X0} ${Y0 + C}H${X0 + S}" ${stroke}/>
<circle cx="${cx(1)}" cy="${cy(0)}" r="118" ${stroke}/>
<path d="M${cx(0) - 98} ${cy(1) - 98}L${cx(0) + 98} ${cy(1) + 98}M${cx(0) + 98} ${cy(1) - 98}L${cx(0) - 98} ${cy(1) + 98}" ${stroke}/>
<path d="${dia(cx(1), cy(1), 150)}" fill="${p.accent}" stroke="${p.accent}" stroke-width="9" stroke-linejoin="round"/>
<path d="M60 94V60H94M1140 94V60H1106M60 1706V1740H94M1140 1706V1740H1106" fill="none" stroke="${ink}" stroke-width="4"/>
<g fill="${ink}" font-size="30" font-weight="500" letter-spacing="6">
<text x="250" y="150" direction="ltr">${imp.toUpperCase()}</text>
<text x="1030" y="150" text-anchor="start" direction="rtl" letter-spacing="0" font-size="34">ویراست ۱</text>
</g>
${fa.split(" ").map((w, i) => `<text x="1030" y="${1290 + i * 205}" text-anchor="start" direction="rtl" font-size="214" font-weight="800" fill="${ink}">${w}</text>`).join("")}
<text x="1030" y="1622" text-anchor="end" direction="ltr" font-size="40" font-weight="500" letter-spacing="22" fill="${p.accent}">${en.toUpperCase()}</text>
<rect x="958" y="1662" width="72" height="4" fill="${ink}"/>
<text x="1030" y="1716" text-anchor="start" direction="rtl" font-size="40" font-weight="400" fill="${ink}">${tag}</text>
</svg>`;
}
