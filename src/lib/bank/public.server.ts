// Server-only: turns the content bank into what the browser may see, and grades answers.
import {
  LISTENING_SERIES,
  READING_SERIES,
  SPEAKING_TASK2,
  SPEAKING_TASK3,
  WRITING_COMBINATIONS,
  type ObjectiveItem,
  type ObjectiveSeries,
} from "./content.server";
import { FREE_SERIES } from "./access.server";
import type { GradeResult, PublicItem, PublicSeries, PublicTask2, PublicTask3, SeriesSummary, WritingCombination } from "@/lib/content";
import { cefrLevel, estimate699, nclc } from "@/lib/scoring";

export type ObjSkill = "ce" | "co";

export const DURATION_MIN: Record<ObjSkill, number> = { ce: 60, co: 35 };

export function bankFor(skill: ObjSkill): ObjectiveSeries[] {
  return skill === "co" ? LISTENING_SERIES : READING_SERIES;
}

export function findSeries(skill: ObjSkill, id: string): ObjectiveSeries | undefined {
  return bankFor(skill).find((s) => s.id === id);
}

export function seriesList(skill: ObjSkill, paid: boolean): SeriesSummary[] {
  return bankFor(skill).map((s) => ({
    id: s.id,
    label: s.label,
    count: s.items.length,
    free: s.id === FREE_SERIES,
    locked: s.id !== FREE_SERIES && !paid,
  }));
}

function publicItem(item: ObjectiveItem, skill: ObjSkill): PublicItem {
  return {
    id: item.id,
    kind: item.kind,
    title: item.title,
    text: item.text ?? null,
    // Listening documents are read aloud in the browser until recorded audio is hosted.
    speech: skill === "co" ? (item.transcript ?? null) : null,
    firstVoice: item.firstVoice ?? null,
    question: item.question,
    options: [...item.options],
  };
}

export function publicSeries(skill: ObjSkill, s: ObjectiveSeries): PublicSeries {
  return { id: s.id, label: s.label, skill, durationMin: DURATION_MIN[skill], items: s.items.map((i) => publicItem(i, skill)) };
}

export function grade(skill: ObjSkill, s: ObjectiveSeries, answers: (number | null)[]): Omit<GradeResult, "saved"> {
  const review = s.items.map((item, i) => {
    const chosen = answers[i] ?? null;
    return {
      id: item.id,
      title: item.title,
      question: item.question,
      options: [...item.options],
      chosen,
      answer: item.answer,
      correct: chosen === item.answer,
      justification: item.justification,
      explanation: item.explanation,
      transcript: item.transcript ?? null,
      text: item.text ?? null,
    };
  });
  const correct = review.filter((r) => r.correct).length;
  const score = estimate699(correct, s.items.length);
  return { correct, total: s.items.length, score, cecr: cefrLevel(score), nclc: nclc(skill, score), seriesId: s.id, seriesLabel: s.label, review };
}

export function writingCombinations(): WritingCombination[] {
  return WRITING_COMBINATIONS;
}

export function speakingTopics(): { task2: PublicTask2[]; task3: PublicTask3[] } {
  return {
    task2: SPEAKING_TASK2.map(({ id, situation, candidateRole, examinerRole, origin }) => ({ id, situation, candidateRole, examinerRole, origin })),
    task3: SPEAKING_TASK3.map(({ id, topic, origin }) => ({ id, topic, origin })),
  };
}
