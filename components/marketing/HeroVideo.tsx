"use client";
/**
 * Background footage for the home hero: a short playlist of muted clips that cross-fade into each other.
 * Decorative only. It plays on phones and desktops alike; the page shows /hero/poster.webp (the first frame) underneath
 * from the first paint, and on phones the footage starts when the visitor first touches or scrolls (or after nine seconds). It is skipped for visitors who asked for reduced motion
 * or data saving (and when the phone refuses autoplay, e.g. in Low Power Mode), and it pauses while the hero is off
 * screen; in those cases the navy hero background underneath is what shows.
 *
 * Clips live in /public/hero (Mixkit Stock Video Free License: free for commercial use, no attribution needed).
 * To change the footage, replace the files or edit CLIPS. Keep each one short and around 720p.
 */
import { useEffect, useRef, useState } from "react";

const CLIPS = ["/hero/clip-918.mp4", "/hero/clip-42644.mp4", "/hero/clip-4872.mp4"];
/** Seconds before a clip ends at which the next one starts fading in. */
const OVERLAP = 1.2;

export function HeroVideo() {
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(false);
  /** Clips whose file has been requested; the next one is added a few seconds into the current one. */
  const [wanted, setWanted] = useState<number[]>([0]);
  const refs = useRef<(HTMLVideoElement | null)[]>([]);
  const wrap = useRef<HTMLDivElement>(null);
  const visible = useRef(true);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const saver = (navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData === true;
    const phone = window.matchMedia("(max-width: 767px)").matches;
    const decide = () => setEnabled(!calm.matches && !saver);
    // Desktop starts at once. On phones the poster (first frame) is already on screen, so the footage waits
    // and never competes with the first paint.
    let timer = 0;
    const start = () => { window.clearTimeout(timer); window.removeEventListener("touchstart", start); window.removeEventListener("scroll", start); decide(); };
    if (!phone) decide();
    else {
      // Whichever comes first: the visitor touches or scrolls the page, or nine seconds pass.
      timer = window.setTimeout(start, 9000);
      window.addEventListener("touchstart", start, { once: true, passive: true });
      window.addEventListener("scroll", start, { once: true, passive: true });
    }
    calm.addEventListener("change", decide);
    return () => { calm.removeEventListener("change", decide); window.removeEventListener("touchstart", start); window.removeEventListener("scroll", start); window.clearTimeout(timer); };
  }, []);

  // Play the active clip from its start and queue the following one.
  useEffect(() => {
    if (!enabled) return;
    const v = refs.current[active];
    if (v) { v.currentTime = 0; if (visible.current) v.play().catch(() => { /* autoplay refused: the still background stays */ }); }
    const next = (active + 1) % CLIPS.length;
    const t = setTimeout(() => setWanted((w) => (w.includes(next) ? w : [...w, next])), 3000);
    // Let the previous clip finish its fade-out, then stop it.
    const stop = setTimeout(() => refs.current.forEach((o, i) => { if (i !== active) o?.pause(); }), OVERLAP * 1000 + 200);
    return () => { clearTimeout(t); clearTimeout(stop); };
  }, [active, enabled]);

  // Pause while the hero is scrolled out of view.
  useEffect(() => {
    if (!enabled || !wrap.current) return;
    const io = new IntersectionObserver(([e]) => {
      visible.current = e!.isIntersecting;
      const v = refs.current[active];
      if (!v) return;
      if (e!.isIntersecting) v.play().catch(() => {}); else v.pause();
    }, { threshold: 0.05 });
    io.observe(wrap.current);
    return () => io.disconnect();
  }, [enabled, active]);

  if (!enabled) return null;
  return (
    <div ref={wrap} className={`absolute inset-0 transition-opacity duration-1000 ${shown ? "opacity-100" : "opacity-0"}`}>
      {CLIPS.map((src, i) => (
        <video
          key={src}
          ref={(el) => { refs.current[i] = el; }}
          src={wanted.includes(i) ? src : undefined}
          muted playsInline preload="auto" tabIndex={-1} disablePictureInPicture
          onPlaying={i === 0 ? () => setShown(true) : undefined}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (i === active && v.duration && v.duration - v.currentTime < OVERLAP) setActive((i + 1) % CLIPS.length);
          }}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity ease-linear ${i === active ? "opacity-100" : "opacity-0"}`}
          style={{ transitionDuration: `${OVERLAP * 1000}ms` }}
        />
      ))}
      {/* Navy wash so the headline stays readable, fading to solid navy where the product showcase begins */}
      <div className="absolute inset-0 bg-noir-950/70" />
      <div className="absolute inset-0 bg-gradient-to-b from-noir-950/50 via-transparent to-noir-900" />
    </div>
  );
}
