"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BadgePercent,
  BellRing,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  ReceiptText,
  Settings,
  UtensilsCrossed,
  Users,
  Volume2,
  VolumeX,
  X,
  ExternalLink,
} from "lucide-react";
import { MASCOT } from "@/data/images";
import { cn } from "@/lib/utils";
import { useAdmin, useAllOrders } from "@/hooks/useAdmin";
import { adminLogout } from "@/services/admin";
import { useOrderAlarm } from "@/components/admin/useOrderAlarm";
import { AlertControls } from "@/components/admin/AlertControls";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ReceiptText },
  { href: "/admin/menu", label: "Menu", icon: UtensilsCrossed },
  { href: "/admin/offers", label: "Offers", icon: BadgePercent },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { admin } = useAdmin();
  const orders = useAllOrders();
  const waiting = useMemo(() => orders.filter((o) => o.status === "placed"), [orders]);
  const pending = waiting.length;
  const alarm = useOrderAlarm(waiting);
  const [open, setOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const nav = (
    <nav aria-label="Admin" className="flex flex-1 flex-col gap-1">
      {NAV.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          onClick={() => setOpen(false)}
          aria-current={isActive(href) ? "page" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors",
            isActive(href) ? "bg-coral text-white" : "text-muted hover:bg-elevated hover:text-white",
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
          <span className="flex-1">{label}</span>
          {href === "/admin/orders" && pending > 0 && (
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-xs font-bold",
                isActive(href) ? "bg-white text-coral" : "bg-coral text-white",
              )}
            >
              {pending}
            </span>
          )}
        </Link>
      ))}
      <div className="mt-auto space-y-1 border-t border-line pt-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-muted hover:bg-elevated hover:text-white"
        >
          <ExternalLink className="size-4" aria-hidden="true" /> View website
        </Link>
        <button
          type="button"
          onClick={adminLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-muted hover:bg-elevated hover:text-white"
        >
          <LogOut className="size-4" aria-hidden="true" /> Log out
        </button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-dvh bg-night lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      {/* Sidebar (desktop) */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-surface p-5 lg:flex">
        <Link href="/admin" className="mb-8 flex items-center gap-3 px-2">
          <Image src={MASCOT} alt="" sizes="40px" className="h-10 w-auto" />
          <span>
            <span className="impact block text-2xl leading-none">Partner&apos;s Cafe</span>
            <span className="text-xs text-muted">Admin</span>
          </span>
        </Link>
        {nav}
      </aside>

      {/* Drawer (mobile) */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-night/80" onClick={() => setOpen(false)} aria-hidden="true" />
          <aside className="relative flex h-full w-72 max-w-[85vw] flex-col overflow-y-auto border-r border-line bg-surface p-5">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="mb-6 flex size-10 items-center justify-center self-end rounded-full bg-elevated"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
            {nav}
          </aside>
        </div>
      )}

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-line bg-night/95 px-3 py-3 backdrop-blur-md sm:gap-3 sm:px-8">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-line lg:hidden"
          >
            <MenuIcon className="size-5" aria-hidden="true" />
          </button>
          <div className="min-w-0 flex-1">
            {pending > 0 ? (
              <Link
                href="/admin/orders?tab=new"
                className="inline-flex h-10 max-w-full items-center gap-2 rounded-xl bg-coral px-3 text-sm font-bold whitespace-nowrap text-white"
              >
                <BellRing className="size-4 shrink-0 animate-pulse" aria-hidden="true" />
                <span className="truncate">
                  {pending} new<span className="max-sm:hidden"> order{pending > 1 ? "s" : ""} waiting</span>
                </span>
              </Link>
            ) : (
              <p className="flex items-center gap-2 text-sm whitespace-nowrap text-muted">
                <span className="size-2 rounded-full bg-veg" aria-hidden="true" /> All caught up
              </p>
            )}
          </div>
          {alarm.prefs.enabled && !alarm.armed && (
            <button
              type="button"
              onClick={alarm.arm}
              aria-label="Turn on sound"
              className="inline-flex h-10 shrink-0 animate-pulse items-center gap-2 rounded-xl bg-coral px-3 text-sm font-bold whitespace-nowrap text-white"
            >
              <Volume2 className="size-4" aria-hidden="true" />
              <span className="max-[420px]:hidden">Turn on sound</span>
            </button>
          )}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setAlertsOpen((v) => !v)}
              aria-expanded={alertsOpen}
              aria-label="Order alert settings"
              className="flex size-10 items-center justify-center rounded-xl border border-line hover:border-coral"
            >
              {alarm.prefs.enabled ? (
                <Volume2 className={alarm.armed ? "size-5 text-veg" : "size-5"} aria-hidden="true" />
              ) : (
                <VolumeX className="size-5 text-muted" aria-hidden="true" />
              )}
            </button>
            {alertsOpen && (
              <div className="absolute top-12 right-0 z-40 w-80 rounded-2xl border border-line bg-elevated p-4 max-sm:fixed max-sm:inset-x-3 max-sm:top-[4.25rem] max-sm:max-h-[calc(100dvh-5rem)] max-sm:w-auto max-sm:overflow-y-auto">
                <AlertControls alarm={alarm} />
              </div>
            )}
          </div>
          <span className="hidden shrink-0 items-center gap-2 text-sm sm:flex">
            <span className="flex size-9 items-center justify-center rounded-full bg-elevated font-bold">
              {admin?.name.charAt(0).toUpperCase()}
            </span>
            <span className="max-w-32 truncate text-muted max-md:hidden">{admin?.name}</span>
          </span>
        </header>
        <main className="px-3 py-6 min-[380px]:px-4 sm:px-8 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
