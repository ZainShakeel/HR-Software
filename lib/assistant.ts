/**
 * The website's AI assistant: answers visitor questions about NexHR.
 *  - With ANTHROPIC_API_KEY set it answers with Claude, grounded in the facts below.
 *  - Without a key it answers from the same facts with simple topic matching, so the widget always works.
 * Keep FACTS true to the product: the assistant is told to say only what is written here.
 */
import Anthropic from "@anthropic-ai/sdk";
import { db } from "./db";
import { SUPPORT_PHONE } from "./site";
import { getPlanDiscount } from "./platform/public-plans";

export interface ChatTurn { role: "user" | "assistant"; content: string }

/** Answers a visitor gets before the widget asks for their contact details. */
export const FREE_ANSWERS = 5;
export const MAX_QUESTION_CHARS = 600;
/** Hard cap on one chat session, to keep a public endpoint from being used as a free chatbot. */
export const MAX_TURNS = 40;

const FACTS = `
NexHR is cloud HR, attendance and payroll software for companies of any size, in any country.

Modules:
- Employee records: profiles, documents, org chart, departments, designations, branches.
- Attendance: check-in and check-out from the web or the installed app, shifts, late and half-day rules, attendance corrections with approval.
- Geofencing: check-in only inside a radius (in km) around the office. It can be switched on or off per company, per role group (admins, managers, employees) and per person.
- Leave: leave types and policies, balances, requests with manager approval, holidays.
- Payroll: salary structures, allowances and deductions, configurable income-tax slabs, monthly payroll runs, payslips, loans and advances, expense claims, final settlements.
- Recruitment: job openings, a public careers page, candidates and hiring stages.
- Onboarding and offboarding checklists.
- Performance: goals and review cycles.
- Assets, documents and letters, policy acknowledgements, helpdesk tickets, announcements.
- Reports with CSV export, automation jobs and an audit log.
- Biometric attendance: upload the log file from a fingerprint or face machine, or connect a ZKTeco-style machine that sends punches by itself. The direct machine connection is new and each machine model is confirmed during setup.
- Training and certifications with expiry reminders, peer recognition, anonymous pulse surveys (eNPS), approval delegation while a manager is away, company-defined custom fields on employee records, signed webhooks for events (employee added or exited, leave approved or rejected), and a private calendar (ICS) link for holidays and leave.
- Shift roster: a weekly schedule with a different shift or day off per date. Flexible-hours shifts, late grace and early-leave grace are set by the company.
- Company-defined requests: the company creates its own request types (ID card, salary certificate, equipment and so on), chooses who approves each, and can set monthly limits per employee, including work-from-home days.
- Payroll extras: bulk salary increment, bulk bonus, a yearly salary and tax certificate for each employee, and payslips by e-mail.
- Security: two-step verification with an authenticator app, and an API with keys for integrations.

Roles: company owner and HR admin (everything in the company), manager (their own team: approvals, team attendance), employee (self-service: attendance, leave, payslips, requests).

Each company gets its own workspace address and its own data, separate from other companies.

Currencies: the company chooses its currency (USD, EUR, GBP, AED, SAR, PKR, INR, CAD, AUD). Tax slabs and deductions are set by each company in settings, so payroll can follow local rules.

Mobile: NexHR installs on Android and iPhone from the browser as an app (Add to Home Screen). There is also an Android app with push notifications, provided by our team; it is not yet listed on the Play Store or App Store.

Free trial: 14 days, every module included, no card needed. Start at /register. Yearly plans cost ten months for twelve.

Setup: sign up, add employees (one by one or by CSV import), set shifts and leave policies, then run payroll. The team offers guided setup.

Not available today (say so plainly if asked): built-in online payment collection, ready-made accounting-software integrations (an API is available instead), Play Store and App Store listings.

Contact: phone and WhatsApp ${SUPPORT_PHONE}, or the contact form at /contact. A demo can be booked on WhatsApp.
`.trim();

async function pricingFacts(): Promise<string> {
  const plans = await db.plan.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, select: { name: true, priceMonthly: true, priceYearly: true, currency: true, maxEmployees: true } });
  if (!plans.length) return "Pricing: see /pricing.";
  const d = await getPlanDiscount();
  const offer = d ? `\nCurrent offer (${d.label}): ${d.percent}% off any plan${d.endsAt ? ` when bought by ${new Date(d.endsAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}` : ""}. The prices listed here are before the discount.` : "";
  return "Plans (per company, per month; see /pricing):\n" + plans.map((p) => `- ${p.name}: ${p.currency} ${p.priceMonthly}/month or ${p.currency} ${p.priceYearly}/year, up to ${p.maxEmployees} employees.`).join("\n") + offer;
}

const RULES = `
You are the assistant on the NexHR website. Visitors are business owners and HR people deciding whether NexHR fits them.

How to answer:
- Use only the facts below. If something is not covered, say you are not sure and that the NexHR team can confirm it; never guess a feature, price, date or integration.
- Keep it short: two to four sentences, plain text, no markdown, no bullet lists unless the visitor asks for a list.
- Reply in the language the visitor writes in (including Roman Urdu when they use it).
- When it helps, point to one next step: the free trial at /register, pricing at /pricing, or a demo on WhatsApp.
- Questions unrelated to NexHR or HR software: say briefly that you can only help with NexHR.
- Do not ask for the visitor's name, e-mail or phone number. The chat window collects those itself.
`.trim();

let client: Anthropic | null = null;

/** The assistant's reply to the conversation so far (the last turn is the visitor's question). */
export async function assistantReply(turns: ChatTurn[]): Promise<{ text: string; source: "claude" | "builtin" }> {
  const pricing = await pricingFacts();
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      client ??= new Anthropic();
      const res = await client.beta.messages.create({
        model: process.env.ASSISTANT_MODEL || "claude-opus-5-5",
        // Short answers on a public endpoint: a deliberate cap (thinking tokens count towards it).
        max_tokens: 3000,
        output_config: { effort: "low" },
        // If a safety classifier declines the request, let the API retry on its default fallback model.
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        // Stable text first with a cache breakpoint; plan prices change rarely but live after it.
        system: [
          { type: "text", text: `${RULES}\n\nFacts about NexHR:\n${FACTS}`, cache_control: { type: "ephemeral" } },
          { type: "text", text: pricing },
        ],
        messages: turns.map((t) => ({ role: t.role, content: t.content })),
      });
      if (res.stop_reason !== "refusal") {
        const text = res.content.filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
        if (text) return { text, source: "claude" };
      }
    } catch (e) {
      if (e instanceof Anthropic.RateLimitError) console.error("[assistant] rate limited by the Claude API");
      else if (e instanceof Anthropic.AuthenticationError) console.error("[assistant] ANTHROPIC_API_KEY was rejected");
      else if (e instanceof Anthropic.APIError) console.error(`[assistant] Claude API error ${e.status}: ${e.message}`);
      else console.error("[assistant]", e);
      // fall through to the built-in answers
    }
  }
  return { text: builtinAnswer(turns[turns.length - 1]?.content ?? "", pricing), source: "builtin" };
}

/** Topic-matched answers written from FACTS, used when no API key is configured (or the API call fails). */
const TOPICS: { match: RegExp; answer: string | ((pricing: string) => string) }[] = [
  { match: /\b(price|pricing|cost|plan|plans|charges?|fee|fees|kitn[ea]|paisa|paisy|rate|subscription|monthly|yearly)\b/i,
    answer: (pricing) => `${pricing.replace("Plans (per company, per month; see /pricing):", "Our plans:")}\nEvery plan starts with a 14-day free trial, and yearly billing gives you twelve months for the price of ten. Full details are on /pricing.` },
  { match: /\b(trial|free|demo|try|test)\b/i,
    answer: `You can try NexHR free for 14 days with every module included and no card needed. Start at /register, or message us on WhatsApp at ${SUPPORT_PHONE} to book a demo.` },
  { match: /\b(geo ?fenc\w*|location|gps|radius|premises)\b/i,
    answer: "Yes. With geofencing, employees can only check in inside a radius (set in km) around your office. You can switch it on or off for the whole company, for admins, managers or employees as a group, and for individual people such as field staff." },
  { match: /\b(attendance|check.?in|check.?out|shift|shifts|late|overtime|hazri)\b/i,
    answer: "NexHR records check-in and check-out from the web or the installed app, with shifts, late and half-day rules, and correction requests that a manager approves. Attendance feeds straight into leave and payroll, so the month closes from real data." },
  { match: /\b(payroll|salary|salaries|payslip|payslips|tax|deduction|deductions|allowance|loan|advance|tankhwa)\b/i,
    answer: "Payroll covers salary structures, allowances and deductions, income-tax slabs you configure for your country, monthly payroll runs, payslips, loans and advances, expense claims and final settlements. Attendance and unpaid leave are picked up automatically." },
  { match: /\b(leave|leaves|holiday|holidays|vacation|chutt?i)\b/i,
    answer: "You define leave types and policies, NexHR keeps each person's balance, and requests go to the manager for approval. Approved leave shows up in attendance and payroll without re-entry." },
  { match: /\b(mobile|app|android|iphone|ios|play ?store|app ?store)\b/i,
    answer: "NexHR installs on Android and iPhone as an app straight from the browser (Add to Home Screen), so employees can check in, apply for leave and see payslips from their phone. It is not listed on the App Store or Play Store yet." },
  { match: /\b(recruit\w*|hiring|hire|job|jobs|candidate|candidates|career|careers|onboarding)\b/i,
    answer: "Recruitment includes job openings, a public careers page for your company, candidates and hiring stages. When someone is hired, an onboarding checklist takes over." },
  { match: /\b(country|countries|currency|currencies|international|dollar|usd|pkr|aed|sar|inr|gbp|eur|pakistan|uae|saudi|india|uk|usa)\b/i,
    answer: "NexHR works for companies in any country. You choose your currency (USD, EUR, GBP, AED, SAR, PKR, INR, CAD or AUD) and set your own tax slabs and deductions, so payroll follows your local rules." },
  { match: /\b(secure|security|safe|privacy|data|backup|hosted|cloud)\b/i,
    answer: "Each company has its own workspace address and its data is kept separate from every other company. Access depends on role: employees see only their own records, managers their team, and HR admins the company. The privacy policy is at /privacy." },
  { match: /\b(biometric|device|machine|fingerprint|zkteco)\b/i,
    answer: `Yes. You can upload the attendance log from any fingerprint or face machine, and ZKTeco-style machines can send punches to NexHR by themselves. The direct connection is new, so our team confirms your machine model during setup: ${SUPPORT_PHONE}.` },
  { match: /\b(integration|integrations|quickbooks|accounting|api)\b/i,
    answer: `NexHR has an API with keys, so your own systems can read employees, attendance, leave and payroll and send attendance punches. Ready-made connections to accounting software are not available today. If one is important for you, tell our team on ${SUPPORT_PHONE}.` },
  { match: /\b(setup|set up|start|started|begin|implement\w*|import|migrat\w*|how long|training)\b/i,
    answer: "Sign up, add your employees one by one or by CSV import, set shifts and leave policies, and you are ready to run payroll. Our team offers guided setup if you would like help with the first month." },
  { match: /\b(manager|employee|admin|role|roles|permission|permissions|portal|self.?service)\b/i,
    answer: "There are three kinds of access inside a company: owner or HR admin (everything), manager (their own team's approvals and attendance) and employee (self-service for attendance, leave, payslips and requests)." },
  { match: /\b(feature|features|module|modules|what (do|does|can)|offer|include[sd]?|about|kya)\b/i,
    answer: "NexHR brings employee records, attendance with geofencing, leave, payroll with payslips, recruitment, onboarding, performance reviews, assets, documents, helpdesk and reports into one workspace. The full list is on /features." },
  { match: /\b(contact|call|phone|whatsapp|email|e-mail|talk|human|agent|sales|support|number)\b/i,
    answer: `You can call or WhatsApp the NexHR team on ${SUPPORT_PHONE}, or use the form at /contact. They usually reply within one business day.` },
  { match: /^(hi|hello|hey|salam|assalam\w*|aoa)\b/i,
    answer: "Hello! Ask me anything about NexHR: features, pricing, the free trial, attendance and geofencing, payroll or the mobile app." },
];

function builtinAnswer(question: string, pricing: string): string {
  const hit = TOPICS.find((t) => t.match.test(question));
  if (!hit) return `I am not sure about that one, so I would rather not guess. Our team can answer it directly on ${SUPPORT_PHONE} (call or WhatsApp). I can help with features, pricing, the free trial, attendance, payroll and the mobile app.`;
  return typeof hit.answer === "function" ? hit.answer(pricing) : hit.answer;
}

/** Cleans a transcript coming from the browser: known roles only, trimmed, bounded. */
export function cleanTurns(input: unknown): ChatTurn[] {
  if (!Array.isArray(input)) return [];
  return input
    .filter((t): t is ChatTurn => !!t && typeof t === "object" && (t.role === "user" || t.role === "assistant") && typeof t.content === "string" && t.content.trim() !== "")
    .slice(-MAX_TURNS)
    .map((t) => ({ role: t.role, content: t.content.trim().slice(0, t.role === "user" ? MAX_QUESTION_CHARS : 2000) }));
}
