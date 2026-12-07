import type { MetadataRoute } from "next";
import { products } from "@/lib/data";

const BASE = "https://shopverse.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...["", "/shop", "/rewards"].map((p) => ({ url: BASE + p, changeFrequency: "daily" as const })),
    ...products.map((p) => ({ url: `${BASE}/product/${p.id}`, changeFrequency: "weekly" as const })),
  ];
}
