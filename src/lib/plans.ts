// Paid plans. Payment is a BaridiMob / CCP transfer in Algerian dinars, checked by hand:
// each plan is a free "waitlist" variant on Whop that the owner approves once the money arrives.
// Approval creates a Whop membership that expires after `days`.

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
  productId: string;
  variantId: string;
}

export const PLANS: Plan[] = [
  {
    id: "essentiel",
    name: "Essentiel",
    priceDzd: 1500,
    days: 7,
    eo: 3,
    tagline: "Une révision ciblée juste avant l'examen.",
    features: ["Toutes les séries de compréhension écrite et orale", "Correction détaillée de chaque question", "Score /699 et conversion NCLC", "3 simulations orales avec l'examinatrice IA", "Accès 7 jours"],
    productId: "prod_y6i2GjzEeWAVe",
    variantId: "plan_1geYSnKePbT5V",
  },
  {
    id: "intensif",
    name: "Intensif",
    priceDzd: 3500,
    days: 30,
    eo: 10,
    tagline: "Le choix le plus populaire pour progresser.",
    features: ["Tout le pack Essentiel", "Examens blancs complets", "Suivi de progression par niveau", "10 simulations orales avec l'examinatrice IA", "Accès 30 jours"],
    highlight: true,
    productId: "prod_DLgPSd7b0efnY",
    variantId: "plan_Y9Kcn5Y3GF3Sh",
  },
  {
    id: "premium",
    name: "Premium",
    priceDzd: 7000,
    days: 90,
    eo: 25,
    tagline: "Pour viser le NCLC 9 et plus sereinement.",
    features: ["Tout le pack Intensif", "Nouvelles séries chaque mois", "Statistiques avancées par type de question", "25 simulations orales avec l'examinatrice IA", "Accès 90 jours"],
    productId: "prod_umAA7CvQicPgn",
    variantId: "plan_I46Y2xB47u0WW",
  },
];

/** Free speaking simulations per account, before any plan. */
export const FREE_EO = 1;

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
  return `${n.toLocaleString("fr-DZ").replace(/ | /g, " ")} DA`;
}

/** Whop's hosted page where the student submits their transfer reference. */
export function checkoutUrl(plan: Plan): string {
  return `https://whop.com/checkout/${plan.variantId}/`;
}
