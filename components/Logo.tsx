/**
 * NexHR logo, drawn in code so it stays sharp at every size.
 * The mark is two people joined into the letter N: people, connected.
 */
import { cn } from "@/lib/format";

/** The icon alone (rounded blue tile with the white people-N). Works on light and dark backgrounds. */
export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className={cn("shrink-0", className)} role="img" aria-label="NexHR">
      <defs>
        <linearGradient id="nexhr-tile" x1="4" y1="2" x2="44" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1FC3F3" />
          <stop offset="0.5" stopColor="#3B5BEA" />
          <stop offset="1" stopColor="#2A2F9E" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="13" fill="url(#nexhr-tile)" />
      {/* two heads */}
      <circle cx="15" cy="12.5" r="4.3" fill="#fff" />
      <circle cx="33" cy="12.5" r="4.3" fill="#fff" />
      {/* two bodies joined by the diagonal of the N */}
      <path d="M15 22.5v14.5M33 22.5v14.5M15 22.5l18 14.5" fill="none" stroke="#fff" strokeWidth="6.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Icon + "NexHR" wordmark. `onDark` switches the lettering to white. `size` is the icon height in px. */
export function Logo({ size = 32, onDark, className }: { size?: number; onDark?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center", className)} style={{ gap: Math.round(size * 0.28) }}>
      <LogoMark size={size} />
      <span aria-hidden className="font-display font-extrabold leading-none tracking-[-0.03em] transition-colors duration-200" style={{ fontSize: Math.round(size * 0.72) }}>
        <span className={onDark ? "text-white" : "text-ink"}>Nex</span><span className={onDark ? "text-brand-300" : "text-brand-600"}>HR</span>
      </span>
    </span>
  );
}
