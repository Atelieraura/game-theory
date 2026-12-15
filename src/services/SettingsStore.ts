import { PersistentStore } from "../lib/PersistentStore";

export type ThemeName = "paper" | "white" | "night";
export type TransitionId = "curl" | "slide";

export interface Settings {
  theme: ThemeName;
  /** multiplier applied to page type; 0.9 – 1.3 */
  textScale: number;
  transition: TransitionId;
}

export const TEXT_SCALE = { min: 0.9, max: 1.3, step: 0.05, default: 1.1 } as const;

const THEME_COLOR: Record<ThemeName, string> = { paper: "#e6e3da", white: "#fbfaf7", night: "#0d1013" };

export class SettingsStore extends PersistentStore<Settings> {
  constructor() {
    super("gt:settings:v1", {
      theme: matchMedia?.("(prefers-color-scheme: dark)").matches ? "night" : "paper",
      textScale: TEXT_SCALE.default,
      transition: matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "slide" : "curl",
    });
    this.apply(this.state);
  }

  setTheme(theme: ThemeName) { this.patch({ theme }); }
  setTextScale(v: number) { this.patch({ textScale: Math.min(TEXT_SCALE.max, Math.max(TEXT_SCALE.min, Math.round(v * 100) / 100)) }); }
  setTransition(transition: TransitionId) { this.patch({ transition }); }

  protected override onChange(next: Settings): void {
    super.onChange(next);
    this.apply(next);
  }

  private apply(s: Settings) {
    document.documentElement.dataset.theme = s.theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[s.theme]);
  }
}
