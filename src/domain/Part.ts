import type { PartData } from "./types";
import type { Topic } from "./Topic";

/** A group of topics (a "section" of the book) defined by a topic-number range. */
export class Part {
  readonly topics: Topic[] = [];
  constructor(private readonly data: PartData, readonly index: number) {}
  get id() { return this.data.id; }
  get titleFa() { return this.data.titleFa; }
  get titleEn() { return this.data.titleEn; }
  covers(topicNumber: number) { return topicNumber >= this.data.from && topicNumber <= this.data.to; }
}
