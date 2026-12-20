import Image from "next/image";
import type { ReactNode } from "react";
import { MASCOT } from "@/data/images";
import { BrandArcs } from "@/components/shared/Icons";

/** Empty screens (cart, orders…) with the skull mascot as a friendly sticker. */
export function EmptyState({
  title,
  text,
  action,
}: {
  icon?: ReactNode;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="relative flex flex-col items-center overflow-hidden rounded-3xl border border-line bg-surface px-6 py-14 text-center">
      <BrandArcs className="pointer-events-none absolute -top-16 left-1/2 size-80 -translate-x-1/2 text-white/10" />
      <Image src={MASCOT} alt="" sizes="112px" className="relative h-24 w-auto -rotate-6 sm:h-28" />
      <h2 className="relative mt-6 font-display text-2xl font-extrabold sm:text-3xl">{title}</h2>
      <p className="relative mt-2 max-w-sm text-base text-muted">{text}</p>
      {action && <div className="relative mt-7">{action}</div>}
    </div>
  );
}
