import type { Metadata } from "next";
import { AdminMenu } from "@/components/admin/AdminMenu";

export const metadata: Metadata = { title: "Menu & stock" };

export default function Page() {
  return <AdminMenu />;
}
