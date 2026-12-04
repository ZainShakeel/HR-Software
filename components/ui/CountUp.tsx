"use client";
/** Counts a number up from zero when it first appears. Keeps any prefix/suffix around it ("PKR 5.18M", "96%"). */
import { useEffect, useRef, useState } from "react";

export function CountUp({ text }: { text: string }) {
  // The first number in the text is animated; everything around it stays as written.
  const m = /^(.*?)(\d[\d,]*(?:\.\d+)?)(.*)$/.exec(text);
  const target = m ? Number(m[2]!.replace(/,/g, "")) : NaN;
  const decimals = m && m[2]!.includes(".") ? m[2]!.split(".")[1]!.length : 0;
  const [value, setValue] = useState<number | null>(null);
  const frame = useRef(0);

  useEffect(() => {
    if (!m || !Number.isFinite(target) || target === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now(), duration = 900;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setValue(target * (1 - Math.pow(1 - t, 3))); // ease out
      if (t < 1) frame.current = requestAnimationFrame(tick); else setValue(null);
    };
    setValue(0);
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  if (!m || value === null) return <>{text}</>;
  const shown = new Intl.NumberFormat("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value);
  return <>{m[1]}{shown}{m[3]}</>;
}
