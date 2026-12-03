import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { PwaRegister } from "@/components/pwa/Pwa";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
/** Display face used for headlines (class `font-display`). */
const display = Manrope({ subsets: ["latin"], display: "swap", variable: "--font-display-face" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
  openGraph: { siteName: "NexHR", type: "website", images: [{ url: "/nexhr-og.png", width: 1200, height: 630, alt: "NexHR" }] },
  twitter: { card: "summary" },
  applicationName: "NexHR",
  appleWebApp: { capable: true, title: "NexHR", statusBarStyle: "default" },
  title: { default: "NexHR — HR, Attendance & Payroll", template: "%s · NexHR" },
  description: "NexHR is a complete HRMS: employee records, attendance, leave, payroll, recruitment, performance and more.",
};

/** viewport-fit=cover lets the installed app use the full screen; pages add safe-area padding where needed. */
export const viewport: Viewport = { themeColor: "#0e1230", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable}`} suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>{children}<PwaRegister /></body>
    </html>
  );
}
