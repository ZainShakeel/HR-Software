"use client";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/format";
import { TERMS } from "./glossary";

/** Searchable A to Z list of glossary terms with a sticky letter index. */
export function GlossaryList() {
  const [q, setQ] = useState("");
  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const hits = TERMS.filter((t) => !needle || t.term.toLowerCase().includes(needle) || t.text.toLowerCase().includes(needle));
    const map = new Map<string, typeof TERMS>();
    for (const t of [...hits].sort((a, b) => a.term.localeCompare(b.term))) {
      const k = t.term[0].toUpperCase();
      map.set(k, [...(map.get(k) ?? []), t]);
    }
    return [...map.entries()];
  }, [q]);
  const count = groups.reduce((n, [, ts]) => n + ts.length, 0);

  return (
    <div>
      <div className="sticky top-16 z-20 -mx-5 border-b border-line bg-white/95 px-5 py-3 backdrop-blur-sm sm:-mx-8 sm:px-8 lg:top-[72px]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-6">
          <label className="relative block w-full lg:max-w-xs">
            <span className="sr-only">Search the glossary</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            <input data-testid="glossary-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search terms"
              className="h-11 w-full rounded-full bg-white pl-10 pr-4 text-[15px] text-ink ring-1 ring-line placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-brand-500" />
          </label>
          <nav aria-label="Letters" className="mk-noscroll -mx-1 flex gap-1 overflow-x-auto px-1">
            {groups.map(([k]) => <a key={k} href={`#letter-${k}`} className="grid h-11 min-w-11 shrink-0 place-items-center rounded-full text-[14px] font-semibold text-muted transition-colors hover:bg-brand-50 hover:text-brand-700">{k}</a>)}
          </nav>
        </div>
      </div>
      <p className="mt-6 text-[13px] text-muted" aria-live="polite" data-testid="glossary-count">{count} {count === 1 ? "term" : "terms"}{q.trim() ? ` matching "${q.trim()}"` : ""}</p>

      {count === 0 && <p className="mt-10 text-[17px] text-muted">No term matches that search. Try a shorter word.</p>}
      <div className="mt-6">
        {groups.map(([k, ts]) => (
          <section key={k} id={`letter-${k}`} aria-label={`Terms starting with ${k}`} className="grid scroll-mt-44 gap-x-8 border-t border-line py-8 lg:scroll-mt-36 lg:grid-cols-[5rem_minmax(0,1fr)]">
            <p aria-hidden className="font-display text-[44px] font-light leading-none tracking-[-0.04em] text-brand-600">{k}</p>
            <dl className="mt-4 grid gap-x-10 gap-y-8 md:grid-cols-2 lg:mt-0">
              {ts.map((t) => (
                <div key={t.id} id={t.id} className="scroll-mt-44 lg:scroll-mt-36">
                  <dt className="font-display text-[18px] font-bold tracking-tight text-ink">{t.term}</dt>
                  <dd className="mt-2 text-[15px] leading-relaxed text-muted">{t.text}</dd>
                  {t.nexhr && <dd className={cn("mt-3 rounded-xl bg-brand-50 px-3.5 py-2.5 text-[14px] leading-relaxed text-ink")}><span className="font-semibold text-brand-700">In NexHR: </span>{t.nexhr}</dd>}
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </div>
  );
}
