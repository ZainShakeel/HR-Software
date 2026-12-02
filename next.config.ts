import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hide the framework's development badge (the round "N" in the corner). It never appears in production.
  devIndicators: false,
  // Company subdomains in local development (acme.localhost:3000)
  allowedDevOrigins: ["*.localhost"],
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  serverExternalPackages: ["@prisma/client", "bcryptjs"],
};

export default nextConfig;
