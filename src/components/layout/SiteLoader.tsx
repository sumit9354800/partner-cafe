import Image from "next/image";
import { MASCOT } from "@/data/images";

/**
 * Brief branded intro on the first page load of a session: the skull mascot.
 * Pure CSS, fades itself out even without JavaScript; skipped for repeat
 * loads and reduced-motion users.
 */
export function SiteLoader() {
  return (
    <div
      aria-hidden="true"
      className="site-loader pointer-events-none fixed inset-0 z-[200] flex flex-col items-center justify-center bg-night"
    >
      <div className="site-loader__logo flex flex-col items-center">
        <Image src={MASCOT} alt="" priority sizes="128px" className="h-28 w-auto sm:h-32" />
        <p className="impact mt-5 text-3xl text-white">Partner&apos;s Cafe</p>
        <span className="mt-4 block h-1 w-32 overflow-hidden rounded-full bg-line">
          <span className="site-loader__bar block h-full w-full bg-coral" />
        </span>
      </div>
    </div>
  );
}
