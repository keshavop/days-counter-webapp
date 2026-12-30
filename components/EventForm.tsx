"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { useStore } from "@/lib/store";
import { COVERS, FONTS, REPEATS, TEXT_COLORS, type DayEvent } from "@/lib/types";
import { parseDate } from "@/lib/dates";
import { requestNotifications } from "@/lib/reminders";
import { CounterCard } from "./CounterCard";
import { Field, Section, Segmented, Switch, SwitchRow, UnitChips, buttonClass, inputClass } from "./Controls";
import { IconBack, IconCheck, IconImage, IconPlus } from "./Icons";

/** Images are stored inline in events.csv; keep each one under 50,000 characters. */
const MAX_IMAGE_CHARS = 45_000;

async function compressImage(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Couldn't read that image"));
      el.src = url;
    });
    for (const [width, quality] of [
      [640, 0.6],
      [480, 0.55],
      [360, 0.5],
      [280, 0.45],
    ] as const) {
      const scale = Math.min(1, width / img.width);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      const data = canvas.toDataURL("image/jpeg", quality);
      if (data.length <= MAX_IMAGE_CHARS) return data;
    }
    throw new Error("That image is too detailed to store. Try a smaller one or paste an image link.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function EventForm({ initial, isNew }: { initial: DayEvent; isNew: boolean }) {
  const { saveEvent } = useStore();
  const router = useRouter();
  const [ev, setEv] = useState<DayEvent>(initial);
  const [reminderOn, setReminderOn] = useState(Boolean(initial.reminder_at));
  const [imageError, setImageError] = useState("");
  const [titleError, setTitleError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const set = <K extends keyof DayEvent>(key: K, value: DayEvent[K]) => setEv((p) => ({ ...p, [key]: value }));

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!ev.title.trim()) {
      setTitleError("Give your event a name");
      document.getElementById("title")?.focus();
      return;
    }
    if (!parseDate(ev.date)) return;
    const final: DayEvent = {
      ...ev,
      title: ev.title.trim(),
      reminder_at: reminderOn ? ev.reminder_at : "",
      notify_text: reminderOn ? ev.notify_text : "",
    };
    saveEvent(final);
    router.push(`/event?id=${encodeURIComponent(final.id)}`);
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setImageError("");
    try {
      set("image", await compressImage(file));
      if (ev.dim < 25) set("dim", 35);
    } catch (err) {
      setImageError(err instanceof Error ? err.message : String(err));
    }
  };

  const presetCover = COVERS.some((c) => c.hex.toLowerCase() === ev.cover.toLowerCase());
  const presetColor = TEXT_COLORS.some((c) => c.hex.toLowerCase() === ev.color.toLowerCase());
  const swatch = (on: boolean) =>
    `h-11 rounded-xl border border-line-strong transition-shadow ${on ? "ring-2 ring-accent-text ring-offset-2 ring-offset-card" : ""}`;

  return (
    <form onSubmit={onSubmit} className="mx-auto w-full max-w-6xl" noValidate>
      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-bg px-4 md:px-8">
        <Link
          href={isNew ? "/" : `/event?id=${encodeURIComponent(ev.id)}`}
          aria-label="Cancel"
          className="flex size-11 items-center justify-center rounded-full text-sub transition-colors hover:bg-raised hover:text-ink"
        >
          <IconBack size={20} />
        </Link>
        <h1 className="flex-1 text-lg font-semibold">{isNew ? "New event" : "Edit event"}</h1>
        <button type="submit" className={`${buttonClass.primary} h-11 px-4`}>
          <IconCheck /> {isNew ? "Add event" : "Save"}
        </button>
      </header>

      <div className="flex flex-col gap-4 px-4 pb-16 md:flex-row-reverse md:items-start md:gap-8 md:px-8 md:pt-8">
        {/* Preview: sticky under the header on mobile, a side panel on desktop. */}
        <div className="sticky top-16 z-10 -mx-4 bg-bg px-4 py-3 md:top-24 md:mx-0 md:w-[420px] md:shrink-0 md:p-0">
          <CounterCard event={ev} scale={0.85} className="aspect-[16/10] w-full rounded-3xl" />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <Section title="Basics">
            <Field label="Title" htmlFor="title" hint={titleError ? <span className="text-danger">{titleError}</span> : undefined}>
              <input
                id="title"
                className={`${inputClass} ${titleError ? "border-danger" : ""}`}
                value={ev.title}
                maxLength={80}
                placeholder="Goa trip"
                aria-invalid={Boolean(titleError)}
                onChange={(e) => {
                  set("title", e.target.value);
                  setTitleError("");
                }}
              />
            </Field>
            <Field label="Date" htmlFor="date" hint="Pick a past date to count up from it">
              <input id="date" type="date" required className={inputClass} value={ev.date} onChange={(e) => set("date", e.target.value)} />
            </Field>
            <Field label="Notes" htmlFor="description">
              <textarea
                id="description"
                rows={3}
                className={`${inputClass} h-auto py-3`}
                value={ev.description}
                placeholder="Anything worth remembering"
                onChange={(e) => set("description", e.target.value)}
              />
            </Field>
          </Section>

          <Section title="Counter">
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Repeat</span>
              <Segmented label="Repeat" value={ev.repeat} options={REPEATS} onChange={(v) => set("repeat", v)} />
              <p className="text-[13px] text-sub">Repeating events count down to their next date, like birthdays</p>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Show as</span>
              <UnitChips value={ev.format} onChange={(v) => set("format", v)} />
            </div>
          </Section>

          <Section
            title="Reminder"
            action={
              <Switch
                label="Reminder"
                checked={reminderOn}
                onChange={async (on) => {
                  setReminderOn(on);
                  if (on) {
                    if (!ev.reminder_at) set("reminder_at", `${ev.date}T09:00`);
                    await requestNotifications();
                  }
                }}
              />
            }
          >
            {reminderOn ? (
              <>
                <Field label="Remind me at" htmlFor="reminder_at">
                  <input
                    id="reminder_at"
                    type="datetime-local"
                    className={inputClass}
                    value={ev.reminder_at}
                    onChange={(e) => set("reminder_at", e.target.value)}
                  />
                </Field>
                <Field label="Notification text" htmlFor="notify_text">
                  <input
                    id="notify_text"
                    className={inputClass}
                    value={ev.notify_text}
                    placeholder={`Reminder for ${ev.title || "your event"}`}
                    onChange={(e) => set("notify_text", e.target.value)}
                  />
                </Field>
              </>
            ) : (
              <p className="text-[15px] text-sub">Off. Turn it on to get a notification on this device.</p>
            )}
          </Section>

          <Section title="Style">
            <div className="flex flex-col gap-3">
              <span className="text-sm font-medium">Cover</span>
              <div className="grid grid-cols-6 gap-2 sm:flex sm:flex-wrap sm:gap-3">
                {COVERS.map((c) => {
                  const on = !ev.image && ev.cover.toLowerCase() === c.hex.toLowerCase();
                  return (
                    <button
                      key={c.hex}
                      type="button"
                      aria-label={`${c.name} cover`}
                      aria-pressed={on}
                      onClick={() => {
                        setEv((p) => ({ ...p, cover: c.hex, image: "", color: c.name === "Sand" ? "#111827" : p.color === "#111827" ? "#ffffff" : p.color }));
                      }}
                      className={`${swatch(on)} w-full sm:w-11`}
                      style={{ backgroundColor: c.hex }}
                    />
                  );
                })}
                {!presetCover && !ev.image && (
                  <span role="img" aria-label="Current cover colour" className={`${swatch(true)} w-full sm:w-11`} style={{ backgroundColor: ev.cover }} />
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" onClick={() => fileRef.current?.click()} className={`${buttonClass.secondary} h-11 px-4 text-sm`}>
                  <IconImage /> {ev.image ? "Change photo" : "Add photo"}
                </button>
                <input ref={fileRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={(e) => onFile(e.target.files?.[0])} />
                {ev.image && (
                  <button type="button" className="h-11 px-2 text-sm font-medium text-sub underline-offset-4 hover:text-ink hover:underline" onClick={() => set("image", "")}>
                    Remove photo
                  </button>
                )}
              </div>
              {imageError && (
                <p role="alert" className="text-[13px] text-danger">
                  {imageError}
                </p>
              )}
              <label htmlFor="image_url" className="sr-only">
                Image link
              </label>
              <input
                id="image_url"
                type="url"
                className={inputClass}
                placeholder="Or paste an image link"
                value={ev.image.startsWith("data:") ? "" : ev.image}
                onChange={(e) => set("image", e.target.value.trim())}
              />
            </div>

            <Field label="Picture dim" htmlFor="dim" value={`${ev.dim}%`}>
              <input id="dim" type="range" min={0} max={80} step={5} value={ev.dim} onChange={(e) => set("dim", Number(e.target.value))} className="h-11 w-full" />
            </Field>

            <div className="flex flex-col gap-2">
              <span id="font-label" className="text-sm font-medium">
                Typeface
              </span>
              <div role="radiogroup" aria-labelledby="font-label" className="grid grid-cols-4 gap-2">
                {FONTS.map((f) => {
                  const on = ev.font === f.value;
                  return (
                    <button
                      key={f.value}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => set("font", f.value)}
                      className={`flex h-[72px] min-w-0 flex-col items-center justify-center gap-1 rounded-xl border transition-colors ${
                        on ? "border-transparent bg-ink text-bg" : "border-line bg-card text-ink hover:bg-raised"
                      }`}
                    >
                      <span aria-hidden="true" className={`${f.className} text-2xl font-semibold leading-none`}>
                        42
                      </span>
                      <span className={`max-w-full truncate px-1 text-xs ${on ? "" : "text-sub"}`}>{f.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <Field label="Counter size" htmlFor="counter_size" value={ev.counter_size}>
              <input
                id="counter_size"
                type="range"
                min={32}
                max={140}
                step={4}
                value={ev.counter_size}
                onChange={(e) => set("counter_size", Number(e.target.value))}
                className="h-11 w-full"
              />
            </Field>
            <Field label="Title size" htmlFor="title_size" value={ev.title_size}>
              <input
                id="title_size"
                type="range"
                min={12}
                max={40}
                step={2}
                value={ev.title_size}
                onChange={(e) => set("title_size", Number(e.target.value))}
                className="h-11 w-full"
              />
            </Field>

            <div className="flex flex-col gap-3">
              <span className="text-sm font-medium">Text colour</span>
              <div className="flex items-center gap-3">
                {TEXT_COLORS.map((c) => {
                  const on = ev.color.toLowerCase() === c.hex.toLowerCase();
                  return (
                    <button
                      key={c.hex}
                      type="button"
                      aria-label={`${c.name} text`}
                      aria-pressed={on}
                      onClick={() => set("color", c.hex)}
                      className={`${swatch(on)} w-11 rounded-full`}
                      style={{ backgroundColor: c.hex }}
                    />
                  );
                })}
                <label
                  className={`relative flex size-11 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-line-strong text-sub transition-shadow focus-within:ring-2 focus-within:ring-accent-text ${
                    presetColor ? "border-dashed" : "ring-2 ring-accent-text ring-offset-2 ring-offset-card"
                  }`}
                  style={presetColor ? undefined : { backgroundColor: ev.color }}
                >
                  {presetColor && <IconPlus />}
                  <span className="sr-only">Custom text colour</span>
                  <input type="color" value={ev.color} onChange={(e) => set("color", e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" />
                </label>
              </div>
            </div>

            <SwitchRow title="Divider line" hint="A short rule between the counter and the title" checked={ev.divider} onChange={(v) => set("divider", v)} />
          </Section>

          <button type="submit" className={`${buttonClass.primary} w-full md:hidden`}>
            {isNew ? "Add event" : "Save changes"}
          </button>
        </div>
      </div>
    </form>
  );
}
