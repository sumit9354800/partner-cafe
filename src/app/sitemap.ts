import type { MetadataRoute } from "next";
import { BASE_URL } from "@/lib/constants";
import { NAV_ITEMS } from "@/data/navigation";

export default function sitemap(): MetadataRoute.Sitemap {
  return NAV_ITEMS.map((item) => ({
    url: `${BASE_URL}${item.href === "/" ? "" : item.href}`,
    changeFrequency: item.href === "/menu" ? "weekly" : "monthly",
    priority: item.href === "/" ? 1 : item.href === "/menu" ? 0.9 : 0.7,
  }));
}
