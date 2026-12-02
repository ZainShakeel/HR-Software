"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Mounted once in the marketing layout. Fades in every `[data-reveal]` element when it scrolls into view.
 * The layout ships a <noscript> rule that shows everything when JavaScript is off.
 */
export function MotionRoot() {
  const pathname = usePathname();
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".mk");
    if (!root) return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { (e.target as HTMLElement).dataset.in = ""; io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -5% 0px", threshold: 0 });
    const scan = () => root.querySelectorAll<HTMLElement>("[data-reveal]:not([data-in])").forEach((el) => io.observe(el));
    scan();
    let t = 0;
    const mo = new MutationObserver(() => { window.clearTimeout(t); t = window.setTimeout(scan, 60); });
    mo.observe(root, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); window.clearTimeout(t); };
  }, [pathname]);
  return null;
}
