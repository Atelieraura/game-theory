import type { Part } from "./Part";
import type { Topic } from "./Topic";
import type { PageData } from "./types";

export type PageKind = "title" | "part" | "topic";

/**
 * A single leaf of the book. Identified by a stable string `key` so reading progress and
 * bookmarks survive new topics being inserted ("title", "part:begin", "prisoners-dilemma:2").
 */
export class BookPage {
  constructor(
    readonly index: number,
    readonly kind: PageKind,
    readonly part: Part,
    readonly topic?: Topic,
    readonly topicPage = 0,
    readonly data?: PageData,
  ) {}

  get key(): string {
    if (this.kind === "title") return "title";
    if (this.kind === "part") return `part:${this.part.id}`;
    return `${this.topic!.id}:${this.topicPage}`;
  }
  get isCover() { return this.kind === "topic" && this.topicPage === 0; }
}
