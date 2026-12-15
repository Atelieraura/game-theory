import { FaText } from "../lib/numerals";
import { useStore } from "../lib/Store";
import { settings } from "../app/services";
import { TEXT_SCALE, type ThemeName, type TransitionId } from "../services/SettingsStore";
import { Sheet } from "./Sheet";

const THEMES: { id: ThemeName; label: string }[] = [
  { id: "paper", label: "کاغذی" },
  { id: "white", label: "سفید" },
  { id: "night", label: "شب" },
];
const TRANSITIONS: { id: TransitionId; label: string }[] = [
  { id: "curl", label: "ورق زدن" },
  { id: "slide", label: "لغزش" },
];

export function AppearanceSheet({ onClose }: { onClose(): void }) {
  const s = useStore(settings);
  return (
    <Sheet title="نمایش" onClose={onClose}>
      <div className="field">
        <div className="field-label">اندازه‌ی نوشته</div>
        <div className="size-row">
          <span style={{ fontSize: 15 }} aria-hidden="true">آ</span>
          <input type="range" min={TEXT_SCALE.min} max={TEXT_SCALE.max} step={TEXT_SCALE.step} value={s.textScale} onChange={(e) => settings.setTextScale(Number(e.target.value))} aria-label="اندازه‌ی نوشته" />
          <span style={{ fontSize: 24 }} aria-hidden="true">آ</span>
        </div>
        <div className="hint">{FaText.digits(Math.round(s.textScale * 100))}٪</div>
      </div>
      <div className="field">
        <div className="field-label">زمینه</div>
        <div className="swatches" role="radiogroup" aria-label="زمینه">
          {THEMES.map((t) => (
            <button key={t.id} role="radio" aria-checked={s.theme === t.id} className={`swatch ${t.id}`} onClick={() => settings.setTheme(t.id)}>
              <span className="chip" aria-hidden="true">آب</span>
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        <div className="field-label">جابه‌جایی صفحه</div>
        <div className="seg" role="radiogroup" aria-label="جابه‌جایی صفحه">
          {TRANSITIONS.map((t) => (
            <button key={t.id} role="radio" aria-checked={s.transition === t.id} onClick={() => settings.setTransition(t.id)}>{t.label}</button>
          ))}
        </div>
      </div>
    </Sheet>
  );
}
