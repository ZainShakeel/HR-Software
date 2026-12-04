"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { act, reqStr, UserError, type ActionResult } from "@/lib/action";
import { assertAdmin } from "@/lib/permissions";
import { audit } from "@/lib/notify";
import { cleanScopes, createApiKey } from "@/lib/api-keys";

/** Creates a key. The full key is returned once in `data.secret` and never stored. */
export async function createKey(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const name = reqStr(fd, "name", "Name").slice(0, 60);
    const scopes = cleanScopes(fd.getAll("scopes").map(String));
    if (scopes.length === 0) throw new UserError("Tick at least one kind of data this key may read.");
    if ((await db.apiKey.count({ where: { companyId: s.companyId, revokedAt: null } })) >= 10) throw new UserError("You can have up to 10 active keys. Revoke one you no longer use.");
    const { id, secret } = await createApiKey(s.companyId, name, scopes, s.name);
    await audit(s, "CREATE", "ApiKey", id, `Created API key "${name}" (${scopes.join(", ")})`);
    revalidatePath("/settings/integrations");
    return { message: "API key created", data: { secret, name } };
  });
}
export async function revokeKey(id: string): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const key = await db.apiKey.findFirst({ where: { id, companyId: s.companyId } });
    if (!key) throw new UserError("This key no longer exists.");
    await db.apiKey.update({ where: { id }, data: { revokedAt: new Date() } });
    await audit(s, "DELETE", "ApiKey", id, `Revoked API key "${key.name}"`);
    revalidatePath("/settings/integrations");
    return "Key revoked. Anything using it stops working now.";
  });
}
