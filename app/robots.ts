import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/notify";

/** Search engines may index the public site, not the signed-in app or the console. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/platform", "/dashboard", "/people", "/attendance", "/leave", "/payroll", "/loans", "/expenses", "/assets", "/recruitment", "/onboarding", "/offboarding", "/performance", "/documents", "/helpdesk", "/reports", "/settings", "/me", "/account", "/notifications", "/auth/"] }],
    sitemap: appUrl("/sitemap.xml"),
  };
}
