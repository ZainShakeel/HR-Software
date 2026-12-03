/**
 * Production release step, run before the server starts (`npm run start:prod`). Safe to run on every deploy:
 *  1. Applies the Prisma schema to the database. Stops if a change would delete data.
 *  2. On an empty database, creates the default plans.
 *  3. If there is no super admin yet, creates one from SUPERADMIN_EMAIL / SUPERADMIN_PASSWORD.
 * It never creates demo companies and never overwrites plans or users that already exist.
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
console.log("[release] Done.");
