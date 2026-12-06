// Client-safe descriptions of the content bank. The bank itself (questions with their answers,
// examiner fact sheets) lives in src/lib/bank/*.server.ts and never reaches the browser.

export type Epreuve = "comprehension-ecrite" | "comprehension-orale";

export const EPREUVES: Record<Epreuve, { skill: "ce" | "co"; title: string; blurb: string; format: string; durationMin: number }> = {
  "comprehension-ecrite": {
    skill: "ce",
    title: "Compréhension écrite",
    blurb: "Annonces, courriels, articles et textes argumentatifs, du niveau A1 au C2.",
    format: "39 questions · 60 min · /699",
    durationMin: 60,
  },
  "comprehension-orale": {
    skill: "co",
    title: "Compréhension orale",
    blurb: "Annonces, messages, dialogues et reportages : une seule écoute, comme le jour J.",
    format: "39 questions · 35 min · /699",
    durationMin: 35,
  },
};

export function isEpreuve(v: string): v is Epreuve {
  return v in EPREUVES;
}

export interface SeriesSummary {
  id: string;
  label: string;
  count: number;
  free: boolean;
  /** True when the visitor can't open it yet (needs an active plan). */
  locked: boolean;
}

/** One question as the browser sees it: never the answer before correction. */
export interface PublicItem {
  id: string;
  kind: "annonce" | "dialogue" | "message" | "entretien" | "reportage" | "texte";
  title: string;
  /** Reading document (CE). */
  text: string | null;
  /** Listening document read aloud (CO), until recorded audio is hosted. */
  speech: string | null;
  firstVoice: "femme" | "homme" | null;
  question: string;
  options: string[];
}

export interface PublicSeries {
  id: string;
  label: string;
  skill: "ce" | "co";
  durationMin: number;
  items: PublicItem[];
}

export interface ReviewItem {
  id: string;
  title: string;
  question: string;
  options: string[];
  chosen: number | null;
  answer: number;
  correct: boolean;
  justification: string;
  explanation: string;
  transcript: string | null;
  text: string | null;
}

export interface GradeResult {
  correct: number;
  total: number;
  score: number;
  cecr: string;
  nclc: number;
  seriesId: string;
  seriesLabel: string;
  review: ReviewItem[];
  saved: boolean;
}

/** Writing task as shown to the candidate. */
export interface WritingTask {
  id: string;
  title: string;
  consigne: string;
  minWords: number;
  maxWords: number;
  origin: string;
}

export interface WritingCombination {
  id: string;
  label: string;
  monthLabel: string;
  isNew?: boolean;
  tasks: WritingTask[];
}

export interface WritingCorrection {
  score: number;
  cecr: string;
  nclc: number;
  wordCount: number;
  criteria: { name: string; score: number; max: number; comment: string }[];
  correctedVersion: string;
  strengths: string[];
  fixes: string[];
}

/** Speaking topics as shown to the candidate (the examiner's fact sheets stay on the server). */
export interface PublicTask2 {
  id: string;
  situation: string;
  candidateRole: string;
  examinerRole: string;
  origin: string;
}
export interface PublicTask3 {
  id: string;
  topic: string;
  origin: string;
}
