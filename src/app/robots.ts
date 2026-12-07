import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/manage", "/checkout", "/account", "/api"] }, sitemap: "https://shopverse.app/sitemap.xml" };
}
