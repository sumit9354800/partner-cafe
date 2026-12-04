import type { ReactNode } from "react";

/**
 * Lightweight page entrance. Used from app/template.tsx, which re-mounts on every
 * navigation, so the CSS animation replays without shipping extra JavaScript.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
