/**
 * Website offer pop-ups: the layouts ("templates") an offer can use, their starter content, and the shape the
 * public site receives. Client-safe (no database). Offers are created and edited in Platform -> Offers.
 */
import { SUPPORT_PHONE } from "./site";

export interface OfferBullet { title: string; text: string }

/** What the website needs to draw an offer. */
export interface PublicOffer {
  id: string; version: string; template: OfferTemplate; placement: OfferPlacement;
  badge: string | null; title: string; highlight: string | null; text: string | null;
  bigText: string | null; bigLabel: string | null; code: string | null; endsAt: string | null;
  bullets: OfferBullet[];
  primaryLabel: string; primaryHref: string; secondaryLabel: string | null; secondaryHref: string | null;
}

/** Which pop-up an offer is: the 1st ("section", at the third section) or the 2nd ("second", at the sixth section). One offer can be live in each. */
export type OfferPlacement = "section" | "second";
/** Page section (1-based) at which each pop-up opens. */
export const PLACEMENT_SECTION: Record<OfferPlacement, number> = { section: 3, second: 6 };
/** Stored values that mean the same placement (older rows used other names for the 2nd pop-up). */
export const PLACEMENT_ALIASES: Record<OfferPlacement, string[]> = { section: ["section"], second: ["second", "visit", "middle"] };
export const OFFER_PLACEMENTS: { key: OfferPlacement; label: string; description: string }[] = [
  { key: "section", label: "1st pop-up", description: "Opens in the middle of the screen when the visitor reaches the third section of a page." },
  { key: "second", label: "2nd pop-up", description: "Opens in the middle of the screen when the visitor reaches the sixth section of a page." },
];
export const placementOf = (key: string): OfferPlacement => (PLACEMENT_ALIASES.second.includes(key) ? "second" : "section");

export type OfferTemplate = "split" | "discount" | "minimal" | "deadline" | "spotlight" | "festive" | "ribbon" | "ticket" | "glow" | "bigside" | "checklist" | "bar";
type Starter = Omit<PublicOffer, "id" | "version" | "template" | "placement" | "endsAt"> & { name: string };

const demoLink = `https://wa.me/${SUPPORT_PHONE.replace(/\D/g, "")}?text=${encodeURIComponent("Hi NexHR, I would like to book a demo.")}`;

/** Layouts with a short description (shown in the console) and the content a new offer of that kind starts with. */
export const OFFER_TEMPLATES: { key: OfferTemplate; label: string; description: string; uses: string; starter: Starter }[] = [
  {
    key: "split", label: "Welcome (two panels)", description: "Navy headline panel on the left, three benefits and buttons on the right.",
    uses: "Badge, headline, text, big figure, up to three benefits",
    starter: {
      name: "Welcome offer", badge: "Welcome offer", title: "Try everything.", highlight: "Pay nothing for 14 days.",
      text: "Set up your company, add your team and run a real payroll before you decide.", bigText: "14", bigLabel: "days free", code: null,
      bullets: [
        { title: "14 days free", text: "Every module unlocked. No card needed to start." },
        { title: "2 months free on yearly plans", text: "Pay for ten months, use NexHR for twelve." },
        { title: "Free guided setup", text: "Our team helps you add your people and run the first payroll." },
      ],
      primaryLabel: "Start free trial", primaryHref: "/register", secondaryLabel: "Book a demo", secondaryHref: demoLink,
    },
  },
  {
    key: "discount", label: "Discount (big figure)", description: "Bold blue card built around one large discount figure, with an optional coupon code.",
    uses: "Badge, big figure, headline, text, coupon code",
    starter: {
      name: "Discount offer", badge: "Limited offer", title: "Save on your first year", highlight: null,
      text: "Choose a yearly plan and the discount is applied when our team activates your workspace.", bigText: "20%", bigLabel: "off yearly plans", code: "WELCOME20",
      bullets: [], primaryLabel: "Start free trial", primaryHref: "/register", secondaryLabel: "See pricing", secondaryHref: "/pricing",
    },
  },
  {
    key: "minimal", label: "Simple message", description: "Small white card with a headline, a sentence and one or two buttons. Good for short announcements.",
    uses: "Badge, headline, text",
    starter: {
      name: "Simple announcement", badge: "New", title: "See NexHR with your own data", highlight: null,
      text: "Book a 20-minute walkthrough and we will set up attendance, leave and payroll the way your company works.", bigText: null, bigLabel: null, code: null,
      bullets: [], primaryLabel: "Book a demo", primaryHref: demoLink, secondaryLabel: "Start free trial", secondaryHref: "/register",
    },
  },
  {
    key: "deadline", label: "Deadline (countdown)", description: "Dark card with a live countdown to the end date. The offer disappears by itself when the date passes.",
    uses: "Badge, headline, text, end date, optional coupon code",
    starter: {
      name: "Deadline offer", badge: "Ends soon", title: "Two extra months on yearly plans", highlight: "this month only.",
      text: "Start your trial before the timer runs out and tell our team you would like the yearly offer.", bigText: null, bigLabel: null, code: null,
      bullets: [], primaryLabel: "Start free trial", primaryHref: "/register", secondaryLabel: "Talk to us", secondaryHref: "/contact",
    },
  },
  {
    key: "spotlight", label: "Feature spotlight", description: "Blue header with the headline, then up to three points side by side. Good for a new feature or a bundle.",
    uses: "Badge, headline, text, up to three points",
    starter: {
      name: "Feature spotlight", badge: "What you get", title: "One workspace for people, time and pay", highlight: null,
      text: "Everything is included in the free trial.", bigText: null, bigLabel: null, code: null,
      bullets: [
        { title: "Attendance with geofencing", text: "Check-in only from the office, set per person." },
        { title: "Payroll in your currency", text: "Your tax slabs, allowances and deductions." },
        { title: "An app for your team", text: "Installs on Android and iPhone from the browser." },
      ],
      primaryLabel: "Start free trial", primaryHref: "/register", secondaryLabel: "See all features", secondaryHref: "/features",
    },
  },
  {
    key: "festive", label: "Festive (season offer)", description: "Dark card with confetti and a glowing figure. Made for New Year, Eid, year-end and other seasonal offers.",
    uses: "Badge, big figure, headline, text, end date, coupon code",
    starter: {
      name: "Seasonal offer", badge: "Season offer", title: "Celebrate with a better price", highlight: null,
      text: "Buy any plan before the offer ends. Our team applies the discount when your plan is activated.", bigText: "30%", bigLabel: "off any plan", code: null,
      bullets: [], primaryLabel: "Start free trial", primaryHref: "/register", secondaryLabel: "See plans", secondaryHref: "/pricing",
    },
  },
  {
    key: "ribbon", label: "Corner ribbon", description: "Clean white card with a diagonal ribbon across the corner carrying the discount.",
    uses: "Ribbon text (big figure and label), badge, headline, text, coupon code",
    starter: {
      name: "Ribbon offer", badge: "This month", title: "A better deal on yearly billing", highlight: null,
      text: "Switch to a yearly plan and pay less for the same workspace.", bigText: "15%", bigLabel: "off", code: null,
      bullets: [], primaryLabel: "See plans", primaryHref: "/pricing", secondaryLabel: "Talk to us", secondaryHref: "/contact",
    },
  },
  {
    key: "ticket", label: "Voucher ticket", description: "Looks like a tear-off voucher: the offer on the left, the amount on a blue stub.",
    uses: "Big figure and label on the stub, badge, headline, text, coupon code",
    starter: {
      name: "Voucher", badge: "Your voucher", title: "A voucher for your first plan", highlight: null,
      text: "Mention this voucher when you choose a plan and our team will apply it.", bigText: "25%", bigLabel: "off", code: "NEXHR25",
      bullets: [], primaryLabel: "Start free trial", primaryHref: "/register", secondaryLabel: null, secondaryHref: null,
    },
  },
  {
    key: "glow", label: "Glow (dark, with timer)", description: "Dark card with a glowing blue border. Shows a countdown when an end date is set.",
    uses: "Badge, headline, text, big figure and label, end date (countdown), coupon code",
    starter: {
      name: "Flash offer", badge: "Flash offer", title: "A short offer for new workspaces", highlight: null,
      text: "Start your trial now and keep this price when you choose a plan.", bigText: "20%", bigLabel: "off the first year", code: null,
      bullets: [], primaryLabel: "Start free trial", primaryHref: "/register", secondaryLabel: "See plans", secondaryHref: "/pricing",
    },
  },
  {
    key: "bigside", label: "Big number panel", description: "Text and a short list on the left, a blue panel with one huge number on the right.",
    uses: "Badge, headline, text, up to three points, big figure and label",
    starter: {
      name: "Free trial reminder", badge: "Free trial", title: "Two weeks to try all of it", highlight: null,
      text: "No card needed. Your data stays when you move to a paid plan.", bigText: "14", bigLabel: "days free",  code: null,
      bullets: [{ title: "Every module included.", text: "" }, { title: "Guided setup", text: "with our team." }, { title: "Cancel any time.", text: "" }],
      primaryLabel: "Start free trial", primaryHref: "/register", secondaryLabel: "Book a demo", secondaryHref: demoLink,
    },
  },
  {
    key: "checklist", label: "Checklist", description: "Light header with the headline, then a ticked list. Good for explaining what a plan or bundle includes.",
    uses: "Badge, headline, text, up to three points",
    starter: {
      name: "What is included", badge: "Included", title: "Everything in one subscription", highlight: null,
      text: "One price per company, sized by headcount.", bigText: null, bigLabel: null, code: null,
      bullets: [
        { title: "Attendance, leave and payroll", text: "Working together from the same employee record." },
        { title: "An app for every employee", text: "Check-in, leave requests and payslips on the phone." },
        { title: "Help when you need it", text: "Guided setup and support from our team." },
      ],
      primaryLabel: "Start free trial", primaryHref: "/register", secondaryLabel: "See plans", secondaryHref: "/pricing",
    },
  },
  {
    key: "bar", label: "Wide strip", description: "A wide, short dark card: the figure, one line of text and the buttons side by side. The least intrusive layout.",
    uses: "Big figure and label, badge, headline, text, end date",
    starter: {
      name: "Wide strip offer", badge: "Offer", title: "Two months free on yearly plans", highlight: null,
      text: "Pay for ten months and use NexHR for twelve.", bigText: "2", bigLabel: "months free", code: null,
      bullets: [], primaryLabel: "See plans", primaryHref: "/pricing", secondaryLabel: null, secondaryHref: null,
    },
  },
];

export const templateOf = (key: string) => OFFER_TEMPLATES.find((t) => t.key === key) ?? OFFER_TEMPLATES[0]!;

/** The offer the site shows before any offer has been created in the console. */
export const BUILT_IN_OFFER: PublicOffer = (() => {
  const { name: _name, ...rest } = OFFER_TEMPLATES[0]!.starter;
  return { id: "built-in", version: "1", template: "split", placement: "section", endsAt: null, ...rest };
})();

/** "Title | description" lines <-> bullets (the console edits them as plain text). */
export const bulletsToText = (b: OfferBullet[]) => b.map((x) => (x.text ? `${x.title} | ${x.text}` : x.title)).join("\n");
export function textToBullets(text: string): OfferBullet[] {
  return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 3).map((l) => {
    const i = l.indexOf("|");
    return i < 0 ? { title: l.slice(0, 80), text: "" } : { title: l.slice(0, i).trim().slice(0, 80), text: l.slice(i + 1).trim().slice(0, 160) };
  });
}
export function readBullets(value: unknown): OfferBullet[] {
  if (!Array.isArray(value)) return [];
  return value.filter((b): b is OfferBullet => !!b && typeof b === "object" && typeof (b as OfferBullet).title === "string").slice(0, 3).map((b) => ({ title: b.title, text: typeof b.text === "string" ? b.text : "" }));
}

/** Only site paths and http(s) links are allowed as button targets. */
export const safeHref = (href: string | null | undefined, fallback: string) => (href && (/^\/(?!\/)/.test(href) || /^https?:\/\//i.test(href)) ? href : fallback);

/** A layout's starter content as a drawable offer (for previews in the console). */
export function starterOffer(key: string): PublicOffer {
  const t = templateOf(key);
  const { name: _name, ...rest } = t.starter;
  // Layouts that count down need a date to show: two weeks from now.
  const endsAt = t.key === "deadline" || t.key === "glow" ? new Date(Date.now() + 14 * 86_400_000).toISOString() : null;
  return { id: `starter-${t.key}`, version: "1", template: t.key, placement: "section", endsAt, ...rest };
}
