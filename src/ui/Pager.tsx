import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { Book } from "../domain/Book";
import { PageGeometry } from "../reader/geometry";
import { PageTurner, type TapZone, type TurnerHost } from "../reader/PageTurner";
import type { TurnDirection } from "../reader/PageTransition";
import type { TransitionId } from "../services/SettingsStore";
import { PageView } from "./PageView";

export interface PagerHandle { turn(dir: TurnDirection): void }

interface Props {
  book: Book;
  index: number;
  textScale: number;
  transition: TransitionId;
  onIndexChange(next: number): void;
  onTap(zone: TapZone): void;
}

/** Renders the previous / current / next pages and wires the PageTurner gesture engine to them. */
export const Pager = forwardRef<PagerHandle, Props>(function Pager(props, ref) {
  const { book, index, textScale } = props;
  const stage = useRef<HTMLDivElement>(null);
  const deck = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });
  const live = useRef(props);
  live.current = props;
  const sizeRef = useRef(size);
  sizeRef.current = size;

  useLayoutEffect(() => {
    const el = stage.current!;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const box = useMemo(() => PageGeometry.compute(size.w, size.h), [size.w, size.h]);
  const boxRef = useRef(box);
  boxRef.current = box;

  const turner = useMemo(() => {
    const host: TurnerHost = {
      deck: () => deck.current,
      slot: (role) => deck.current?.querySelector<HTMLElement>(`[data-role="${role}"]`) ?? null,
      size: () => ({ width: boxRef.current.width, height: boxRef.current.height }),
      transitionId: () => live.current.transition,
      canTurn: (dir) => {
        const i = live.current.index + (dir === "forward" ? 1 : -1);
        return i >= 0 && i < live.current.book.pageCount;
      },
      commit: (dir) => flushSync(() => live.current.onIndexChange(live.current.index + (dir === "forward" ? 1 : -1))),
      onTap: (zone) => live.current.onTap(zone),
    };
    return new PageTurner(host);
  }, []);

  useEffect(() => { turner.attach(stage.current!); return () => turner.detach(); }, [turner]);
  useImperativeHandle(ref, () => ({ turn: (d) => turner.turn(d) }), [turner]);

  const window3 = [index - 1, index, index + 1].filter((i) => i >= 0 && i < book.pageCount);

  return (
    <div ref={stage} className="pager" data-bleed={box.bleed}>
      <div ref={deck} className="deck" style={{ left: box.x, top: box.y, width: box.width, height: box.height }}>
        {window3.map((i) => (
          <PageView key={book.pages[i].key} book={book} page={book.pages[i]} box={box} textScale={textScale} role={i < index ? "prev" : i > index ? "next" : "current"} />
        ))}
      </div>
    </div>
  );
});
