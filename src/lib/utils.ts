/** Joins class names, skipping falsy values. */
export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/** Formats a menu price for display. Numbers get a rupee sign; text (e.g. "MRP") is left as-is. */
export function formatPrice(value: number | string) {
  return typeof value === "number" ? `₹${value}` : value;
}

/** Whether a nav link should be marked active for the current pathname. */
export function isActivePath(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
