/**
 * Endpoint for attendance machines that push their log by themselves (ZKTeco "ADMS" / "Cloud server" setting,
 * and compatible devices). On the machine set the server address to this site, port 443 (HTTPS), and register the
 * machine's serial number in NexHR under Settings -> Attendance -> Biometric.
 *
 *   GET  /iclock/cdata?SN=<serial>&options=all     the machine says hello; we answer with how it should send
 *   POST /iclock/cdata?SN=<serial>&table=ATTLOG    body: one punch per line,  ID <tab> 2026-12-05 09:02:11 <tab> ...
 *   GET  /iclock/getrequest?SN=<serial>            the machine asks for commands; we have none
 *
 * A serial number that is not registered is refused. This has been written from the published protocol and
 * checked with simulated requests; it has not yet been run against a physical machine.
 */
import { db } from "@/lib/db";
import { deviceTime, recordDevicePunches, touchDevice } from "@/lib/attendance/device";

export const dynamic = "force-dynamic";
const text = (body: string, status = 200) => new Response(body, { status, headers: { "Content-Type": "text/plain", "Cache-Control": "no-store" } });

async function device(req: Request) {
  const sn = new URL(req.url).searchParams.get("SN")?.trim() ?? "";
  if (!sn) return null;
  return db.biometricDevice.findUnique({ where: { serial: sn }, include: { company: { select: { timezone: true, status: true } } } });
}

export async function GET(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const [first] = (await ctx.params).path;
  const d = await device(req);
  if (!d || d.company.status === "SUSPENDED" || d.company.status === "CANCELLED") return text("UNKNOWN DEVICE", 401);
  await touchDevice(d.serial);
  if (first === "cdata") {
    // Tell the machine to send attendance logs as they happen.
    return text(`GET OPTION FROM: ${d.serial}
ATTLOGStamp=None
OPERLOGStamp=9999
ATTPHOTOStamp=None
ErrorDelay=60
Delay=30
TransTimes=00:00;14:05
TransInterval=1
TransFlag=TransData AttLog
Realtime=1
Encrypt=None
`);
  }
  return text("OK");
}

export async function POST(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const [first] = (await ctx.params).path;
  const d = await device(req);
  if (!d || d.company.status === "SUSPENDED" || d.company.status === "CANCELLED") return text("UNKNOWN DEVICE", 401);
  const q = new URL(req.url).searchParams;
  const body = await req.text();
  if (first !== "cdata" || (q.get("table") ?? "").toUpperCase() !== "ATTLOG") { await touchDevice(d.serial); return text("OK"); }
  const punches = [];
  for (const line of body.split(/\r?\n/)) {
    const c = line.trim().split("\t");
    if (c.length < 2) continue;
    const at = deviceTime(c[1]!, d.company.timezone);
    if (c[0] && at) punches.push({ id: c[0].trim(), at });
  }
  const r = await recordDevicePunches(d.companyId, punches);
  await touchDevice(d.serial, punches.length);
  return text(`OK: ${r.received}`);
}
