import logo from "../../public/images/cafe-log.webp";
import storefront from "../../public/images/cafe1.webp";
import food1 from "../../public/images/cafe2.webp";
import food2 from "../../public/images/cafe3.webp";
import food3 from "../../public/images/cafe4.webp";
import menuCard from "../../public/images/menu-card.webp";
import type { SiteImage } from "@/types";

/**
 * All imagery used on the site. Alt text describes what is visible,
 * without naming specific dishes that are not confirmed.
 */
export const IMAGES = {
  logo: {
    src: logo,
    alt: "Partner's Cafe logo — Taste of Brotherhood",
  },
  storefront: {
    src: storefront,
    alt: "Partner's Cafe storefront at night on Mall Road, Tilak Nagar, with the illuminated sign and guests dining inside",
    caption: "Our cafe on Mall Road, Tilak Nagar",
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
  menuCard: {
    src: menuCard,
    alt: "The printed Partner's Cafe in-store menu card listing momos, tandoori momos, platters, pizza, spring rolls and beverages",
    caption: "Our in-store menu card",
  },
} satisfies Record<string, SiteImage>;

export const GALLERY: SiteImage[] = [IMAGES.food2, IMAGES.storefront, IMAGES.food1, IMAGES.food3, IMAGES.menuCard];
