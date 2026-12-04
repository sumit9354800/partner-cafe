import { IMAGES } from "@/data/images";
import type { MenuSection } from "@/types";

/**
 * Partner's Cafe menu — transcribed from the cafe's printed in-store menu card
 * (public/images/menu-card.webp). All prices are in Indian Rupees.
 *
 * Editing guide:
 * - Half / full prices: { half: 75, full: 150 }
 * - Single price: 150
 * - Text price: "MRP"
 * - An item whose name could not be read clearly on the card is marked
 *   `hidden: true` and is not shown on the site until confirmed. Set it to
 *   false (and correct the name) once the owner confirms it.
 */

export const MENU_LAST_UPDATED_NOTE =
  "Prices as printed on our in-store menu card. Prices and availability may change — please confirm at the counter or on our delivery partners.";

const hf = (half: number, full: number) => ({ half, full });

export const MENU: MenuSection[] = [
  {
    kind: "matrix",
    id: "momos",
    title: "Momos",
    subtitle: "Half / Full · Platter is full only",
    blurb: "Pick a filling, then pick how you like it — steamed, fried, Afghani, kurkure or crispy gravy.",
    image: IMAGES.food2,
    styles: ["Steam", "Fried", "Afghani", "Kurkure", "Crispy Gravy", "Platter"],
    singlePriceStyles: ["Platter"],
    rows: [
      { name: "Veg", diet: "veg", prices: [hf(65, 130), hf(75, 150), hf(85, 170), hf(85, 170), hf(95, 180), 190] },
      { name: "Paneer", diet: "veg", prices: [hf(75, 150), hf(85, 160), hf(95, 190), hf(95, 190), hf(105, 200), 220] },
      { name: "Soya", diet: "veg", prices: [hf(75, 150), hf(85, 160), hf(95, 190), hf(95, 190), hf(105, 200), 220] },
      {
        name: "Cheese & Corn",
        diet: "veg",
        prices: [hf(95, 190), hf(105, 200), hf(115, 210), hf(115, 210), hf(125, 220), 250],
      },
      {
        name: "Chicken",
        diet: "non-veg",
        prices: [hf(75, 150), hf(85, 160), hf(95, 190), hf(95, 190), hf(105, 200), 220],
      },
      {
        name: "Mutton",
        diet: "non-veg",
        prices: [hf(105, 200), hf(115, 210), hf(130, 220), hf(125, 220), hf(135, 240), 270],
      },
    ],
  },
  {
    kind: "matrix",
    id: "tandoori-momos",
    title: "Tandoori Momos",
    subtitle: "Half / Full · Platter is full only",
    blurb: "Straight from the tandoor in five bold marinades.",
    image: IMAGES.food1,
    styles: ["Hotshot", "Tandoori", "Afghani", "Hariyali", "T-Lemon", "Platter"],
    singlePriceStyles: ["Platter"],
    rows: [
      { name: "Veg", diet: "veg", prices: [hf(95, 180), hf(105, 200), hf(105, 210), hf(105, 200), hf(105, 200), 210] },
      {
        name: "Paneer",
        diet: "veg",
        prices: [hf(105, 200), hf(115, 220), hf(115, 220), hf(115, 220), hf(115, 220), 240],
      },
      {
        name: "Soya",
        diet: "veg",
        prices: [hf(105, 200), hf(115, 220), hf(115, 220), hf(115, 220), hf(115, 220), 240],
      },
      {
        name: "Cheese & Corn",
        diet: "veg",
        prices: [hf(125, 220), hf(135, 240), hf(135, 240), hf(135, 240), hf(135, 240), 270],
      },
      {
        name: "Chicken",
        diet: "non-veg",
        prices: [hf(105, 200), hf(115, 220), hf(115, 220), hf(115, 220), hf(115, 220), 240],
      },
      {
        name: "Mutton",
        diet: "non-veg",
        prices: [hf(135, 240), hf(145, 250), hf(145, 250), hf(145, 250), hf(145, 250), 290],
      },
    ],
  },
  {
    kind: "list",
    id: "special-platters",
    title: "Special Platters",
    subtitle: "Built for the whole table",
    blurb: "A spread of tandoori favourites on one plate — order one for the table.",
    image: IMAGES.friesAndCoffee,
    groups: [
      {
        items: [
          { name: "Veg Tandoori Snacks Platter", diet: "veg", price: 260 },
          { name: "Paneer Tandoori Snacks Platter", diet: "veg", price: 360 },
          { name: "Non-Veg Tandoori Snacks Platter", diet: "non-veg", price: 360 },
        ],
      },
    ],
  },
  {
    kind: "list",
    id: "pizza",
    title: "Pizza",
    subtitle: "Fresh from the oven",
    blurb: "Thin, crisp and made to share.",
    image: IMAGES.food3,
    groups: [
      {
        items: [
          { name: "Margarita Pizza", diet: "veg", price: 150 },
          { name: "Gemini Pizza", diet: "veg", price: 190 },
          { name: "Leo Pizza", diet: "veg", price: 170 },
          { name: "Paneer Tikka Pizza", diet: "veg", price: 210 },
          { name: "Chicken Tikka Pizza", diet: "non-veg", price: 240 },
          { name: "Chicken Pizza", diet: "non-veg", price: 220 },
          { name: "Peri Peri Chicken Pizza", diet: "non-veg", price: 230 },
          // Name partly covered on the menu-card photo (begins "Sal…"). Confirm before showing.
          { name: "Salami Pizza", diet: "non-veg", price: 260, hidden: true },
        ],
      },
    ],
  },
  {
    kind: "list",
    id: "spring-rolls",
    title: "Spring Rolls",
    subtitle: "Half / Full",
    blurb: "Crisp rolls in paneer, soya, cheese corn and chicken — plain, kurkure or crispy gravy.",
    image: IMAGES.cheesePull,
    groups: [
      {
        items: [
          { name: "Paneer Roll", diet: "veg", price: hf(75, 150) },
          { name: "Kurkure Paneer Roll", diet: "veg", price: hf(85, 160) },
          { name: "Crispy Gravy Paneer Roll", diet: "veg", price: hf(95, 180) },
          { name: "Soya Roll", diet: "veg", price: hf(75, 150) },
          { name: "Kurkure Soya Roll", diet: "veg", price: hf(85, 160) },
          { name: "Crispy Gravy Soya Roll", diet: "veg", price: hf(95, 180) },
          { name: "Cheese Corn Roll", diet: "veg", price: hf(95, 190) },
          { name: "Kurkure Cheese Corn Roll", diet: "veg", price: hf(105, 200) },
          { name: "Crispy Gravy Cheese Corn Roll", diet: "veg", price: hf(115, 210) },
          { name: "Chicken Roll", diet: "non-veg", price: hf(75, 150) },
          { name: "Kurkure Chicken Roll", diet: "non-veg", price: hf(85, 170) },
          { name: "Crispy Gravy Chicken Roll", diet: "non-veg", price: hf(95, 180) },
        ],
      },
    ],
  },
  {
    kind: "list",
    id: "beverages",
    title: "Beverages, Shakes & Virgin Mojitos",
    subtitle: "Something to sip on",
    blurb: "Cold coffees, thick shakes and bright virgin mojitos.",
    image: IMAGES.coldCoffee,
    groups: [
      {
        title: "Coffee & Beverages",
        items: [
          { name: "Hot Chocolate", tag: "Hot", price: 130 },
          { name: "Vietnamese Cold Coffee", tag: "Cold", price: 160 },
          { name: "Caramel Cold Coffee", tag: "Cold", price: 130 },
          { name: "Irish Cold Coffee", tag: "Cold", price: 150 },
          { name: "Hazelnut Frappe", tag: "Cold", price: 130 },
          { name: "Cold Coffee", tag: "Cold", price: 100 },
          { name: "Hot Coffee", tag: "Hot", price: 70 },
          { name: "Water Bottle", price: "MRP" },
          { name: "Cold Drink", price: "MRP" },
        ],
      },
      {
        title: "Shakes",
        items: [
          { name: "Alphonso Mango Shake", price: 110 },
          { name: "Oreo Strawberry Shake", price: 130 },
          { name: "Strawberry Shake", price: 130 },
          { name: "Nutella Shake", price: 150 },
          { name: "Lotus Biscoff Shake", price: 160 },
          { name: "Caramel Biscoff Shake", price: 130 },
          { name: "Banana Biscoff Shake", price: 130 },
          { name: "Decadent Chocolate Shake", price: 210 },
          { name: "Cookie Crumble Shake", tag: "Special", price: 210 },
        ],
      },
      {
        title: "Virgin Mojitos",
        items: [
          { name: "Virgin Mojito", price: 100 },
          { name: "Blue Heaven Mojito", price: 100 },
          { name: "Strawberry Lust Mojito", price: 100 },
          { name: "Green Apple Mojito", price: 100 },
          { name: "Watermelon Mojito", price: 100 },
        ],
      },
    ],
  },
];

/** Category list for the sticky menu navigation. */
export const MENU_CATEGORIES = MENU.map(({ id, title }) => ({ id, title }));
