/** Profile pictures of sign-in accounts (see the UserAvatar model). Employee photos use StoredFile instead. */
import { db } from "./db";
import { UserError } from "./action";

const MAX_BYTES = 5 * 1024 * 1024;

/** Saves an uploaded <input type="file"> as the user's picture, resized to a small square. */
export async function saveUserAvatar(userId: string, file: FormDataEntryValue | null) {
  if (!file || typeof file === "string" || file.size === 0) throw new UserError("Please choose an image (PNG, JPG or WebP, up to 5 MB).");
  if (file.size > MAX_BYTES) throw new UserError("The image is too large (maximum 5 MB).");
  if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) throw new UserError("Please choose a PNG, JPG or WebP image.");
  let data: Buffer = Buffer.from(await file.arrayBuffer());
  let mimeType = file.type;
  try {
    const sharp = (await import("sharp")).default;
    data = await sharp(data).rotate().resize(256, 256, { fit: "cover" }).webp({ quality: 82 }).toBuffer();
    mimeType = "image/webp";
  } catch { /* image library unavailable: keep the original */ }
  await db.userAvatar.upsert({ where: { userId }, create: { userId, mimeType, data }, update: { mimeType, data } });
}
export const removeUserAvatar = (userId: string) => db.userAvatar.deleteMany({ where: { userId } });

/** URL of a user's picture, or null when they have none. The version makes browsers pick up a new upload. */
export async function userAvatarUrl(userId: string): Promise<string | null> {
  const a = await db.userAvatar.findUnique({ where: { userId }, select: { updatedAt: true } });
  return a ? `/api/avatar/${userId}?v=${a.updatedAt.getTime()}` : null;
}
