import type { Metadata } from "next";
import { OrdersView } from "@/components/shop/OrdersView";

export const metadata: Metadata = {
  title: "Your Orders",
  robots: { index: false, follow: false },
};

export default function OrdersPage() {
  return <OrdersView />;
}
