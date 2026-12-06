// TCF Canada scoring shared by the server routes and the pages.
// The CEFR grid is France Éducation international's; the NCLC bands are IRCC's equivalence tables.

export const MAX_SCORE = 699;

export type Skill = "ce" | "co" | "ee" | "eo";

export const SKILL_LABELS: Record<Skill, string> = {
  ce: "Compréhension écrite",
  co: "Compréhension orale",
  ee: "Expression écrite",
  eo: "Expression orale",
};

export const SKILL_MAX: Record<Skill, number> = { ce: 699, co: 699, ee: 20, eo: 20 };

/**
 * Practice estimate on the /699 scale: share of correct answers × 699. The real TCF score is
 * weighted by question difficulty, so results are always shown as an estimate.
 */
export function estimate699(correct: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((correct / total) * MAX_SCORE);
}

/** CEFR level for a comprehension score /699 (FEI grid). */
export function cefrLevel(score699: number): string {
  if (score699 >= 600) return "C2";
  if (score699 >= 500) return "C1";
  if (score699 >= 400) return "B2";
  if (score699 >= 300) return "B1";
  if (score699 >= 200) return "A2";
  if (score699 >= 100) return "A1";
  return "A1 non atteint";
}

/** CEFR level for a writing or speaking mark /20 (FEI grid). */
export function cefrFor20(score20: number): string {
  if (score20 >= 18) return "C2";
  if (score20 >= 14) return "C1";
  if (score20 >= 10) return "B2";
  if (score20 >= 6) return "B1";
  if (score20 >= 2) return "A2";
  if (score20 >= 1) return "A1";
  return "A1 non atteint";
}

/** CEFR level for any skill. */
export function levelFor(skill: Skill, score: number): string {
  return skill === "ee" || skill === "eo" ? cefrFor20(score) : cefrLevel(score);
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

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}
