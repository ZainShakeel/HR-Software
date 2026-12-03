import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...a: ClassValue[]) => twMerge(clsx(a));
export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/** Server-side hook installed by lib/display-currency.ts: converts for viewers who chose a display currency. */
type MoneyHook = (n: number, currency: string) => { amount: number; currency: string } | null;
const viewAs = (n: number, currency: string) => (globalThis as unknown as { __nexhrMoneyHook?: MoneyHook }).__nexhrMoneyHook?.(n, currency) ?? null;

export function money(n: number | null | undefined, currency = "PKR"): string {
  if (n == null || isNaN(n)) return "—";
  const v = viewAs(n, currency);
  const amount = v ? v.amount : n, code = v ? v.currency : currency;
  // "≈" marks an approximate conversion; the non-breaking space keeps "PKR 5,000" on one line
  return `${v ? "≈ " : ""}${code}\u00A0${new Intl.NumberFormat("en-US", { maximumFractionDigits: amount % 1 ? 2 : 0 }).format(amount)}`;
}
/** Short money for KPI tiles: "PKR 5.22M", "PKR 845K". */
export function moneyCompact(n: number | null | undefined, currency = "PKR"): string {
  if (n == null || isNaN(n)) return "—";
  const v = viewAs(n, currency);
  return `${v ? "≈ " : ""}${v ? v.currency : currency}\u00A0${new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(v ? v.amount : n)}`;
}
export const num = (n: number | null | undefined, digits = 0) =>
  n == null ? "—" : new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(n);
export const fullName = (e: { firstName: string; lastName: string }) => `${e.firstName} ${e.lastName}`.trim();
export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
/** "NOTICE_PERIOD" -> "Notice period" */
export const humanize = (s: string | null | undefined) => {
  if (!s) return "—";
  const t = s.replace(/_/g, " ").toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
};
export const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48);

/** RFC-4180 CSV from rows; use with csvResponse() in a route handler. */
export function toCsv(headers: string[], rows: (string | number | null | undefined)[][]): string {
  const esc = (v: string | number | null | undefined) => {
    const s = v == null ? "" : String(v);
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [headers, ...rows].map((r) => r.map(esc).join(",")).join("\r\n");
}
export function csvResponse(filename: string, csv: string): Response {
  return new Response("﻿" + csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${filename}"` },
  });
}
/** Minimal CSV parser (quoted fields, commas, newlines). Returns rows of cells. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", q = false;
  const s = text.replace(/^﻿/, "");
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"' && s[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && s[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((x) => x.trim() !== "")) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim() !== "")) rows.push(row);
  return rows;
}
