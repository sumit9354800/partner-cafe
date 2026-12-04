import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PhotoRibbon } from "@/components/layout/PhotoRibbon";
import { SiteLoader } from "@/components/layout/SiteLoader";
import { MotionProvider } from "@/components/shared/MotionProvider";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { ScrollToTop } from "@/components/shared/ScrollToTop";
import { JsonLd } from "@/components/shared/JsonLd";
import { BASE_URL, SITE } from "@/lib/constants";
import { restaurantSchema } from "@/lib/seo";

const fraunces = localFont({
  src: [
    { path: "../fonts/fraunces-latin-opsz-normal.woff2", style: "normal" },
    { path: "../fonts/fraunces-latin-opsz-italic.woff2", style: "italic" },
  ],
  variable: "--font-fraunces",
  weight: "100 900",
  display: "swap",
});

const manrope = localFont({
  src: "../fonts/manrope-latin-wght-normal.woff2",
  variable: "--font-manrope",
  weight: "200 800",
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
  themeColor: "#211E1D",
  width: "device-width",
  initialScale: 1,
};

/** Hides the intro loader on repeat page loads within the same browser session. */
const loaderScript = `try{if(sessionStorage.getItem('pc-loader')){document.documentElement.classList.add('loader-seen')}else{sessionStorage.setItem('pc-loader','1')}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${fraunces.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: loaderScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <SiteLoader />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-gold focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-charcoal"
        >
          Skip to content
        </a>
        <MotionProvider>
          <Navbar />
          <main id="main" className="flex-1">
            {children}
          </main>
          <PhotoRibbon />
          <Footer />
          <WhatsAppButton />
          <ScrollToTop />
        </MotionProvider>
        <JsonLd data={restaurantSchema()} />
      </body>
    </html>
  );
}
