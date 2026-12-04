/**
 * Who may open what in the platform console.
 *  - OWNER: everything, including the team list and deleting companies.
 *  - ADMIN: only the sections ticked for them (platformSections). Never the team list or company deletion.
 * Client-safe (no database).
 */
export const PLATFORM_SECTIONS = [
  { key: "signups", label: "Sign-ups", hint: "Free-trial sign-ups" },
  { key: "leads", label: "Chat leads", hint: "Leads from the website assistant" },
  { key: "companies", label: "Companies", hint: "Open, edit, suspend companies" },
  { key: "plans", label: "Plans", hint: "Plans and prices" },
  { key: "subscriptions", label: "Subscriptions", hint: "Payments and renewals" },
  { key: "offers", label: "Offers", hint: "Website pop-ups and discounts" },
  { key: "reviews", label: "Reviews", hint: "Customer reviews on the site" },
  { key: "system", label: "System", hint: "E-mail log, automation, audit" },
] as const;
export type PlatformSection = (typeof PLATFORM_SECTIONS)[number]["key"];
/** "owner" marks things only an owner may do. */
export type PlatformGate = PlatformSection | "owner";

export interface PlatformAccess { owner: boolean; sections: string[] }
export const canPlatform = (a: PlatformAccess, gate: PlatformGate) => a.owner || (gate !== "owner" && a.sections.includes(gate));
export const cleanSections = (values: string[]) => PLATFORM_SECTIONS.map((s) => s.key as string).filter((k) => values.includes(k));
