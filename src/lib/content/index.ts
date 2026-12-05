import type { Question, Series } from "./types";
import { ceSerie1 } from "./ce-serie-1";
import { coDemo } from "./co-demo";

export type Epreuve = "comprehension-ecrite" | "comprehension-orale";

export const EPREUVES: Record<Epreuve, { skill: "ce" | "co"; title: string; blurb: string; format: string }> = {
  "comprehension-ecrite": {
    skill: "ce",
    title: "Compréhension écrite",
    blurb: "Annonces, courriels, articles et textes argumentatifs, du niveau A1 au C2.",
    format: "39 questions · 60 min · /699",
  },
  "comprehension-orale": {
    skill: "co",
    title: "Compréhension orale",
    blurb: "Messages, dialogues, émissions de radio : une seule écoute, comme le jour J.",
    format: "39 questions · 35 min · /699",
  },
};

/** Deterministically shuffles answer options so the correct letter is spread across A–D. */
function shuffleOptions(series: Series): Series {
  let seed = [...series.skill + series.slug].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const questions = series.questions.map((q): Question => {
    const order = [0, 1, 2, 3];
    for (let i = 3; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return { ...q, options: order.map((k) => q.options[k]) as Question["options"], answer: order.indexOf(q.answer) };
  });
  return { ...series, questions };
}

/** Published series. Locked entries are placeholders shown as premium. */
export const SERIES: Record<Epreuve, Series[]> = {
  "comprehension-ecrite": [ceSerie1].map(shuffleOptions),
  "comprehension-orale": [coDemo].map(shuffleOptions),
};

export const LOCKED_COUNT: Record<Epreuve, number> = {
  "comprehension-ecrite": 5,
  "comprehension-orale": 5,
};

export function getSeries(epreuve: string, slug: string): Series | undefined {
  return SERIES[epreuve as Epreuve]?.find((s) => s.slug === slug);
}

export function isEpreuve(v: string): v is Epreuve {
  return v in EPREUVES;
}
