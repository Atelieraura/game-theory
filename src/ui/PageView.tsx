import { memo, useLayoutEffect, useRef, type CSSProperties } from "react";
import type { BookPage } from "../domain/BookPage";
import type { Book } from "../domain/Book";
import { FaText } from "../lib/numerals";
import type { PageBox } from "../reader/geometry";
import { NodeView } from "./NodeView";
import { LogoMark } from "./Brand";

export type Role = "prev" | "current" | "next";

interface Props {
  book: Book;
  page: BookPage;
  box: PageBox;
  textScale: number;
  role: Role;
}

/** key → fitted text scale. Pages shrink their own type just enough to never clip. */
const fitCache = new Map<string, number>();

function Header({ right }: { right: string }) {
  return (
    <div className="hd">
      <span className="series">نظریه بازی‌ها</span>
      <span className="no">{right}</span>
    </div>
  );
}

function Footer({ n, of, label }: { n: number; of: number; label: string }) {
  return (
    <div className="ft">
      <span className="count">{FaText.digits(n)} از {FaText.digits(of)}</span>
      <span className="ticks">{Array.from({ length: of }, (_, i) => <i key={i} className={i === n - 1 ? "on" : ""} />)}</span>
      <span className="en">{label}</span>
    </div>
  );
}

function TitleBody({ book }: { book: Book }) {
  const m = book.meta;
  const tips = [
    "برای ورق زدن، صفحه را بکشید یا لبه‌ی چپ را لمس کنید.",
    "برای فهرست، تنظیمات و نشانک، یک بار وسط صفحه را لمس کنید.",
    "هر مبحث چهار صفحه دارد: معرفی، قاعده، بهترین و بدترین حرکت، مثالی از زندگی.",
  ];
  return (
    <div className="main frontmatter">
      <LogoMark size="calc(110 * var(--u))" />
      <h1 className="fm-title">{m.titleFa}</h1>
      <div className="fm-en">{m.titleEn}</div>
      <div className="fm-rule" />
      <p className="fm-lead">{m.descriptionFa}</p>
      <ol className="fm-tips">
        {tips.map((t, i) => <li key={i}><b>{FaText.digits(i + 1)}</b><span>{t}</span></li>)}
      </ol>
      <div className="fm-imprint"><span>{m.author}</span><span>ویراست {FaText.digits(1)}</span></div>
    </div>
  );
}

function PartBody({ book, page }: { book: Book; page: BookPage }) {
  const part = page.part;
  return (
    <div className="main frontmatter part">
      <div className="part-no">{FaText.digits(part.index + 1)}</div>
      <h2 className="part-title">{part.titleFa}</h2>
      <div className="fm-en">{part.titleEn}</div>
      <div className="fm-rule" />
      <ul className="part-list">
        {part.topics.map((t) => (
          <li key={t.id}><b>{t.label}</b><span>{t.titleFa}</span></li>
        ))}
      </ul>
      <div className="part-count">{FaText.digits(part.topics.length)} مبحث · بخش {FaText.digits(part.index + 1)} از {FaText.digits(book.parts.length)}</div>
    </div>
  );
}

export const PageView = memo(function PageView({ book, page, box, textScale, role }: Props) {
  const root = useRef<HTMLElement>(null);
  const cacheKey = `${page.key}|${Math.round(box.width)}x${Math.round(box.height)}|${textScale}`;

  // Fit: shrink the page's type until the content no longer overflows its frame.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const main = el.querySelector<HTMLElement>(".main");
    if (!main) return;
    let fs = fitCache.get(cacheKey);
    if (fs === undefined) {
      fs = textScale;
      el.style.setProperty("--fs", String(fs));
      for (let i = 0; i < 14 && main.scrollHeight > main.clientHeight + 1 && fs > 0.6; i++) {
        fs = Math.round((fs - 0.04) * 100) / 100;
        el.style.setProperty("--fs", String(fs));
      }
      fitCache.set(cacheKey, fs);
    }
    el.style.setProperty("--fs", String(fs));
  }, [cacheKey, textScale]);

  const style = { width: box.width, height: box.height, "--u": `${box.u}px`, "--fs": fitCache.get(cacheKey) ?? textScale } as CSSProperties;
  const topic = page.topic;
  const bodyCover = page.kind === "topic" && page.isCover;

  return (
    <article ref={root} className={`pg${bodyCover ? " is-cover" : ""}`} data-role={role} data-key={page.key} aria-hidden={role !== "current"} style={style}>
      <i className="tick tl" /><i className="tick tr" /><i className="tick bl" /><i className="tick br" />
      <div className="pg-in">
        <div className={`safe${bodyCover ? " cover" : ""}`}>
          {page.kind === "title" && (<><Header right="Game Theory" /><TitleBody book={book} /><div className="ft"><span className="count">{FaText.digits(book.meta.version)}</span><span /><span className="en">{book.meta.author}</span></div></>)}
          {page.kind === "part" && (<><Header right={`Part ${page.part.index + 1}`} /><PartBody book={book} page={page} /><div className="ft"><span className="count">{page.part.titleFa}</span><span /><span className="en">{page.part.titleEn}</span></div></>)}
          {topic && page.data && (
            <>
              <Header right={`Game Theory / ${topic.number}${topic.suffix}`} />
              <NodeView node={page.data.main} />
              <Footer n={page.topicPage + 1} of={topic.pageCount} label={topic.titleEn} />
            </>
          )}
        </div>
      </div>
    </article>
  );
});

