import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { assistantReply, cleanTurns, FREE_ANSWERS, MAX_QUESTION_CHARS, MAX_TURNS, type ChatTurn } from "@/lib/assistant";
import { appUrl, sendMail } from "@/lib/notify";

/**
 * Website AI assistant.
 *   POST { action: "ask",  sessionId, messages }               -> { reply } or { needLead: true }
 *   POST { action: "lead", sessionId, name, email, phone, page, messages } -> { ok: true }
 * After FREE_ANSWERS answers the visitor must leave contact details to keep chatting; the lead and the
 * conversation are stored for the NexHR team (Platform -> Chat leads) and e-mailed to them.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SESSION_RE = /^[a-zA-Z0-9-]{16,64}$/;

/** Small in-memory limiter per visitor address: enough to stop a script hammering a public endpoint. */
const hits = new Map<string, number[]>();
function limited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return recent.length > max;
}
const visitor = (req: Request) => (req.headers.get("x-forwarded-for") ?? "").split(",")[0]!.trim() || "local";
const bad = (message: string, status = 400) => Response.json({ error: message }, { status });
const asJson = (turns: ChatTurn[]) => turns as unknown as Prisma.InputJsonValue;

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return bad("Invalid request."); }
  const sessionId = typeof body.sessionId === "string" ? body.sessionId : "";
  if (!SESSION_RE.test(sessionId)) return bad("Invalid session.");
  const turns = cleanTurns(body.messages);
  const who = visitor(req);

  if (body.action === "lead") {
    if (limited(`lead:${who}`, 8, 60 * 60_000)) return bad("Too many requests. Please try again later.", 429);
    const name = String(body.name ?? "").trim().slice(0, 120);
    const email = String(body.email ?? "").trim().toLowerCase().slice(0, 200);
    const phone = String(body.phone ?? "").trim().slice(0, 40);
    const page = String(body.page ?? "").trim().slice(0, 200) || null;
    if (name.length < 2) return bad("Please enter your name.");
    if (!EMAIL_RE.test(email)) return bad("Please enter a valid e-mail address.");
    if (phone.replace(/\D/g, "").length < 7) return bad("Please enter a phone number we can reach you on.");

    const existed = await db.chatLead.findUnique({ where: { sessionId }, select: { id: true } });
    await db.chatLead.upsert({
      where: { sessionId },
      create: { sessionId, name, email, phone, page, transcript: asJson(turns) },
      update: { name, email, phone, transcript: asJson(turns) },
    });
    if (!existed) {
      // Tell the team. Never let a mail problem break the chat.
      try {
        const text = [
          `Name: ${name}`, `E-mail: ${email}`, `Phone: ${phone}`, `Page: ${page ?? "-"}`, "",
          "Conversation so far:", ...turns.map((t) => `${t.role === "user" ? "Visitor" : "Assistant"}: ${t.content}`), "",
          `All chat leads: ${appUrl("/platform/leads")}`,
        ].join("\n");
        const admins = await db.user.findMany({ where: { role: "SUPER_ADMIN", isActive: true }, select: { email: true } });
        const to = [...new Set([process.env.CONTACT_EMAIL, ...admins.map((a) => a.email)].filter(Boolean) as string[])];
        for (const address of to) await sendMail({ to: address, subject: `New chat lead: ${name}`, text });
      } catch (e) { console.error("[chat lead e-mail]", e); }
    }
    return Response.json({ ok: true });
  }

  if (body.action !== "ask") return bad("Unknown action.");
  if (limited(`ask:${who}`, 30, 10 * 60_000)) return bad("You are sending messages very quickly. Please wait a minute and try again.", 429);
  const last = turns[turns.length - 1];
  if (!last || last.role !== "user") return bad("Ask a question to continue.");
  if (last.content.length > MAX_QUESTION_CHARS) return bad("That message is too long.");
  if (turns.length >= MAX_TURNS) return Response.json({ reply: "We have covered a lot here. For anything further, our team will be glad to help directly: use the phone or WhatsApp button on this page.", done: true });

  // The contact-details step is enforced here too, not only in the browser.
  const answered = turns.filter((t) => t.role === "assistant").length;
  const lead = await db.chatLead.findUnique({ where: { sessionId }, select: { id: true } });
  if (answered >= FREE_ANSWERS && !lead) return Response.json({ needLead: true });

  const { text } = await assistantReply(turns);
  if (lead) await db.chatLead.update({ where: { sessionId }, data: { transcript: asJson([...turns, { role: "assistant", content: text }]) } }).catch(() => {});
  return Response.json({ reply: text, askLead: !lead && answered + 1 >= FREE_ANSWERS });
}
