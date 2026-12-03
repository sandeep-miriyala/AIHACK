"use client";
// Every yuktai icon, searchable; a click copies the React tag (e.g. <SpeakerIcon />).
// TanStack Virtual draws only the rows you can see, so the whole set scrolls
// smoothly in one box, even on a phone. Styles: lp-icons* in Styles/globals.css.
import { useEffect, useMemo, useRef, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { ICON_PATHS, type IconName } from "@yuktishaalaa/yuktai/icons";
import { SearchIcon } from "@yuktishaalaa/yuktai/icons";
import YIcon from "./YIcon";

const NAMES = Object.keys(ICON_PATHS).sort() as IconName[];
const component = (n: string) => `${n[0].toUpperCase()}${n.slice(1)}Icon`;
const CELL = 112; // min cell width, px
const ROW = 96; // row height, px

export default function IconWall() {
  const [q, setQ] = useState("");
  const [copied, setCopied] = useState("");
  const [cols, setCols] = useState(6);
  const box = useRef<HTMLDivElement>(null);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? NAMES.filter((n) => n.toLowerCase().includes(s)) : NAMES;
  }, [q]);

  // columns follow the box width
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setCols(Math.max(2, Math.floor(e.contentRect.width / CELL))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const rows = Math.ceil(list.length / cols);
  const virt = useVirtualizer({ count: rows, getScrollElement: () => box.current, estimateSize: () => ROW, overscan: 4 });

  const copy = async (n: IconName) => {
    const tag = `<${component(n)} />`;
    try {
      await navigator.clipboard.writeText(tag);
      setCopied(tag);
    } catch {
      setCopied("");
    }
  };

  return (
    <div className="lp-icons">
      <div className="lp-tools__bar">
        <label className="lp-tools__search">
          <SearchIcon size={18} aria-hidden="true" />
          <span className="sr-only">Search icons</span>
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              box.current?.scrollTo({ top: 0 });
            }}
            placeholder={`Search ${NAMES.length} icons: mic, book, temple…`}
          />
        </label>
        <p className="lp-icons__copied" role="status" aria-live="polite">
          {copied ? `Copied ${copied}` : `${list.length} icons · click one to copy its React tag`}
        </p>
      </div>

      <div ref={box} className="lp-icons__scroll" tabIndex={0} aria-label="Icons">
        <div className="lp-icons__space" style={{ height: virt.getTotalSize() }}>
          {virt.getVirtualItems().map((r) => (
            <ul
              key={r.key}
              className="lp-icons__row"
              style={{ transform: `translateY(${r.start}px)`, gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
            >
              {list.slice(r.index * cols, r.index * cols + cols).map((n) => (
                <li key={n}>
                  <button type="button" onClick={() => copy(n)} title={`Copy <${component(n)} />`}>
                    <YIcon name={n} size={24} />
                    <span>{n}</span>
                  </button>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
