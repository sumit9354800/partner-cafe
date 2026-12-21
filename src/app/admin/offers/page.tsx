import type { Metadata } from "next";
import { AdminOffers } from "@/components/admin/AdminOffers";

export const metadata: Metadata = { title: "Offers" };

export default function Page() {
  return <AdminOffers />;
}
