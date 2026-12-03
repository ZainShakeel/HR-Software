import type { MetadataRoute } from "next";

/** Makes NexHR installable as an app (Add to Home screen). Served at /manifest.webmanifest. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "NexHR",
    short_name: "NexHR",
    description: "Attendance, leave, payslips and HR requests in one app.",
    // Signed-out people are sent to the sign-in page; on a company address this is that company's portal.
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#0e1230",
    categories: ["business", "productivity"],
    icons: [
      { src: "/pwa/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Attendance", short_name: "Attendance", url: "/attendance" },
      { name: "Leave", short_name: "Leave", url: "/leave" },
      { name: "Payroll", short_name: "Payroll", url: "/payroll" },
    ],
  };
}
