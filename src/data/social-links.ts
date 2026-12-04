import { LINKS } from "@/lib/constants";
import type { ExternalLink } from "@/types";

export const ORDER_PLATFORMS: ExternalLink[] = [
  {
    label: "Zomato",
    href: LINKS.zomato,
    description: "Browse the menu and order for delivery on Zomato.",
  },
  {
    label: "Swiggy",
    href: LINKS.swiggy,
    description: "Get your favourites delivered through Swiggy.",
  },
  {
    label: "District",
    href: LINKS.district,
    description: "Explore our dining page and plan your visit.",
  },
];

export const SOCIAL_LINKS: ExternalLink[] = [
  { label: "Instagram", href: LINKS.instagram },
  { label: "Zomato", href: LINKS.zomato },
  { label: "Swiggy", href: LINKS.swiggy },
  { label: "District", href: LINKS.district },
  { label: "Magicpin", href: LINKS.magicpin },
];
