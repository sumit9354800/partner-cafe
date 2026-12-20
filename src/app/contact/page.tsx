import type { Metadata } from "next";
import Image from "next/image";
import { MapPin, Navigation, Phone } from "lucide-react";
import { CONTACT, LINKS, LOCATIONS } from "@/lib/constants";
import { BRAND_LOGOS, IMAGES } from "@/data/images";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/shared/PageHero";
import { Reveal } from "@/components/shared/Reveal";
import { BrandArcs, InstagramIcon, WhatsAppIcon } from "@/components/shared/Icons";
import { OutletExplorer } from "@/components/shared/OutletExplorer";
import { ContactForm } from "@/components/contact/ContactForm";

export const metadata: Metadata = pageMetadata({
  title: "Contact Us — Tilak Nagar & Janakpuri Outlets",
  description:
    "Contact Partner's Cafe: call +91 78271 54090 or WhatsApp us. Visit our outlets at Mall Rd, Tilak Nagar (Delhi 110018) and near Surajmal College, Janakpuri West (Delhi 110058).",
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
    label: "Outlets",
    value: `${LOCATIONS.length} in West Delhi`,
    href: "#outlets",
    icon: <MapPin className="size-5" aria-hidden="true" />,
    external: false,
  },
  {
    label: "Instagram",
    value: LINKS.instagramHandle,
    href: LINKS.instagram,
    icon: <InstagramIcon className="size-5" />,
    external: true,
  },
];

const OUTLET_IMAGES: Record<string, typeof IMAGES.storefront | undefined> = {
  "tilak-nagar": IMAGES.storefront,
};

const ORDER = [
  {
    href: LINKS.zomato,
    label: "Zomato",
    tile: "bg-[#E23744]",
    logo: <Image src={BRAND_LOGOS.zomato.src} alt="Zomato" sizes="120px" className="h-auto w-24" />,
  },
  {
    href: LINKS.swiggy,
    label: "Swiggy",
    tile: "bg-surface",
    logo: (
      <Image
        src={BRAND_LOGOS.swiggy.src}
        alt="Swiggy"
        width={BRAND_LOGOS.swiggy.width}
        height={BRAND_LOGOS.swiggy.height}
        className="h-auto w-24"
      />
    ),
  },
  {
    href: LINKS.district,
    label: "District",
    tile: "bg-[#5E31CA]",
    logo: <Image src={BRAND_LOGOS.district.src} alt="District" sizes="120px" className="h-auto w-24" />,
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact us"
        crumb={{ name: "Contact", path: "/contact" }}
        image={IMAGES.storefront}
        title={
          <>
            Let&apos;s <em className="text-cream">talk food</em>
          </>
        }
        description="Questions, group plans or a craving that can't wait — call, WhatsApp, or drop by either of our outlets."
      />

      <section className="bg-night py-20 sm:py-28" aria-label="Contact options">
        <div className="container-x">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {QUICK_ACTIONS.map((a, i) => (
              <Reveal as="li" key={a.label} delay={i * 0.06}>
                <a
                  href={a.href}
                  {...(a.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex h-full items-center gap-4 rounded-[1.5rem] border border-line bg-surface p-5 transition-all duration-500 ease-premium hover:-translate-y-1 hover:border-coral hover:bg-surface"
                >
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-elevated text-coral transition-colors duration-500 group-hover:bg-coral group-hover:text-white">
                    {a.icon}
                  </span>
                  <span>
                    <span className="block text-xs font-semibold tracking-[0.2em] text-muted uppercase">{a.label}</span>
                    <span className="mt-0.5 block font-semibold">{a.value}</span>
                  </span>
                  {a.external && <span className="sr-only"> (opens in a new tab)</span>}
                </a>
              </Reveal>
            ))}
          </ul>

          {/* Outlets */}
          <div id="outlets" className="mt-20">
            <Reveal>
              <p className="eyebrow text-coral">Our outlets</p>
              <h2 className="display mt-4 text-4xl sm:text-5xl">
                Two tables, <em className="text-cream">one family</em>
              </h2>
            </Reveal>
            <ul className="mt-10 grid gap-5 md:grid-cols-2">
              {LOCATIONS.map((loc, i) => {
                const photo = OUTLET_IMAGES[loc.id];
                return (
                  <Reveal as="li" key={loc.id} delay={i * 0.1}>
                    <article className="group flex h-full flex-col overflow-hidden rounded-[2rem] border border-line bg-surface">
                      <div className="relative h-56 overflow-hidden bg-elevated">
                        {photo ? (
                          <Image
                            src={photo.src}
                            alt={photo.alt}
                            fill
                            sizes="(min-width: 768px) 50vw, 100vw"
                            placeholder="blur"
                            className="object-cover object-[50%_35%] transition-transform duration-[1.4s] ease-premium group-hover:scale-105"
                          />
                        ) : (
                          <>
                            <BrandArcs className="absolute -top-10 -right-10 size-80 text-white/10 transition-transform duration-700 group-hover:rotate-6" />
                            <Image
                              src={IMAGES.logo.src}
                              alt=""
                              sizes="120px"
                              className="absolute top-1/2 left-10 size-28 -translate-y-1/2 rounded-2xl ring-1 ring-line"
                            />
                          </>
                        )}
                        <span className="absolute top-4 left-4 rounded-full bg-coral px-4 py-1.5 text-xs font-bold tracking-wide text-white">
                          Outlet {String(i + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col p-7">
                        <h3 className="display text-3xl">{loc.name}</h3>
                        <p className="mt-1 text-xs font-semibold tracking-[0.2em] text-coral uppercase">{loc.area}</p>
                        <address className="mt-4 flex-1 leading-relaxed text-muted not-italic">
                          {loc.lines.map((line) => (
                            <span key={line} className="block">
                              {line}
                            </span>
                          ))}
                        </address>
                        <div className="mt-6 flex flex-wrap gap-2">
                          <a
                            href={loc.directions}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-full bg-coral px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-coral-600"
                          >
                            <Navigation className="size-4" aria-hidden="true" /> Directions
                            <span className="sr-only"> to {loc.name} outlet (opens in a new tab)</span>
                          </a>
                          <a
                            href={LINKS.tel}
                            className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-semibold transition-colors hover:border-coral"
                          >
                            <Phone className="size-4" aria-hidden="true" /> Call
                          </a>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </ul>
          </div>

          {/* Form + order */}
          <div className="mt-20 grid gap-8 lg:grid-cols-12">
            <Reveal className="rounded-[2rem] border border-line bg-surface p-6 sm:p-10 lg:col-span-7">
              <h2 className="display text-4xl">Send us a message</h2>
              <p className="mt-3 mb-8 text-muted">We&apos;d love to hear from you.</p>
              <ContactForm />
            </Reveal>
            <div className="flex flex-col gap-6 lg:col-span-5">
              <Reveal className="relative min-h-72 flex-1 overflow-hidden rounded-[2rem]" delay={0.1}>
                <Image
                  src={IMAGES.friesAndCoffee.src}
                  alt={IMAGES.friesAndCoffee.alt}
                  fill
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  placeholder="blur"
                  className="object-cover"
                />
                <div className="absolute inset-0 to-transparent bg-night/60" aria-hidden="true" />
                <p className="absolute inset-x-6 bottom-6 font-display text-3xl text-white">
                  Can&apos;t make it in? <em className="text-cream">We deliver.</em>
                </p>
              </Reveal>
              <Reveal delay={0.15}>
                <ul className="grid grid-cols-3 gap-3">
                  {ORDER.map((o) => (
                    <li key={o.href}>
                      <a
                        href={o.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex h-20 items-center justify-center rounded-2xl ${o.tile} ring-1 ring-line transition-transform duration-500 ease-premium hover:-translate-y-1`}
                      >
                        {o.logo}
                        <span className="sr-only">Order on {o.label} (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-night pb-24 sm:pb-32" aria-labelledby="contact-map-title">
        <div className="container-x">
          <Reveal>
            <OutletExplorer headingId="contact-map-title" />
          </Reveal>
        </div>
      </section>
    </>
  );
}
