import type { Metadata } from "next";
import { MapPin, Navigation, Phone } from "lucide-react";
import { ADDRESS, CONTACT, LINKS, SITE } from "@/lib/constants";
import { ORDER_PLATFORMS } from "@/data/social-links";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/shared/PageHero";
import { Reveal } from "@/components/shared/Reveal";
import { InstagramIcon, WhatsAppIcon } from "@/components/shared/Icons";
import { MapEmbed } from "@/components/shared/MapEmbed";
import { ContactForm } from "@/components/contact/ContactForm";

export const metadata: Metadata = pageMetadata({
  title: "Contact Us — Address, Phone & Directions",
  description:
    "Contact Partner's Cafe, Tilak Nagar: call +91 78271 54090, message on WhatsApp, or visit us at Double Story, 11/121, Mall Rd, Old Market, Tilak Nagar, Delhi 110018.",
  path: "/contact",
});

const QUICK_ACTIONS = [
  {
    label: "Call us",
    value: CONTACT.phoneDisplay,
    href: LINKS.tel,
    icon: <Phone className="size-5" aria-hidden="true" />,
    external: false,
  },
  {
    label: "WhatsApp",
    value: "Chat with the cafe",
    href: LINKS.whatsapp,
    icon: <WhatsAppIcon className="size-5" />,
    external: true,
  },
  {
    label: "Directions",
    value: "Open in Google Maps",
    href: LINKS.directions,
    icon: <Navigation className="size-5" aria-hidden="true" />,
    external: true,
  },
  {
    label: "Instagram",
    value: LINKS.instagramHandle,
    href: LINKS.instagram,
    icon: <InstagramIcon className="size-5" />,
    external: true,
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact us"
        crumb={{ name: "Contact", path: "/contact" }}
        title={
          <>
            Let&apos;s <em className="text-gold">talk food</em>
          </>
        }
        description="Questions, group plans or a craving that can't wait — reach out the way that suits you."
      />

      <section className="bg-cream py-20 sm:py-28" aria-label="Contact options">
        <div className="container-x">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {QUICK_ACTIONS.map((a, i) => (
              <Reveal as="li" key={a.label} delay={i * 0.06}>
                <a
                  href={a.href}
                  {...(a.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex h-full items-center gap-4 rounded-[1.5rem] border border-charcoal/10 bg-white/60 p-5 transition-all duration-500 ease-premium hover:-translate-y-1 hover:border-gold hover:bg-white"
                >
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-charcoal text-gold transition-colors duration-500 group-hover:bg-gold group-hover:text-charcoal">
                    {a.icon}
                  </span>
                  <span>
                    <span className="block text-xs font-semibold tracking-[0.2em] text-charcoal/50 uppercase">
                      {a.label}
                    </span>
                    <span className="mt-0.5 block font-semibold">{a.value}</span>
                  </span>
                  {a.external && <span className="sr-only"> (opens in a new tab)</span>}
                </a>
              </Reveal>
            ))}
          </ul>

          <div className="mt-16 grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Reveal>
                <p className="eyebrow text-gold-700">Visit</p>
                <h2 className="display mt-5 text-4xl sm:text-5xl">{SITE.name}</h2>
                <address className="mt-8 space-y-5 not-italic">
                  <p className="flex gap-4 text-lg leading-relaxed text-charcoal/75">
                    <MapPin className="mt-1.5 size-5 shrink-0 text-gold-700" aria-hidden="true" />
                    <span>
                      {ADDRESS.line1},<br />
                      {ADDRESS.line2},<br />
                      {ADDRESS.locality}, {ADDRESS.city} {ADDRESS.postalCode}, {ADDRESS.country}
                    </span>
                  </p>
                  <p className="flex gap-4 text-lg">
                    <Phone className="mt-1 size-5 shrink-0 text-gold-700" aria-hidden="true" />
                    <a href={LINKS.tel} className="text-charcoal/75 transition-colors hover:text-rose">
                      {CONTACT.phoneDisplay}
                    </a>
                  </p>
                </address>
              </Reveal>

              <Reveal className="mt-10" delay={0.1}>
                <p className="text-xs font-semibold tracking-[0.25em] text-charcoal/50 uppercase">Order online</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {ORDER_PLATFORMS.map((p) => (
                    <li key={p.href}>
                      <a
                        href={p.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex rounded-full border border-charcoal/15 px-5 py-2.5 text-sm font-semibold transition-colors hover:border-charcoal hover:bg-charcoal hover:text-cream"
                      >
                        {p.label}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </Reveal>

              <Reveal className="mt-10 overflow-hidden rounded-[2rem]" delay={0.15}>
                <MapEmbed className="aspect-[4/3]" />
              </Reveal>
            </div>

            <Reveal
              className="rounded-[2rem] border border-charcoal/10 bg-cream-200 p-6 sm:p-10 lg:col-span-7"
              delay={0.1}
            >
              <h2 className="display text-4xl">Send us a message</h2>
              <p className="mt-3 mb-8 text-charcoal/60">We&apos;d love to hear from you.</p>
              <ContactForm />
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
