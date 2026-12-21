import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderDetailView } from "@/components/shop/OrderDetailView";

export const metadata: Metadata = {
  title: "Order details",
  robots: { index: false, follow: false },
};

export default function OrderPage() {
  return (
    <Suspense>
      <OrderDetailView />
    </Suspense>
  );
}
