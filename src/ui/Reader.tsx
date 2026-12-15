import { useCallback, useEffect, useRef, useState } from "react";
import { book } from "../domain/catalog";
import { FaText } from "../lib/numerals";
import { useStore } from "../lib/Store";
import { progress, router, settings } from "../app/services";
import type { TapZone } from "../reader/PageTurner";
import { AppearanceSheet } from "./AppearanceSheet";
import { ContentsSheet } from "./ContentsSheet";
import { Icon } from "./Icon";
import { Pager, type PagerHandle } from "./Pager";

function resolveIndex(key: string | null | undefined): number {
  if (!key) return book.startPage.index;
  const hit = book.page(key) ?? book.page(`${key}:0`);
  return hit ? hit.index : book.startPage.index;
}

export function Reader({ initialKey }: { initialKey: string }) {
  const s = useStore(settings);
  const p = useStore(progress);
  const [index, setIndex] = useState(() => resolveIndex(initialKey));
  const [chrome, setChrome] = useState(false);
  const [sheet, setSheet] = useState<null | "contents" | "appearance">(null);
  const pager = useRef<PagerHandle>(null);
  const page = book.pageAt(index);
  const indexRef = useRef(index);
  indexRef.current = index;

  // persist position, keep the URL shareable, set the tab title
  useEffect(() => {
    progress.visit(page.key);
    router.replace({ name: "read", key: page.key });
    document.title = page.topic ? `${page.topic.titleFa} · ${book.title}` : book.title;
  }, [page]);
  useEffect(() => () => { document.title = book.title; }, []);

  // external navigation (browser back/forward onto another reading URL)
  useEffect(() => {
    const target = resolveIndex(initialKey);
    if (target !== indexRef.current) setIndex(target);
  }, [initialKey]);

  const goTo = useCallback((i: number) => { setIndex(i); setSheet(null); setChrome(false); }, []);

  const onTap = useCallback((zone: TapZone) => {
    if (zone === "next") pager.current?.turn("forward");
    else if (zone === "prev") pager.current?.turn("back");
    else setChrome((c) => !c);
  }, []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (sheet || e.target instanceof HTMLInputElement) return;
      if (e.key === "ArrowLeft" || e.key === "PageDown" || e.key === " ") { e.preventDefault(); pager.current?.turn("forward"); }
      else if (e.key === "ArrowRight" || e.key === "PageUp") { e.preventDefault(); pager.current?.turn("back"); }
      else if (e.key === "Home") setIndex(0);
      else if (e.key === "End") setIndex(book.pageCount - 1);
      else if (e.key === "Escape") setChrome(false);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [sheet]);

  const marked = p.bookmarks.includes(page.key);
  const heading = page.topic ? page.topic.titleFa : page.kind === "part" ? page.part.titleFa : book.title;
  const sub = page.topic ? page.part.titleFa : "نظریه بازی‌ها";

  return (
    <div className="reader" data-chrome={chrome}>
      <Pager ref={pager} book={book} index={index} textScale={s.textScale} transition={s.transition} onIndexChange={setIndex} onTap={onTap} />

      <header className="chrome top" aria-hidden={!chrome}>
        <button className="icon-btn" tabIndex={chrome ? 0 : -1} onClick={() => router.push({ name: "library" })} aria-label="کتابخانه"><Icon name="back" /></button>
        <div className="chrome-title"><b>{heading}</b><span>{sub}</span></div>
        <div className="chrome-actions">
          <button className="icon-btn" tabIndex={chrome ? 0 : -1} onClick={() => setSheet("contents")} aria-label="فهرست"><Icon name="contents" /></button>
          <button className="icon-btn" tabIndex={chrome ? 0 : -1} onClick={() => setSheet("appearance")} aria-label="نمایش"><Icon name="text" /></button>
          <button className="icon-btn" tabIndex={chrome ? 0 : -1} onClick={() => progress.toggleBookmark(page.key)} aria-label={marked ? "حذف نشانک" : "افزودن نشانک"} aria-pressed={marked}><Icon name="bookmark" filled={marked} /></button>
        </div>
      </header>

      <footer className="chrome bottom" aria-hidden={!chrome}>
        <input className="scrub" type="range" tabIndex={chrome ? 0 : -1} min={0} max={book.pageCount - 1} value={index} onChange={(e) => setIndex(Number(e.target.value))} aria-label="صفحه" aria-valuetext={`صفحه ${FaText.digits(index + 1)} از ${FaText.digits(book.pageCount)}`} />
        <div className="scrub-meta"><span>صفحه {FaText.digits(index + 1)} از {FaText.digits(book.pageCount)}</span><span>{page.topic?.titleEn ?? ""}</span></div>
      </footer>

      {sheet === "contents" && <ContentsSheet book={book} currentIndex={index} onGo={goTo} onClose={() => setSheet(null)} />}
      {sheet === "appearance" && <AppearanceSheet onClose={() => setSheet(null)} />}
    </div>
  );
}

