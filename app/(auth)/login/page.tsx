import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentTenantSlug, getPlatformSession, getSession } from "@/lib/session";
import { rootUrl, SUBDOMAINS_ENABLED, tenantHost } from "@/lib/tenant-host";
import { Avatar, Field, Input } from "@/components/ui";
import { ActionForm } from "@/components/ui/client";
import { login } from "../actions";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ reset?: string; workspace?: string }> }) {
  const { reset, workspace } = await searchParams;
  const host = await currentTenantSlug();
  const s = await getSession();
  // Signed in to a different company than this subdomain: stay here and let them sign in again.
  if (s && (!host || host === s.company.slug) && workspace !== "other") redirect("/dashboard");
  if (!host && (await getPlatformSession())) redirect("/platform");

  // On a company subdomain the page belongs to that company.
  const company = host ? await db.company.findUnique({ where: { slug: host }, select: { name: true, logoUrl: true, status: true } }) : null;
  if (host && !company) {
    return (
      <>
        <h1 className="text-2xl font-semibold tracking-tight">Workspace not found</h1>
        <p className="mt-2 text-sm text-muted">There is no NexHR workspace at <b className="text-ink">{tenantHost(host)}</b>. Check the address with your HR team.</p>
        <p className="mt-6 text-sm"><a href={rootUrl("/login")} className="font-medium text-brand-700 hover:underline">Sign in from the main site</a></p>
      </>
    );
  }

  return (
    <>
      {company && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-line bg-canvas px-4 py-3">
          {company.logoUrl ? <img src={company.logoUrl} alt="" className="h-10 w-10 rounded-lg object-contain" /> : <Avatar name={company.name} size={40} className="rounded-lg" />}
          <div className="min-w-0">
            <div className="truncate text-[15px] font-semibold text-ink">{company.name}</div>
            <div className="truncate text-xs text-muted">{tenantHost(host!)}</div>
          </div>
        </div>
      )}
      <h1 className="text-2xl font-semibold tracking-tight">{company ? `Sign in to ${company.name}` : "Sign in"}</h1>
      <p className="mt-1 text-sm text-muted">{company ? "Use your work e-mail and password." : "Welcome back. Enter your work e-mail to continue."}</p>
      {reset && <div className="mt-4 rounded-lg border border-brand-200 bg-brand-50 px-3 py-2 text-[13px] text-brand-800">Password updated. Please sign in.</div>}
      {workspace === "other" && <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[13px] text-amber-900">You are signed in to a different workspace. Sign in here with an account from this company.</div>}
      <ActionForm action={login} submitLabel="Sign in" className="mt-6 [&_button[type=submit]]:h-10 [&_button[type=submit]]:w-full" resetOnSuccess={false}>
        <Field label="Work e-mail"><Input name="email" type="email" autoComplete="email" required autoFocus /></Field>
        <Field label="Password"><Input name="password" type="password" autoComplete="current-password" required /></Field>
        <div className="-mt-1 text-right"><Link href="/forgot" className="text-[13px] font-medium text-brand-700 hover:underline">Forgot password?</Link></div>
      </ActionForm>
      {company
        ? <p className="mt-6 text-sm text-muted">Not part of {company.name}? <a href={rootUrl("/login")} className="font-medium text-brand-700 hover:underline">Sign in from the main site</a></p>
        : <p className="mt-6 text-sm text-muted">New to NexHR? <Link href="/register" className="font-medium text-brand-700 hover:underline">Start a free trial</Link>{SUBDOMAINS_ENABLED && <span className="mt-1 block text-xs">After signing in you are taken to your company's own address.</span>}</p>}
    </>
  );
}
