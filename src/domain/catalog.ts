import bookData from "virtual:catalog/book";
import topicData from "virtual:catalog/topics";
import { Book } from "./Book";
import type { BookData, TopicData } from "./types";

/**
 * Composition root for content. `virtual:catalog/*` modules are produced by scripts/build.ts, which
 * globs content/topics/*.json — dropping a new JSON file there is all it takes to add a topic.
 */
export const book: Book = new Book(bookData as BookData, topicData as TopicData[]);
