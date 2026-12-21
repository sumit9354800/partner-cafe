import { Suspense } from "react";
import type { ReactNode } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PhotoRibbon } from "@/components/layout/PhotoRibbon";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { ScrollToTop } from "@/components/shared/ScrollToTop";
import { ProductSheetProvider } from "@/components/shop/ProductSheet";
import { CartBar, CartBarSpacer } from "@/components/shop/CartBar";
import { BottomNav } from "@/components/shop/BottomNav";
import { ServiceModal } from "@/components/shop/ServiceModal";

/** Customer-facing website chrome: header, footer, cart bar, bottom tabs. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <ProductSheetProvider>
      <div className="flex min-h-dvh flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
        <Suspense fallback={null}>
          <Navbar />
        </Suspense>
        <main id="main" className="flex-1">
          {children}
        </main>
        <PhotoRibbon />
        <Footer />
        <Suspense fallback={null}>
          <CartBarSpacer />
        </Suspense>
      </div>
      <ScrollToTop />
      <Suspense fallback={null}>
        <CartBar />
        <WhatsAppButton />
        <ServiceModal />
        <BottomNav />
      </Suspense>
    </ProductSheetProvider>
  );
}
