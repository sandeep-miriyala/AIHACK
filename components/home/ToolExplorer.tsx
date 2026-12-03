"use client";
// "Find a tool": every tool, searchable, filtered by group and sorted.
// TanStack Table does the work (headless: global filter, column filter,
// sorting, row model); the look is ours, as cards. Styles: lp-tools* in
// Styles/globals.css ("LANDING").
import { useMemo, useState } from "react";
import Link from "next/link";
import {
  createColumnHelper,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnFiltersState,
  type FilterFn,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowRightIcon, SearchIcon } from "@yuktishaalaa/yuktai/icons";
import { GROUP_ORDER, TOOLS, type Tool } from "@/lib/home/tools";
import YIcon from "./YIcon";

const col = createColumnHelper<Tool>();

// Every word typed must appear somewhere in the tool's text
const allWords: FilterFn<Tool> = (row, _id, value: string) => {
  const hay = `${row.original.title} ${row.original.tagline} ${row.original.summary} ${row.original.tags.join(" ")} ${row.original.group}`.toLowerCase();
  return value.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
};

const columns = [
  col.accessor("title", { id: "title", sortingFn: "alphanumeric" }),
  col.accessor("group", {
    id: "group",
    filterFn: "equalsString",
    sortingFn: (a, b) => GROUP_ORDER.indexOf(a.original.group as never) - GROUP_ORDER.indexOf(b.original.group as never),
  }),
];

const GROUPS = ["All", ...GROUP_ORDER] as const;

export default function ToolExplorer() {
  const [globalFilter, setGlobalFilter] = useState("");
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [sorting, setSorting] = useState<SortingState>([{ id: "group", desc: false }]);

  const table = useReactTable({
    data: TOOLS,
    columns,
    state: { globalFilter, columnFilters, sorting },
    onGlobalFilterChange: setGlobalFilter,
    onColumnFiltersChange: setColumnFilters,
    onSortingChange: setSorting,
    globalFilterFn: allWords,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const group = (columnFilters.find((f) => f.id === "group")?.value as string) ?? "All";
  const counts = useMemo(() => {
    const m = new Map<string, number>([["All", TOOLS.length]]);
    for (const t of TOOLS) m.set(t.group, (m.get(t.group) ?? 0) + 1);
    return m;
  }, []);
  const rows = table.getRowModel().rows;
  const sortId = sorting[0]?.id ?? "group";

  return (
    <div className="lp-tools">
      <div className="lp-tools__bar">
        <label className="lp-tools__search">
          <SearchIcon size={18} aria-hidden="true" />
          <span className="sr-only">Search tools</span>
          <input
            type="search"
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="Search: OCR, Telugu, PDF, voice…"
          />
        </label>
        <label className="lp-tools__sort">
          <span>Sort</span>
          <select value={sortId} onChange={(e) => setSorting([{ id: e.target.value, desc: false }])}>
            <option value="group">By section</option>
            <option value="title">A to Z</option>
          </select>
        </label>
      </div>

      <div className="lp-chips" role="group" aria-label="Section">
        {GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={group === g}
            onClick={() => setColumnFilters(g === "All" ? [] : [{ id: "group", value: g }])}
          >
            {g} <span className="lp-chips__n">{counts.get(g) ?? 0}</span>
          </button>
        ))}
      </div>

      <p className="lp-tools__count" role="status" aria-live="polite">
        {rows.length === TOOLS.length ? `All ${rows.length} tools` : `${rows.length} of ${TOOLS.length} tools`}
      </p>

      {rows.length === 0 ? (
        <p className="lp-tools__empty">No tool matches that. Try fewer words, or ask in Chat mode at the top.</p>
      ) : (
        <ul className="lp-tools__grid">
          {rows.map(({ original: t }) => (
            <li key={t.href}>
              <Link href={t.href} className={`lp-tool lp-tone--${t.tone}`}>
                <span className="lp-tool__top">
                  <span className="lp-tool__icon"><YIcon name={t.icon} /></span>
                  <span className="lp-tool__group">{t.group}</span>
                  {t.badge && <span className="lp-tool__badge">{t.badge}</span>}
                </span>
                <span className="lp-tool__title">{t.title}</span>
                <span className="lp-tool__tag">{t.tagline}</span>
                <span className="lp-tool__desc">{t.summary}</span>
                <span className="lp-tool__foot">
                  <span className="lp-tool__chips">{t.tags.map((x) => <span key={x}>{x}</span>)}</span>
                  <ArrowRightIcon size={18} aria-hidden="true" className="lp-tool__arrow" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
