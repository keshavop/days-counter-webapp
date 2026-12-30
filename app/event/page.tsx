"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { breakdown, countdown, formatDateTime, formatLong, today } from "@/lib/dates";
import { CounterCard } from "@/components/CounterCard";
import { NotFound } from "@/components/NotFound";
import { buttonClass } from "@/components/Controls";
import { IconBack, IconBell, IconCloudCheck, IconEdit, IconRefresh, IconRepeat, IconShare, IconTrash } from "@/components/Icons";

function EventDetail() {
  const id = useSearchParams().get("id") ?? "";
  const router = useRouter();
  const { ready, getEvent, deleteEvent, pendingCount, status } = useStore();
  const [confirming, setConfirming] = useState(false);
  const [shared, setShared] = useState("");

  if (!ready) return null;
  const ev = getEvent(id);
  if (!ev) return <NotFound />;
  const c = countdown(ev.date, ev.repeat, ev.format);
  const now = today();

  const stats = c
    ? [
        { value: formatLong(breakdown(now, c.target, ["years", "months", "days"])), label: "Years, months, days" },
        { value: formatLong(breakdown(now, c.target, ["weeks", "days"])), label: "Weeks and days" },
        { value: (Math.abs(c.days) * 24).toLocaleString(), label: "Hours" },
      ]
    : [];

  const share = async () => {
    const text = c ? `${[c.num, c.caption].filter(Boolean).join(" ")}: ${ev.title}` : ev.title;
    try {
      if (navigator.share) await navigator.share({ title: ev.title, text });
      else {
        await navigator.clipboard.writeText(text);
        setShared("Copied to clipboard");
      }
    } catch {
      /* share sheet dismissed */
    }
  };

  const waiting = pendingCount > 0 || status === "offline";
  const overlay = "flex size-11 items-center justify-center rounded-full bg-black/40 text-white transition-colors hover:bg-black/55";

  return (
    <div className="mx-auto w-full max-w-3xl md:px-8 md:pt-8">
      <div className="relative">
        <CounterCard event={ev} className="min-h-[380px] w-full rounded-b-3xl pb-10 pt-20 md:min-h-[420px] md:rounded-3xl" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <Link href="/" aria-label="Back to events" className={overlay}>
            <IconBack size={20} />
          </Link>
          <div className="flex gap-2">
            <button type="button" onClick={share} aria-label="Share" className={overlay}>
              <IconShare size={20} />
            </button>
            <Link href={`/edit?id=${encodeURIComponent(ev.id)}`} aria-label="Edit event" className={overlay}>
              <IconEdit size={20} />
            </Link>
          </div>
        </div>
      </div>
      <p role="status" className={`px-5 text-center text-sm text-sub ${shared ? "pt-3" : ""}`}>
        {shared}
      </p>

      <div className="flex flex-col gap-4 px-5 pb-10 pt-5 md:px-0">
        {stats.length > 0 && (
          <dl className="divide-y divide-line rounded-3xl border border-line bg-card px-5">
            {stats.map((s) => (
              <div key={s.label} className="flex items-baseline justify-between gap-4 py-4">
                <dt className="text-sm text-sub">{s.label}</dt>
                <dd className="text-right text-[15px] font-medium">{s.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {ev.description && (
          <section className="rounded-3xl border border-line bg-card p-5">
            <h2 className="text-sm text-sub">Notes</h2>
            <p className="mt-2 max-w-[65ch] whitespace-pre-line text-[15px] leading-relaxed">{ev.description}</p>
          </section>
        )}

        <ul className="divide-y divide-line rounded-3xl border border-line bg-card px-5">
          <li className="flex min-h-14 items-center gap-3 py-3">
            <IconBell className="shrink-0 text-faint" />
            {ev.reminder_at ? (
              <div className="min-w-0">
                <div className="text-[15px] font-medium">{formatDateTime(ev.reminder_at)}</div>
                {ev.notify_text && <div className="truncate text-[13px] text-sub">“{ev.notify_text}”</div>}
              </div>
            ) : (
              <span className="text-[15px] text-sub">No reminder</span>
            )}
          </li>
          <li className="flex min-h-14 items-center gap-3 py-3">
            <IconRepeat className="shrink-0 text-faint" />
            <span className="text-[15px] font-medium">{ev.repeat === "once" ? "Only once" : `Repeats ${ev.repeat}`}</span>
          </li>
          <li className="flex min-h-14 items-center gap-3 py-3">
            {waiting ? <IconRefresh className="shrink-0 text-warn" /> : <IconCloudCheck className="shrink-0 text-ok" />}
            <span className="flex-1 text-[15px] font-medium">{waiting ? "Waiting to sync" : "Saved to Google Drive"}</span>
          </li>
        </ul>

        {confirming ? (
          <div role="alertdialog" aria-labelledby="del-title" aria-describedby="del-text" className="rounded-3xl border border-danger/40 bg-card p-5">
            <p id="del-title" className="text-base font-semibold">
              Delete “{ev.title}”?
            </p>
            <p id="del-text" className="mt-1 text-sm text-sub">
              It will also be removed from events.csv in Google Drive.
            </p>
            <div className="mt-4 flex gap-3">
              <button type="button" className={`${buttonClass.secondary} flex-1`} onClick={() => setConfirming(false)}>
                Keep it
              </button>
              <button
                type="button"
                className={`${buttonClass.dangerSolid} flex-1`}
                onClick={() => {
                  deleteEvent(ev.id);
                  router.replace("/");
                }}
              >
                Delete
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className={buttonClass.danger} onClick={() => setConfirming(true)}>
            <IconTrash /> Delete event
          </button>
        )}
      </div>
    </div>
  );
}

export default function EventPage() {
  return (
    <Suspense>
      <EventDetail />
    </Suspense>
  );
}
