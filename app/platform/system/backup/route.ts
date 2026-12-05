/**
 * Full database backup as one gzipped JSON-lines file (super admins only).
 * Line 1 is a header; every other line is { "t": <model>, "r": <row> }. Binary columns are written as { "$bytes": base64 }
 * and dates as ISO strings. Restore it with `node scripts/restore-backup.mjs <file>` (see that file).
 */
import { createGzip } from "node:zlib";
import { Readable } from "node:stream";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { getPlatformSession } from "@/lib/session";
import { canPlatform } from "@/lib/platform-access";
import { platformAudit } from "@/lib/platform";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const encode = (_key: string, value: unknown) => {
  if (value && typeof value === "object" && (value as { type?: string }).type === "Buffer" && Array.isArray((value as { data?: unknown }).data)) return { $bytes: Buffer.from((value as { data: number[] }).data).toString("base64") };
  return value;
};

async function* dump(by: string) {
  const models = Prisma.dmmf.datamodel.models;
  yield JSON.stringify({ format: "nexhr-backup", version: 1, createdAt: new Date().toISOString(), createdBy: by, models: models.map((m) => m.name) }) + "\n";
  for (const m of models) {
    const delegate = (db as unknown as Record<string, { findMany: (a: unknown) => Promise<Record<string, unknown>[]> }>)[m.name.charAt(0).toLowerCase() + m.name.slice(1)];
    if (!delegate) continue;
    // Page through each table so a large one never sits in memory at once.
    const idField = m.fields.find((f) => f.isId)?.name ?? m.primaryKey?.fields?.[0] ?? m.fields[0]!.name;
    const size = m.fields.some((f) => f.type === "Bytes") ? 20 : 500;
    for (let skip = 0; ; skip += size) {
      const rows = await delegate.findMany({ orderBy: { [idField]: "asc" }, skip, take: size });
      for (const r of rows) yield JSON.stringify({ t: m.name, r }, encode) + "\n";
      if (rows.length < size) break;
    }
  }
}

export async function GET() {
  const s = await getPlatformSession();
  if (!s || !canPlatform(s, "owner")) return new Response("Not authorised", { status: 401 });
  await platformAudit(s, "BACKUP", "Database", null, `${s.name} downloaded a full database backup`);
  const gz = Readable.from(dump(s.name)).pipe(createGzip({ level: 6 }));
  const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
  return new Response(Readable.toWeb(gz) as unknown as ReadableStream, {
    headers: { "Content-Type": "application/gzip", "Content-Disposition": `attachment; filename="nexhr-backup-${stamp}.jsonl.gz"`, "Cache-Control": "no-store" },
  });
}
