import { NextResponse, type NextRequest } from "next/server";
import { rootUrl, subdomainOf } from "@/lib/tenant-host";

/** Optimistic guard: signed-out visitors hitting app pages go straight to /login. Real checks happen server-side (lib/session). */
const PUBLIC = [/^\/$/, /^\/(login|register|forgot|suspended|get-app|pricing|features|solutions|guides|glossary|contact|about|terms|privacy)(\/|$)/, /^\/reset\//, /^\/careers(\/|$)/, /^\/api\//, /^\/auth\//, /^\/hero\//, /^\/iclock\//, /^\/(sitemap\.xml|robots\.txt|manifest\.webmanifest|sw\.js|offline\.html)$/];
/** Pages that only exist on the main site, never on a company subdomain. */
const MAIN_SITE_ONLY = /^\/(pricing|features|solutions|guides|glossary|contact|about|terms|privacy|register|platform)(\/|$)/;

export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const tenant = subdomainOf(req.headers.get("host"));
  const signedIn = Boolean(req.cookies.get("nexhr_session")?.value);

  if (tenant) {
    // <company>.<root>/ is the company's front door: its sign-in page (or the dashboard when signed in).
    if (pathname === "/") return NextResponse.redirect(new URL(signedIn ? "/dashboard" : "/login", req.url));
    // Main-site pages opened on a company subdomain are sent to the main site. A Location header would be rewritten
    // relative to the current host by the framework, so this is a tiny HTML hop instead.
    if (MAIN_SITE_ONLY.test(pathname)) {
      const to = rootUrl(pathname + search).replace(/"/g, "%22");
      return new NextResponse(`<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${to}"><script>location.replace("${to}")</script>`, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
    }
    // <company>.<root>/careers shows that company's public job board.
    if (pathname === "/careers") return NextResponse.rewrite(new URL(`/careers/${tenant}`, req.url));
  }

  if (PUBLIC.some((r) => r.test(pathname))) return NextResponse.next();
  if (!signedIn) return NextResponse.redirect(new URL("/login", req.url));
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\.(?:png|jpg|jpeg|svg|webp|ico)$).*)"] };
