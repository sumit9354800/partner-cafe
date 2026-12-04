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
3. **WhatsApp** — the floating button and the contact form use 7827154090. Make sure this number is on WhatsApp.

## Where things live

| What | File |
|---|---|
| Business info: phone, address, links | `src/lib/constants.ts` |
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
