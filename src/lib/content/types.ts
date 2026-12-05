import type { Skill } from "@/lib/scoring";

export interface Question {
  /** Reading text (CE) or audio transcript read aloud (CO). */
  document: string;
  prompt: string;
  options: [string, string, string, string];
  /** Index of the correct option (0–3). */
  answer: number;
  explanation: string;
}

export interface Series {
  slug: string;
  skill: Extract<Skill, "ce" | "co">;
  title: string;
  durationMin: number;
  free: boolean;
  questions: Question[];
}

export const q = (
  document: string,
  prompt: string,
  options: [string, string, string, string],
  answer: number,
  explanation: string,
): Question => ({ document, prompt, options, answer, explanation });
