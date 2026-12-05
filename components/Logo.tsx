/**
 * NexHR logo (the supplied artwork, cut into transparent variants in /public):
 *   nexhr-brand-light.png / nexhr-brand-dark.png  icon + "NexHR" for light / dark backgrounds
 *   nexhr-logo-light.png  / nexhr-logo-dark.png   the same with the tagline (large uses only)
 *   nexhr-mark.png                                the icon alone
 */
import { cn } from "@/lib/format";

const BRAND_RATIO = 1046 / 200; // width / height of the brand images
const MARK_RATIO = 407 / 256;

/** The icon alone. `size` is its height in px. */
export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return <img src="/nexhr-mark.webp" alt="NexHR" width={Math.round(size * MARK_RATIO)} height={size} className={cn("shrink-0", className)} style={{ height: size, width: "auto" }} />;
}

/**
 * Icon + "NexHR". `onDark` shows the white-lettered version. `size` is the logo height in px.
 * Both versions are stacked and cross-faded so a header can change background smoothly.
 */
export function Logo({ size = 32, onDark, className }: { size?: number; onDark?: boolean; className?: string }) {
  const h = Math.round(size * 1.2), w = Math.round(h * BRAND_RATIO);
  return (
    <span className={cn("relative inline-block shrink-0 align-middle", className)} style={{ width: w, height: h }}>
      <img src="/nexhr-brand-light.webp" alt="NexHR" width={w} height={h} className={cn("absolute inset-0 h-full w-full transition-opacity duration-200", onDark ? "opacity-0" : "opacity-100")} />
      <img src="/nexhr-brand-dark.webp" alt="" aria-hidden width={w} height={h} decoding="async" className={cn("absolute inset-0 h-full w-full transition-opacity duration-200", onDark ? "opacity-100" : "opacity-0")} />
    </span>
  );
}
