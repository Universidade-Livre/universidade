import { SITE_URL } from "@/shared/lib/site";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/login", "/sign-up"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
