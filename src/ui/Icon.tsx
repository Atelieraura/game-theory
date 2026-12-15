import type { SVGProps } from "react";

/** One coherent icon set: 24px grid, 1.75 stroke, round caps — the same line language as the page art. */
const PATHS = {
  back: "M9 5l7 7-7 7",
  close: "M6 6l12 12M18 6L6 18",
  contents: "M5 7h14M5 12h14M5 17h9",
  text: "M4 18l5-12 5 12M5.8 14h6.4M16 18l2.7-6.5L21.4 18M16.9 16h3.6",
  bookmark: "M7 4h10v16l-5-4-5 4z",
  search: "M11 5a6 6 0 100 12 6 6 0 000-12zM16 16l4 4",
  download: "M12 4v11m0 0l-4-4m4 4l4-4M5 19h14",
  check: "M5 12.5l4.5 4.5L19 7.5",
  arrow: "M19 12H5m0 0l6-6m-6 6l6 6",
  chevron: "M15 5l-7 7 7 7",
  book: "M5 5.5C7.5 4.5 10 4.8 12 6.5c2-1.7 4.5-2 7-1V18c-2.5-1-5-.7-7 1-2-1.7-4.5-2-7-1z M12 6.5V19",
  github: "M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 00-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0020 4.77 5.07 5.07 0 0019.91 1S18.73.65 16 2.48a13.38 13.38 0 00-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 005 4.77a5.44 5.44 0 00-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 009 18.13V22",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22, filled = false, ...rest }: { name: IconName; size?: number; filled?: boolean } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...rest}>
      <path d={PATHS[name]} />
    </svg>
  );
}
