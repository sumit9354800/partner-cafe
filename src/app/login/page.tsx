import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/shop/AuthForm";

export const metadata: Metadata = {
  title: "Log in",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <Suspense>
      <AuthForm mode="login" />
    </Suspense>
  );
}
