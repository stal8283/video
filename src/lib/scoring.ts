// TCF Canada scoring for the multiple-choice tests (CE / CO).
// 39 questions of increasing difficulty, weighted so the maximum is 699.
export const QUESTION_WEIGHTS: number[] = [
  ...Array(4).fill(3), // A1   q1–4
  ...Array(6).fill(9), // A2   q5–10
  ...Array(9).fill(15), // B1  q11–19
  ...Array(10).fill(21), // B2 q20–29
  ...Array(6).fill(26), // C1  q30–35
  ...Array(4).fill(33), // C2  q36–39
];

export const MAX_SCORE = 699;

export type Skill = "ce" | "co" | "ee" | "eo";

export const SKILL_LABELS: Record<Skill, string> = {
  ce: "Compréhension écrite",
  co: "Compréhension orale",
  ee: "Expression écrite",
  eo: "Expression orale",
};

/** Level band of question i (0-based) in a 39-question series. */
export function questionLevel(i: number): string {
  if (i < 4) return "A1";
  if (i < 10) return "A2";
  if (i < 19) return "B1";
  if (i < 29) return "B2";
  if (i < 35) return "C1";
  return "C2";
}

/**
 * Score a series. Full 39-question series use the official weight table.
 * Shorter demo series are scaled proportionally to /699 so results stay comparable.
 */
export function scoreSeries(correct: boolean[]): number {
  if (correct.length === QUESTION_WEIGHTS.length) {
    return correct.reduce((s, ok, i) => s + (ok ? QUESTION_WEIGHTS[i] : 0), 0);
  }
  if (correct.length === 0) return 0;
  return Math.round((correct.filter(Boolean).length / correct.length) * MAX_SCORE);
}

export function cefrLevel(score: number): string {
  if (score >= 600) return "C2";
  if (score >= 500) return "C1";
  if (score >= 400) return "B2";
  if (score >= 300) return "B1";
  if (score >= 200) return "A2";
  if (score >= 100) return "A1";
  return "< A1";
}

// NCLC equivalence tables (IRCC, TCF Canada). [minScore, nclc], descending.
const NCLC_TABLES: Record<Skill, [number, number][]> = {
  ce: [[549, 10], [524, 9], [499, 8], [453, 7], [406, 6], [375, 5], [342, 4]],
  co: [[549, 10], [523, 9], [503, 8], [458, 7], [398, 6], [369, 5], [331, 4]],
  ee: [[16, 10], [14, 9], [12, 8], [10, 7], [7, 6], [6, 5], [4, 4]],
  eo: [[16, 10], [14, 9], [12, 8], [10, 7], [7, 6], [6, 5], [4, 4]],
};

/** Returns the NCLC level (4–10), or 0 when below NCLC 4. 10 means "10 et plus". */
export function nclc(skill: Skill, score: number): number {
  for (const [min, level] of NCLC_TABLES[skill]) if (score >= min) return level;
  return 0;
}

export function nclcLabel(level: number): string {
  if (level === 0) return "< NCLC 4";
  if (level === 10) return "NCLC 10+";
  return `NCLC ${level}`;
}

export const SKILL_MAX: Record<Skill, number> = { ce: 699, co: 699, ee: 20, eo: 20 };
