// Expression orale — TCF Canada format. Scenarios and topics are original TCFreussi content.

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

export interface Scenario {
  role: string; // who the examiner plays
  situation: string; // shown to the candidate
  hints: string[];
}

export const SCENARIOS: Scenario[] = [
  {
    role: "responsable d'un centre communautaire qui propose des cours de cuisine",
    situation: "Je suis responsable d'un centre communautaire. Vous voulez vous inscrire à un cours de cuisine. Vous me posez des questions pour choisir le cours qui vous convient.",
    hints: ["horaires", "niveau", "prix", "matériel", "nombre de participants"],
  },
  {
    role: "collègue de travail qui revient d'un séjour d'une semaine en Gaspésie",
    situation: "Je suis votre collègue. Je reviens de vacances en Gaspésie. Vous voulez y aller cet été. Vous me posez des questions sur mon voyage.",
    hints: ["transport", "hébergement", "activités", "budget", "météo"],
  },
  {
    role: "vendeur ou vendeuse dans un magasin de vélos qui loue et vend des vélos électriques",
    situation: "Je travaille dans un magasin de vélos. Vous hésitez entre acheter et louer un vélo électrique. Vous me posez des questions pour vous décider.",
    hints: ["prix", "autonomie", "entretien", "garantie", "location au mois"],
  },
  {
    role: "voisin ou voisine qui organise une vente de garage collective dans la rue",
    situation: "Je suis votre voisin. J'organise une vente de garage dans notre rue. Vous voulez y participer. Vous me posez des questions sur l'organisation.",
    hints: ["date", "inscription", "emplacement", "objets acceptés", "publicité"],
  },
  {
    role: "agent d'accueil d'un musée de sciences qui organise des visites de groupe",
    situation: "Je travaille à l'accueil d'un musée des sciences. Vous voulez organiser une visite pour un groupe d'enfants. Vous me posez des questions.",
    hints: ["tarif de groupe", "durée", "ateliers", "repas", "accessibilité"],
  },
  {
    role: "bénévole dans un organisme qui aide les nouveaux arrivants à s'installer au Canada",
    situation: "Je suis bénévole dans un organisme d'aide aux nouveaux arrivants. Vous venez d'arriver dans la ville. Vous me posez des questions sur les services proposés.",
    hints: ["logement", "emploi", "cours de français", "horaires", "conditions"],
  },
];

export const TOPICS: string[] = [
  "Les réseaux sociaux rapprochent-ils vraiment les gens ?",
  "Faudrait-il interdire les voitures dans le centre des grandes villes ?",
  "Le télétravail est-il une liberté ou un piège ?",
  "L'apprentissage d'une deuxième langue devrait-il être obligatoire dès l'école primaire ?",
  "Les jeunes devraient-ils consacrer une année à un service civique ?",
  "Le tourisme de masse fait-il plus de mal que de bien ?",
  "Vaut-il mieux vivre à la campagne ou en ville ?",
  "L'intelligence artificielle va-t-elle rendre le travail plus intéressant ?",
];

export const EXAMINER_NAME = "Élise";

export function openingLine(task: TaskId, scenario: Scenario, topic: string): string {
  switch (task) {
    case 1:
      return `Bonjour, je m'appelle ${EXAMINER_NAME} et je serai votre examinatrice aujourd'hui. Pour commencer, pouvez-vous vous présenter, s'il vous plaît ?`;
    case 2:
      return `Nous passons à la tâche deux. ${scenario.situation} Je vous écoute.`;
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
