import type { NextConfig } from "next";

/**
 * Security headers on every response (production only, so the development server keeps working).
 * The policy allows what the app really uses: its own scripts and styles (Next.js writes small inline scripts and the
 * stylesheets are inlined, so 'unsafe-inline' is needed), images from anywhere over HTTPS (company logos),
 * and nothing else. Pages can never be shown inside another site's frame.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "media-src 'self' blob:",
  "connect-src 'self'",
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");
const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CSP },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), payment=(), usb=(), geolocation=(self)" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  async headers() {
    return process.env.NODE_ENV === "production" ? [{ source: "/:path*", headers: SECURITY_HEADERS }] : [];
  },
  // Hide the framework's development badge (the round "N" in the corner). It never appears in production.
  devIndicators: false,
  // Company subdomains in local development (acme.localhost:3000)
  allowedDevOrigins: ["*.localhost"],
  // inlineCss: the stylesheets are small, so they ship inside the HTML instead of as render-blocking requests
  experimental: { serverActions: { bodySizeLimit: "6mb" }, inlineCss: true },
  serverExternalPackages: ["@prisma/client", "bcryptjs"],
};

export default nextConfig;
