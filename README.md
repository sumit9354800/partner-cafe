# Partner's Cafe — Website

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Framer Motion · Lucide.

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in DATABASE_URL and ADMIN_SETUP_KEY at least
npm run dev        # http://localhost:3000
npm run build && npm start   # production
```

Requires Node.js 20.9+ and a MySQL / MariaDB database. The tables are created automatically on the first request, and the menu starts as the printed menu card.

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

- **Contact form:** it is not connected to the backend. It checks what the visitor typed, then opens WhatsApp with the message filled in, so the message really reaches the cafe. The form says this on the page. If you add a backend later, keep the hidden honeypot field and validate again on the server with `src/lib/validation.ts`.
- **Structured data** uses only verified facts. It has no ratings, opening hours or coordinates. Add hours in `restaurantSchema()` once they are confirmed.
- **Fonts** (Fraunces, Manrope; SIL Open Font License) are kept in `src/fonts`, so the build does not need to reach Google Fonts.

## Online ordering (customer side)

| Page | What it does |
|---|---|
| `/menu` | Ordering menu: categories, search, veg/non-veg filter, ADD buttons, a sheet to choose momo style and portion, live cart (desktop) |
| `/cart` | Edit quantities, choose Delivery / Pickup and the outlet, see the bill |
| `/checkout` | Login required. Address (saved or new), pickup outlet, contact, instructions, Cash on Delivery / Pay at Outlet |
| `/orders`, `/orders/[id]` | Order history, status timeline, cancel (before the cafe confirms), reorder, call/WhatsApp the cafe |
| `/account` | Profile, saved addresses, change or set a password, log out |
| `/login`, `/register` | Continue with Google, or email + password confirmed with a 6-digit email code |

### How the code is organised

- `src/config/store.ts`: default ordering settings. **Delivery fee, packaging fee and minimum order are `null` until the cafe sets them** in Admin → Settings. While a value is `null`, the site shows "Confirmed by cafe" instead of a number.
- `src/lib/catalog.ts`: builds the starting menu (products and their style × portion variants) from `src/data/menu.ts`. After the first run the live menu is in the database and is edited in Admin → Menu.
- `src/app/api/`: the backend (route handlers). `src/server/`: database, sessions, Google sign-in, emails — server-only code.
- `src/services/`: browser-side functions that call the API. `src/services/stores.ts` keeps one shared copy of server data and refreshes it (orders every 10 s for customers, every 5 s in the admin panel).
- `src/components/shop/`: all ordering UI.

## Admin dashboard (`/admin`)

The first visit to `/admin` creates the **owner account** (it asks for the `ADMIN_SETUP_KEY` from the server settings). After that it shows a login screen. Admin sessions last 7 days; changing the password logs out other devices.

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

## Backend: database, Google sign-in and emails

Everything is saved in MySQL: customers, sessions, addresses, orders, the menu (with uploaded photos), offers and settings. The cart and the Delivery/Pickup choice stay in the visitor's browser, like Swiggy and Zepto.

### How the menu reaches the page

Pages are built on the server with the live menu, settings and offers from the database already inside them (`src/server/shop-snapshot.ts`, seeded into the browser by `ShopSeed`). The first paint shows the database's dishes and photos — the site never shows default data first. This snapshot is cached for speed and cleared the moment the admin changes the menu, settings or offers, so the next page load shows the change. Open pages also refresh every minute.

If the database can't be reached (also during `npm run build`), pages show a short loading state and load the menu in the browser instead.

### Environment variables

See `.env.example` for every variable with comments. The required ones are `DATABASE_URL`, `APP_URL` and `ADMIN_SETUP_KEY`; email and Google sign-in switch on by themselves when their variables are filled in.

### Hostinger setup

1. **Plan**: Node.js web apps run on Hostinger's Business and Cloud plans (hPanel → Websites → Add website → Node.js / "Push your code").
2. **Database**: hPanel → Websites → Manage → Databases → create a MySQL database and user. Put them in `DATABASE_URL`: `mysql://USER:PASSWORD@HOST:3306/DATABASE`. Use the host shown on that page. URL-encode special characters in the password (`@` → `%40`, `#` → `%23`). If the site runs somewhere else (e.g. your computer or Vercel), allow that IP in the database's *External connections / Remote MySQL* card.
3. **Deploy**: upload this folder as a .zip or connect GitHub. Application type `next`, build script `build`, output directory `.next`. Don't add `output: "standalone"` to `next.config.ts` — Hostinger does that itself. Add the environment variables in the app's settings, then deploy.
4. **Owner account**: open `/admin`, enter your name, email, password and the `ADMIN_SETUP_KEY`. Setup is refused once an owner exists.
5. Optional: `database/schema.sql` creates the same tables by hand (phpMyAdmin → Import) if you prefer.

### Order emails (free)

Emails are sent over plain SMTP with Nodemailer:

- **Customer**: "Order placed" (with the bill), then Confirmed, Out for delivery / Ready for pickup, Delivered / Picked up, and Cancelled. Emails go to the account's own email address — for Google sign-ins, that's their Google email.
- **Cafe**: a "🔔 New order" email to `ADMIN_NOTIFY_EMAIL` for every order.

Free ways to send: the free business mailbox that comes with Hostinger plans (`smtp.hostinger.com`, port 465, SSL), or a Gmail account with 2-Step Verification and an **App Password** (`smtp.gmail.com`, port 465; Gmail allows about 500 emails a day).

Emails are first written to the `email_outbox` table and sent right after the response, so a slow mail server never delays an order. Failed emails are retried up to 5 times (the admin panel's 5-second refresh also triggers retries). `email_outbox.last_error` shows why one failed.

### Google sign-in (free)

1. [Google Cloud Console](https://console.cloud.google.com/) → create a project → *Google Auth Platform / OAuth consent screen*: app name, support email, *External* audience. The site asks only for `openid email profile`.
2. *Credentials → Create credentials → OAuth client ID → Web application*.
   - Authorised JavaScript origin: `https://your-domain.com`
   - Authorised redirect URI: `https://your-domain.com/api/auth/google/callback` (add `http://localhost:3000/api/auth/google/callback` for local testing)
3. Copy the client ID and secret into `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`, and make sure `APP_URL` is the same address.
4. Publish the app (*Audience → Publish app*). For these basic scopes no security review is needed. Google shows your app's name and logo on its sign-in screen only after *brand verification*, which you can request from the same page.

The "Continue with Google" button appears on the login and register pages once both variables are set. Someone who signed up with email earlier is linked to their Google login by email. Google-only accounts can add a password later in My account → Password.

### Real emails only (verification)

- **Google sign-in** is the main way in: Google has already confirmed the email belongs to that person.
- **Email sign-up** creates the account switched off and emails a **6-digit code** (valid 10 minutes, 5 tries, a new code at most once a minute). The account works only after the code is entered, so made-up or mistyped emails and bots never get an active account. Logging in to an account that was never confirmed sends a new code first.
- Email sign-up needs the SMTP settings. Without them, sign-up is Google only (existing confirmed accounts can still log in with their password).
- A hidden form field catches simple bots, and sign-up, code checks and resends are rate-limited.
- If someone started a sign-up with an email they don't own, the real owner can still sign up (or use Google): unfinished sign-ups are taken over by whoever can read the inbox.

### Security

- Passwords: scrypt with a random salt. Sessions: random 256-bit tokens in httpOnly, SameSite=Lax cookies (Secure on https); only their SHA-256 is stored.
- Every price, stock check, coupon, outlet-open check and delivery minimum is recalculated on the server. The browser only sends product ids and quantities.
- Customers can read and cancel only their own orders and use only their own saved addresses. Admin APIs need an admin session.
- Requests that change data from another website are refused (Origin check). Login, register, admin login, setup, password changes and orders are rate-limited.
- Uploaded photos are checked (JPG/PNG/WebP only, real image bytes, ≤ 1.5 MB) and served with `nosniff`.
- Google sign-in uses state + PKCE, accepts only verified Google emails, and the return address is limited to pages on this site.

### Not built yet

- WhatsApp messages (needs a paid WhatsApp Business API provider).
- Online payment — on purpose (Cash on Delivery / Pay at Outlet only).
- Outlet opening hours (not confirmed yet).
- "Forgot password" by email (Google sign-in covers most people; the cafe can't reset passwords yet).

## Responsive layout

Every page, including the admin pages, works from a 320px phone up to large desktops. These were checked at 320, 360, 375, 390, 768, 1024, 1280 and 1440px wide: no sideways scrolling, nothing hidden under the floating bars, and tap targets of about 40px or more.

- On phones and tablets the bottom tab bar, the "View cart" bar and the WhatsApp button are stacked so they never cover each other. The WhatsApp button steps aside while the cart bar is showing, and the end of every page leaves room for whichever bars are visible.
- A grid with no column setting gets one column that can shrink (`globals.css`). Without this, a wide child such as a horizontal scroller pushes the whole page sideways.
- The admin menu shows its category list as a sidebar from 1280px and as scrollable chips below that. The admin top bar shortens its labels on phones.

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
