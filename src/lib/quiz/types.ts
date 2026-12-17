export type Temperament = "boss" | "vibe" | "deep" | "chill";
export type AnswerKey = "A" | "B" | "C" | "D";

export const TEMPERAMENTS: Temperament[] = ["boss", "vibe", "deep", "chill"];

/** A = The Vibe, B = The Boss Vibe, C = The Deep One, D = The Chill Vibe */
export const ANSWER_TO_TEMPERAMENT: Record<AnswerKey, Temperament> = {
  A: "vibe",
  B: "boss",
  C: "deep",
  D: "chill",
};

export type Scores = Record<Temperament, number>;

export interface Question {
  id: number;
  text: string;
  answers: Record<AnswerKey, string>;
}

export type ResultKind = "single" | "blend" | "tie" | "balanced";

export interface QuizResult {
  scores: Scores;
  /** The highest-scoring temperament(s). One entry = clear lead. 2+ = tied for first. */
  leading: Temperament[];
  /** Temperaments within 1 point of the leader that are NOT leading. */
  secondaries: Temperament[];
  kind: ResultKind;
  /** First leading temperament (canonical order if tied). Use `kind` before calling it "dominant". */
  primary: Temperament;
  /** First secondary (or second tied leader), used for DB columns. */
  secondary: Temperament | null;
}
