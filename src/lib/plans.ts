// Paid plans. Payment is a BaridiMob / CCP transfer in Algerian dinars: the student submits the
// transfer reference, an admin checks it against the CCP statement and approves it, which creates
// a plan grant that expires after `days`.

export type PlanId = "gratuit" | "essentiel" | "intensif" | "premium";
export type PaidPlanId = Exclude<PlanId, "gratuit">;

export interface Plan {
  id: PaidPlanId;
  name: string;
  priceDzd: number;
  days: number;
  eo: number; // AI speaking simulations included
  tagline: string;
  features: string[];
  highlight?: boolean;
}

export const PLANS: Plan[] = [
  {
    id: "essentiel",
    name: "Essentiel",
    priceDzd: 1500,
    days: 7,
    eo: 3,
    tagline: "Une révision ciblée juste avant l'examen.",
    features: ["Les 3 séries datées d'écoute et de lecture (234 questions)", "Correction justifiée de chaque question", "Corrections d'expression écrite par l'IA", "3 simulations orales avec l'examinatrice IA", "Accès 7 jours"],
  },
  {
    id: "intensif",
    name: "Intensif",
    priceDzd: 3500,
    days: 30,
    eo: 10,
    tagline: "Le choix le plus populaire pour progresser.",
    features: ["Tout le pack Essentiel", "11 combinaisons d'écriture datées", "Suivi de progression par compétence", "10 simulations orales avec l'examinatrice IA", "Accès 30 jours"],
    highlight: true,
  },
  {
    id: "premium",
    name: "Premium",
    priceDzd: 7000,
    days: 90,
    eo: 25,
    tagline: "Pour viser le NCLC 9 et plus sereinement.",
    features: ["Tout le pack Intensif", "Nouvelles séries et combinaisons chaque mois", "70 situations de tâche 2 et 78 sujets de tâche 3", "25 simulations orales avec l'examinatrice IA", "Accès 90 jours"],
  },
];

/** Free speaking simulations per account, before any plan. */
export const FREE_EO = 1;
/** Free writing corrections per account, before any plan. */
export const FREE_EE = 1;
/** Writing corrections per 24 hours with an active plan (cost guard). */
export const PAID_EE_PER_DAY = 30;

export const PLAN_LABEL: Record<PlanId, string> = {
  gratuit: "Gratuit",
  essentiel: "Essentiel",
  intensif: "Intensif",
  premium: "Premium",
};

export function getPlan(id: string): Plan | undefined {
  return PLANS.find((p) => p.id === id);
}

export function formatDzd(n: number): string {
  return `${n.toLocaleString("fr-DZ").replace(/\u202f|\u00a0/g, " ")} DA`;
}

export const RANK: Record<PlanId, number> = { gratuit: 0, essentiel: 1, intensif: 2, premium: 3 };
