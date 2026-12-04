import type { Metadata } from "next";
import { ADDRESS, BASE_URL, CONTACT, HAS_CONFIRMED_DOMAIN, LINKS, SITE } from "@/lib/constants";

type PageMetaInput = {
  title: string;
  description: string;
  path: `/${string}` | "/";
};

/** Builds per-page metadata: unique title/description, OG, Twitter, and a canonical URL once the domain is set. */
export function pageMetadata({ title, description, path }: PageMetaInput): Metadata {
  return {
    title,
    description,
    ...(HAS_CONFIRMED_DOMAIN ? { alternates: { canonical: path } } : {}),
    openGraph: {
      title: `${title} | ${SITE.name}`,
      description,
      url: path,
      siteName: SITE.name,
      locale: SITE.locale,
      type: "website",
      images: [{ url: "/images/og-image.jpg", width: 1200, height: 630, alt: `${SITE.name} — ${SITE.tagline}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE.name}`,
      description,
      images: ["/images/og-image.jpg"],
    },
  };
}

/** Restaurant structured data using only verified information. */
export function restaurantSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "@id": `${BASE_URL}/#restaurant`,
    name: SITE.name,
    slogan: SITE.tagline,
    description: SITE.description,
    url: BASE_URL,
    logo: `${BASE_URL}/images/cafe-log.webp`,
    image: [`${BASE_URL}/images/cafe1.webp`, `${BASE_URL}/images/cafe2.webp`, `${BASE_URL}/images/cafe3.webp`],
    telephone: CONTACT.phoneE164,
    address: {
      "@type": "PostalAddress",
      streetAddress: `${ADDRESS.line1}, ${ADDRESS.line2}`,
      addressLocality: `${ADDRESS.locality}, New Delhi`,
      addressRegion: ADDRESS.city,
      postalCode: ADDRESS.postalCode,
      addressCountry: ADDRESS.countryCode,
    },
    hasMap: LINKS.directions,
    hasMenu: `${BASE_URL}/menu`,
    servesCuisine: ["Momos", "Tandoori Momos", "Pizza", "Spring Rolls", "Shakes", "Coffee"],
    sameAs: [LINKS.instagram, LINKS.zomato, LINKS.swiggy, LINKS.district, LINKS.magicpin],
  };
}

export function breadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${BASE_URL}${item.path === "/" ? "" : item.path}`,
    })),
  };
}
