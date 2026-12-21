import Image from "next/image";
import Link from "next/link";
import { MapPin, Phone, ArrowUpRight } from "lucide-react";
import { NAV_ITEMS } from "@/data/navigation";
import { IMAGES, MASCOT } from "@/data/images";
import { ORDER_PLATFORMS, SOCIAL_LINKS } from "@/data/social-links";
import { CONTACT, LINKS, LOCATIONS, SITE } from "@/lib/constants";
import { BrandArcs } from "@/components/shared/Icons";
import { CopyrightYear } from "@/components/layout/CopyrightYear";

function ExternalItem({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex items-center gap-1.5 py-1.5 text-muted transition-colors hover:text-coral"
    >
      {label}
      <ArrowUpRight
        className="size-3.5 opacity-0 transition-all duration-300 group-hover:opacity-100"
        aria-hidden="true"
      />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export function Footer() {
  return (
    <footer className="grain relative overflow-hidden bg-surface text-white">
      <BrandArcs className="pointer-events-none absolute -bottom-40 -left-40 size-[36rem] text-white/10" />
      <div className="container-x relative">
        <div className="flex flex-col items-start justify-between gap-10 border-b border-line py-16 md:flex-row md:items-end">
          <div className="flex items-center gap-5">
            <Image src={MASCOT} alt="" sizes="80px" className="h-16 w-auto -rotate-12 sm:h-20" />
            <p className="display max-w-2xl text-3xl leading-tight sm:text-5xl">
              Good food is better <em className="text-cream">together.</em>
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-xl border border-line px-6 py-3 text-sm font-semibold transition-colors hover:border-coral"
          >
            Plan your visit <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-12 py-14 sm:py-16 lg:grid-cols-12">
          <div className="col-span-2 sm:col-span-1 lg:col-span-4">
            <Image
              src={IMAGES.logo.src}
              alt={IMAGES.logo.alt}
              sizes="96px"
              className="size-24 rounded-2xl ring-1 ring-line"
            />
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-muted">
              {SITE.name} — neighbourhood cafes in Tilak Nagar and Janakpuri, New Delhi. A place to share good food with
              friends and family. <span className="text-coral">{SITE.statement}.</span>
            </p>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-xs font-semibold tracking-[0.25em] text-coral uppercase">Explore</h2>
            <ul className="mt-4 space-y-1 text-sm">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="inline-flex py-1.5 text-muted transition-colors hover:text-coral">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-xs font-semibold tracking-[0.25em] text-coral uppercase">Order &amp; Follow</h2>
            <ul className="mt-4 space-y-1 text-sm">
              {ORDER_PLATFORMS.map((p) => (
                <li key={p.href}>
                  <ExternalItem href={p.href} label={p.label} />
                </li>
              ))}
              {SOCIAL_LINKS.filter((s) => !ORDER_PLATFORMS.some((p) => p.href === s.href)).map((s) => (
                <li key={s.href}>
                  <ExternalItem href={s.href} label={s.label} />
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-1 lg:col-span-4">
            <h2 className="text-xs font-semibold tracking-[0.25em] text-coral uppercase">Visit</h2>
            <address className="mt-5 space-y-5 text-sm not-italic">
              {LOCATIONS.map((loc) => (
                <a
                  key={loc.id}
                  href={loc.directions}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex gap-3 text-muted transition-colors hover:text-coral"
                >
                  <MapPin className="mt-0.5 size-4 shrink-0 text-coral" aria-hidden="true" />
                  <span>
                    <span className="block font-semibold text-white">{loc.name}</span>
                    {loc.full.replace(/, India$/, "")}
                  </span>
                </a>
              ))}
              <a href={LINKS.tel} className="flex gap-3 py-1 text-muted transition-colors hover:text-coral">
                <Phone className="mt-0.5 size-4 shrink-0 text-coral" aria-hidden="true" />
                {CONTACT.phoneDisplay}
              </a>
            </address>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-line py-8 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:pr-20">
          <p>
            © <CopyrightYear /> {SITE.name}. All rights reserved.
          </p>
          <p className="tracking-[0.2em] uppercase">{SITE.tagline}</p>
          <p>
            Crafted with care by{" "}
            <a
              href="https://www.alfasolution.net/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-coral underline-offset-4 transition-colors hover:text-coral hover:underline"
            >
              Alfa Solution
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
