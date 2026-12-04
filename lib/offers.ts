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

/** When the pop-up appears. One offer can be live in each slot. */
export type OfferPlacement = "section" | "visit";
export const OFFER_PLACEMENTS: { key: OfferPlacement; label: string; description: string }[] = [
  { key: "section", label: "After the third section", description: "Opens when the visitor reaches the third section of a page." },
  { key: "visit", label: "When the site opens", description: "Opens by itself in the middle of the screen a few seconds after a visitor arrives." },
];
export const placementOf = (key: string): OfferPlacement => (key === "visit" || key === "middle" ? "visit" : "section");

export type OfferTemplate = "split" | "discount" | "minimal" | "deadline" | "spotlight";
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
