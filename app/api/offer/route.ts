import { db } from "@/lib/db";
import { BUILT_IN_OFFER, placementOf, readBullets, safeHref, templateOf, type PublicOffer } from "@/lib/offers";

export const dynamic = "force-dynamic";

/**
 * The offer pop-ups the public website should show right now: at most one per placement
 * ("section" = after the third section, "visit" = by itself shortly after the visitor arrives).
 * - No offers created yet: the built-in welcome offer.
 * - Otherwise: the active ones, except those whose end date has passed.
 */
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  try {
    if ((await db.offer.count()) === 0) return Response.json({ offers: [BUILT_IN_OFFER] }, { headers });
    const rows = await db.offer.findMany({ where: { isActive: true, OR: [{ endsAt: null }, { endsAt: { gt: new Date() } }] }, orderBy: { updatedAt: "desc" } });
    const offers: PublicOffer[] = [];
    for (const o of rows) {
      const placement = placementOf(o.placement);
      if (offers.some((x) => x.placement === placement)) continue; // one per slot
      offers.push({
        id: o.id, version: String(o.updatedAt.getTime()), template: templateOf(o.template).key, placement,
        badge: o.badge, title: o.title, highlight: o.highlight, text: o.text, bigText: o.bigText, bigLabel: o.bigLabel, code: o.code,
        endsAt: o.endsAt ? o.endsAt.toISOString() : null, bullets: readBullets(o.bullets),
        primaryLabel: o.primaryLabel, primaryHref: safeHref(o.primaryHref, "/register"),
        secondaryLabel: o.secondaryLabel, secondaryHref: o.secondaryLabel ? safeHref(o.secondaryHref, "/contact") : null,
      });
    }
    return Response.json({ offers }, { headers });
  } catch (e) {
    console.error("[offer]", e);
    return Response.json({ offers: [] }, { headers });
  }
}
