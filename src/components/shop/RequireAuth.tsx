"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useShop";
import type { User } from "@/types/shop";

/** Renders children only for a logged-in customer; otherwise sends them to log in and come back. */
export function RequireAuth({ children }: { children: (user: User) => ReactNode }) {
  const { ready, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (ready && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [ready, user, router, pathname]);

  if (!ready || !user) return <PageSpinner />;
  return <>{children(user)}</>;
}

export function PageSpinner() {
  return (
    <div className="flex justify-center py-24" role="status">
      <Loader2 className="size-7 animate-spin text-coral" aria-hidden="true" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
