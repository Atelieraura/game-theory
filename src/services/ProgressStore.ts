import { PersistentStore } from "../lib/PersistentStore";

export interface Progress {
  /** key of the last page being read */
  position: string | null;
  /** page keys the reader has landed on */
  visited: Record<string, 1>;
  bookmarks: string[];
}

/** Reading position, visited pages and bookmarks. Keys are BookPage.key (stable across edits). */
export class ProgressStore extends PersistentStore<Progress> {
  constructor() { super("gt:progress:v1", { position: null, visited: {}, bookmarks: [] }); }

  get position() { return this.state.position; }

  visit(key: string) {
    if (this.state.position === key && this.state.visited[key]) return;
    this.patch({ position: key, visited: this.state.visited[key] ? this.state.visited : { ...this.state.visited, [key]: 1 } });
  }
  isBookmarked(key: string) { return this.state.bookmarks.includes(key); }
  toggleBookmark(key: string) {
    const b = this.state.bookmarks;
    this.patch({ bookmarks: b.includes(key) ? b.filter((k) => k !== key) : [...b, key] });
  }
  visitedCount(prefix: string, pages: number) {
    let n = 0;
    for (let i = 0; i < pages; i++) if (this.state.visited[`${prefix}:${i}`]) n++;
    return n;
  }
  reset() { this.set({ position: null, visited: {}, bookmarks: [] }); }
}
