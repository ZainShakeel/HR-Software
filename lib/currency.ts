/**
 * Currencies for the public site and sign-up. Plan prices are stored in USD (the billing currency);
 * other currencies are shown as an indicative conversion using the static rates below.
 * Safe to import in client components (no database access).
 *
 * RATES ARE APPROXIMATE — review them periodically (units of the currency per 1 USD).
 */
export interface CurrencyInfo { code: string; symbol: string; name: string; rate: number; /** round converted prices to this step */ step: number }

export const BASE_CURRENCY = "USD";
export const CURRENCIES: CurrencyInfo[] = [
  { code: "USD", symbol: "$", name: "US Dollar", rate: 1, step: 1 },
  { code: "EUR", symbol: "€", name: "Euro", rate: 0.92, step: 1 },
  { code: "GBP", symbol: "£", name: "British Pound", rate: 0.79, step: 1 },
  { code: "AED", symbol: "AED", name: "UAE Dirham", rate: 3.67, step: 5 },
  { code: "SAR", symbol: "SAR", name: "Saudi Riyal", rate: 3.75, step: 5 },
  { code: "PKR", symbol: "Rs", name: "Pakistani Rupee", rate: 280, step: 100 },
  { code: "INR", symbol: "₹", name: "Indian Rupee", rate: 84, step: 50 },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar", rate: 1.37, step: 1 },
  { code: "AUD", symbol: "A$", name: "Australian Dollar", rate: 1.5, step: 1 },
];
export const currencyInfo = (code: string) => CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0]!;

/** Converts a USD amount into `code`, rounded to a tidy price step for that currency. */
export function fromUsd(usd: number, code: string): number {
  const c = currencyInfo(code);
  if (c.code === BASE_CURRENCY) return usd;
  return Math.max(c.step, Math.round((usd * c.rate) / c.step) * c.step);
}
/** "$49", "Rs 13,700", "AED 180" — symbol + grouped number (no decimals unless needed). */
export function formatCurrency(amount: number, code: string): string {
  const c = currencyInfo(code);
  // Whole amounts stay short ($19); anything with cents shows both digits ($11.40, not $11.4).
  const cents = Math.round(amount * 100) % 100 !== 0;
  const n = new Intl.NumberFormat("en-US", { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 }).format(amount);
  return /^[A-Za-z]/.test(c.symbol) ? `${c.symbol}\u00A0${n}` : `${c.symbol}${n}`;
}
/** Price of a USD-priced plan in the visitor's currency, formatted. */
export const priceIn = (usd: number, code: string) => formatCurrency(fromUsd(usd, code), code);

/** Sign-up defaults per country: currency, timezone and weekend days (0 = Sunday). */
export const COUNTRIES: { name: string; currency: string; timezone: string; weekend: number[] }[] = [
  { name: "United States", currency: "USD", timezone: "America/New_York", weekend: [0, 6] },
  { name: "United Kingdom", currency: "GBP", timezone: "Europe/London", weekend: [0, 6] },
  { name: "United Arab Emirates", currency: "AED", timezone: "Asia/Dubai", weekend: [0, 6] },
  { name: "Saudi Arabia", currency: "SAR", timezone: "Asia/Riyadh", weekend: [5, 6] },
  { name: "Pakistan", currency: "PKR", timezone: "Asia/Karachi", weekend: [0, 6] },
  { name: "India", currency: "INR", timezone: "Asia/Kolkata", weekend: [0, 6] },
  { name: "Canada", currency: "CAD", timezone: "America/Toronto", weekend: [0, 6] },
  { name: "Australia", currency: "AUD", timezone: "Australia/Sydney", weekend: [0, 6] },
  { name: "Germany", currency: "EUR", timezone: "Europe/Berlin", weekend: [0, 6] },
  { name: "France", currency: "EUR", timezone: "Europe/Paris", weekend: [0, 6] },
  { name: "Other", currency: "USD", timezone: "UTC", weekend: [0, 6] },
];
export const countryInfo = (name: string | null | undefined) => COUNTRIES.find((c) => c.name === name) ?? COUNTRIES[COUNTRIES.length - 1]!;
