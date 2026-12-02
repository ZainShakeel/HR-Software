"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/format";

/** Module index for the features page with scroll-spy: a sticky side list on desktop, a sticky chip row on small screens. */
export function ModuleIndex({ items }: { items: { id: string; title: string }[] }) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  const rowRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver((entries) => {
      const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (hit) setActive(hit.target.id);
    }, { rootMargin: "-30% 0px -60% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);

  // Keep the active chip visible in the horizontal row (scrolls the row only, never the page).
  useEffect(() => {
    const row = rowRef.current;
    const chip = row?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (!row || !chip || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2, behavior: "smooth" });
  }, [active]);

  return (
    <nav aria-label="Modules" className="sticky top-16 z-30 -mx-5 border-b border-line bg-white sm:-mx-8 lg:top-24 lg:mx-0 lg:self-start lg:border-0">
      <p className="hidden text-[13px] font-semibold text-ink lg:block">Twelve modules</p>
      <ul ref={rowRef} className="mk-noscroll relative flex gap-2 overflow-x-auto px-5 py-3 sm:px-8 lg:mt-3 lg:block lg:overflow-visible lg:border-l lg:border-line lg:p-0">
        {items.map((m) => {
          const on = m.id === active;
          return (
            <li key={m.id} className="shrink-0">
              <a href={`#${m.id}`} data-id={m.id} aria-current={on ? "true" : undefined}
                className={cn("flex min-h-11 items-center gap-3 whitespace-nowrap rounded-lg border px-4 text-[14px] transition-colors lg:-ml-px lg:min-h-9 lg:whitespace-normal lg:rounded-none lg:border-0 lg:border-l lg:py-1.5 lg:pl-4 lg:pr-0",
                  on ? "border-brand-200 bg-brand-50 font-medium text-brand-700 lg:border-brand-600 lg:bg-transparent" : "border-line text-muted hover:text-ink lg:border-transparent")}>
                {m.title}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
