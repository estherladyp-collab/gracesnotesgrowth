/**
 * THE NURTURE SEQUENCE. Edit subjects, timing and copy here.
 * Only people with explicit marketing consent AND a confirmed double opt-in ever receive these.
 * (Email 1, the report delivery, is transactional and lives in flows.ts.)
 */
import { TEMPERAMENT_INFO } from "@/lib/content/temperaments";
import type { Temperament } from "@/lib/quiz/types";
import { site, isPurchaseConfigured } from "@/config/site";

export interface NurtureCtx {
  firstName: string | null;
  temperament: Temperament;
  reportUrl: string;
  guideUrl: string; // tracked link to the sales page
}
export interface NurtureEmail {
  type: string; // stored in email_events; do not rename after launch or people will receive it twice
  dayOffset: number; // days after double opt-in confirmation
  subject: string;
  /** Skip (and retry later) when this returns false, e.g. product emails need a purchase link. */
  requires?: () => boolean;
  build(c: NurtureCtx): { preheader: string; heading: string; paragraphs: string[]; cta?: { label: string; url: string } };
}

const hi = (n: string | null) => (n ? `Hi ${n},` : "Hi there,");

export const NURTURE: NurtureEmail[] = [
  {
    type: "nurture_2_strengths",
    dayOffset: 1,
    subject: "Your Strengths Are Not Random",
    build: (c) => {
      const t = TEMPERAMENT_INFO[c.temperament];
      return {
        preheader: "One exercise to see your strengths clearly.",
        heading: "Your strengths are not random",
        paragraphs: [hi(c.firstName), t.email.strengthsIntro, "Here's one exercise for today:", t.email.exercise, "Take five minutes. It's more useful than it sounds."],
        cta: { label: "REVISIT MY REPORT", url: c.reportUrl },
      };
    },
  },
  {
    type: "nurture_3_blindspot",
    dayOffset: 2,
    subject: "The Pattern That Might Be Holding You Back",
    build: (c) => {
      const t = TEMPERAMENT_INFO[c.temperament];
      return {
        preheader: "A gentle look at one possible blind spot.",
        heading: "The pattern that might be holding you back",
        paragraphs: [hi(c.firstName), t.email.blindSpot, "A blind spot isn't a flaw. It's just the shadow side of a strength, and once you can see it, you can choose what to do with it.", `One small thing to try: ${t.email.blindSpotTry}`],
      };
    },
  },
  {
    type: "nurture_4_growth",
    dayOffset: 3,
    subject: "You Don't Have to Become Someone Else to Grow",
    build: (c) => {
      const t = TEMPERAMENT_INFO[c.temperament];
      return {
        preheader: "Self-awareness without self-judgment.",
        heading: "You don't have to become someone else to grow",
        paragraphs: [
          hi(c.firstName),
          "A lot of self-improvement advice quietly says: be less of who you are. We think it works the other way around.",
          "When you understand your natural tendencies, you can stop fighting them and start using them on purpose. You make more intentional choices, you notice patterns sooner, and you can work on the areas you want to grow without feeling like you're broken.",
          t.email.growthAngle,
          "Self-awareness is the first step. It isn't the finish line, but it makes every next step clearer.",
        ],
        cta: { label: "REVISIT MY REPORT", url: c.reportUrl },
      };
    },
  },
  {
    type: "nurture_5_product",
    dayOffset: 4,
    subject: "Ready to Turn Self-Awareness Into Action?",
    requires: isPurchaseConfigured,
    build: (c) => ({
      preheader: `Meet ${site.product.name}, our complete guide.`,
      heading: "Ready to turn self-awareness into action?",
      paragraphs: [
        hi(c.firstName),
        `Your free report helps you understand your natural tendencies. ${site.product.name} is for what comes next: turning that understanding into practical change.`,
        `It's an ${site.product.format} that covers five areas of life: confidence, work, money, relationships, and yourself. It includes an individual 30-day growth protocol for each temperament, practical scripts for real-life conversations, and a progress sheet to track how you're doing.`,
        "If you're curious, you can take a look at everything it includes:",
      ],
      cta: { label: "DISCOVER YOUR FULL GUIDE", url: c.guideUrl },
    }),
  },
  {
    type: "nurture_6_next30",
    dayOffset: 6,
    subject: "Your Next 30 Days Can Look Different",
    requires: isPurchaseConfigured,
    build: (c) => ({
      preheader: "Small, steady steps, built around who you already are.",
      heading: "Your next 30 days can look different",
      paragraphs: [
        hi(c.firstName),
        "Insight on its own rarely changes much. What changes things is small actions repeated, ideally ones that fit the way you already tick.",
        `That's the idea behind ${site.product.name}: a 30-day plan built around your temperament, with practical scripts for the conversations you may be putting off and a progress sheet to see how far you've come.`,
        "If it sounds useful, you're welcome to take a look. If not, no problem. Your free report is yours to keep either way.",
      ],
      cta: { label: "DISCOVER YOUR FULL GUIDE", url: c.guideUrl },
    }),
  },
];

/** The next nurture email this person should get, or null. Sends at most one per run, in order. */
export function nextDue(opts: { confirmedAt: Date; now: Date; sent: Set<string> }): NurtureEmail | null {
  for (const e of NURTURE) {
    if (opts.sent.has(e.type)) continue;
    const due = opts.confirmedAt.getTime() + e.dayOffset * 86400000;
    if (opts.now.getTime() < due) return null; // later emails are even later
    if (e.requires && !e.requires()) continue;
    return e;
  }
  return null;
}
