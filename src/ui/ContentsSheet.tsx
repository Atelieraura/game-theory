import { useState } from "react";
import type { Book } from "../domain/Book";
import { FaText } from "../lib/numerals";
import { useStore } from "../lib/Store";
import { progress } from "../app/services";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";

export function ContentsSheet({ book, currentIndex, onGo, onClose }: { book: Book; currentIndex: number; onGo(index: number): void; onClose(): void }) {
  const [tab, setTab] = useState<"toc" | "marks">("toc");
  const p = useStore(progress);
  const current = book.pageAt(currentIndex);
  const marks = p.bookmarks.map((k) => book.page(k)).filter((x) => !!x).sort((a, b) => a!.index - b!.index);

  return (
    <Sheet title="فهرست" onClose={onClose} tall>
      <div className="seg" role="tablist">
        <button role="tab" aria-selected={tab === "toc"} onClick={() => setTab("toc")}>مباحث</button>
        <button role="tab" aria-selected={tab === "marks"} onClick={() => setTab("marks")}>نشانک‌ها{marks.length ? ` (${FaText.digits(marks.length)})` : ""}</button>
      </div>
      {tab === "toc" ? (
        <nav className="toc" aria-label="فهرست مباحث">
          {book.parts.map((part) => (
            <section key={part.id}>
              <h3 className="toc-part"><span>{FaText.digits(part.index + 1)}</span>{part.titleFa}</h3>
              <ul>
                {part.topics.map((t) => {
                  const first = book.firstPageOf(t);
                  const active = current.topic === t;
                  return (
                    <li key={t.id}>
                      <button className={`toc-row${active ? " active" : ""}`} onClick={() => onGo(first.index)} aria-current={active ? "true" : undefined}>
                        <b>{t.label}</b>
                        <span className="t">{t.titleFa}</span>
                        <span className="pips small">{Array.from({ length: t.pageCount }, (_, i) => <i key={i} className={p.visited[`${t.id}:${i}`] ? "on" : ""} />)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </nav>
      ) : marks.length === 0 ? (
        <p className="empty"><Icon name="bookmark" size={28} /><br />هنوز نشانکی نگذاشته‌اید.<br />در حالت خواندن، آیکن نشانک بالای صفحه را لمس کنید.</p>
      ) : (
        <ul className="marks">
          {marks.map((pg) => (
            <li key={pg!.key}>
              <button className="toc-row" onClick={() => onGo(pg!.index)}>
                <b>{FaText.digits(pg!.index + 1)}</b>
                <span className="t">{pg!.topic ? `${pg!.topic.titleFa} · صفحه ${FaText.digits(pg!.topicPage + 1)}` : pg!.kind === "part" ? pg!.part.titleFa : book.title}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}
