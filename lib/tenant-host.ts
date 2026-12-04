/**
 * Company subdomains: every workspace is reachable at <slug>.<ROOT_DOMAIN>, e.g. acme.nexhr.com.
 * Enabled when ROOT_DOMAIN is set (e.g. "nexhr.com", or "localhost:3000" for local testing — Chrome resolves *.localhost).
 * This file has no Node or database imports so the proxy (edge) can use it too.
 */
export const ROOT_DOMAIN = (process.env.ROOT_DOMAIN || "").toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");
export const SUBDOMAINS_ENABLED = ROOT_DOMAIN !== "";
/**
 * The domain workspace addresses are shown with (acme.nexhr.co). It equals ROOT_DOMAIN once subdomains are on;
 * before that it is the domain the product is moving to, so companies can already reserve their address.
 */
export const WORKSPACE_DOMAIN = ROOT_DOMAIN || (process.env.WORKSPACE_DOMAIN || "nexhr.co").toLowerCase();

/** Names a company may not take because they are (or may become) part of the main site. */
export const RESERVED_SLUGS = new Set(["www", "app", "api", "admin", "platform", "console", "mail", "email", "smtp", "ftp", "cdn", "static", "assets", "status", "help", "support", "docs", "blog", "careers", "login", "register", "signup", "dashboard", "billing", "nexhr", "demo", "test", "staging", "dev"]);

/** The company slug encoded in a Host header, or null on the main site / when subdomains are off. */
export function subdomainOf(host: string | null | undefined): string | null {
  if (!SUBDOMAINS_ENABLED || !host) return null;
  const h = host.toLowerCase();
  if (h === ROOT_DOMAIN || h === `www.${ROOT_DOMAIN}`) return null;
  if (!h.endsWith(`.${ROOT_DOMAIN}`)) return null;
  const sub = h.slice(0, -(ROOT_DOMAIN.length + 1));
  if (!sub || sub === "www" || sub.includes(".")) return null;
  return sub;
}
const scheme = () => (/^(localhost|127\.|\[::1\])/.test(ROOT_DOMAIN) ? "http" : "https");
/** Absolute URL of the main site. */
export const rootUrl = (path = "/") => `${scheme()}://${ROOT_DOMAIN}${path}`;
/** Absolute URL inside a company's workspace, e.g. https://acme.nexhr.com/login */
export const tenantUrl = (slug: string, path = "/") => `${scheme()}://${slug}.${ROOT_DOMAIN}${path}`;

/** Turns what someone typed into a subdomain-safe address: lowercase letters, digits and single hyphens. */
export const normalizeSlug = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
/** Returns a reason the address cannot be used, or null when it is fine (uniqueness is checked separately). */
export function slugProblem(slug: string): string | null {
  if (slug.length < 3) return "The workspace address must be at least 3 characters.";
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return "The workspace address may only contain letters, numbers and hyphens.";
  if (RESERVED_SLUGS.has(slug)) return `"${slug}" is reserved. Please choose another workspace address.`;
  return null;
}
/** What to show people as a company's address: "acme.nexhr.com" (or just the slug when subdomains are off). */
export const tenantHost = (slug: string) => (SUBDOMAINS_ENABLED ? `${slug}.${ROOT_DOMAIN}` : slug);
