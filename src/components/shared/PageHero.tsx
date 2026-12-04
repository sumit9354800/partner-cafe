import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { BrandArcs } from "@/components/shared/Icons";

type PageHeroProps = {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  crumb: { name: string; path: string };
  children?: ReactNode;
};

/** Header band used at the top of inner pages. */
export function PageHero({ eyebrow, title, description, crumb, children }: PageHeroProps) {
  return (
    <section className="grain relative overflow-hidden bg-charcoal pt-36 pb-20 text-cream sm:pt-44 sm:pb-28">
      <BrandArcs className="pointer-events-none absolute top-1/2 -right-24 size-[34rem] -translate-y-1/2 text-gold/15 sm:-right-10" />
      <div className="container-x relative">
        <div className="rise" style={{ ["--delay" as string]: "0.05s" }}>
          <Breadcrumbs items={[crumb]} />
        </div>
        <p className="eyebrow rise mt-10 text-gold" style={{ ["--delay" as string]: "0.12s" }}>
          {eyebrow}
        </p>
        <h1
          className="display rise mt-5 max-w-4xl text-5xl leading-[1.02] sm:text-6xl lg:text-7xl"
          style={{ ["--delay" as string]: "0.2s" }}
        >
          {title}
        </h1>
        {description && (
          <p
            className="rise mt-7 max-w-2xl text-base leading-relaxed text-cream/70 sm:text-lg"
            style={{ ["--delay" as string]: "0.3s" }}
          >
            {description}
          </p>
        )}
        {children && (
          <div className="rise mt-10" style={{ ["--delay" as string]: "0.4s" }}>
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
