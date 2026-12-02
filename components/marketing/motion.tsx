"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

/** True once the element has entered the viewport. */
function useInView<T extends Element>(margin = "0px 0px -8% 0px") {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [seen, margin]);
  return [ref, seen] as const;
}

const nf = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

/**
 * Counts up to `value` the first time it becomes visible, and again whenever `value` changes (for example on a currency
 * switch). Renders the final value on the server and under reduced motion. `format` turns the number into text.
 */
export function Counter({ value, suffix = "", duration = 1500, format }: { value: number; suffix?: string; duration?: number; format?: (n: number) => string }) {
  const [ref, seen] = useInView<HTMLSpanElement>();
  const [anim, setAnim] = useState<number | null>(null);
  useEffect(() => {
    if (!seen || reducedMotion()) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / duration);
      setAnim(k >= 1 ? null : value * (1 - Math.pow(1 - k, 4)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); setAnim(null); };
  }, [seen, value, duration]);
  const text = (n: number) => (format ? format(Math.round(n)) : nf.format(n)) + suffix;
  return (
    <span ref={ref} className="tabular-nums">
      <span aria-hidden>{text(anim ?? value)}</span>
      <span className="sr-only">{text(value)}</span>
    </span>
  );
}
