"use client";
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { BASE_CURRENCY, CURRENCIES as ALL_CURRENCIES, currencyInfo, fromUsd, formatCurrency, type CurrencyInfo } from "@/lib/currency";
import { cn } from "@/lib/format";

const KEY = "nexhr-currency";
/** Currencies offered on the public site. A stored code that is not offered falls back to USD. */
const HIDDEN = new Set<string>(); // add a currency code here to hide it from the public switcher
const CURRENCIES = ALL_CURRENCIES.filter((c) => !HIDDEN.has(c.code));

interface CurrencyState {
  code: string;
  setCode: (code: string) => void;
  /** Converts a USD amount into the selected currency (rounded to a tidy step). */
  convert: (usd: number) => number;
  /** Converts and formats a USD amount, e.g. "$49" or "AED 180". */
  format: (usd: number) => string;
  info: CurrencyInfo;
}

const fallback: CurrencyState = {
  code: BASE_CURRENCY, setCode: () => {}, convert: (usd) => usd, format: (usd) => formatCurrency(usd, BASE_CURRENCY), info: currencyInfo(BASE_CURRENCY),
};
const Ctx = createContext<CurrencyState>(fallback);

const known = (code: string | null | undefined): code is string => !!code && CURRENCIES.some((c) => c.code === code);

function readStored(): string | null {
  try {
    const ls = window.localStorage.getItem(KEY);
    if (known(ls)) return ls;
  } catch { /* storage blocked */ }
  try {
    const m = document.cookie.match(new RegExp(`(?:^|; )${KEY}=([A-Z]{3})`));
    if (m && known(m[1])) return m[1];
  } catch { /* cookies blocked */ }
  return null;
}

/**
 * Holds the visitor's display currency for the marketing site. The server and the first client render always use USD;
 * a stored choice is applied right after mount, so there is no hydration mismatch.
 */
export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [code, setState] = useState(BASE_CURRENCY);
  useEffect(() => {
    const stored = readStored();
    if (stored && stored !== BASE_CURRENCY) setState(stored);
  }, []);
  const setCode = useCallback((next: string) => {
    if (!known(next)) return;
    setState(next);
    try { window.localStorage.setItem(KEY, next); } catch { /* storage blocked */ }
    try { document.cookie = `${KEY}=${next}; path=/; max-age=31536000; samesite=lax`; } catch { /* cookies blocked */ }
  }, []);
  const value = useMemo<CurrencyState>(() => ({
    code, setCode, info: currencyInfo(code),
    convert: (usd) => fromUsd(usd, code),
    format: (usd) => formatCurrency(fromUsd(usd, code), code),
  }), [code, setCode]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useCurrency = () => useContext(Ctx);

/** A USD amount shown in the visitor's currency. Usable from server components. */
export function Money({ usd }: { usd: number }) {
  const { format } = useCurrency();
  return <>{format(usd)}</>;
}

/** Shown next to prices whenever they are converted from USD. Renders nothing for USD. */
export function CurrencyNote({ className, onDark }: { className?: string; onDark?: boolean }) {
  const { code } = useCurrency();
  if (code === BASE_CURRENCY) return null;
  return <p data-testid="currency-note" className={cn("text-[13px]", onDark ? "text-white/60" : "text-muted", className)}>Shown in {code} at an indicative rate. Billed in USD.</p>;
}

/** Compact currency menu for the header. `tone` follows the header state (white text over the navy hero). */
export function CurrencySwitcher({ tone = "light" }: { tone?: "light" | "dark" }) {
  const { code, setCode } = useCurrency();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    // Move focus to the selected option so the arrow keys work straight away.
    list.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const onListKey = (e: React.KeyboardEvent) => {
    const items = Array.from(list.current?.querySelectorAll<HTMLElement>("[role=menuitemradio]") ?? []);
    const i = items.indexOf(document.activeElement as HTMLElement);
    const to: Record<string, number> = { ArrowDown: (i + 1) % items.length, ArrowUp: (i - 1 + items.length) % items.length, Home: 0, End: items.length - 1 };
    if (e.key in to) { e.preventDefault(); items[to[e.key]]?.focus(); }
    if (e.key === "Tab") setOpen(false);
  };
  const choose = (c: string) => { setCode(c); setOpen(false); button.current?.focus(); };

  return (
    <div ref={root} className="relative">
      <button ref={button} type="button" data-testid="currency-button" aria-haspopup="menu" aria-expanded={open} aria-controls={id} aria-label={`Currency: ${code}. Change currency`} onClick={() => setOpen((o) => !o)}
        className={cn("inline-flex h-9 items-center gap-1.5 rounded-full border px-2.5 text-[13px] xl:px-3 font-semibold tabular-nums transition-colors",
          tone === "dark" ? "border-white/20 text-white/85 hover:border-white/40 hover:text-white" : "border-line text-ink hover:border-brand-300")}>
        <Globe className="hidden h-3.5 w-3.5 opacity-70 xl:block" aria-hidden />{code}<ChevronDown className={cn("h-3.5 w-3.5 opacity-60 transition-transform duration-200", open && "rotate-180")} aria-hidden />
      </button>
      {open && (
        <ul ref={list} id={id} role="menu" aria-label="Display currency" onKeyDown={onListKey}
          className="mk-fade-in absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-line bg-white p-1.5 shadow-[0_24px_60px_-20px_rgba(14,18,48,.45)]">
          {CURRENCIES.map((c) => (
            <li key={c.code} role="none">
              <button type="button" role="menuitemradio" aria-checked={c.code === code} onClick={() => choose(c.code)}
                className={cn("flex h-10 w-full items-center gap-3 rounded-xl px-3 text-left text-[14px] transition-colors hover:bg-canvas focus-visible:bg-canvas", c.code === code ? "font-semibold text-brand-700" : "text-ink")}>
                <span className="w-10 tabular-nums">{c.code}</span>
                <span className="min-w-0 flex-1 truncate font-normal text-muted">{c.name}</span>
                {c.code === code && <Check className="h-4 w-4 shrink-0" aria-hidden />}
              </button>
            </li>
          ))}
          <li role="none" className="mt-1 border-t border-line px-3 pb-1.5 pt-2.5 text-[12px] leading-snug text-muted">Indicative rates. Plans are billed in USD.</li>
        </ul>
      )}
    </div>
  );
}

/** Currency picker for the mobile menu: a native select, which is easier to use on a phone. */
export function CurrencySelect() {
  const { code, setCode } = useCurrency();
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-line bg-white pl-4">
      <label htmlFor={id} className="flex items-center gap-2 text-[15px] font-medium text-ink"><Globe className="h-4 w-4 text-muted" aria-hidden />Currency</label>
      <select id={id} data-testid="currency-select" value={code} onChange={(e) => setCode(e.target.value)} className="h-12 min-w-0 rounded-lg bg-transparent pl-2 pr-3 text-right text-[15px] font-semibold text-ink focus:outline-none">
        {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.code} · {c.name}</option>)}
      </select>
    </div>
  );
}
