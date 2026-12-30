"use client";

import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { eventsFromCSV, toCSV } from "@/lib/serialize";
import { relativeTime } from "@/lib/dates";
import { requestNotifications } from "@/lib/reminders";
import { COLUMNS, type Settings } from "@/lib/types";
import { Section, Segmented, SwitchRow, buttonClass } from "@/components/Controls";
import { IconAlert, IconBell, IconCloud, IconCloudCheck, IconCloudOff, IconDownload, IconLogout, IconPhone, IconRefresh, IconUpload } from "@/components/Icons";

export default function SyncPage() {
  const store = useStore();
  const { settings, updateSettings, status, error, lastSync, pendingCount, events, syncNow, importEvents, canInstall, install, ready, user, logout } = store;

  const [importMsg, setImportMsg] = useState("");
  const [mode, setMode] = useState<"merge" | "replace">("merge");
  const [notif, setNotif] = useState<string>("default");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!ready) return;
    setNotif(typeof Notification === "undefined" ? "unsupported" : Notification.permission);
  }, [ready]);

  const exportCsv = () => {
    const blob = new Blob([toCSV(events)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `days-counter-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const importCsv = async (file: File | undefined) => {
    if (!file) return;
    setImportMsg("");
    try {
      const { events: incoming, skipped } = eventsFromCSV(await file.text());
      if (!incoming.length) {
        setImportMsg("No events found. The file needs at least a title and date column.");
        return;
      }
      if (mode === "replace" && !confirm(`Replace all ${events.length} events with ${incoming.length} from the file?`)) return;
      await importEvents(incoming, mode);
      setImportMsg(`Imported ${incoming.length} event${incoming.length === 1 ? "" : "s"}${skipped ? `, skipped ${skipped} without a valid date` : ""}.`);
    } catch (err) {
      setImportMsg(err instanceof Error ? err.message : "Import failed.");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const statusView = {
    signedout: { icon: <IconCloud className="text-faint" />, title: "Signed out", text: "Log in to sync your events." },
    idle: {
      icon: <IconCloudCheck className="text-ok" />,
      title: pendingCount ? `${pendingCount} change${pendingCount === 1 ? "" : "s"} waiting` : "Saved to CSV in Google Drive",
      text: `Last synced ${relativeTime(lastSync)}`,
    },
    syncing: { icon: <IconRefresh className="animate-spin text-sub" />, title: "Syncing…", text: "Writing to events.csv in Google Drive" },
    offline: {
      icon: <IconCloudOff className="text-warn" />,
      title: "Offline",
      text: pendingCount ? `${pendingCount} change${pendingCount === 1 ? "" : "s"} will sync when you're back online` : "Changes will sync when you're back online",
    },
    error: { icon: <IconAlert className="text-danger" />, title: "Sync failed", text: error || "Something went wrong" },
  }[status];

  const notifLabel =
    notif === "granted"
      ? "Reminders are on"
      : notif === "denied"
        ? "Notifications are blocked in browser settings"
        : notif === "unsupported"
          ? "This browser has no notifications"
          : "Allow reminder notifications";

  return (
    <div className="mx-auto w-full max-w-5xl px-5 pb-10 pt-6 md:px-8 md:pt-10">
      <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.01em]">Sync &amp; data</h1>
      <p className="mt-1 max-w-[65ch] text-[15px] text-sub">
        Every change is saved on this device right away and written to events.csv in Google Drive about a second later.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start">
        <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-4">
          <section className="order-[-2] flex min-w-0 flex-col gap-5 rounded-3xl border border-line bg-card p-5 lg:order-none" aria-live="polite">
            <div className="flex items-start gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-raised">{statusView.icon}</div>
              <div className="min-w-0 flex-1">
                <div className="text-base font-semibold">{statusView.title}</div>
                <div className="mt-0.5 break-words text-sm text-sub">{statusView.text}</div>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-raised px-4 py-3">
                <dt className="text-[13px] text-sub">Events</dt>
                <dd className="mt-1 text-2xl font-semibold leading-none">{events.length}</dd>
              </div>
              <div className="rounded-xl bg-raised px-4 py-3">
                <dt className="text-[13px] text-sub">Waiting to sync</dt>
                <dd className="mt-1 text-2xl font-semibold leading-none">{pendingCount}</dd>
              </div>
            </dl>
            <button type="button" className={buttonClass.secondary} disabled={status === "syncing" || !user} onClick={() => void syncNow()}>
              <IconRefresh className={status === "syncing" ? "animate-spin" : ""} /> Sync now
            </button>
            <SwitchRow title="Sync automatically" hint="After every change" checked={settings.autoSync} onChange={(autoSync) => updateSettings({ autoSync })} />
          </section>

          <Section title="CSV backup" className="min-w-0">
            <p className="text-[15px] text-sub">Download every event as a CSV file, or load one in. The columns match events.csv.</p>
            <button type="button" className={buttonClass.secondary} onClick={exportCsv} disabled={!events.length}>
              <IconDownload /> Export CSV
            </button>
            <div className="flex flex-col gap-3 border-t border-line pt-5">
              <span className="text-sm font-medium">Import a CSV file</span>
              <Segmented
                label="Import mode"
                value={mode}
                onChange={setMode}
                options={[
                  { value: "merge", label: "Merge" },
                  { value: "replace", label: "Replace all" },
                ]}
              />
              <p className="text-[13px] text-sub">
                {mode === "merge" ? "Adds new events and updates the ones with the same id" : "Deletes every event that is not in the file"}
              </p>
              <button type="button" className={buttonClass.secondary} onClick={() => fileRef.current?.click()}>
                <IconUpload /> Choose CSV file
              </button>
            </div>
            <input ref={fileRef} type="file" accept=".csv,text/csv" className="sr-only" tabIndex={-1} onChange={(e) => importCsv(e.target.files?.[0])} />
            {importMsg && (
              <p role="status" className="break-words text-sm font-medium">
                {importMsg}
              </p>
            )}
          </Section>
        </div>

        <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-4">
          <Section title="App" className="min-w-0">
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Theme</span>
              <Segmented<Settings["theme"]>
                label="Theme"
                value={settings.theme}
                onChange={(theme) => updateSettings({ theme })}
                options={[
                  { value: "system", label: "System" },
                  { value: "light", label: "Light" },
                  { value: "dark", label: "Dark" },
                ]}
              />
            </div>
            <button
              type="button"
              className={`${buttonClass.secondary} h-auto min-h-12 py-3 text-center`}
              disabled={notif === "granted" || notif === "unsupported"}
              onClick={async () => setNotif(await requestNotifications())}
            >
              <IconBell className="shrink-0" />
              {notifLabel}
            </button>
            {canInstall ? (
              <button type="button" className={buttonClass.secondary} onClick={install}>
                <IconPhone /> Install app
              </button>
            ) : (
              <p className="text-[13px] text-sub">
                To install, use your browser&apos;s Install app or Add to Home Screen option. On iPhone: Share, then Add to Home Screen.
              </p>
            )}
          </Section>

          {user && (
            <Section title="Account" className="min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate text-[15px] font-medium">{user.name}</div>
                  <div className="truncate text-sm text-sub">{user.email}</div>
                </div>
                <button type="button" className={buttonClass.secondary} onClick={() => void logout()}>
                  <IconLogout /> Log out
                </button>
              </div>
            </Section>
          )}

          <Section title="CSV columns" className="min-w-0">
            <p className="font-mono text-[13px] leading-6 text-sub" aria-label="CSV columns">
              {COLUMNS.join(", ")}
            </p>
            <p className="text-[13px] text-sub">events.csv in Google Drive has these columns, plus a user_id column for each account.</p>
          </Section>
        </div>
      </div>
    </div>
  );
}
