"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import * as m from "framer-motion/m";
import { MapPin, Navigation, Phone } from "lucide-react";
import { CONTACT, LINKS, LOCATIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/shared/Button";
import { WhatsAppIcon } from "@/components/shared/Icons";

/** Outlet switcher: tabs for each cafe, with address, actions and a live map. */
export function OutletExplorer({ headingId }: { headingId?: string }) {
  const [activeId, setActiveId] = useState(LOCATIONS[0].id);
  const active = LOCATIONS.find((l) => l.id === activeId) ?? LOCATIONS[0];

  return (
    <div className="grid overflow-hidden rounded-[2.5rem] bg-charcoal text-cream lg:grid-cols-2">
      <div className="grain relative flex flex-col justify-between p-8 sm:p-12 lg:p-14">
        <div>
          <p className="eyebrow text-gold">Visit us · {LOCATIONS.length} outlets</p>
          <h2 id={headingId} className="display mt-5 text-4xl leading-[1.05] sm:text-5xl">
            Find Your Way to <em className="text-gold">Partner&apos;s Cafe</em>
          </h2>

          <div
            role="tablist"
            aria-label="Choose an outlet"
            className="mt-9 inline-flex rounded-full border border-cream/15 p-1"
          >
            {LOCATIONS.map((loc) => (
              <button
                key={loc.id}
                type="button"
                role="tab"
                id={`tab-${loc.id}`}
                aria-selected={loc.id === activeId}
                aria-controls={`panel-${loc.id}`}
                onClick={() => setActiveId(loc.id)}
                className={cn(
                  "relative rounded-full px-5 py-2.5 text-sm font-semibold transition-colors duration-300",
                  loc.id === activeId
                    ? "bg-gold text-charcoal shadow-[0_8px_24px_-10px_rgba(217,164,65,0.8)]"
                    : "text-cream/70 hover:text-cream",
                )}
              >
                {loc.name}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <m.div
              key={active.id}
              id={`panel-${active.id}`}
              role="tabpanel"
              aria-labelledby={`tab-${active.id}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <address className="mt-9 space-y-5 not-italic">
                <p className="flex gap-4">
                  <MapPin className="mt-1 size-5 shrink-0 text-gold" aria-hidden="true" />
                  <span className="text-lg leading-relaxed text-cream/80">
                    <span className="block text-xs font-semibold tracking-[0.2em] text-gold/80 uppercase">
                      {active.area}
                    </span>
                    {active.lines.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </span>
                </p>
                <p className="flex gap-4">
                  <Phone className="mt-1 size-5 shrink-0 text-gold" aria-hidden="true" />
                  <a href={LINKS.tel} className="text-lg text-cream/80 transition-colors hover:text-gold">
                    {CONTACT.phoneDisplay}
                  </a>
                </p>
              </address>
            </m.div>
          </AnimatePresence>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href={LINKS.tel} icon={<Phone className="size-4" aria-hidden="true" />}>
            Call Now
          </ButtonLink>
          <ButtonLink href={LINKS.whatsapp} variant="outline-light" icon={<WhatsAppIcon className="size-4" />}>
            WhatsApp
          </ButtonLink>
          <ButtonLink
            href={active.directions}
            variant="outline-light"
            icon={<Navigation className="size-4" aria-hidden="true" />}
          >
            Directions
          </ButtonLink>
        </div>
      </div>

      <div className="relative min-h-[22rem] bg-charcoal-700 lg:min-h-full">
        <AnimatePresence mode="wait">
          <m.iframe
            key={active.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            title={`Map showing Partner's Cafe, ${active.name}`}
            src={active.mapEmbed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 size-full border-0 grayscale-[35%] contrast-[1.05]"
            allowFullScreen
          />
        </AnimatePresence>
        <a
          href={active.directions}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute right-4 bottom-4 z-10 rounded-full bg-charcoal/90 px-4 py-2 text-xs font-semibold text-cream shadow-lg backdrop-blur-sm transition-colors hover:bg-gold hover:text-charcoal"
        >
          Open {active.name} in Google Maps
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </div>
  );
}
