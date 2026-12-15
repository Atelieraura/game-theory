import { coverSvg, markShapes, PALETTES } from "../design/brand";
import { book } from "../domain/catalog";

/** The logo mark, drawn with live theme tokens (CSS variables) instead of fixed colours. */
export function LogoMark({ size = 28, className }: { size?: number | string; className?: string }) {
  const p = PALETTES.paper;
  const svg = markShapes(p).replaceAll(p.ink, "var(--fg)").replaceAll(p.accent, "var(--accent)");
  return (
    <svg className={className} viewBox="0 0 96 96" style={{ width: size, height: size, display: "block", flex: "none" }} role="img" aria-label="نشان نظریه بازی‌ها" dangerouslySetInnerHTML={{ __html: svg }} />
  );
}

let coverMarkup: string | null = null;
function markup(): string {
  // The cover is always the paper edition: it is an object, not a surface, so it ignores the reading theme.
  coverMarkup ??= coverSvg({ palette: "paper", titleFa: book.meta.titleFa, titleEn: book.meta.titleEn, tagline: book.meta.subtitleFa, imprint: book.meta.author })
    .replace(' width="1200" height="1800"', "")
    .replaceAll("gt-", "cv-");
  return coverMarkup;
}

export function BookCover({ className }: { className?: string }) {
  return <div className={className} role="img" aria-label={`جلد کتاب «${book.title}»`} dangerouslySetInnerHTML={{ __html: markup() }} />;
}
