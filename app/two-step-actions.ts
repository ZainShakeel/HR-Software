"use server";
/** Two-step verification for the signed-in person: company users and console users alike. */
import bcrypt from "bcryptjs";
import QRCode from "qrcode";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { act, reqStr, UserError, type ActionResult } from "@/lib/action";
import { getPlatformSession, getSession } from "@/lib/session";
import { matchTotp, newRecoveryCodes, newSecret, otpauthUrl, seal, spaced, unseal } from "@/lib/two-step";

async function me() {
  const s = (await getSession()) ?? (await getPlatformSession());
  if (!s) throw new UserError("Please sign in again.");
  return db.user.findUniqueOrThrow({ where: { id: s.userId } });
}
const refresh = () => { revalidatePath("/account"); revalidatePath("/platform/account"); };

/** Step 1: make a new secret and return the QR code. Nothing is switched on until a code is confirmed. */
export async function startTwoStep(): Promise<ActionResult> {
  return act(async () => {
    const user = await me();
    if (user.totpEnabled) throw new UserError("Two-step verification is already on.");
    const secret = newSecret();
    await db.user.update({ where: { id: user.id }, data: { totpSecret: seal(secret), totpLastStep: null } });
    const qr = await QRCode.toDataURL(otpauthUrl(secret, user.email), { margin: 1, width: 220 });
    return { data: { qr, key: spaced(secret) } };
  });
}
/** Step 2: prove the app works by entering a code. Returns the recovery codes, shown once. */
export async function confirmTwoStep(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const user = await me();
    if (user.totpEnabled) throw new UserError("Two-step verification is already on.");
    const secret = unseal(user.totpSecret);
    if (!secret) throw new UserError("Start again: press Set up to get a new QR code.");
    const step = matchTotp(secret, reqStr(fd, "code", "Code"));
    if (step === null) throw new UserError("That code is not right. Check that your phone's time is set automatically, then enter the newest code.");
    const { codes, hashes } = newRecoveryCodes();
    await db.user.update({ where: { id: user.id }, data: { totpEnabled: true, totpRecovery: hashes, totpLastStep: step } });
    refresh();
    return { message: "Two-step verification is on", data: { codes } };
  });
}
export async function disableTwoStep(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const user = await me();
    if (!(await bcrypt.compare(reqStr(fd, "password", "Password"), user.passwordHash))) throw new UserError("Your password is incorrect.");
    await db.user.update({ where: { id: user.id }, data: { totpEnabled: false, totpSecret: null, totpRecovery: [], totpLastStep: null } });
    refresh();
    return "Two-step verification is off";
  });
}
/** New set of recovery codes (the old ones stop working). */
export async function renewRecoveryCodes(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const user = await me();
    if (!user.totpEnabled) throw new UserError("Two-step verification is off.");
    if (!(await bcrypt.compare(reqStr(fd, "password", "Password"), user.passwordHash))) throw new UserError("Your password is incorrect.");
    const { codes, hashes } = newRecoveryCodes();
    await db.user.update({ where: { id: user.id }, data: { totpRecovery: hashes } });
    refresh();
    return { message: "New recovery codes created", data: { codes } };
  });
}
