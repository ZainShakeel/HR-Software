"use server";
import { act, str, UserError, type ActionResult } from "@/lib/action";
import { sendMail } from "@/lib/notify";

/** "Get product updates" in the footer: records the address by e-mailing the team inbox (visible in the e-mail log). */
export async function subscribeUpdates(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    if (str(fd, "website")) return "Thanks, you are on the list."; // honeypot: bots fill this hidden field
    const email = str(fd, "email").toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email) || email.length > 200) throw new UserError("Please enter a valid e-mail address.");
    await sendMail({ to: process.env.CONTACT_EMAIL || "sales@nexhr.app", subject: `Product updates: ${email} subscribed`, text: `${email} asked to receive NexHR product updates.\nSubscribed on ${new Date().toISOString()}` });
    return "Thanks, you are on the list.";
  });
}
