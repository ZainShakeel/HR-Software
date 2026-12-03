"use server";
import { cookies } from "next/headers";
import { CURRENCIES } from "./currency";
import { DISPLAY_CURRENCY_COOKIE } from "./display-currency";

/** Saves (or clears, with an empty code) the viewer's display currency. */
export async function setDisplayCurrency(code: string) {
  const jar = await cookies();
  if (code && CURRENCIES.some((c) => c.code === code)) jar.set(DISPLAY_CURRENCY_COOKIE, code, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  else jar.delete(DISPLAY_CURRENCY_COOKIE);
}
