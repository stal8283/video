// Original sample listening series. The "document" is a transcript read aloud by the
// browser's French text-to-speech until real recorded audio is added (see README).
import { q, type Series } from "./types";

export const coDemo: Series = {
  slug: "demo",
  skill: "co",
  title: "Série démo",
  durationMin: 12,
  free: true,
  questions: [
    q(
      "Bonjour, je voudrais un billet aller-retour pour Ottawa, s'il vous plaît. Pour samedi matin.",
      "Où se trouve cette personne ?",
      ["Dans une banque", "À un guichet de gare", "Dans un restaurant", "À la pharmacie"],
      1,
      "Elle achète un billet aller-retour : elle est à un guichet de transport.",
    ),
    q(
      "Attention, le magasin fermera ses portes dans quinze minutes. Merci de vous diriger vers les caisses.",
      "Que doivent faire les clients ?",
      ["Revenir demain", "Terminer leurs achats", "Attendre l'ouverture", "Aller au service client"],
      1,
      "Le magasin ferme bientôt : il faut aller aux caisses pour terminer ses achats.",
    ),
    q(
      "Allô Karim ? C'est Julie. Le match de soccer de ce soir est annulé à cause de la pluie. On le reporte à jeudi, même heure.",
      "Quand aura lieu le match ?",
      ["Ce soir", "Demain", "Jeudi", "Samedi"],
      2,
      "Le match est reporté à jeudi, même heure.",
    ),
    q(
      "Pour prendre rendez-vous avec un conseiller, faites le 1. Pour connaître le solde de votre compte, faites le 2. Pour signaler une carte perdue, faites le 3.",
      "Quelle touche faut-il choisir après avoir perdu sa carte ?",
      ["La touche 1", "La touche 2", "La touche 3", "La touche 0"],
      2,
      "Pour signaler une carte perdue, il faut faire le 3.",
    ),
    q(
      "Écoute, je pense qu'on devrait prendre le petit appartement près du métro. Il est un peu plus cher, mais on économisera sur l'essence et on perdra moins de temps dans les bouchons.",
      "Quel argument la personne avance-t-elle ?",
      ["L'appartement est plus grand", "Le loyer est moins élevé", "La proximité du métro fait gagner du temps et de l'argent", "Le quartier est plus calme"],
      2,
      "Être près du métro permet d'économiser l'essence et le temps de trajet.",
    ),
    q(
      "Dans notre émission aujourd'hui, nous recevons une ingénieure qui a conçu une application pour réduire le gaspillage alimentaire. Elle met en relation les commerçants avec des clients qui achètent à bas prix les produits proches de leur date limite.",
      "Quel est le but de l'application ?",
      ["Livrer des repas à domicile", "Éviter de jeter de la nourriture", "Comparer les prix des supermarchés", "Proposer des recettes"],
      1,
      "Elle vise à réduire le gaspillage alimentaire.",
    ),
    q(
      "Franchement, la réunion d'hier ne m'a pas convaincu. On a beaucoup parlé des objectifs, mais personne n'a expliqué avec quels moyens on allait les atteindre.",
      "Qu'est-ce que la personne reproche à la réunion ?",
      ["Elle a duré trop longtemps", "Les objectifs n'étaient pas clairs", "Les moyens concrets n'ont pas été abordés", "Personne n'a pris la parole"],
      2,
      "Elle regrette qu'on n'ait pas expliqué avec quels moyens atteindre les objectifs.",
    ),
    q(
      "Selon une étude récente, les jeunes adultes passent en moyenne trois heures par jour sur leur téléphone. Mais les chercheurs précisent que ce chiffre cache de grandes différences : une partie importante de ce temps est consacrée à des usages scolaires ou professionnels.",
      "Quelle précision apportent les chercheurs ?",
      ["Le chiffre est surestimé", "Le temps d'écran n'est pas uniquement consacré aux loisirs", "Les jeunes utilisent moins leur téléphone qu'avant", "Les adultes plus âgés sont plus connectés"],
      1,
      "Une partie du temps passé correspond à des usages scolaires ou professionnels.",
    ),
    q(
      "Ce qui me frappe dans ce débat sur l'immigration, c'est qu'on oppose sans cesse économie et intégration, comme si l'une se faisait au détriment de l'autre. Or, toutes les données dont on dispose montrent que ce sont les deux faces d'un même processus.",
      "Quelle est l'opinion du locuteur ?",
      ["L'économie doit passer avant l'intégration", "L'intégration et l'économie sont liées", "Le débat est inutile", "Les données sont insuffisantes"],
      1,
      "Pour lui, ce sont « les deux faces d'un même processus ».",
    ),
    q(
      "On a longtemps cru que la mémoire fonctionnait comme un enregistreur fidèle. Les neurosciences nous apprennent au contraire que chaque fois que nous nous souvenons d'un événement, nous le reconstruisons, et parfois nous le modifions, sans même nous en rendre compte.",
      "Que nous apprennent les neurosciences sur la mémoire ?",
      ["Elle conserve les événements à l'identique", "Elle reconstruit les souvenirs à chaque rappel", "Elle s'affaiblit uniquement avec l'âge", "Elle peut être entraînée indéfiniment"],
      1,
      "Chaque souvenir est reconstruit, et parfois modifié, lorsqu'on se le rappelle.",
    ),
  ],
};
