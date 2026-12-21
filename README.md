# Partner's Cafe — Website

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Framer Motion · Lucide.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start   # production
```

Requires Node.js 20.9+.

## Before going live

1. **Domain** — copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SITE_URL=https://your-domain.com`.
   This enables canonical URLs and gives absolute URLs to the sitemap, robots.txt, Open Graph and structured data.
2. **Menu** — `src/data/menu.ts` was typed in from a photo of the printed menu card. Check every price against the card.
   One pizza (name begins "Sal…", ₹260) is partly hidden in the photo, so it has `hidden: true` and does not show on the site. Confirm the name, then set `hidden: false`.
3. **Janakpuri outlet** — it uses the main number 7827154090. If it has its own phone number, add it to that outlet in `LOCATIONS`.
4. **WhatsApp** — the floating button and the contact form use 7827154090. Make sure this number is on WhatsApp.

## Where things live

| What | File |
|---|---|
| Business info: phone, outlets (`LOCATIONS`), links | `src/lib/constants.ts` |
| Menu items & prices | `src/data/menu.ts` |
| Images & alt text | `src/data/images.ts` (files in `public/images/`) |
| Navigation | `src/data/navigation.ts` |
| Ordering platforms / socials | `src/data/social-links.ts` |
| SEO helpers & JSON-LD | `src/lib/seo.ts` |
| Colours & fonts | `src/app/globals.css` (`@theme`) |

## Notes

- **Contact form:** no backend is connected. It checks what the visitor typed, then opens WhatsApp with the message filled in, so the message really reaches the cafe. The form says this on the page. If you add a backend later, keep the hidden honeypot field and validate again on the server with `src/lib/validation.ts`.
- **Structured data** uses only verified facts. It has no ratings, opening hours or coordinates. Add hours in `restaurantSchema()` once they are confirmed.
- **Fonts** (Fraunces, Manrope; SIL Open Font License) are kept in `src/fonts`, so the build does not need to reach Google Fonts.

## Online ordering (customer side)

| Page | What it does |
|---|---|
| `/menu` | Ordering menu: categories, search, veg/non-veg filter, ADD buttons, a sheet to choose momo style and portion, live cart (desktop) |
| `/cart` | Edit quantities, choose Delivery / Pickup and the outlet, see the bill |
| `/checkout` | Login required. Address (saved or new), pickup outlet, contact, instructions, Cash on Delivery / Pay at Outlet |
| `/orders`, `/orders/[id]` | Order history, status timeline, cancel (before the cafe confirms), reorder, call/WhatsApp the cafe |
| `/account` | Profile, saved addresses, change password, log out |
| `/login`, `/register` | Email + password |

### How the code is organised

- `src/config/store.ts`: ordering settings. **Delivery fee, packaging fee and minimum order are `null` until the cafe confirms them.** While a value is `null`, the site shows "Confirmed by cafe" instead of a number. `demoMode` shows the "preview" notices.
- `src/lib/catalog.ts`: builds the products and their variants (style × portion) from `src/data/menu.ts`, so prices live in one place.
- `src/services/`: `auth.ts` and `orders.ts` are the only places that read or write data. **Right now they save to the browser (localStorage).** To connect a backend, rewrite these function bodies to call your API. Pages and components don't need to change. Prices are recalculated in `placeOrder`, and the server must do the same.
- `src/hooks/useShop.ts`: React hooks for auth, cart, preferences and orders.
- `src/components/shop/`: all ordering UI.

## Admin dashboard (`/admin`)

The first visit to `/admin` creates the **owner account**. After that it shows a login screen.

| Page | What it does |
|---|---|
| Dashboard | New / in-progress / today's orders, today's sales, live orders, orders chart for the last 7 days, top items |
| Orders | Tabs (New, In progress, Completed, Cancelled, All), search, outlet/type filters, **Export CSV** (opens in Excel / Google Sheets). Opening an order shows the customer, address, items, bill and history, with buttons to Accept → Preparing → Out for delivery / Ready → Delivered / Picked up, cancel with a reason, call or WhatsApp the customer, and print an 80mm kitchen ticket |
| **Menu (CMS)** | Add, edit, duplicate, delete and reorder **items** and **categories**. Upload photos (compressed automatically) or pick a site photo. Pricing can be one price, Half/Full, or custom options (for example Style × Portion, like momos) with a price grid. Also: diet type, badge (Bestseller, Spicy, New…), sold-out switch, "sold only at outlet", menu backup download/restore, and reset to the original menu card |
| **Offers** | Coupon codes: flat ₹ or % off, maximum discount, minimum order, expiry date, once per customer, on/off. Active offers show on the homepage and checkout, and usage is counted |
| Customers | Registered customers with order count, amount spent and last order |
| Settings | Pause or resume each outlet, set delivery fee, packaging charge, minimum order and free-delivery limit, change the admin password |

### New-order alerts
While any order is still "Order placed" (not accepted or cancelled), the dashboard keeps going:
- A **loud alarm** repeats every 2.5 seconds. It has 4 loudness levels (default "Very loud") and a **Test sound** button, from the speaker icon in the top bar.
- The browser tab title flashes, phones vibrate, and **desktop notifications** pop up (turn them on in the same panel).
- **Keep screen on** stops the counter tablet from sleeping.

Browsers only allow sound after a click, so press **Turn on sound** once each time you open the dashboard, and keep the tab open.

### Not built yet (next phase)

Email/WhatsApp notifications to customer and admin, and a real database and server. Until then the admin panel only sees orders placed **in the same browser**, so use it on the same device for testing.
Until then:
- Orders stay in the customer's browser. The order page has a **"Send to cafe"** WhatsApp button so an order can still reach the cafe.
- Passwords are hashed in the browser for the demo only. A real backend must hash on the server.

## Brand theme

The colours, taken from the logo, are defined in `src/app/globals.css` (`@theme`):

| Token | Hex | Use |
|---|---|---|
| `night` | #1C1A1B | Page background |
| `surface` | #262324 | Cards and sections |
| `elevated` | #322E30 | Hover and raised surfaces |
| `line` | #3D383A | Borders and dividers |
| `muted` | #B5AFB1 | Secondary text |
| `coral` | #EC4560 | **Only** for CTAs, active states, cart count and badges |
| `cream` | #F6EDE3 | Heading emphasis, plus one light section (About CTA) |

Fonts: Montserrat for headings, Inter for body text, Bebas Neue (`.impact`) for the big hero and page titles. The mascot (`public/images/mascot.png`, cut from the logo) appears in the loader, empty cart/orders, the 404 page, the footer and the "Select service" popup.
