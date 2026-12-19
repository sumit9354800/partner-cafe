import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

/** Plain page frame for app screens (cart, checkout, account…). */
export function AppPage({
  title,
  subtitle,
  back,
  actions,
  children,
  wide,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  back?: { href: string; label: string };
  actions?: ReactNode;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="min-h-[70svh] bg-cream pt-24 pb-20 sm:pt-28">
      <div className={cn("container-x", !wide && "max-w-6xl")}>
        {back && (
          <Link
            href={back.href}
            className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-charcoal/55 transition-colors hover:text-charcoal"
          >
            <ChevronLeft className="size-4" aria-hidden="true" /> {back.label}
          </Link>
        )}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="display text-4xl leading-tight sm:text-5xl">{title}</h1>
            {subtitle && <p className="mt-2 text-charcoal/60">{subtitle}</p>}
          </div>
          {actions}
        </div>
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}
