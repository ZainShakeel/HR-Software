/**
 * Production release step, run before the server starts (`npm run start:prod`). Safe to run on every deploy:
 *  1. Applies the Prisma schema to the database. Stops if a change would delete data.
 *  2. On an empty database, creates the default plans.
 *  3. If there is no super admin yet, creates one from SUPERADMIN_EMAIL / SUPERADMIN_PASSWORD.
 *  4. Only when SEED_DEMO=1: adds the demo company once.
 * It never overwrites plans or users that already exist.
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

if (!process.env.DATABASE_URL) {
  console.error("[release] DATABASE_URL is not set.");
  process.exit(1);
}
// The schema needs both; a single non-pooled URL can serve as both.
process.env.DIRECT_URL ||= process.env.DATABASE_URL;

const push = spawnSync("npx prisma db push --skip-generate", { stdio: "inherit", shell: true, env: process.env });
if (push.status !== 0) {
  console.error("[release] Schema update failed. Nothing was started.");
  process.exit(push.status ?? 1);
}

const { PrismaClient } = await import("@prisma/client");
const db = new PrismaClient({ log: ["error"] });
try {
  if ((await db.plan.count()) === 0) {
    const plans = JSON.parse(readFileSync(new URL("../prisma/plans.json", import.meta.url), "utf8"));
    await db.plan.createMany({ data: plans });
    console.log(`[release] Created ${plans.length} default plans.`);
  } else {
    // One time only: plans created before these features existed get them added to their lists (nothing is removed).
    // It runs only while none of the new lines is on any plan, so later edits in the console are never undone.
    const ADDED = {
      starter: ["Mobile app with push notifications", "Two-step verification"],
      growth: ["Shift roster & flexible shifts", "Biometric machine attendance", "Custom requests with monthly limits"],
      business: ["Bulk increments & yearly tax certificates", "API keys & integrations"],
    };
    // Second one-time batch (runs when its own first line is missing everywhere).
    const ADDED2 = { business: ["Training & certification tracking", "Approval delegation while on leave", "Peer recognition", "Pulse surveys & custom fields"] };
    const all = Object.values(ADDED).flat();
    const existing = await db.plan.findMany({ select: { id: true, code: true, features: true } });
    const listed = existing.flatMap((p) => (Array.isArray(p.features) ? p.features : []));
    const second = Object.values(ADDED2).flat();
    if (listed.includes(all[0]) && !second.some((f) => listed.includes(f))) {
      for (const p of existing) {
        const add = ADDED2[p.code];
        if (add && Array.isArray(p.features)) await db.plan.update({ where: { id: p.id }, data: { features: [...p.features, ...add] } });
      }
      console.log("[release] Added the second batch of new features to the plan lists.");
    }
    if (!all.some((f) => listed.includes(f))) {
      for (const p of existing) {
        const add = ADDED[p.code];
        if (add && Array.isArray(p.features)) await db.plan.update({ where: { id: p.id }, data: { features: [...p.features, ...add] } });
      }
      console.log("[release] Added the new features to the existing plan lists.");
    }
  }

  if ((await db.user.count({ where: { role: "SUPER_ADMIN" } })) === 0) {
    const email = (process.env.SUPERADMIN_EMAIL || "").trim().toLowerCase();
    const password = process.env.SUPERADMIN_PASSWORD || "";
    if (!email || password.length < 10) {
      console.warn("[release] No super admin exists. Set SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD (10+ characters) and redeploy to create one.");
    } else {
      const bcrypt = (await import("bcryptjs")).default;
      await db.user.create({ data: { email, name: process.env.SUPERADMIN_NAME || "Platform Admin", role: "SUPER_ADMIN", passwordHash: await bcrypt.hash(password, 10) } });
      console.log(`[release] Created super admin ${email}. You can now remove SUPERADMIN_PASSWORD from the environment.`);
    }
  }
} finally {
  await db.$disconnect();
}
// Optional: a populated demo company for showing the product. Runs once (the seed skips when it already exists).
// Set SEED_DEMO=1 together with SEED_PASSWORD (the password of the demo accounts) and SEED_DEMO_ONLY=1.
if (process.env.SEED_DEMO === "1") {
  if ((process.env.SEED_PASSWORD || "").length < 10) console.warn("[release] SEED_DEMO needs SEED_PASSWORD (10+ characters); skipping the demo company.");
  else {
    const seed = spawnSync("npx tsx prisma/seed.ts", { stdio: "inherit", shell: true, env: process.env });
    if (seed.status !== 0) console.error("[release] Demo seed failed; the server will still start.");
  }
}
console.log("[release] Done.");
