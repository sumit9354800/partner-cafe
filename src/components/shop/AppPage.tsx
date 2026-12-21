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
    <div className="min-h-[70svh] bg-night pt-24 pb-20 sm:pt-28">
      <div className={cn("container-x", !wide && "max-w-6xl")}>
        {back && (
          <Link
            href={back.href}
            className="mb-3 -ml-1 inline-flex min-h-10 items-center gap-1 px-1 text-sm font-semibold text-muted transition-colors hover:text-white"
          >
            <ChevronLeft className="size-4" aria-hidden="true" /> {back.label}
          </Link>
        )}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <h1 className="display text-[2rem] leading-tight min-[380px]:text-4xl sm:text-5xl">{title}</h1>
            {subtitle && <p className="mt-2 text-muted">{subtitle}</p>}
          </div>
          {actions}
        </div>
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}
