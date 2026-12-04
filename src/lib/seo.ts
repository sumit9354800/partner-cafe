import type { Metadata } from "next";
import { BASE_URL, CONTACT, HAS_CONFIRMED_DOMAIN, LINKS, LOCATIONS, SITE } from "@/lib/constants";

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

/** Organization + one Restaurant per outlet, using only verified information. */
export function restaurantSchema() {
  const orgId = `${BASE_URL}/#organization`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: SITE.name,
        slogan: SITE.tagline,
        url: BASE_URL,
        logo: `${BASE_URL}/images/cafe-log.webp`,
        telephone: CONTACT.phoneE164,
        sameAs: [LINKS.instagram, LINKS.zomato, LINKS.swiggy, LINKS.district, LINKS.magicpin],
      },
      ...LOCATIONS.map((loc) => ({
        "@type": "Restaurant",
        "@id": `${BASE_URL}/#restaurant-${loc.id}`,
        name: `${SITE.name}, ${loc.name}`,
        description: SITE.description,
        parentOrganization: { "@id": orgId },
        url: BASE_URL,
        image: [`${BASE_URL}/images/cafe1.webp`, `${BASE_URL}/images/cafe2.webp`, `${BASE_URL}/images/cafe3.webp`],
        telephone: CONTACT.phoneE164,
        address: {
          "@type": "PostalAddress",
          streetAddress: loc.full.split(`, ${loc.locality}`)[0],
          addressLocality: `${loc.locality}, New Delhi`,
          addressRegion: "Delhi",
          postalCode: loc.postalCode,
          addressCountry: "IN",
        },
        hasMap: loc.directions,
        hasMenu: `${BASE_URL}/menu`,
        servesCuisine: ["Momos", "Tandoori Momos", "Pizza", "Spring Rolls", "Shakes", "Coffee"],
      })),
    ],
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
