import type { Metadata } from "next";
import Image from "next/image";
import { Bike, MapPin, Navigation, Phone, ShoppingBag } from "lucide-react";
import { IMAGES } from "@/data/images";
import { LINKS, LOCATIONS } from "@/lib/constants";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/shared/PageHero";
import { Reveal } from "@/components/shared/Reveal";
import { OutletExplorer } from "@/components/shared/OutletExplorer";
import { BrandArcs } from "@/components/shared/Icons";

export const metadata: Metadata = pageMetadata({
  title: "Find an Outlet — Tilak Nagar & Janakpuri",
  description:
    "Find Partner's Cafe near you: Mall Rd, Tilak Nagar (Delhi 110018) and near Surajmal College, Janakpuri West (Delhi 110058). Directions, call, delivery and pickup.",
  path: "/outlets",
});

const PHOTOS: Record<string, typeof IMAGES.storefront | undefined> = {
  "tilak-nagar": IMAGES.storefront,
};

export default function OutletsPage() {
  return (
    <>
      <PageHero
        compact
        eyebrow="Our outlets"
        crumb={{ name: "Outlets", path: "/outlets" }}
        image={IMAGES.storefrontDay}
        title="Find a Partner's Cafe"
        description="Two outlets in West Delhi. Order for delivery, or pick up from the one nearest you."
      />

      <section className="bg-night py-14 sm:py-20" aria-label="Outlets">
        <div className="container-x">
          <ul className="grid gap-5 md:grid-cols-2">
            {LOCATIONS.map((loc, i) => {
              const photo = PHOTOS[loc.id];
              return (
                <Reveal as="li" key={loc.id} delay={i * 0.08}>
                  <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface transition-colors duration-300 hover:border-coral/70">
                    <div className="relative h-48 overflow-hidden bg-elevated">
                      {photo ? (
                        <Image
                          src={photo.src}
                          alt={photo.alt}
                          fill
                          sizes="(min-width: 768px) 50vw, 100vw"
                          placeholder="blur"
                          className="object-cover object-[50%_35%] transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <BrandArcs className="absolute -top-10 -right-10 size-80 text-white/10" />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h2 className="font-display text-xl font-extrabold tracking-wide uppercase">
                            {loc.name}, Delhi
                          </h2>
                          <p className="mt-0.5 text-sm text-muted">{loc.area}</p>
                        </div>
                        <div className="flex gap-2">
                          <a
                            href={LINKS.tel}
                            aria-label={`Call Partner's Cafe ${loc.name}`}
                            className="flex size-11 items-center justify-center rounded-full border border-line bg-elevated hover:border-coral"
                          >
                            <Phone className="size-4" aria-hidden="true" />
                          </a>
                          <a
                            href={loc.directions}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Directions to ${loc.name} outlet (opens in a new tab)`}
                            className="flex size-11 items-center justify-center rounded-full border border-line bg-elevated hover:border-coral"
                          >
                            <Navigation className="size-4" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                      <p className="mt-4 flex flex-1 gap-2.5 text-base leading-relaxed text-white/90">
                        <MapPin className="mt-1 size-4 shrink-0 text-coral" aria-hidden="true" />
                        {loc.full.replace(/, India$/, "")}
                      </p>
                      <ul className="mt-5 flex gap-5 border-t border-line pt-4 text-sm text-muted">
                        <li className="flex items-center gap-1.5">
                          <Bike className="size-4" aria-hidden="true" /> Delivery
                        </li>
                        <li className="flex items-center gap-1.5">
                          <ShoppingBag className="size-4" aria-hidden="true" /> Pickup
                        </li>
                      </ul>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </ul>

          <Reveal className="mt-12">
            <OutletExplorer headingId="outlet-map-title" />
          </Reveal>
        </div>
      </section>
    </>
  );
}
