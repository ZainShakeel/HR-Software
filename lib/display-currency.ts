/**
 * "View amounts in another currency" for the signed-in panels.
 *
 * Real amounts never change: salaries, payslips and payments stay in the company's own currency in the database.
 * When a viewer picks a display currency (cookie), money() converts what it prints on screen with the static rates
 * in lib/currency.ts and prefixes "≈". Server actions, e-mails, notifications, exports and official documents
 * (payslip, settlement, letters) are never converted.
 */
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { CURRENCIES } from "./currency";

export const DISPLAY_CURRENCY_COOKIE = "nexhr_cur";
const validCode = (c: string | undefined | null) => (c && CURRENCIES.some((x) => x.code === c) ? c : null);

/** Request-scoped holder (one per page render). */
type Ctx = () => { display: string | null; locked: boolean };
// One holder per process even if this module is bundled more than once.
const g = globalThis as unknown as { __nexhrCurCtx?: Ctx };
const ctx: Ctx = (g.__nexhrCurCtx ??= cache(() => ({ display: null as string | null, locked: false })));

// lib/format.ts stays client-safe: it only looks for this hook, which exists on the server.
(globalThis as unknown as { __nexhrMoneyHook?: (n: number, currency: string) => { amount: number; currency: string } | null }).__nexhrMoneyHook = (n, currency) => {
  let display: string | null = null;
  try { const c = ctx(); display = c.locked ? null : c.display; } catch { return null; }
  if (!display || display === currency) return null;
  const from = CURRENCIES.find((c) => c.code === currency), to = CURRENCIES.find((c) => c.code === display);
  if (!from || !to) return null;
  return { amount: Math.round((n / from.rate) * to.rate * 100) / 100, currency: display };
};

/** Called by the page guards. Turns conversion on for this page render when the viewer chose a display currency. */
export async function applyDisplayCurrency() {
  const h = await headers();
  if (h.get("next-action")) return; // never while a server action runs: it writes messages, e-mails and audit entries
  const c = ctx();
  if (!c.locked) c.display = validCode((await cookies()).get(DISPLAY_CURRENCY_COOKIE)?.value);
}
/** Call at the top of official documents: this page always shows the company's own currency. */
export function companyCurrencyOnly() {
  // Sticky for the rest of this render: the layout and the page both run the guard, in no fixed order.
  const c = ctx();
  c.locked = true;
  c.display = null;
}
/** The viewer's saved choice (null = company currency). */
export async function savedDisplayCurrency(): Promise<string | null> {
  return validCode((await cookies()).get(DISPLAY_CURRENCY_COOKIE)?.value);
}
