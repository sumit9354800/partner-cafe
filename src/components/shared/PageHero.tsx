import Image from "next/image";
import type { ReactNode } from "react";
import type { SiteImage } from "@/types";
import { cn } from "@/lib/utils";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { BrandArcs } from "@/components/shared/Icons";

type PageHeroProps = {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  crumb: { name: string; path: string };
  children?: ReactNode;
  /** Optional visual shown beside the text on large screens. */
  aside?: ReactNode;
  /** Full-bleed banner photo behind the heading. */
  image?: SiteImage;
  /** Shorter banner, for pages where content should start sooner. */
  compact?: boolean;
};

const delay = (s: number) => ({ ["--delay" as string]: `${s}s` });

/** Header banner used at the top of inner pages. */
export function PageHero({ eyebrow, title, description, crumb, children, aside, image, compact }: PageHeroProps) {
  return (
    <section
      className={cn(
        "grain relative isolate overflow-hidden bg-charcoal text-cream",
        image
          ? compact
            ? "flex min-h-[46svh] items-end pt-32 pb-12 sm:min-h-[52svh] sm:pb-14"
            : "flex min-h-[78svh] items-end pt-40 pb-20 sm:min-h-[82svh] sm:pb-24"
          : "pt-36 pb-20 sm:pt-44 sm:pb-28",
      )}
    >
      {image && (
        <>
          <div className="hero-kenburns absolute inset-0 -z-20">
            <Image
              src={image.src}
              alt=""
              fill
              priority
              sizes="100vw"
              placeholder="blur"
              className="object-cover"
              style={{ objectPosition: image.position }}
            />
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(33,30,29,0.95)_0%,rgba(33,30,29,0.78)_45%,rgba(33,30,29,0.35)_100%)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 -z-10 h-2/5 bg-gradient-to-t from-charcoal to-transparent"
          />
        </>
      )}
      <BrandArcs className="pointer-events-none absolute top-1/2 -right-24 -z-10 size-[34rem] -translate-y-1/2 text-gold/15 sm:-right-10" />

      <div className={cn("container-x relative", aside ? "grid items-center gap-14 lg:grid-cols-2" : undefined)}>
        <div>
          <div className="rise" style={delay(0.05)}>
            <Breadcrumbs items={[crumb]} />
          </div>
          <p className="eyebrow rise mt-10 text-gold" style={delay(0.12)}>
            {eyebrow}
          </p>
          <h1
            className="display rise mt-5 max-w-4xl text-5xl leading-[1.02] sm:text-6xl lg:text-7xl"
            style={delay(0.2)}
          >
            {title}
          </h1>
          {description && (
            <p className="rise mt-7 max-w-2xl text-base leading-relaxed text-cream/75 sm:text-lg" style={delay(0.3)}>
              {description}
            </p>
          )}
          {children && (
            <div className="rise mt-10" style={delay(0.4)}>
              {children}
            </div>
          )}
        </div>
        {aside}
      </div>

      {image && !compact && (
        <span
          aria-hidden="true"
          className="rise absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[0.6rem] font-semibold tracking-[0.3em] text-cream/50 uppercase sm:flex"
          style={delay(0.8)}
        >
          Scroll
          <span className="scroll-cue block h-10 w-px bg-gradient-to-b from-gold to-transparent" />
        </span>
      )}
    </section>
  );
}
