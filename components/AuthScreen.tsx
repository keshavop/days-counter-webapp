"use client";

import { useState, type ReactNode } from "react";
import { COVERS } from "@/lib/types";
import { addDays, formatDate, today } from "@/lib/dates";
import { useMounted } from "@/lib/useMounted";
import { inputClass } from "./Controls";
import { IconAlert, IconEye, IconEyeOff, IconRepeat } from "./Icons";
import { Logo } from "./Logo";

const cover = (name: string) => COVERS.find((c) => c.name === name)!.hex;

/**
 * A static picture of the events list with made-up events: the cover of the log in and sign up pages.
 * `compact` is the single card shown above the form on phones.
 */
function SamplePreview({ compact = false }: { compact?: boolean }) {
  const mounted = useMounted();
  const now = today();
  // Dates depend on the device's locale and clock, so they appear once the page is live.
  const date = (offset: number, full = false) => (mounted ? formatDate(addDays(now, offset), full) : "\u00a0");
  return (
    <div aria-hidden="true" className={`flex w-full flex-col gap-3 ${compact ? "max-w-[380px]" : "max-w-[420px]"}`}>
      <div className={`rounded-3xl text-white ${compact ? "p-5" : "p-6"}`} style={{ backgroundColor: cover("Ocean") }}>
        <div className="text-[13px] font-medium opacity-90">Next up</div>
        <div className={`flex items-baseline gap-3 ${compact ? "mt-3" : "mt-5"}`}>
          <span className={`font-display font-semibold leading-[0.9] tracking-[-0.03em] ${compact ? "text-[64px]" : "text-[96px]"}`}>42</span>
          <span className="text-lg font-medium">days to go</span>
        </div>
        <div className={`font-semibold ${compact ? "mt-3 text-lg" : "mt-4 text-xl"}`}>Trip to Lisbon</div>
        <div className="mt-1 text-sm opacity-90">{date(42, true)}</div>
        {!compact && (
          <div className="relative mt-6 h-1">
            <div className="absolute inset-0 rounded-full bg-current opacity-25" />
            <div className="absolute inset-y-0 left-0 w-3/5 rounded-full bg-current" />
          </div>
        )}
      </div>
      {!compact &&
        [
          { bg: cover("Plum"), num: "118", unit: "days", title: "Mum’s birthday", date: date(118), repeat: true },
          { bg: cover("Ember"), num: "3y 3m", unit: "", title: "Since we met", date: mounted ? `Since ${date(-1204)}` : "\u00a0", repeat: false },
        ].map((r) => (
          <div key={r.title} className="flex items-center gap-3 rounded-[20px] border border-line bg-bg p-2 pr-3">
            <div className="flex size-16 shrink-0 flex-col items-center justify-center rounded-xl text-white" style={{ backgroundColor: r.bg }}>
              <span className={`font-display font-semibold leading-none ${r.unit ? "text-2xl" : "text-sm"}`}>{r.num}</span>
              {r.unit && <span className="mt-1 text-[11px] font-medium">{r.unit}</span>}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-base font-medium">{r.title}</div>
              <div className="mt-0.5 flex items-center gap-1.5 text-[13px] text-sub">
                {r.repeat && <IconRepeat size={14} className="shrink-0" />}
                <span className="truncate">{r.date}</span>
              </div>
            </div>
          </div>
        ))}
    </div>
  );
}

/** Log in / sign up layout: a sample of the app beside the form on desktop, above it on a phone. */
export function AuthScreen({ headline, footer, children }: { headline: ReactNode; footer: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh bg-bg">
      <section className="hidden flex-1 flex-col justify-between gap-10 border-r border-line bg-card p-12 lg:flex">
        <Logo />
        <SamplePreview />
        <div className="flex max-w-[420px] flex-col gap-2">
          <h2 className="text-[28px] font-semibold leading-tight tracking-[-0.01em]">{headline}</h2>
          <p className="text-[15px] text-sub">{footer}</p>
        </div>
      </section>
      <section className="flex min-w-0 flex-1 flex-col gap-8 px-5 pb-10 pt-10 lg:items-center lg:justify-center lg:p-12">
        <div className="flex flex-col gap-6 lg:hidden">
          <Logo />
          <SamplePreview compact />
        </div>
        <div className="w-full max-w-[380px]">{children}</div>
      </section>
    </div>
  );
}

export function AuthError({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm leading-snug text-danger">
      <IconAlert className="mt-px shrink-0" />
      <span>{children}</span>
    </div>
  );
}

export function PasswordInput({
  id,
  name = "password",
  value,
  onChange,
  autoComplete,
  invalid,
  describedBy,
}: {
  id: string;
  name?: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: "current-password" | "new-password";
  invalid?: boolean;
  describedBy?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={show ? "text" : "password"}
        autoComplete={autoComplete}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className={`${inputClass} pr-12 ${invalid ? "border-danger" : ""}`}
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        aria-label={show ? "Hide password" : "Show password"}
        aria-pressed={show}
        className="absolute right-0.5 top-0.5 flex size-11 items-center justify-center rounded-lg text-sub transition-colors hover:text-ink"
      >
        {show ? <IconEyeOff /> : <IconEye />}
      </button>
    </div>
  );
}

interface PasswordCredentialCtor {
  new (data: { id: string; password: string; name?: string }): Credential;
}

/**
 * Ask the browser's password manager to save this login (Chromium's Credential Management API).
 * Safari and Firefox offer to save from the form itself once the page navigates away.
 */
export async function rememberLogin(email: string, password: string, name?: string): Promise<void> {
  const Ctor = (window as unknown as { PasswordCredential?: PasswordCredentialCtor }).PasswordCredential;
  if (!Ctor || !navigator.credentials?.store) return;
  try {
    // Never hold up the redirect for long if the browser is slow to answer.
    await Promise.race([navigator.credentials.store(new Ctor({ id: email, password, name })), new Promise((r) => setTimeout(r, 1500))]);
  } catch {
    /* the user dismissed it, or the browser refused: signing in still worked */
  }
}

/** Where to go after signing in: the ?next= page if it's one of ours, else home. */
export function nextPath(): string {
  const next = new URLSearchParams(location.search).get("next") ?? "";
  return next.startsWith("/") && !next.startsWith("//") ? next : "/";
}
