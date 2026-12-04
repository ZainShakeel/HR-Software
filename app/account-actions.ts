"use server";
/** Profile-picture actions for the signed-in account, shared by the company panels and the platform console. */
import { revalidatePath } from "next/cache";
import { act, type ActionResult } from "@/lib/action";
import { getPlatformSession, getSession } from "@/lib/session";
import { removeUserAvatar, saveUserAvatar } from "@/lib/avatar";
import { UserError } from "@/lib/action";

async function me(): Promise<string> {
  const s = (await getSession()) ?? (await getPlatformSession());
  if (!s) throw new UserError("Please sign in again.");
  return s.userId;
}
export async function uploadMyPicture(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => { await saveUserAvatar(await me(), fd.get("file")); revalidatePath("/", "layout"); return "Picture updated"; });
}
export async function removeMyPicture(): Promise<ActionResult> {
  return act(async () => { await removeUserAvatar(await me()); revalidatePath("/", "layout"); return "Picture removed"; });
}
