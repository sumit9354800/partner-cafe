import logo from "../../public/images/cafe-log.webp";
import storefront from "../../public/images/cafe1.webp";
import food1 from "../../public/images/cafe2.webp";
import food2 from "../../public/images/cafe3.webp";
import food3 from "../../public/images/cafe4.webp";
import sandwiches from "../../public/images/cafe5.webp";
import friesPlate from "../../public/images/cafe6.webp";
import storefrontDay from "../../public/images/cafe7.webp";
import interiorGuests from "../../public/images/cafe8.webp";
import coldCoffee from "../../public/images/cafe9.webp";
import friesAndCoffee from "../../public/images/cafe10.webp";
import cheesePull from "../../public/images/cafe11.webp";
import interiorEvening from "../../public/images/cafe12.webp";
import menuCard from "../../public/images/menu-card.webp";
import mascot from "../../public/images/mascot.png";
import zomatoLogo from "../../public/images/brands/zomato.webp";
import districtLogo from "../../public/images/brands/district.webp";
import type { GalleryImage, SiteImage } from "@/types";

/**
 * All imagery used on the site. Alt text describes what is visible,
 * without naming specific dishes that are not confirmed.
 */
export const IMAGES = {
  logo: { src: logo, alt: "Partner's Cafe logo — Taste of Brotherhood" },
  storefront: {
    src: storefront,
    alt: "Partner's Cafe storefront at night on Mall Road, Tilak Nagar, with the illuminated sign and guests dining inside",
    caption: "Mall Road, after dark",
  },
  storefrontDay: {
    src: storefrontDay,
    alt: "Partner's Cafe storefront in daylight with the sign reading Momos, Rolls, Fries, Shakes",
    caption: "Our front door",
  },
  interiorGuests: {
    src: interiorGuests,
    alt: "Inside Partner's Cafe: a long, bright dining room with grey benches, black chairs and guests at their tables",
    caption: "A full house",
  },
  interiorEvening: {
    src: interiorEvening,
    alt: "Partner's Cafe dining room with glowing arched mirrors, red and white balloons and rows of tables",
    caption: "Lit up for an evening",
  },
  food1: {
    src: food1,
    alt: "A plate of momos coated in a creamy sauce with herbs, served with red and green chutneys",
    caption: "Comfort in every bite",
  },
  food2: {
    src: food2,
    alt: "Crispy coated momos on a black plate with three dipping sauces",
    caption: "Crunch you can hear",
  },
  food3: {
    src: food3,
    alt: "Two thin-crust pizzas with fresh greens on a wooden board",
    caption: "Made to share",
  },
  sandwiches: {
    src: sandwiches,
    alt: "Grill-marked toasted sandwiches with a spiced filling, stacked on a leaf plate",
    caption: "Hot off the grill",
  },
  cheesePull: {
    src: cheesePull,
    alt: "Hands pulling apart a crisp, golden toasted snack with a stretchy cheese filling",
    caption: "That cheese pull",
  },
  friesPlate: {
    src: friesPlate,
    alt: "A white bowl of fries topped with a red sauce and chopped herbs",
    caption: "Loaded and saucy",
  },
  friesAndCoffee: {
    src: friesAndCoffee,
    alt: "Masala-coated fries with three dips, two cold coffees and a Partner's Cafe water bottle on a table inside the cafe",
    caption: "Table for two",
  },
  coldCoffee: {
    src: coldCoffee,
    alt: "Two cold coffees with chocolate drizzle and black lids on a table at the cafe",
    position: "50% 72%",
    caption: "Cold coffee, done right",
  },
  menuCard: {
    src: menuCard,
    alt: "The printed Partner's Cafe in-store menu card listing momos, tandoori momos, platters, pizza, spring rolls and beverages",
    caption: "Our in-store menu card",
  },
} satisfies Record<string, SiteImage>;

/** The skull mascot from the logo, for loaders, empty states and stickers. */
export const MASCOT = mascot;

export const BRAND_LOGOS = {
  zomato: { src: zomatoLogo, alt: "Zomato" },
  district: { src: districtLogo, alt: "District" },
  swiggy: { src: "/images/brands/swiggy.svg", alt: "Swiggy", width: 159, height: 49 },
} as const;

export const GALLERY: GalleryImage[] = [
  { ...IMAGES.interiorEvening, category: "cafe" },
  { ...IMAGES.food2, category: "food" },
  { ...IMAGES.coldCoffee, category: "drinks" },
  { ...IMAGES.cheesePull, category: "food" },
  { ...IMAGES.storefront, category: "cafe" },
  { ...IMAGES.sandwiches, category: "food" },
  { ...IMAGES.friesAndCoffee, category: "drinks" },
  { ...IMAGES.food1, category: "food" },
  { ...IMAGES.interiorGuests, category: "cafe" },
  { ...IMAGES.friesPlate, category: "food" },
  { ...IMAGES.storefrontDay, category: "cafe" },
  { ...IMAGES.food3, category: "food" },
  { ...IMAGES.menuCard, category: "cafe" },
];

/** Instagram reels from @partners_cafe2021, shown as lightweight iframe embeds. */
export const INSTAGRAM_REELS = [
  "https://www.instagram.com/reel/DgSt-3HT83M/",
  "https://www.instagram.com/reel/DgK52e9TQIz/",
];
