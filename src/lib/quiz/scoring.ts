import { QUESTIONS } from "./questions";
import {
  ANSWER_TO_TEMPERAMENT,
  TEMPERAMENTS,
  type AnswerKey,
  type QuizResult,
  type ResultKind,
  type Scores,
  type Temperament,
} from "./types";

const VALID: AnswerKey[] = ["A", "B", "C", "D"];

/** Scores within this many points of the leader count as "close" (blend). */
export const CLOSE_GAP = 1;

export function isAnswerKey(v: unknown): v is AnswerKey {
  return typeof v === "string" && (VALID as string[]).includes(v);
}

/** Answers must be exactly one valid key per question, in order. */
export function validateAnswers(answers: unknown): answers is AnswerKey[] {
  return (
    Array.isArray(answers) &&
    answers.length === QUESTIONS.length &&
    answers.every(isAnswerKey)
  );
}

export function emptyScores(): Scores {
  return { boss: 0, vibe: 0, deep: 0, chill: 0 };
}

export function calculateScores(answers: AnswerKey[]): Scores {
  const s = emptyScores();
  for (const a of answers) s[ANSWER_TO_TEMPERAMENT[a]] += 1;
  return s;
}

export function interpretScores(scores: Scores): QuizResult {
  const max = Math.max(...TEMPERAMENTS.map((t) => scores[t]));
  const leading = TEMPERAMENTS.filter((t) => scores[t] === max);
  const close = TEMPERAMENTS.filter(
    (t) => !leading.includes(t) && max - scores[t] <= CLOSE_GAP && scores[t] > 0,
  );

  let kind: ResultKind;
  if (leading.length >= 3) kind = "balanced";
  else if (leading.length === 2) kind = "tie";
  else kind = close.length > 0 ? "blend" : "single";

  const primary = leading[0];
  const secondary = leading[1] ?? close[0] ?? null;
  return { scores, leading, secondaries: close, kind, primary, secondary };
}

export function scoreAnswers(answers: AnswerKey[]): QuizResult {
  return interpretScores(calculateScores(answers));
}

/** Per-question rows for the quiz_responses table. */
export function responseRows(answers: AnswerKey[]) {
  return answers.map((a, i) => ({
    question_id: QUESTIONS[i].id,
    selected_answer: a,
    category: ANSWER_TO_TEMPERAMENT[a] as Temperament,
    score: 1,
  }));
}
