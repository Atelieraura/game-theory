const FA = "۰۱۲۳۴۵۶۷۸۹";

/** Persian numerals and Persian-aware text helpers. */
export class FaText {
  static digits(value: number | string): string {
    return String(value).replace(/\d/g, (d) => FA[Number(d)]);
  }

  /** "11A" → "۱۱ الف" */
  static topicLabel(number: number, suffix: string): string {
    const letter = suffix === "A" ? " الف" : suffix === "B" ? " ب" : suffix === "C" ? " پ" : suffix ? " " + suffix : "";
    return FaText.digits(String(number)) + letter;
  }

  /** Normalises Arabic letterforms, digits and ZWNJ so Persian search is forgiving. */
  static normalize(s: string): string {
    return s
      .replace(/[يى]/g, "ی")
      .replace(/ك/g, "ک")
      .replace(/[‌‏‎ ]/g, " ")
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0))
      .replace(/[ً-ٟ]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  static bytes(n: number): string {
    return n >= 1e6 ? `${FaText.digits((n / 1e6).toFixed(1).replace(".", "٫"))} مگابایت` : `${FaText.digits(Math.round(n / 1e3))} کیلوبایت`;
  }
}
