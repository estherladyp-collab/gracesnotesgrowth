import type { MetadataRoute } from "next";
import { site } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return ["", "/test", "/guide", "/privacy", "/terms", "/contact", "/impressum"].map((p) => ({
    url: `${site.url}${p}`,
    lastModified: now,
    priority: p === "" ? 1 : p === "/test" ? 0.9 : 0.5,
  }));
}
