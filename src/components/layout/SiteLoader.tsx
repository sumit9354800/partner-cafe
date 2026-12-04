import Image from "next/image";
import { IMAGES } from "@/data/images";

/**
 * Brief branded intro shown on the first page load of a session.
 * Pure CSS: it fades itself out even if JavaScript is slow or disabled,
 * and is skipped entirely for reduced-motion users and repeat loads.
 */
export function SiteLoader() {
  return (
    <div
      aria-hidden="true"
      className="site-loader pointer-events-none fixed inset-0 z-[200] flex flex-col items-center justify-center bg-charcoal"
    >
      <div className="site-loader__logo flex flex-col items-center">
        <Image src={IMAGES.logo.src} alt="" priority sizes="160px" className="size-36 sm:size-40" />
        <span className="mt-6 block h-px w-36 overflow-hidden bg-cream/10">
          <span className="site-loader__bar block h-full w-full bg-gold" />
        </span>
      </div>
    </div>
  );
}
