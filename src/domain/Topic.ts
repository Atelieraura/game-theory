import { FaText } from "../lib/numerals";
import type { PageData, TopicData } from "./types";

/** One theory / concept of the book: four art-directed pages. */
export class Topic {
  readonly pages: readonly PageData[];
  private readonly searchText: string;

  constructor(private readonly data: TopicData) {
    this.pages = data.pages;
    this.searchText = FaText.normalize([data.titleFa, data.titleEn, data.lead, data.examples.join(" "), FaText.topicLabel(data.number, data.suffix), String(data.number)].join(" "));
  }

  get id() { return this.data.slug; }
  get number() { return this.data.number; }
  get suffix() { return this.data.suffix; }
  get label() { return FaText.topicLabel(this.data.number, this.data.suffix); }
  get titleFa() { return this.data.titleFa; }
  get titleEn() { return this.data.titleEn; }
  get lead() { return this.data.lead; }
  get summary() { return this.data.summary; }
  get examples() { return this.data.examples; }
  get pageCount() { return this.pages.length; }
  /** Stable ordering key: 11 < 11A < 11B < 12 */
  get sortKey() { return this.data.number * 10 + (this.data.suffix ? this.data.suffix.charCodeAt(0) - 64 : 0); }

  matches(query: string): boolean {
    const q = FaText.normalize(query);
    return q === "" || this.searchText.includes(q);
  }
}
