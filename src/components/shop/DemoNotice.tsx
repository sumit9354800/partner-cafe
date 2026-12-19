import { FlaskConical } from "lucide-react";
import { STORE } from "@/config/store";
import { cn } from "@/lib/utils";

/** Says plainly that orders aren't sent to the cafe while no backend is connected. */
export function DemoNotice({ className }: { className?: string }) {
  if (!STORE.demoMode) return null;
  return (
    <p
      className={cn(
        "flex gap-2.5 rounded-2xl border border-gold/40 bg-gold/10 px-4 py-3 text-xs leading-relaxed text-charcoal/75",
        className,
      )}
    >
      <FlaskConical className="mt-0.5 size-4 shrink-0 text-gold-700" aria-hidden="true" />
      <span>
        <strong className="font-semibold">Preview mode:</strong> online ordering is being set up. Accounts and orders
        are saved in this browser only and are not sent to the cafe yet.
      </span>
    </p>
  );
}
