"use client";

import Link from "next/link";
import { useState } from "react";
import { addDays, breakdown, counterText, daysBetween, formatDate, formatLong, parseDate, toISODate, today, weekdaysBetween } from "@/lib/dates";
import type { Unit } from "@/lib/types";
import { useMounted } from "@/lib/useMounted";
import { Section, SwitchRow, UnitChips, buttonClass, inputClass } from "@/components/Controls";
import { IconPlus, IconSwap } from "@/components/Icons";

export default function CalculatorPage() {
  const [start, setStart] = useState(() => toISODate(today()));
  const [end, setEnd] = useState(() => toISODate(addDays(today(), 30)));
  const [units, setUnits] = useState<Unit[]>(["days"]);
  const [inclusive, setInclusive] = useState(false);
  const mounted = useMounted();

  const a = parseDate(start);
  const b0 = parseDate(end);
  const b = b0 && inclusive ? addDays(b0, daysBetween(a ?? b0, b0) >= 0 ? 1 : -1) : b0;
  const ready = a && b;
  const total = ready ? Math.abs(daysBetween(a, b)) : 0;
  const main = ready ? counterText(breakdown(a, b, units)) : null;

  const rows = ready
    ? [
        { label: "Years, months, days", value: formatLong(breakdown(a, b, ["years", "months", "days"])) },
        { label: "Weeks and days", value: formatLong(breakdown(a, b, ["weeks", "days"])) },
        { label: "Total days", value: total.toLocaleString() },
        { label: "Weekdays, Mon to Fri", value: weekdaysBetween(a, b).toLocaleString() },
        { label: "Hours", value: (total * 24).toLocaleString() },
      ]
    : [];

  const dateField = (id: string, label: string, value: string, onChange: (v: string) => void) => (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <div className="flex gap-2">
        <input id={id} type="date" className={inputClass} value={value} onChange={(e) => onChange(e.target.value)} />
        <button type="button" onClick={() => onChange(toISODate(today()))} className={`${buttonClass.secondary} shrink-0 px-4 text-sm`}>
          Today
        </button>
      </div>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-5xl px-5 pb-10 pt-6 md:px-8 md:pt-10">
      <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.01em]">Date calculator</h1>
      <p className="mt-1 text-[15px] text-sub">The time between two dates</p>

      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <Section title="Dates">
            {dateField("start", "From", start, setStart)}
            {dateField("end", "To", end, setEnd)}
            <button
              type="button"
              onClick={() => {
                setStart(end);
                setEnd(start);
              }}
              className={`${buttonClass.secondary} h-11 self-start px-4 text-sm`}
            >
              <IconSwap size={16} /> Swap dates
            </button>
            <SwitchRow title="Include the end date" hint="Adds one day to the result" checked={inclusive} onChange={setInclusive} />
          </Section>
          <Section title="Show result in">
            <UnitChips value={units} onChange={setUnits} />
          </Section>
        </div>

        <div className="flex flex-col gap-4 md:sticky md:top-10 md:w-[400px] md:shrink-0">
          <section aria-live="polite" className="rounded-3xl border border-line bg-card p-6">
            {main && a && b ? (
              <>
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className={`font-display font-semibold leading-[0.9] tracking-[-0.03em] ${main.num.length > 5 ? "text-5xl" : "text-[80px]"}`}>{main.num}</span>
                  {main.unit && <span className="text-lg font-medium text-sub">{main.unit}</span>}
                </div>
                <div className="mt-4 min-h-5 text-sm text-sub">{mounted && `${formatDate(a)} to ${formatDate(b0 ?? b)}`}</div>
              </>
            ) : (
              <p className="text-[15px] text-sub">Pick two dates</p>
            )}
          </section>
          {rows.length > 0 && (
            <dl className="divide-y divide-line rounded-3xl border border-line bg-card px-5">
              {rows.map((r) => (
                <div key={r.label} className="flex items-baseline justify-between gap-4 py-4">
                  <dt className="text-sm text-sub">{r.label}</dt>
                  <dd className="text-right text-[15px] font-medium">{r.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {b0 && (
            <Link href={`/new?date=${encodeURIComponent(end)}`} className={buttonClass.secondary}>
              <IconPlus /> Save end date as an event
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
