/**
 * Restores a backup made from Platform -> System -> Backup into the database in DATABASE_URL.
 *
 *   node scripts/restore-backup.mjs nexhr-backup-2026-12-05-17-40.jsonl.gz            (refuses if the database has data)
 *   node scripts/restore-backup.mjs nexhr-backup-....jsonl.gz --replace               (empties every table first)
 *
 * Run `npx prisma db push` first so the tables exist. Foreign-key checks are switched off while rows are loaded,
 * which needs a database user allowed to set session_replication_role (the default user on Railway, Supabase and
 * a local PostgreSQL is).
 */
import { createReadStream } from "node:fs";
import { createGunzip } from "node:zlib";
import { createInterface } from "node:readline";
import { PrismaClient, Prisma } from "@prisma/client";

const [file, flag] = process.argv.slice(2);
if (!file) { console.error("Usage: node scripts/restore-backup.mjs <backup.jsonl.gz> [--replace]"); process.exit(1); }
process.env.DIRECT_URL ||= process.env.DATABASE_URL;
const db = new PrismaClient({ log: ["error"] });
const models = new Map(Prisma.dmmf.datamodel.models.map((m) => [m.name, m]));
const delegate = (name) => db[name.charAt(0).toLowerCase() + name.slice(1)];
const tableOf = (m) => m.dbName ?? m.name;

/** JSON back to what Prisma expects: Date objects for DateTime columns, Buffers for Bytes columns. */
function revive(model, row) {
  const out = {};
  for (const f of model.fields) {
    if (f.kind === "object" || !(f.name in row)) continue;
    let v = row[f.name];
    if (v !== null && f.type === "DateTime") v = f.isList ? v.map((x) => new Date(x)) : new Date(v);
    else if (v !== null && f.type === "Bytes") v = Buffer.from(v.$bytes, "base64");
    else if (v === null && f.type === "Json") v = Prisma.JsonNull;
    out[f.name] = v;
  }
  return out;
}

try {
  const existing = await db.user.count();
  if (existing > 0 && flag !== "--replace") { console.error(`This database already has ${existing} users. Add --replace to empty it and load the backup instead.`); process.exit(1); }
  await db.$executeRawUnsafe("SET session_replication_role = replica");
  if (flag === "--replace") {
    for (const m of models.values()) await db.$executeRawUnsafe(`TRUNCATE TABLE "${tableOf(m)}" CASCADE`);
    console.log("Emptied every table.");
  }
  const lines = createInterface({ input: createReadStream(file).pipe(createGunzip()), crlfDelay: Infinity });
  const counts = {}; let batch = [], current = null, header = null;
  const flush = async () => { if (!batch.length) return; await delegate(current).createMany({ data: batch }); counts[current] = (counts[current] ?? 0) + batch.length; batch = []; };
  for await (const line of lines) {
    if (!line) continue;
    const item = JSON.parse(line);
    if (!header) { if (item.format !== "nexhr-backup") throw new Error("This is not a NexHR backup file."); header = item; console.log(`Backup from ${item.createdAt} by ${item.createdBy}`); continue; }
    const model = models.get(item.t);
    if (!model) { console.warn(`Skipping table ${item.t}: it no longer exists in this version.`); continue; }
    if (item.t !== current) { await flush(); current = item.t; }
    batch.push(revive(model, item.r));
    if (batch.length >= (model.fields.some((f) => f.type === "Bytes") ? 20 : 500)) await flush();
  }
  await flush();
  await db.$executeRawUnsafe("SET session_replication_role = DEFAULT");
  console.log("Restored:", Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(", "));
} finally { await db.$disconnect(); }
