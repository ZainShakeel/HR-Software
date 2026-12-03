import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
/** Display face used for headlines (class `font-display`). */
const display = Manrope({ subsets: ["latin"], display: "swap", variable: "--font-display-face" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
  openGraph: { siteName: "NexHR", type: "website", images: [{ url: "/nexhr-logo.png", width: 942, height: 240, alt: "NexHR" }] },
  twitter: { card: "summary" },
  title: { default: "NexHR — HR, Attendance & Payroll", template: "%s · NexHR" },
  description: "NexHR is a complete HRMS: employee records, attendance, leave, payroll, recruitment, performance and more.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable}`} suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>{children}</body>
    </html>
  );
}
