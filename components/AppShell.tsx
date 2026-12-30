"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { IconCalc, IconCalendar, IconCloud, IconLogout, IconPlus } from "./Icons";
import { Logo } from "./Logo";
import { SyncPill } from "./SyncPill";
import { buttonClass } from "./Controls";
import { useStore } from "@/lib/store";

/** Avatar, name and email with a Log out button. */
function Account() {
  const { user, logout } = useStore();
  if (!user) return null;
  return (
    <div className="flex items-center gap-3 border-t border-line pt-4">
      <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-raised text-sm font-semibold text-ink">
        {(user.name || user.email).charAt(0).toUpperCase()}
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-medium">{user.name}</span>
        <span className="truncate text-[13px] text-sub">{user.email}</span>
      </div>
      <button
        type="button"
        aria-label="Log out"
        onClick={() => void logout()}
        className="flex size-10 shrink-0 items-center justify-center rounded-lg text-sub transition-colors hover:bg-raised hover:text-ink"
      >
        <IconLogout />
      </button>
    </div>
  );
}

const NAV = [
  { href: "/", label: "Events", short: "Events", Icon: IconCalendar },
  { href: "/calculator", label: "Calculator", short: "Calculator", Icon: IconCalc },
  { href: "/sync", label: "Sync & data", short: "Sync", Icon: IconCloud },
];

function isActive(path: string, href: string) {
  return href === "/" ? path === "/" || path.startsWith("/event") : path.startsWith(href);
}

/** Sidebar on desktop, bottom tab bar on mobile. Full-screen editor pages hide the tab bar. */
export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname() || "/";
  const focused = path.startsWith("/new") || path.startsWith("/edit");
  if (path === "/login" || path === "/signup") return <>{children}</>;

  return (
    <div className="min-h-dvh md:flex">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-card p-4 md:flex">
        <Link href="/" className="flex h-10 items-center rounded-lg px-2">
          <Logo />
        </Link>
        <Link href="/new" className={`${buttonClass.primary} mt-6 h-11`}>
          <IconPlus /> New event
        </Link>
        <nav aria-label="Primary" className="mt-6 flex flex-col gap-1">
          {NAV.map(({ href, label, Icon }) => {
            const active = isActive(path, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
                  active ? "bg-raised text-ink" : "text-sub hover:bg-raised hover:text-ink"
                }`}
              >
                <Icon /> {label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto flex flex-col gap-4">
          <SyncPill className="self-start" />
          <Account />
        </div>
      </aside>

      <main className={`min-w-0 flex-1 ${focused ? "" : "pb-24 md:pb-0"}`}>{children}</main>

      {!focused && (
        <nav aria-label="Primary" className="safe-bottom fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-card px-2 pt-2 md:hidden">
          {NAV.map(({ href, short, Icon }) => {
            const active = isActive(path, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-12 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors ${active ? "text-accent-text" : "text-sub"}`}
              >
                <Icon size={22} />
                {short}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
