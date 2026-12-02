/** What happens after a company signs up on the public site: tell the NexHR team, and optionally push the lead to a sheet / CRM. */
import { appUrl, sendMail } from "./notify";

export interface SignupLead {
  company: string; companyId: string; ownerName: string; ownerEmail: string;
  phone?: string | null; country?: string | null; city?: string | null; size?: string | null; currency?: string | null; plan?: string | null;
}

/**
 * - E-mails the team inbox (CONTACT_EMAIL, default sales@nexhr.app) — also visible in Platform → System → E-mail log.
 * - If SIGNUP_WEBHOOK_URL is set, POSTs the lead as JSON to it (Google Sheets Apps Script, Zapier, Make, a CRM …).
 * Never throws: a failed notification must not break sign-up.
 */
export async function onCompanySignup(lead: SignupLead) {
  const lines = [
    `Company: ${lead.company}`, `Owner: ${lead.ownerName} <${lead.ownerEmail}>`, `Phone: ${lead.phone || "-"}`,
    `Country: ${lead.country || "-"}`, `City: ${lead.city || "-"}`, `Company size: ${lead.size || "-"}`, `Currency: ${lead.currency || "-"}`, `Plan: ${lead.plan || "trial"}`,
    "", `Open in the console: ${appUrl(`/platform/companies/${lead.companyId}`)}`,
  ];
  await sendMail({ to: process.env.CONTACT_EMAIL || "sales@nexhr.app", subject: `New NexHR sign-up: ${lead.company}`, text: lines.join("\n") });
  const url = process.env.SIGNUP_WEBHOOK_URL;
  if (url) {
    try {
      await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...lead, signedUpAt: new Date().toISOString() }), signal: AbortSignal.timeout(8000) });
    } catch (e) { console.error("[signup webhook]", e); }
  }
}
