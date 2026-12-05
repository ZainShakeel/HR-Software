/**
 * Two-step verification with an authenticator app (Google Authenticator, Microsoft Authenticator, Authy ...).
 * Standard time-based codes (RFC 6238: SHA-1, 6 digits, 30 seconds), so any authenticator app works.
 *
 *  - The secret is stored encrypted (AES-256-GCM, key derived from SESSION_SECRET).
 *  - Ten one-time recovery codes are stored as hashes; each works once when the phone is not available.
 *  - A code cannot be used twice (totpLastStep), and wrong attempts are limited.
 */
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { db } from "@/lib/db";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const STEP = 30;

function base32(buf: Buffer): string {
  let bits = 0, value = 0, out = "";
  for (const byte of buf) {
    value = (value << 8) | byte; bits += 8;
    while (bits >= 5) { out += ALPHABET[(value >>> (bits - 5)) & 31]; bits -= 5; }
  }
  if (bits > 0) out += ALPHABET[(value << (5 - bits)) & 31];
  return out;
}
function fromBase32(text: string): Buffer {
  let bits = 0, value = 0;
  const out: number[] = [];
  for (const ch of text.toUpperCase().replace(/[^A-Z2-7]/g, "")) {
    value = (value << 5) | ALPHABET.indexOf(ch); bits += 5;
    if (bits >= 8) { out.push((value >>> (bits - 8)) & 255); bits -= 8; }
  }
  return Buffer.from(out);
}

function codeAt(secret: string, step: number): string {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const h = crypto.createHmac("sha1", fromBase32(secret)).update(counter).digest();
  const o = h[h.length - 1]! & 15;
  const n = ((h[o]! & 127) << 24) | (h[o + 1]! << 16) | (h[o + 2]! << 8) | h[o + 3]!;
  return String(n % 1_000_000).padStart(6, "0");
}
const same = (a: string, b: string) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** Returns the time step the code belongs to (one step either side is accepted for clock drift), or null. */
export function matchTotp(secret: string, code: string, now = Date.now()): number | null {
  const clean = code.replace(/\D/g, "");
  if (clean.length !== 6) return null;
  const current = Math.floor(now / 1000 / STEP);
  for (const step of [current, current - 1, current + 1]) if (same(codeAt(secret, step), clean)) return step;
  return null;
}
export const newSecret = () => base32(crypto.randomBytes(20));
/** What the QR code contains. */
export const otpauthUrl = (secret: string, account: string) =>
  `otpauth://totp/${encodeURIComponent(`NexHR:${account}`)}?secret=${secret}&issuer=NexHR&algorithm=SHA1&digits=6&period=${STEP}`;
/** Secret in groups of four, easier to type by hand. */
export const spaced = (secret: string) => secret.replace(/(.{4})/g, "$1 ").trim();

// ── Storage ──
function key() {
  const s = process.env.SESSION_SECRET;
  if (!s && process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET is not set");
  return crypto.createHash("sha256").update(`two-step:${s || "dev-insecure-secret"}`).digest();
}
export function seal(secret: string): string {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([c.update(secret, "utf8"), c.final()]);
  return `v1.${iv.toString("base64url")}.${c.getAuthTag().toString("base64url")}.${body.toString("base64url")}`;
}
export function unseal(stored: string | null | undefined): string | null {
  if (!stored) return null;
  try {
    const [v, iv, tag, body] = stored.split(".");
    if (v !== "v1" || !iv || !tag || !body) return null;
    const d = crypto.createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64url"));
    d.setAuthTag(Buffer.from(tag, "base64url"));
    return Buffer.concat([d.update(Buffer.from(body, "base64url")), d.final()]).toString("utf8");
  } catch { return null; }
}

// ── Recovery codes ──
const hashCode = (code: string) => crypto.createHash("sha256").update(code.toLowerCase().replace(/[^a-z0-9]/g, "")).digest("hex");
/** Ten codes like "k7dq-m2xp". Returns the readable codes (shown once) and the hashes to store. */
export function newRecoveryCodes(): { codes: string[]; hashes: string[] } {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  const codes = Array.from({ length: 10 }, () => {
    const raw = Array.from(crypto.randomBytes(8), (b) => chars[b % chars.length]).join("");
    return `${raw.slice(0, 4)}-${raw.slice(4)}`;
  });
  return { codes, hashes: codes.map(hashCode) };
}

// ── Attempts (per server process; enough to stop guessing a 6-digit code) ──
const tries = new Map<string, { n: number; until: number }>();
function tooManyTries(userId: string): boolean {
  const now = Date.now(), t = tries.get(userId);
  if (!t || t.until < now) { tries.set(userId, { n: 1, until: now + 10 * 60_000 }); return false; }
  t.n += 1;
  return t.n > 8;
}

export type SecondStep = "ok" | "wrong" | "locked";
/**
 * Checks an authenticator code or a recovery code for a user who has two-step verification on.
 * A recovery code is removed once used.
 */
export async function checkSecondStep(userId: string, input: string): Promise<SecondStep> {
  if (tooManyTries(userId)) return "locked";
  const user = await db.user.findUnique({ where: { id: userId }, select: { totpSecret: true, totpEnabled: true, totpRecovery: true, totpLastStep: true } });
  if (!user?.totpEnabled) return "ok";
  const secret = unseal(user.totpSecret);
  const text = input.trim();
  if (secret && /^[\d\s]{6,8}$/.test(text)) {
    const step = matchTotp(secret, text);
    if (step !== null && step > (user.totpLastStep ?? 0)) {
      // Claim the step so the same code cannot be used a second time.
      const claimed = await db.user.updateMany({ where: { id: userId, OR: [{ totpLastStep: null }, { totpLastStep: { lt: step } }] }, data: { totpLastStep: step } });
      if (claimed.count === 1) { tries.delete(userId); return "ok"; }
    }
    return "wrong";
  }
  const h = hashCode(text);
  if (text.length >= 8 && user.totpRecovery.includes(h)) {
    await db.user.update({ where: { id: userId }, data: { totpRecovery: user.totpRecovery.filter((x) => x !== h) } });
    tries.delete(userId);
    return "ok";
  }
  return "wrong";
}

// ── "Password accepted, code still needed" ticket (5 minutes, its own audience so it is never a session) ──
const PENDING = "nexhr_2step";
const jwtKey = () => new TextEncoder().encode(process.env.SESSION_SECRET || "dev-insecure-secret");
export async function setPendingLogin(userId: string) {
  const token = await new SignJWT({ pending: userId }).setProtectedHeader({ alg: "HS256" }).setAudience("nexhr-2step").setIssuedAt().setExpirationTime("5m").sign(jwtKey());
  (await cookies()).set(PENDING, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 300 });
}
export async function getPendingLogin(): Promise<string | null> {
  const token = (await cookies()).get(PENDING)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, jwtKey(), { audience: "nexhr-2step" });
    return typeof payload.pending === "string" ? payload.pending : null;
  } catch { return null; }
}
export async function clearPendingLogin() {
  (await cookies()).delete(PENDING);
}
