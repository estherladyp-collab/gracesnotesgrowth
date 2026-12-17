import type { MetadataRoute } from "next";
import { site } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/report/", "/api/", "/admin", "/confirm", "/unsubscribe", "/data-request/confirm"] }],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
