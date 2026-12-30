"use client";

import type { ReactNode, SelectHTMLAttributes } from "react";
import { UNITS, type Unit } from "@/lib/types";
import { IconChevronDown } from "./Icons";

/** Segmented control (single choice). */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
  className = "",
}: {
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (v: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={`flex rounded-[14px] bg-raised p-1 ${className}`}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`h-10 min-w-0 flex-1 truncate rounded-[10px] px-1 text-sm font-medium transition-colors ${
              on ? "bg-card text-ink shadow-[0_1px_2px_rgb(0_0_0/0.12)] dark:bg-raised-hover dark:shadow-none" : "text-sub hover:text-ink"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Multi-select chips for the counter format (years / months / weeks / days). */
export function UnitChips({ value, onChange }: { value: Unit[]; onChange: (v: Unit[]) => void }) {
  return (
    <div className="grid grid-cols-4 gap-2" role="group" aria-label="Counter format">
      {UNITS.map((u) => {
        const on = value.includes(u);
        return (
          <button
            key={u}
            type="button"
            aria-pressed={on}
            onClick={() => {
              const next = on ? value.filter((x) => x !== u) : UNITS.filter((x) => x === u || value.includes(x));
              onChange(next.length ? next : [u]);
            }}
            className={`h-11 rounded-xl border text-sm font-medium capitalize transition-colors ${
              on ? "border-transparent bg-ink text-bg" : "border-line bg-card text-sub hover:bg-raised hover:text-ink"
            }`}
          >
            {u}
          </button>
        );
      })}
    </div>
  );
}

/** On/off switch. Give it `label` when no visible label wraps it. */
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${checked ? "bg-accent" : "bg-line-strong"}`}
    >
      <span
        aria-hidden="true"
        className={`absolute left-0.5 top-0.5 size-6 rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.3)] transition-transform ${checked ? "translate-x-5" : ""}`}
      />
    </button>
  );
}

/** A settings row: text on the left, a switch on the right. The whole row is the label. */
export function SwitchRow({ title, hint, checked, onChange }: { title: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4">
      <span className="min-w-0">
        <span className="block text-[15px] font-medium">{title}</span>
        {hint && <span className="mt-0.5 block text-[13px] text-sub">{hint}</span>}
      </span>
      <Switch checked={checked} onChange={onChange} />
    </label>
  );
}

/** Native select in the app's input style, with its own chevron. */
export function Select({ className = "", children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className={`relative ${className}`}>
      <select {...rest} className="h-12 w-full appearance-none rounded-xl border border-line bg-card pl-4 pr-10 text-sm font-medium text-ink transition-colors hover:border-line-strong">
        {children}
      </select>
      <IconChevronDown size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-faint" />
    </div>
  );
}

export function Section({
  title,
  children,
  action,
  className = "",
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-3xl border border-line bg-card p-5 ${className}`}>
      <div className="mb-4 flex min-h-7 items-center justify-between gap-3">
        <h2 className="text-base font-semibold">{title}</h2>
        {action}
      </div>
      <div className="flex flex-col gap-5">{children}</div>
    </section>
  );
}

export function Field({ label, htmlFor, children, hint, value }: { label: string; htmlFor: string; children: ReactNode; hint?: ReactNode; value?: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={htmlFor} className="text-sm font-medium text-ink">
          {label}
        </label>
        {value != null && <span className="font-mono text-[13px] text-sub">{value}</span>}
      </div>
      {children}
      {hint && <p className="text-[13px] text-sub">{hint}</p>}
    </div>
  );
}

export const inputClass =
  "h-12 w-full min-w-0 rounded-xl border border-line bg-bg px-4 text-[15px] text-ink placeholder:text-faint transition-colors hover:border-line-strong focus:border-accent-text focus:outline-none focus:ring-2 focus:ring-accent-text/25";

const buttonBase =
  "inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-[15px] font-semibold transition-[background-color,border-color,color,transform] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";

export const buttonClass = {
  primary: `${buttonBase} bg-accent text-on-accent hover:bg-accent-hover`,
  secondary: `${buttonBase} border border-line bg-card text-ink hover:bg-raised`,
  danger: `${buttonBase} border border-danger/40 bg-card text-danger hover:bg-danger/10`,
  dangerSolid: `${buttonBase} bg-danger text-white hover:opacity-90 dark:text-on-accent`,
};
