// Expression orale — TCF Canada format (FEI timings). The task 2 situations and task 3 topics come
// from the content bank (src/lib/bank), served without the examiner's fact sheets by /api/eo/topics.

export type TaskId = 1 | 2 | 3;

export interface TaskSpec {
  id: TaskId;
  title: string;
  subtitle: string;
  prepSec: number;
  talkSec: number;
  goal: string;
}

export const TASKS: TaskSpec[] = [
  {
    id: 1,
    title: "Tâche 1",
    subtitle: "Entretien dirigé",
    prepSec: 0,
    talkSec: 120,
    goal: "Répondez aux questions de l'examinatrice sur vous-même : identité, famille, travail, loisirs, projets.",
  },
  {
    id: 2,
    title: "Tâche 2",
    subtitle: "Exercice en interaction",
    prepSec: 120,
    talkSec: 210,
    goal: "C'est vous qui posez les questions. Obtenez un maximum d'informations pour prendre une décision.",
  },
  {
    id: 3,
    title: "Tâche 3",
    subtitle: "Expression d'un point de vue",
    prepSec: 0,
    talkSec: 270,
    goal: "Donnez votre opinion sur le sujet, argumentez avec des exemples et répondez aux relances.",
  },
];

export const EXAMINER_NAME = "Élise";

export function openingLine(task: TaskId, situation: string, topic: string): string {
  switch (task) {
    case 1:
      return `Bonjour, je m'appelle ${EXAMINER_NAME} et je serai votre examinatrice aujourd'hui. Pour commencer, pouvez-vous vous présenter, s'il vous plaît ?`;
    case 2:
      return `Nous passons à la tâche deux. ${situation} Je vous écoute.`;
    case 3:
      return `Dernière tâche. Voici le sujet : ${topic} Qu'en pensez-vous ?`;
  }
}

export function closingLine(task: TaskId): string {
  if (task === 3) return "Merci, l'épreuve d'expression orale est terminée. Je prépare votre évaluation.";
  return "Merci, c'est terminé pour cette tâche.";
}

export function pick<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

/** One utterance in a task transcript. */
export interface Line {
  speaker: "examinateur" | "candidat";
  text: string;
}
