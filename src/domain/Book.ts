import { Part } from "./Part";
import { Topic } from "./Topic";
import { BookPage } from "./BookPage";
import type { BookData, TopicData } from "./types";

/** Aggregate root: parts → topics → pages, with lookup helpers. Immutable after construction. */
export class Book {
  readonly parts: readonly Part[];
  readonly topics: readonly Topic[];
  readonly pages: readonly BookPage[];
  private readonly byKey = new Map<string, BookPage>();
  private readonly bySlug = new Map<string, Topic>();

  constructor(readonly meta: BookData, topicData: TopicData[]) {
    const topics = topicData.map((d) => new Topic(d)).sort((a, b) => a.sortKey - b.sortKey);
    const dup = topics.find((t, i) => topics.findIndex((u) => u.id === t.id) !== i);
    if (dup) throw new Error(`Duplicate topic slug: ${dup.id}`);
    const parts = meta.parts.map((p, i) => new Part(p, i));
    for (const t of topics) {
      const part = parts.find((p) => p.covers(t.number));
      if (!part) throw new Error(`Topic ${t.id} (#${t.number}) is outside every part range`);
      part.topics.push(t);
      this.bySlug.set(t.id, t);
    }
    this.topics = topics;
    this.parts = parts.filter((p) => p.topics.length > 0);

    const pages: BookPage[] = [];
    const push = (build: (i: number) => BookPage) => { const p = build(pages.length); pages.push(p); this.byKey.set(p.key, p); };
    push((i) => new BookPage(i, "title", this.parts[0]));
    for (const part of this.parts) {
      push((i) => new BookPage(i, "part", part));
      for (const topic of part.topics) topic.pages.forEach((data, n) => push((i) => new BookPage(i, "topic", part, topic, n, data)));
    }
    this.pages = pages;
  }

  get title() { return this.meta.titleFa; }
  get pageCount() { return this.pages.length; }
  topic(slug: string) { return this.bySlug.get(slug); }
  page(key: string) { return this.byKey.get(key); }
  pageAt(i: number) { return this.pages[Math.max(0, Math.min(this.pages.length - 1, i))]; }
  firstPageOf(topic: Topic) { return this.byKey.get(`${topic.id}:0`)!; }
  partOf(topic: Topic) { return this.parts.find((p) => p.topics.includes(topic))!; }
  /** The first reading page (skips the title leaf only when asked). */
  get startPage() { return this.pages[1] ?? this.pages[0]; }
}
