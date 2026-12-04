/**
 * Who may open what in the platform console.
 *  - OWNER (super admin): everything, including money (revenue, subscriptions), the team list and deleting companies.
 *  - ADMIN: only the sections ticked for them. Never the owner-only sections, the team list or company deletion.
 *    A company an admin adds is a request that a super admin approves.
 * Client-safe (no database).
 */
export const PLATFORM_SECTIONS = [
  { key: "signups", label: "Sign-ups", hint: "Free-trial sign-ups", ownerOnly: false },
  { key: "leads", label: "Chat leads", hint: "Leads from the website assistant", ownerOnly: false },
  { key: "companies", label: "Companies", hint: "Open and edit companies; new ones need approval", ownerOnly: false },
  { key: "revenue", label: "Revenue", hint: "Income per company", ownerOnly: true },
  { key: "plans", label: "Plans", hint: "Plans and prices", ownerOnly: false },
  { key: "subscriptions", label: "Subscriptions", hint: "Payments and renewals", ownerOnly: true },
  { key: "offers", label: "Offers", hint: "Website pop-ups and discounts", ownerOnly: false },
  { key: "reviews", label: "Reviews", hint: "Customer reviews on the site", ownerOnly: false },
  { key: "system", label: "System", hint: "E-mail log, automation, audit", ownerOnly: false },
  { key: "team", label: "Team", hint: "Console admins and their access", ownerOnly: true },
] as const;
export type PlatformSection = (typeof PLATFORM_SECTIONS)[number]["key"];
/** "owner" marks things only a super admin may do. */
export type PlatformGate = PlatformSection | "owner";
/** Sections that can be given to a limited admin. */
export const ADMIN_SECTIONS = PLATFORM_SECTIONS.filter((s) => !s.ownerOnly);

export interface PlatformAccess { owner: boolean; sections: string[] }
export const canPlatform = (a: PlatformAccess, gate: PlatformGate) => a.owner || (gate !== "owner" && a.sections.includes(gate));
/** Keeps only sections an admin may hold. */
export const cleanSections = (values: string[]) => ADMIN_SECTIONS.map((s) => s.key as string).filter((k) => values.includes(k));
