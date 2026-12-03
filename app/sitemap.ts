import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/notify";

/** Public pages for search engines. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { path: "/", priority: 1 }, { path: "/features", priority: 0.9 }, { path: "/pricing", priority: 0.9 }, { path: "/solutions", priority: 0.8 }, { path: "/guides", priority: 0.7 }, { path: "/glossary", priority: 0.7 }, { path: "/about", priority: 0.6 },
    { path: "/contact", priority: 0.6 }, { path: "/register", priority: 0.8 }, { path: "/terms", priority: 0.2 }, { path: "/privacy", priority: 0.2 },
  ].map((p) => ({ url: appUrl(p.path), lastModified: now, changeFrequency: "weekly" as const, priority: p.priority }));
}
