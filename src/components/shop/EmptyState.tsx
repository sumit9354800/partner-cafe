import type { ReactNode } from "react";
import { BrandArcs } from "@/components/shared/Icons";

export function EmptyState({
  icon,
  title,
  text,
  action,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="relative flex flex-col items-center overflow-hidden rounded-[2rem] border border-dashed border-charcoal/15 px-6 py-14 text-center">
      <BrandArcs className="pointer-events-none absolute -top-16 left-1/2 size-72 -translate-x-1/2 text-gold/15" />
      <span className="relative flex size-16 items-center justify-center rounded-full bg-charcoal text-gold">
        {icon}
      </span>
      <h2 className="relative mt-5 font-display text-3xl">{title}</h2>
      <p className="relative mt-2 max-w-sm text-sm text-charcoal/60">{text}</p>
      {action && <div className="relative mt-7">{action}</div>}
    </div>
  );
}
