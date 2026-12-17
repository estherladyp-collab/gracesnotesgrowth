import { TEMPERAMENT_INFO, pairNote, type TemperamentInfo } from "./temperaments";
import type { QuizResult, Temperament } from "@/lib/quiz/types";

export const REPORT_VERSION = "1.0";

export const DISCLAIMER =
  "This is a self-reflection tool based on a simplified four-temperament framework. It is not a clinical diagnosis or a scientifically validated psychological assessment, and it is not medical, psychological, or financial advice. Your result is a starting point for reflection, not a fixed label.";

const names = (ts: Temperament[]) => ts.map((t) => TEMPERAMENT_INFO[t].name);
const joinNames = (ts: Temperament[]) => {
  const n = names(ts);
  return n.length <= 1 ? (n[0] ?? "") : n.slice(0, -1).join(", ") + " and " + n[n.length - 1];
};

/** All temperaments that shape this result, in order: leaders first, then close runners-up. */
export function shapingTemperaments(r: QuizResult): Temperament[] {
  return [...r.leading, ...r.secondaries];
}

export function resultHeadline(r: QuizResult): string {
  const P = TEMPERAMENT_INFO;
  switch (r.kind) {
    case "single":
      return P[r.primary].name;
    case "blend":
      return `${P[r.primary].name} with ${joinNames(r.secondaries).replace(/The /g, "")} tendencies`;
    case "tie":
      return `${P[r.leading[0]].name} + ${P[r.leading[1]].name}`;
    case "balanced":
      return `A balanced blend: ${joinNames(r.leading)}`;
  }
}

export function resultExplanation(r: QuizResult): string {
  const P = TEMPERAMENT_INFO;
  switch (r.kind) {
    case "single":
      return `${P[r.primary].name} scored clearly highest, which may mean its patterns show up most strongly for you. You may still recognise bits of the others. Most people do.`;
    case "blend":
      return `${P[r.primary].name} scored highest, with ${joinNames(r.secondaries)} close behind. This may suggest a blend: a leading pattern, plus a strong secondary one. Your scores are close, so treat this as a starting point for reflection, not a fixed label.`;
    case "tie":
      return `${P[r.leading[0]].name} and ${P[r.leading[1]].name} scored equally high, so we're showing both as a blend rather than choosing a dominant one. Your scores are close, so treat this as a starting point for reflection, not a fixed label.`;
    case "balanced":
      return `${joinNames(r.leading)} all scored the same, which may suggest a flexible, balanced profile. It's a good reason to notice which side shows up in which situation.`;
  }
}

export interface ReportSection {
  id: string;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  numbered?: string[];
}

export interface Report {
  version: string;
  headline: string;
  explanation: string;
  primary: Temperament;
  secondaries: Temperament[];
  shaping: Temperament[];
  scores: QuizResult["scores"];
  kind: QuizResult["kind"];
  sections: ReportSection[];
  disclaimer: string;
}

export function buildReport(r: QuizResult, firstName?: string | null): Report {
  const base: TemperamentInfo = TEMPERAMENT_INFO[r.primary];
  const extras = shapingTemperaments(r).filter((t) => t !== r.primary);
  const blended = extras.length > 0;
  const E = extras.map((t) => TEMPERAMENT_INFO[t]);
  const isTie = r.kind === "tie" || r.kind === "balanced";

  const area = (key: "confidence" | "work" | "money" | "love" | "growth"): string[] => {
    const out = [base.report[key]];
    if (blended)
      out.push(
        E.map((e) => `${isTie ? "Your" : "Your secondary"} ${e.name} side: ${e.asSecondary[key]}`).join(" "),
      );
    return out;
  };

  const welcome = [
    `${firstName ? `Hi ${firstName}, welcome` : "Welcome"} to your Grace Notes Temperament Report.`,
    "Understanding yourself isn't about fitting into a box. It's about noticing patterns, so you can use your natural strengths on purpose and work gently on the areas where you want to grow.",
    base.report.intro,
  ];

  const strengths = [...base.report.strengths];
  const blindSpots = [...base.report.blindSpots];
  E.forEach((e) => {
    strengths.push(`From your ${e.name} side: you may also bring ${e.asSecondary.summary}.`);
    blindSpots.push(`From your ${e.name} side: ${e.asSecondary.growth}`);
  });

  const blendSection: ReportSection[] = blended
    ? [
        {
          id: "blend",
          title: isTie ? "Your blend" : "Your secondary temperament",
          paragraphs: [
            isTie
              ? `${joinNames(r.leading)} scored equally high, so there's no single 'dominant' side. Both may shape how you think, feel, and react, depending on the situation.`
              : `${joinNames(extras)} scored close behind ${base.name}. You may recognise ${E.map((e) => e.asSecondary.summary).join("; and ")}.`,
            ...extras.map((x) => pairNote(r.primary, x)),
            "Notice which side shows up in which situation: at work, with friends, with a partner, under stress. That awareness is the real value of a blend.",
          ],
        },
      ]
    : [];

  const sections: ReportSection[] = [
    { id: "welcome", title: "Welcome", paragraphs: welcome },
    {
      id: "primary",
      title: isTie ? "Your leading temperaments" : "Your primary temperament",
      paragraphs: [
        `${resultHeadline(r)} (${isTie ? r.leading.map((t) => TEMPERAMENT_INFO[t].classical).join(" + ") : base.classical} in the classical four-temperament model).`,
        resultExplanation(r),
      ],
    },
    ...blendSection,
    { id: "scores", title: "Your score distribution" },
    { id: "strengths", title: "Your natural strengths", bullets: strengths },
    { id: "blindspots", title: "Your possible blind spots", bullets: blindSpots },
    { id: "confidence", title: "How you may approach confidence", paragraphs: area("confidence") },
    { id: "work", title: "How you may approach work and career", paragraphs: area("work") },
    { id: "money", title: "How you may approach money and financial decisions", paragraphs: area("money") },
    { id: "love", title: "How you may approach love and relationships", paragraphs: area("love") },
    {
      id: "growth",
      title: "How you may approach personal growth",
      paragraphs: [...area("growth"), `Growth focus: ${base.report.growthFocus.join(", ")}.`],
    },
    { id: "actions", title: "Three practical actions to try this week", numbered: [...base.report.actions] },
    {
      id: "challenge",
      title: "Your 7-day reflection challenge",
      bullets: base.report.challenge,
    },
  ];

  return {
    version: REPORT_VERSION,
    headline: resultHeadline(r),
    explanation: resultExplanation(r),
    primary: r.primary,
    secondaries: r.secondaries,
    shaping: shapingTemperaments(r),
    scores: r.scores,
    kind: r.kind,
    sections,
    disclaimer: DISCLAIMER,
  };
}

export const SCORE_LABELS: Record<Temperament, string> = {
  boss: "The Boss Vibe",
  vibe: "The Vibe",
  deep: "The Deep One",
  chill: "The Chill Vibe",
};
