import { describe, expect, it } from "vitest";
import { buildReport, resultHeadline } from "@/lib/content/report";
import { TEMPERAMENT_INFO } from "@/lib/content/temperaments";
import { interpretScores } from "@/lib/quiz/scoring";

const clear = (t: "boss" | "vibe" | "deep" | "chill") => {
  const s = { boss: 1, vibe: 1, deep: 1, chill: 1 };
  s[t] = 9;
  return interpretScores(s);
};

describe("report", () => {
  it.each(["boss", "vibe", "deep", "chill"] as const)("builds a full 14-part report for %s", (t) => {
    const r = buildReport(clear(t), "Anna");
    const ids = r.sections.map((s) => s.id);
    expect(ids).toEqual(["welcome","primary","scores","strengths","blindspots","confidence","work","money","love","growth","actions","challenge"]);
    expect(r.sections.find((s) => s.id === "challenge")!.bullets).toHaveLength(7);
    expect(r.sections.find((s) => s.id === "actions")!.numbered).toHaveLength(3);
    expect(r.headline).toBe(TEMPERAMENT_INFO[t].name);
    expect(r.sections[0].paragraphs![0]).toContain("Hi Anna");
    expect(r.disclaimer).toMatch(/not a clinical diagnosis/);
  });

  it("blend adds a secondary section and secondary notes to each life area", () => {
    const r = buildReport(interpretScores({ boss: 5, vibe: 1, deep: 1, chill: 4 }));
    expect(r.headline).toBe("The Boss Vibe with Chill Vibe tendencies");
    expect(r.sections.some((s) => s.id === "blend")).toBe(true);
    const work = r.sections.find((s) => s.id === "work")!;
    expect(work.paragraphs).toHaveLength(2);
  });

  it("tie never claims a dominant temperament", () => {
    const r = buildReport(interpretScores({ boss: 5, vibe: 5, deep: 1, chill: 1 }));
    expect(r.headline).toBe("The Boss Vibe + The Vibe");
    expect(r.explanation).toMatch(/rather than choosing a dominant/);
  });

  it("uses hedged language and avoids absolute claims in every report", () => {
    for (const t of ["boss", "vibe", "deep", "chill"] as const) {
      const text = JSON.stringify(buildReport(clear(t)).sections);
      expect(text).toMatch(/may|might|possible/);
      expect(text).not.toMatch(/\byou are (a|an) (narcissist|depressed|anxious)/i);
    }
  });

  it("headline for a balanced result lists all leaders", () => {
    expect(resultHeadline(interpretScores({ boss: 3, vibe: 3, deep: 3, chill: 3 }))).toContain("balanced");
  });
});
