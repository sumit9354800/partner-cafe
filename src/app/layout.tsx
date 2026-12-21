import type { Metadata, Viewport } from "next";
import { getShopSnapshot } from "@/server/shop-snapshot";
import { ShopSeed } from "@/components/shop/ShopSeed";
import localFont from "next/font/local";
import "./globals.css";
import { SiteLoader } from "@/components/layout/SiteLoader";
import { MotionProvider } from "@/components/shared/MotionProvider";
import { JsonLd } from "@/components/shared/JsonLd";
import { ToastProvider } from "@/components/shop/Toaster";
import { BASE_URL, SITE } from "@/lib/constants";
import { restaurantSchema } from "@/lib/seo";

const montserrat = localFont({
  src: "../fonts/montserrat-latin-wght-normal.woff2",
  variable: "--font-montserrat",
  weight: "100 900",
  display: "swap",
});

const inter = localFont({
  src: "../fonts/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

const bebas = localFont({
  src: "../fonts/bebas-neue-latin-400-normal.woff2",
  variable: "--font-bebas",
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "Partner's Cafe Tilak Nagar | Taste of Brotherhood — Cafe in West Delhi",
    template: "%s | Partner's Cafe, Tilak Nagar & Janakpuri",
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    "Partner's Cafe Tilak Nagar",
    "Cafe in Tilak Nagar Delhi",
    "Restaurant in Tilak Nagar",
    "Best Cafe in Tilak Nagar",
    "Food Cafe in West Delhi",
    "Partner's Cafe Delhi",
    "Partner's Cafe Janakpuri",
    "Cafe in Janakpuri",
    "Momos in Janakpuri",
    "Momos in Tilak Nagar",
  ],
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: SITE.locale,
    title: "Partner's Cafe — Taste of Brotherhood | Tilak Nagar, New Delhi",
    description: SITE.description,
    images: [{ url: "/images/og-image.jpg", width: 1200, height: 630, alt: "Partner's Cafe — Taste of Brotherhood" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Partner's Cafe — Taste of Brotherhood",
    description: SITE.description,
    images: ["/images/og-image.jpg"],
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: true, address: true },
};

export const viewport: Viewport = {
  themeColor: "#1C1A1B",
  width: "device-width",
  initialScale: 1,
};

/** Hides the intro loader on repeat page loads within the same browser session. */
const loaderScript = `try{if(sessionStorage.getItem('pc-loader')){document.documentElement.classList.add('loader-seen')}else{sessionStorage.setItem('pc-loader','1')}}catch(e){}`;

/** Loads the live menu (cached) and seeds it into the page. */
async function WithShopData({ children }: { children: React.ReactNode }) {
  const data = await getShopSnapshot();
  return <ShopSeed data={data}>{children}</ShopSeed>;
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-IN"
      data-scroll-behavior="smooth"
      className={`${montserrat.variable} ${inter.variable} ${bebas.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: loaderScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <SiteLoader />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-coral focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        <MotionProvider>
          <ToastProvider>
            <WithShopData>{children}</WithShopData>
          </ToastProvider>
        </MotionProvider>
        <JsonLd data={restaurantSchema()} />
      </body>
    </html>
  );
}
