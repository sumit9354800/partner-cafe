import { MapPin, Navigation, Phone } from "lucide-react";
import { ADDRESS, CONTACT, LINKS } from "@/lib/constants";
import { ButtonLink } from "@/components/shared/Button";
import { Reveal } from "@/components/shared/Reveal";
import { WhatsAppIcon } from "@/components/shared/Icons";
import { MapEmbed } from "@/components/shared/MapEmbed";

export function LocationSection() {
  return (
    <section className="bg-cream pb-24 sm:pb-32" aria-labelledby="location-title">
      <div className="container-x">
        <div className="grid overflow-hidden rounded-[2.5rem] bg-charcoal text-cream lg:grid-cols-2">
          <Reveal className="grain relative flex flex-col justify-between p-8 sm:p-12 lg:p-16">
            <div>
              <p className="eyebrow text-gold">Visit us</p>
              <h2 id="location-title" className="display mt-5 text-4xl leading-[1.05] sm:text-5xl">
                Find Your Way to <em className="text-gold">Partner&apos;s Cafe</em>
              </h2>
              <address className="mt-10 space-y-6 not-italic">
                <p className="flex gap-4">
                  <MapPin className="mt-1 size-5 shrink-0 text-gold" aria-hidden="true" />
                  <span className="text-lg leading-relaxed text-cream/80">
                    {ADDRESS.line1}, {ADDRESS.line2},<br />
                    {ADDRESS.locality}, {ADDRESS.city} {ADDRESS.postalCode}, {ADDRESS.country}
                  </span>
                </p>
                <p className="flex gap-4">
                  <Phone className="mt-1 size-5 shrink-0 text-gold" aria-hidden="true" />
                  <a href={LINKS.tel} className="text-lg text-cream/80 transition-colors hover:text-gold">
                    {CONTACT.phoneDisplay}
                  </a>
                </p>
              </address>
            </div>
            <div className="mt-12 flex flex-wrap gap-3">
              <ButtonLink href={LINKS.tel} icon={<Phone className="size-4" aria-hidden="true" />}>
                Call Now
              </ButtonLink>
              <ButtonLink href={LINKS.whatsapp} variant="outline-light" icon={<WhatsAppIcon className="size-4" />}>
                WhatsApp
              </ButtonLink>
              <ButtonLink
                href={LINKS.directions}
                variant="outline-light"
                icon={<Navigation className="size-4" aria-hidden="true" />}
              >
                Directions
              </ButtonLink>
            </div>
          </Reveal>
          <MapEmbed className="min-h-[22rem] lg:min-h-full" />
        </div>
      </div>
    </section>
  );
}
