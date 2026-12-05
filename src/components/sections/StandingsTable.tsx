"use client";

import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { ordinal, topPercent, type Award } from "@/lib/content";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const ALL = "All";

function rankLabel(rank: Award["rank"]) {
  if (typeof rank === "number") return ordinal(rank);
  return rank ?? "—";
}

function fieldLabel(award: Award) {
  if (!award.field) return award.category === "Intra-university" ? "RUET" : "—";
  const unit = award.team === "Individual" ? "coders" : "teams";
  return `${award.field.toLocaleString("en-US")}${award.fieldExact ? "" : "+"} ${unit}`;
}

function when(award: Award) {
  return award.month
    ? `${MONTHS[award.month - 1]} ${award.year}`
    : String(award.year ?? "");
}

function CategoryTag({ category }: { category?: string }) {
  if (!category) return null;
  const tone =
    category === "ICPC"
      ? "border-line bg-accent text-accent-ink"
      : category === "National IUPC"
        ? "border-line bg-ink text-paper"
        : "border-rule-strong bg-card text-muted";
  return (
    <span
      className={`whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] ${tone}`}
    >
      {category}
    </span>
  );
}

/** A compact native dropdown; options that would return nothing are disabled. */
function FilterSelect({
  label,
  options,
  value,
  onChange,
  counts,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  counts: Record<string, number>;
}) {
  const active = value !== ALL;
  return (
    <label className="relative block min-w-0">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`h-9 w-full min-w-0 cursor-pointer appearance-none truncate rounded-full border bg-card pl-3 pr-7 text-[12px] sm:pl-3.5 sm:pr-8 sm:text-[12.5px] font-medium text-ink outline-none transition-colors focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/40 sm:w-auto ${
          active ? "border-accent" : "border-rule-strong hover:border-accent"
        }`}
      >
        {options.map((option) => (
          <option key={option} value={option} disabled={option !== value && !counts[option]}>
            {option === ALL ? label : `${option} (${counts[option] ?? 0})`}
          </option>
        ))}
      </select>
      <ChevronDown size={14} aria-hidden className="pointer-events-none absolute right-2.5 top-1/2 sm:right-3 -translate-y-1/2 text-muted" />
    </label>
  );
}

/** Full contest standings with year / category / format filters. */
export function StandingsTable({ standings }: { standings: Award[] }) {
  const [year, setYear] = useState(ALL);
  const [category, setCategory] = useState(ALL);
  const [format, setFormat] = useState(ALL);

  const formatOf = (award: Award) =>
    award.team === "Individual" ? "Individual" : "Team";

  const years = useMemo(
    () => [
      ALL,
      ...Array.from(new Set(standings.map((a) => String(a.year ?? ""))))
        .filter(Boolean)
        .sort((a, b) => +b - +a),
    ],
    [standings],
  );
  const categories = useMemo(() => {
    const tally = new Map<string, number>();
    standings.forEach(
      (a) =>
        a.category && tally.set(a.category, (tally.get(a.category) ?? 0) + 1),
    );
    return [
      ALL,
      ...[...tally.entries()].sort((a, b) => b[1] - a[1]).map(([name]) => name),
    ];
  }, [standings]);

  const matches = (a: Award, skip?: "year" | "category" | "format") =>
    (skip === "year" || year === ALL || String(a.year) === year) &&
    (skip === "category" || category === ALL || a.category === category) &&
    (skip === "format" || format === ALL || formatOf(a) === format);

  // Each chip shows how many rows it would give, given the other active filters.
  const countFor = (
    skip: "year" | "category" | "format",
    key: (a: Award) => string,
  ) => {
    const pool = standings.filter((a) => matches(a, skip));
    const counts: Record<string, number> = { [ALL]: pool.length };
    pool.forEach((a) => (counts[key(a)] = (counts[key(a)] ?? 0) + 1));
    return counts;
  };

  const rows = standings.filter((a) => matches(a));
  const filtered = year !== ALL || category !== ALL || format !== ALL;
  const clear = () => {
    setYear(ALL);
    setCategory(ALL);
    setFormat(ALL);
  };
  const span = years.length > 1 ? `${years[years.length - 1]}–${years[1]}` : "";

  return (
    <>
      {/* Heading, count and filters on one line (filters drop to their own row on phones). */}
      <div className="flex flex-col gap-3 border-b border-line bg-paper-2 px-5 py-3 md:flex-row md:items-center md:justify-between">
        <p className="flex items-baseline gap-3 whitespace-nowrap">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">All standings</span>
          <span className="font-mono text-[11px] text-muted" aria-live="polite">
            {filtered ? `${rows.length} of ${standings.length}` : `${standings.length} contests · ${span}`}
          </span>
          {filtered ? (
            <button
              type="button"
              onClick={clear}
              className="font-mono text-[11px] font-semibold text-gold underline decoration-accent/50 underline-offset-4 hover:decoration-accent"
            >
              Clear
            </button>
          ) : null}
        </p>
        <div className="grid grid-cols-[0.78fr_1.2fr_1fr] gap-2 sm:flex sm:items-center">
          <FilterSelect label="Year" options={years} value={year} onChange={setYear} counts={countFor("year", (a) => String(a.year))} />
          <FilterSelect
            label="Category"
            options={categories}
            value={category}
            onChange={setCategory}
            counts={countFor("category", (a) => a.category ?? "")}
          />
          <FilterSelect
            label="Format"
            options={[ALL, "Team", "Individual"]}
            value={format}
            onChange={setFormat}
            counts={countFor("format", formatOf)}
          />
        </div>
      </div>

      <div className="hidden grid-cols-[84px_minmax(0,1fr)_88px_120px_170px_88px] gap-4 border-b border-rule-strong px-5 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted md:grid">
        <span>Date</span>
        <span>Contest</span>
        <span>Rank</span>
        <span>Field</span>
        <span>Team</span>
        <span className="text-right">Percentile</span>
      </div>

      {rows.length ? (
        <ol>
          {rows.map((award) => {
            const top = topPercent(award.rank, award.field);
            const link = award.links?.find((l) => l.url)?.url;
            return (
              <li
                key={award.title}
                className="grid grid-cols-[72px_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-b border-rule-strong px-5 py-3 last:border-b-0 hover:bg-paper-2 md:grid-cols-[84px_minmax(0,1fr)_88px_120px_170px_88px]"
              >
                <span className="font-mono text-[13px] text-muted">
                  {when(award)}
                </span>
                <span className="flex min-w-0 flex-wrap items-center gap-2">
                  {link ? (
                    <a
                      href={link}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[15px] font-semibold text-ink underline md:truncate decoration-accent/50 decoration-2 underline-offset-4 hover:decoration-accent"
                    >
                      {award.contest}
                    </a>
                  ) : (
                    <span className="text-[15px] font-semibold text-ink md:truncate">
                      {award.contest}
                    </span>
                  )}
                  <CategoryTag category={award.category} />
                </span>
                <span className="text-right text-[15px] font-black tracking-[-0.02em] text-ink md:text-left">
                  {rankLabel(award.rank)}
                </span>
                <span className="col-start-2 text-[13px] text-muted md:col-start-auto">
                  {fieldLabel(award)}
                </span>
                <span
                  className="col-start-2 truncate font-mono text-[12px] text-muted md:col-start-auto"
                  title={award.team}
                >
                  {award.team}
                </span>
                <span className="col-start-3 row-start-2 text-right md:col-start-auto md:row-start-auto">
                  {top ? (
                    <span className="font-mono text-[12px] font-semibold text-gold">
                      {top}
                    </span>
                  ) : (
                    <span className="text-muted">—</span>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="flex flex-col items-center gap-3 px-5 py-10 text-center">
          <p className="text-[14px] text-muted">
            No contests match these filters.
          </p>
          <button
            type="button"
            onClick={clear}
            className="hard-btn"
          >
            Clear filters
          </button>
        </div>
      )}
    </>
  );
}
