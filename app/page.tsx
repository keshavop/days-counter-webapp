"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { countdown, formatDate, today, type Countdown } from "@/lib/dates";
import type { DayEvent } from "@/lib/types";
import { useMounted } from "@/lib/useMounted";
import { Segmented, Select, buttonClass, inputClass } from "@/components/Controls";
import { SyncPill } from "@/components/SyncPill";
import { IconChevron, IconPlus, IconRepeat, IconSearch } from "@/components/Icons";

type Item = { e: DayEvent; c: Countdown };
type Sort = "soonest" | "latest" | "title";

export default function EventsPage() {
  const { events, ready } = useStore();
  const [tab, setTab] = useState<"up" | "past">("up");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("soonest");

  const { upcoming, past } = useMemo(() => {
    const now = today();
    const items: Item[] = [];
    for (const e of events) {
      const c = countdown(e.date, e.repeat, e.format, now);
      if (c) items.push({ e, c });
    }
    return {
      upcoming: items.filter((i) => !i.c.isPast).sort((a, b) => a.c.days - b.c.days),
      // Days are negative for past dates, so ascending puts the longest-running first.
      past: items.filter((i) => i.c.isPast).sort((a, b) => a.c.days - b.c.days),
    };
  }, [events]);

  const base = tab === "up" ? upcoming : past;
  const q = query.trim().toLowerCase();
  const filtered = base.filter((i) => !q || i.e.title.toLowerCase().includes(q) || i.e.description.toLowerCase().includes(q));
  const sorted =
    sort === "title"
      ? [...filtered].sort((a, b) => a.e.title.localeCompare(b.e.title))
      : sort === "latest"
        ? [...filtered].reverse()
        : filtered;
  const [hero, ...rest] = q || sort !== "soonest" ? [undefined, ...sorted] : sorted;

  const mounted = useMounted();
  const dateLabel = new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long" }).format(new Date());

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-8 pt-6 md:px-8 md:pt-10">
      <header>
        <div className="flex min-h-9 items-center justify-between gap-3">
          <p className="min-w-0 truncate text-[13px] text-sub">{mounted ? dateLabel : "\u00a0"}</p>
          <SyncPill className="shrink-0 md:hidden" />
        </div>
        <h1 className="mt-1 text-[28px] font-semibold leading-tight tracking-[-0.01em]">
          <span className="md:hidden">Days Counter</span>
          <span className="hidden md:inline">Events</span>
        </h1>
      </header>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Segmented
          label="Event timeline"
          value={tab}
          onChange={setTab}
          className="w-full md:w-80"
          options={[
            { value: "up", label: `Upcoming · ${upcoming.length}` },
            { value: "past", label: `Since · ${past.length}` },
          ]}
        />
        <div className="relative min-w-0 flex-1 basis-40">
          <IconSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint" />
          <label htmlFor="search" className="sr-only">
            Search events
          </label>
          <input id="search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" className={`${inputClass} bg-card pl-11`} />
        </div>
        <label htmlFor="sort" className="sr-only">
          Sort
        </label>
        <Select id="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="shrink-0">
          <option value="soonest">{tab === "up" ? "Soonest" : "Longest ago"}</option>
          <option value="latest">{tab === "up" ? "Furthest" : "Most recent"}</option>
          <option value="title">A to Z</option>
        </Select>
      </div>

      {!ready ? (
        <div className="mt-6 flex flex-col gap-3" aria-busy="true" aria-label="Loading events">
          <div className="h-64 rounded-3xl bg-raised" />
          {[0, 1].map((i) => (
            <div key={i} className="h-20 rounded-[20px] bg-raised" />
          ))}
        </div>
      ) : base.length === 0 ? (
        <EmptyState tab={tab} />
      ) : sorted.length === 0 ? (
        <p className="mt-12 text-center text-[15px] text-sub">No events match “{query}”</p>
      ) : (
        <div className="mt-6 flex flex-col gap-3 md:gap-4">
          {hero && <Hero item={hero} kicker={tab === "up" ? "Next up" : "Longest running"} />}
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-3">
            {rest.map((i) => i && <Row key={i.e.id} item={i} />)}
          </ul>
        </div>
      )}

      <Link
        href="/new"
        className="above-tabs fixed right-5 z-20 flex h-14 items-center gap-2 rounded-full bg-accent pl-4 pr-5 text-base font-semibold text-on-accent shadow-float transition-[background-color,transform] hover:bg-accent-hover active:scale-[0.98] md:hidden"
      >
        <IconPlus size={20} /> New event
      </Link>
    </div>
  );
}

function progress(e: DayEvent, c: Countdown): number {
  // How far along we are from when the event was created to the target date.
  const start = new Date(e.created_at).getTime();
  const end = c.target.getTime();
  if (!Number.isFinite(start) || end <= start) return 100;
  return Math.max(4, Math.min(100, ((Date.now() - start) / (end - start)) * 100));
}

function Cover({ e, minDim = 0 }: { e: DayEvent; minDim?: number }) {
  return (
    <>
      {e.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={e.image} alt="" className="absolute inset-0 -z-20 size-full object-cover" />
      )}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black" style={{ opacity: Math.max(e.dim, e.image ? minDim : 0) / 100 }} />
    </>
  );
}

function Hero({ item: { e, c }, kicker }: { item: Item; kicker: string }) {
  const long = c.num.length > 4;
  return (
    <Link
      href={`/event?id=${encodeURIComponent(e.id)}`}
      className="relative isolate block overflow-hidden rounded-3xl p-6 transition-transform active:scale-[0.99] md:p-8"
      style={{ backgroundColor: e.cover, color: e.color }}
    >
      <Cover e={e} />
      <div className="flex items-center justify-between gap-3 text-[13px] font-medium">
        <span className="opacity-90">{kicker}</span>
        {e.repeat !== "once" && (
          <span className="inline-flex items-center gap-1.5 capitalize opacity-90">
            <IconRepeat size={14} /> {e.repeat}
          </span>
        )}
      </div>
      <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className={`font-display font-semibold leading-[0.9] tracking-[-0.03em] ${long ? "text-[56px] md:text-7xl" : "text-[96px] md:text-[120px]"}`}>{c.num}</span>
        {c.caption && <span className="text-lg font-medium">{c.caption}</span>}
      </div>
      <div className="mt-4 text-xl font-semibold">{e.title}</div>
      <div className="mt-1 text-sm opacity-90">
        {c.isPast ? "Since " : ""}
        {formatDate(c.target, true)}
      </div>
      {!c.isPast && c.days > 0 && (
        <div aria-hidden="true" className="relative mt-6 h-1">
          <div className="absolute inset-0 rounded-full bg-current opacity-25" />
          <div className="absolute inset-y-0 left-0 rounded-full bg-current" style={{ width: `${progress(e, c)}%` }} />
        </div>
      )}
    </Link>
  );
}

function Row({ item: { e, c } }: { item: Item }) {
  const small = !c.unit || c.num.length > 4;
  return (
    <li>
      <Link
        href={`/event?id=${encodeURIComponent(e.id)}`}
        className="flex items-center gap-3 rounded-[20px] border border-line bg-card p-2 pr-3 transition-colors hover:bg-raised"
      >
        <div
          className="relative isolate flex size-16 shrink-0 flex-col items-center justify-center overflow-hidden rounded-xl text-center"
          style={{ backgroundColor: e.cover, color: e.color }}
        >
          <Cover e={e} minDim={35} />
          <span className={`font-display font-semibold leading-none ${small ? "text-sm" : "text-2xl"}`}>{c.num}</span>
          {c.unit && <span className="mt-1 text-[11px] font-medium">{c.unit}</span>}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-base font-medium">{e.title}</div>
          <div className="mt-0.5 flex items-center gap-1.5 text-[13px] text-sub">
            {e.repeat !== "once" && <IconRepeat size={14} className="shrink-0" aria-label={`Repeats ${e.repeat}`} />}
            <span className="truncate">
              {c.isPast ? "Since " : ""}
              {formatDate(c.target)}
            </span>
          </div>
        </div>
        <IconChevron className="shrink-0 text-faint" />
      </Link>
    </li>
  );
}

function EmptyState({ tab }: { tab: "up" | "past" }) {
  return (
    <div className="mt-6 flex flex-col items-center rounded-3xl border border-line bg-card px-6 py-12 text-center">
      <h2 className="text-xl font-semibold">{tab === "up" ? "Nothing to count down to yet" : "Nothing counted up yet"}</h2>
      <p className="mt-2 max-w-sm text-[15px] text-sub">
        {tab === "up"
          ? "Add a trip, a birthday or a deadline and see how many days are left."
          : "Add a past date, like the day you started a habit, and see how many days it has been."}
      </p>
      <Link href="/new" className={`${buttonClass.primary} mt-6`}>
        <IconPlus /> New event
      </Link>
    </div>
  );
}
