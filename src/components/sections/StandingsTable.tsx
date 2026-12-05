"use client";

import { useMemo, useState } from "react";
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

/** One row of filter chips (a radio group, so the active choice is announced). */
function ChipGroup({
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
  return (
    <div className="sm:flex sm:items-center sm:gap-2">
      <span className="mb-1.5 block w-[74px] shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-muted sm:mb-0">
        {label}
      </span>
      {/* One scrollable line on phones, wrapping on wider screens. */}
      <div
        role="radiogroup"
        aria-label={label}
        className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden"
      >
        {options.map((option) => {
          const active = option === value;
          const empty = !active && !counts[option];
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={empty}
              onClick={() => onChange(option)}
              className={`inline-flex min-h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-[12px] font-medium transition-colors duration-200 ${
                active
                  ? "border-transparent bg-gold text-accent-ink"
                  : empty
                    ? "cursor-not-allowed border-rule bg-transparent text-muted opacity-45"
                    : "border-rule-strong bg-card text-ink hover:border-accent"
              }`}
            >
              {option}
              <span
                className={`font-mono text-[10px] ${active ? "opacity-70" : "text-muted"}`}
              >
                {counts[option] ?? 0}
              </span>
            </button>
          );
        })}
      </div>
    </div>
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
  const span = years.length > 1 ? `${years[years.length - 1]}–${years[1]}` : "";

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper-2 px-5 py-3">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">
          All standings
        </p>
        <p className="font-mono text-[11px] text-muted" aria-live="polite">
          {filtered
            ? `${rows.length} of ${standings.length} contests`
            : `${standings.length} contests · ${span}`}
        </p>
      </div>

      <div className="space-y-2.5 border-b border-rule-strong px-5 py-4">
        <ChipGroup
          label="Year"
          options={years}
          value={year}
          onChange={setYear}
          counts={countFor("year", (a) => String(a.year))}
        />
        <ChipGroup
          label="Category"
          options={categories}
          value={category}
          onChange={setCategory}
          counts={countFor("category", (a) => a.category ?? "")}
        />
        <ChipGroup
          label="Format"
          options={[ALL, "Team", "Individual"]}
          value={format}
          onChange={setFormat}
          counts={countFor("format", formatOf)}
        />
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
            onClick={() => {
              setYear(ALL);
              setCategory(ALL);
              setFormat(ALL);
            }}
            className="hard-btn"
          >
            Clear filters
          </button>
        </div>
      )}
    </>
  );
}
