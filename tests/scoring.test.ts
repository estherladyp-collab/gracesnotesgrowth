import { describe, expect, it } from "vitest";
import { QUESTIONS } from "@/lib/quiz/questions";
import { calculateScores, interpretScores, scoreAnswers, validateAnswers, responseRows } from "@/lib/quiz/scoring";
import type { AnswerKey } from "@/lib/quiz/types";

const rep = (key: AnswerKey, n: number): AnswerKey[] => Array(n).fill(key);
const mix = (...parts: [AnswerKey, number][]): AnswerKey[] => parts.flatMap(([k, n]) => rep(k, n));

describe("questions", () => {
  it("has 12 questions with four answers each", () => {
    expect(QUESTIONS).toHaveLength(12);
    QUESTIONS.forEach((q, i) => {
      expect(q.id).toBe(i + 1);
      expect(Object.keys(q.answers)).toEqual(["A", "B", "C", "D"]);
    });
  });
});

describe("scoring", () => {
  it("maps A=vibe B=boss C=deep D=chill, one point per answer", () => {
    expect(calculateScores(mix(["A", 3], ["B", 4], ["C", 2], ["D", 3]))).toEqual({ vibe: 3, boss: 4, deep: 2, chill: 3 });
  });

  it.each([
    ["A", "vibe"],
    ["B", "boss"],
    ["C", "deep"],
    ["D", "chill"],
  ] as const)("all %s answers → clear single %s result", (key, t) => {
    const r = scoreAnswers(rep(key, 12));
    expect(r.kind).toBe("single");
    expect(r.primary).toBe(t);
    expect(r.leading).toEqual([t]);
    expect(r.secondary).toBeNull();
    expect(r.scores[t]).toBe(12);
  });

  it("a gap of 2+ is a single result, no blend", () => {
    const r = scoreAnswers(mix(["B", 6], ["D", 4], ["A", 2]));
    expect(r.kind).toBe("single");
    expect(r.secondaries).toEqual([]);
  });

  it("a gap of 1 is a blend with the runner-up as secondary", () => {
    const r = scoreAnswers(mix(["B", 5], ["D", 4], ["A", 3]));
    expect(r.kind).toBe("blend");
    expect(r.primary).toBe("boss");
    expect(r.secondary).toBe("chill");
    expect(r.secondaries).toEqual(["chill"]);
  });

  it("two tied leaders are presented as a tie, not a dominant", () => {
    const r = scoreAnswers(mix(["B", 5], ["C", 5], ["A", 2]));
    expect(r.kind).toBe("tie");
    expect(r.leading).toEqual(["boss", "deep"]);
    expect(r.secondary).toBe("deep");
  });

  it("three-way tie is balanced", () => {
    const r = scoreAnswers(mix(["A", 4], ["B", 4], ["C", 4]));
    expect(r.kind).toBe("balanced");
    expect(r.leading).toHaveLength(3);
  });

  it("four-way tie is balanced", () => {
    const r = scoreAnswers(mix(["A", 3], ["B", 3], ["C", 3], ["D", 3]));
    expect(r.kind).toBe("balanced");
    expect(r.leading).toHaveLength(4);
  });

  it("two close runners-up are both reported", () => {
    const r = scoreAnswers(mix(["B", 5], ["C", 4], ["D", 3]));
    expect(r.secondaries).toEqual(["deep"]);
    const r2 = interpretScores({ boss: 5, vibe: 0, deep: 4, chill: 3 });
    expect(r2.secondaries).toEqual(["deep"]);
    const r3 = interpretScores({ boss: 5, vibe: 4, deep: 4, chill: 0 });
    expect(r3.secondaries).toEqual(["vibe", "deep"]);
  });

  it("a zero-score category is never a secondary", () => {
    const r = interpretScores({ boss: 1, vibe: 0, deep: 0, chill: 0 });
    expect(r.secondaries).toEqual([]);
  });

  it("scores always sum to 12", () => {
    const answers = mix(["A", 1], ["B", 4], ["C", 5], ["D", 2]);
    const s = calculateScores(answers);
    expect(s.boss + s.vibe + s.deep + s.chill).toBe(12);
  });
});

describe("validateAnswers", () => {
  it("accepts 12 valid keys", () => expect(validateAnswers(rep("A", 12))).toBe(true));
  it("rejects wrong length", () => expect(validateAnswers(rep("A", 11))).toBe(false));
  it("rejects invalid keys", () => expect(validateAnswers([...rep("A", 11), "E"])).toBe(false));
  it("rejects non-arrays", () => expect(validateAnswers("AAAA")).toBe(false));
  it("builds one response row per question", () => {
    const rows = responseRows(rep("C", 12));
    expect(rows).toHaveLength(12);
    expect(rows[0]).toEqual({ question_id: 1, selected_answer: "C", category: "deep", score: 1 });
  });
});
