/**
 * Single source of truth for verified business information.
 * Only facts supplied by the owner (or printed on the cafe's own signage /
 * menu card) belong here. Do not add ratings, hours or claims that have not
 * been confirmed.
 */

const RAW_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.trim();

export const SITE = {
  name: "Partner's Cafe",
  tagline: "Taste of Brotherhood",
  statement: "Your Health Is Our Wealth",
  description:
    "Partner's Cafe in Tilak Nagar, New Delhi — momos, tandoori momos, spring rolls, pizza, shakes and virgin mojitos. Taste of Brotherhood.",
  /** Set NEXT_PUBLIC_SITE_URL once the domain is confirmed. */
  url: RAW_SITE_URL ? RAW_SITE_URL.replace(/\/$/, "") : undefined,
  locale: "en_IN",
} as const;

/** Absolute base URL used for metadata. Falls back to localhost in development. */
export const BASE_URL = SITE.url ?? "http://localhost:3000";
export const HAS_CONFIRMED_DOMAIN = Boolean(SITE.url);

export const CONTACT = {
  phoneDisplay: "+91 78271 54090",
  phoneE164: "+917827154090",
  whatsappNumber: "917827154090",
} as const;

export const ADDRESS = {
  line1: "Double Story, 11/121, Mall Rd",
  line2: "Old Market, Central Market",
  locality: "Tilak Nagar",
  city: "Delhi",
  postalCode: "110018",
  country: "India",
  countryCode: "IN",
  full: "Double Story, 11/121, Mall Rd, Old Market, Central Market, Tilak Nagar, Delhi, 110018, India",
} as const;

const mapsQuery = encodeURIComponent(`Partner's Cafe, ${ADDRESS.full}`);

export const LINKS = {
  tel: `tel:${CONTACT.phoneE164}`,
  whatsapp: `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent("Hi Partner's Cafe! I have a query.")}`,
  directions: `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`,
  mapEmbed: `https://www.google.com/maps?q=${mapsQuery}&output=embed`,
  instagram: "https://www.instagram.com/partners_cafe2021/?hl=en",
  instagramHandle: "@partners_cafe2021",
  zomato: "https://www.zomato.com/ncr/partners-cafe-1-tilak-nagar-new-delhi",
  swiggy: "https://www.swiggy.com/city/delhi/partners-cafe-janakpuri-rest1027779",
  district: "https://www.district.in/dining/ncr/partners-cafe-1-tilak-nagar-new-delhi",
  magicpin: "https://magicpin.in/New-Delhi/Tilak-Nagar/Restaurant/Partners-Cafe/store/913ba9/reviews",
} as const;

export function whatsappLink(message: string) {
  return `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
