// Compréhensions orale et écrite : banque de questions d'entraînement
// ORIGINALES, rédigées dans le style du TCF Canada (« type examen »), sur
// les thèmes qui reviennent dans les sujets réels (travail, éducation,
// famille, santé, technologie, environnement, vie à l'étranger). Les audios
// et textes réels sont confidentiels et ne circulent pas.
// Expressions écrite et orale : sujets RAPPORTÉS PAR DES CANDIDATS après de
// vraies sessions (voir la section dédiée plus bas) — jamais présentés comme
// des sujets officiels, car France Éducation international ne publie pas les
// sujets réels. Les deux exemples signalés « exemple officiel FEI » sont
// ceux que France Éducation international publie dans le manuel du candidat.

import { LISTENING_ITEMS_B, LISTENING_ITEMS_C, READING_ITEMS_B, READING_ITEMS_C } from "./series2.server";

export type ObjectiveItem = {
  id: string;
  kind: "annonce" | "dialogue" | "message" | "entretien" | "reportage" | "texte";
  title: string;
  transcript?: string; // compréhension orale : révélé seulement à la correction
  firstVoice?: "femme" | "homme"; // dialogues/entretiens audio : qui parle en premier
  text?: string; // compréhension écrite
  question: string;
  options: [string, string, string, string];
  answer: number; // index 0..3 — jamais envoyé au client avant la correction
  justification: string; // la phrase exacte qui justifie la réponse
  explanation: string;
};

export const LISTENING_ITEMS: ObjectiveItem[] = [
  {
    id: "co1",
    kind: "annonce",
    title: "Annonce dans une gare",
    transcript:
      "Votre attention s'il vous plaît. Le train à destination d'Oran, départ initialement prévu à quatorze heures trente, partira avec un retard d'environ vingt minutes en raison de travaux sur la voie. Le départ s'effectuera depuis le quai numéro quatre. Nous vous prions de nous excuser pour ce désagrément et nous vous remercions de votre compréhension.",
    question: "Pourquoi le train part-il en retard ?",
    options: [
      "Parce qu'il y a des travaux sur la voie",
      "Parce que le conducteur est absent",
      "Parce qu'il y a trop de passagers",
      "Parce que le temps est mauvais",
    ],
    answer: 0,
    justification: "« partira avec un retard d'environ vingt minutes en raison de travaux sur la voie »",
    explanation:
      "La cause du retard est énoncée dès la première phrase : des travaux sur la voie. Le quai numéro quatre et le retard de vingt minutes sont des détails, pas la cause.",
  },
  {
    id: "co2",
    kind: "dialogue",
    title: "Conversation entre collègues",
    transcript:
      "— Salut Karim, tu as passé un bon week-end ? — Excellent ! Je suis allé visiter la casbah avec des cousins venus de Constantine. Et toi ? — Moi, je suis restée à la maison, j'ai enfin terminé de repeindre la cuisine. — Ah, la fameuse cuisine ! Ça t'a pris combien de temps ? — Trois week-ends en tout. Mais le résultat en vaut la peine, elle est beaucoup plus lumineuse maintenant. — Il faudra que tu m'invites à déjeuner pour que je voie ça ! — Avec plaisir, dimanche prochain si tu es libre.",
    question: "Qu'est-ce que la femme a fait pendant le week-end ?",
    options: [
      "Elle a visité la casbah",
      "Elle a reçu des cousins de Constantine",
      "Elle a repeint sa cuisine",
      "Elle a invité son collègue à déjeuner",
    ],
    answer: 2,
    justification: "« je suis restée à la maison, j'ai enfin terminé de repeindre la cuisine »",
    explanation:
      "C'est l'homme qui a visité la casbah avec ses cousins. La femme, elle, est restée chez elle pour terminer de repeindre sa cuisine — un travail de trois week-ends.",
  },
  {
    id: "co3",
    kind: "message",
    title: "Message sur un répondeur",
    transcript:
      "Bonjour, vous êtes bien sur le répondeur du cabinet du docteur Benali. Je vous appelle pour vous confirmer votre rendez-vous de jeudi prochain à dix heures. Si vous ne pouvez pas venir, merci de nous prévenir au moins vingt-quatre heures à l'avance en rappelant ce numéro. À jeudi, bonne journée.",
    question: "Que doit faire la personne si elle ne peut pas venir au rendez-vous ?",
    options: [
      "Venir un autre jour sans prévenir",
      "Prévenir le cabinet au moins vingt-quatre heures à l'avance",
      "Envoyer un courrier au cabinet",
      "Demander à quelqu'un d'autre de venir à sa place",
    ],
    answer: 1,
    justification: "« merci de nous prévenir au moins vingt-quatre heures à l'avance en rappelant ce numéro »",
    explanation:
      "Le message demande d'appeler le cabinet au moins 24 heures à l'avance. Ni courrier, ni remplacement, ni venue libre un autre jour.",
  },
  {
    id: "co4",
    kind: "dialogue",
    title: "À l'agence de voyages",
    transcript:
      "— Bonjour madame, je voudrais des renseignements sur vos excursions dans le sud du pays. — Bien sûr, monsieur. Nous organisons des départs chaque vendredi pour Timimoun et Ghardaïa, en autocar climatisé. — Combien de jours dure l'excursion ? — Quatre jours et trois nuits, avec l'hébergement et les repas du soir inclus. — Et pour le prix ? — Quarante-cinq mille dinars par personne. Il faut réserver au moins deux semaines à l'avance, car les places sont limitées à vingt participants. — Très bien, je vais réfléchir et je reviens demain avec mon épouse. — Parfait, nous sommes ouverts de neuf heures à dix-sept heures.",
    question: "Que doit faire le client s'il veut participer à l'excursion ?",
    options: [
      "Payer quarante-cinq mille dinars le jour du départ",
      "Réserver au moins deux semaines à l'avance",
      "Venir avec vingt participants",
      "Revenir le vendredi suivant",
    ],
    answer: 1,
    justification: "« Il faut réserver au moins deux semaines à l'avance, car les places sont limitées à vingt participants »",
    explanation:
      "La réservation deux semaines à l'avance est la condition énoncée. Les vingt participants sont la limite de places, pas un groupe à constituer ; les départs ont lieu le vendredi, mais ce n'est pas la démarche demandée.",
  },
  {
    id: "co5",
    kind: "annonce",
    title: "Annonce dans un magasin",
    transcript:
      "Mesdames et messieurs, bienvenue dans votre magasin. Nous vous informons que le rayon électroménager, situé au deuxième étage, fermera exceptionnellement à dix-huit heures aujourd'hui pour inventaire. Le reste du magasin reste ouvert jusqu'à vingt heures. Nous vous rappelons également que le parking souterrain est gratuit à partir de dix-neuf heures. Merci de votre visite.",
    question: "Qu'est-ce qui est particulier aujourd'hui dans ce magasin ?",
    options: [
      "Tout le magasin ferme à dix-huit heures",
      "Le parking est payant toute la journée",
      "Le rayon électroménager ferme plus tôt que d'habitude",
      "Le deuxième étage est fermé toute la journée",
    ],
    answer: 2,
    justification: "« le rayon électroménager, situé au deuxième étage, fermera exceptionnellement à dix-huit heures aujourd'hui pour inventaire »",
    explanation:
      "Seul le rayon électroménager ferme à 18 h, « exceptionnellement », pour inventaire. Le reste du magasin reste ouvert jusqu'à 20 h et le parking devient gratuit à 19 h.",
  },
  {
    id: "co6",
    kind: "annonce",
    title: "Annonce de la bibliothèque",
    transcript:
      "La bibliothèque municipale vous informe qu'à partir du mois prochain, ses horaires d'ouverture changent. Elle sera ouverte du dimanche au jeudi, de huit heures à vingt heures, et le samedi de neuf heures à dix-sept heures. En revanche, elle sera fermée le vendredi. Les inscriptions restent gratuites pour les étudiants sur présentation de leur carte. Nous vous remercions de votre attention.",
    question: "Quel jour la bibliothèque sera-t-elle fermée ?",
    options: ["Le jeudi", "Le vendredi", "Le samedi", "Le dimanche"],
    answer: 1,
    justification: "« En revanche, elle sera fermée le vendredi »",
    explanation:
      "La bibliothèque ouvre du dimanche au jeudi et le samedi ; le seul jour de fermeture annoncé est le vendredi.",
  },
  {
    id: "co7",
    kind: "entretien",
    title: "Entretien à la radio",
    transcript:
      "— Bonjour à tous, nous recevons aujourd'hui le directeur du nouveau centre de formation professionnelle d'Oran. Monsieur, pourquoi avoir ouvert ce centre ? — Parce que beaucoup de jeunes quittent l'école sans qualification. Ici, ils peuvent apprendre un métier en six mois : électricité, plomberie, informatique... — Et les résultats ? — Sur nos deux cents premiers stagiaires, cent soixante ont trouvé un emploi dans les trois mois suivant la fin de la formation. — Comment expliquez-vous ce succès ? — Nous travaillons directement avec les entreprises de la région, qui participent à la formation et recrutent ensuite les meilleurs stagiaires.",
    question: "Selon le directeur, qu'est-ce qui explique le succès du centre ?",
    options: [
      "Les formations durent seulement six mois",
      "Le centre travaille directement avec les entreprises de la région",
      "Les stagiaires sont tous recrutés automatiquement",
      "Le centre est le seul de la région d'Oran",
    ],
    answer: 1,
    justification: "« Nous travaillons directement avec les entreprises de la région, qui participent à la formation et recrutent ensuite les meilleurs stagiaires »",
    explanation:
      "À la question « Comment expliquez-vous ce succès ? », le directeur répond par le partenariat avec les entreprises. Attention : elles recrutent « les meilleurs stagiaires », pas tous les stagiaires.",
  },
  {
    id: "co8",
    kind: "reportage",
    title: "Reportage : le télétravail",
    transcript:
      "Le télétravail continue de transformer le monde professionnel. Selon une étude récente, près d'un salarié sur trois travaille désormais à distance au moins deux jours par semaine. Les partisans de cette organisation soulignent la disparition des temps de transport et une meilleure concentration. Les critiques, eux, mettent en avant l'isolement des employés et la difficulté de séparer vie professionnelle et vie personnelle. Les spécialistes estiment toutefois que le modèle hybride, qui combine présence au bureau et travail à domicile, constitue probablement la solution d'équilibre vers laquelle se dirigent la plupart des entreprises.",
    question: "Quelle est la conclusion des spécialistes cités dans ce reportage ?",
    options: [
      "Le télétravail total va remplacer le bureau",
      "Le modèle hybride est probablement la solution d'équilibre",
      "Les entreprises vont abandonner le télétravail",
      "Les salariés préfèrent travailler uniquement à domicile",
    ],
    answer: 1,
    justification: "« le modèle hybride, qui combine présence au bureau et travail à domicile, constitue probablement la solution d'équilibre »",
    explanation:
      "Le reportage oppose partisans et critiques, puis tranche avec l'avis des spécialistes : le modèle hybride. C'est la position finale du document, celle qu'il faut retenir.",
  },
  {
    id: "co9",
    kind: "annonce",
    title: "Bulletin météo",
    transcript:
      "Voici votre bulletin météo pour demain, mardi. Le matin, le ciel sera couvert sur l'ensemble du pays, avec quelques pluies faibles sur les régions du nord. L'après-midi, le soleil fera son retour sur la plupart des régions, sauf près des côtes où le vent restera fort, avec des rafales pouvant atteindre quatre-vingts kilomètres par heure. Les températures seront fraîches pour la saison : de huit à treize degrés au nord, et jusqu'à dix-huit degrés dans le sud.",
    question: "Quel temps fera-t-il demain après-midi près des côtes ?",
    options: [
      "Il pleuvra faiblement toute la journée",
      "Le vent restera fort malgré le retour du soleil",
      "Les températures dépasseront vingt degrés",
      "Le ciel restera couvert, sans aucune éclaircie",
    ],
    answer: 1,
    justification: "« L'après-midi, le soleil fera son retour sur la plupart des régions, sauf près des côtes où le vent restera fort »",
    explanation:
      "Les pluies faibles sont annoncées pour le matin et pour le nord. L'après-midi, le soleil revient presque partout, mais près des côtes le vent reste fort, avec des rafales à 80 km/h.",
  },
  {
    id: "co10",
    kind: "dialogue",
    title: "À la pharmacie",
    transcript:
      "— Bonjour monsieur, je voudrais quelque chose contre le mal de gorge, s'il vous plaît. — Bonjour madame. Avez-vous de la fièvre ? — Non, pas de fièvre, mais j'ai la gorge très irritée depuis deux jours, surtout le matin. — Je vous conseille ces pastilles à sucer, trois fois par jour après les repas. Et buvez beaucoup d'eau. — Est-ce que je peux aussi prendre du sirop ? — Ce n'est pas nécessaire pour le moment. Si la douleur continue après trois jours, il faudra consulter votre médecin. — D'accord, merci. Ça fait combien ? — Six cents dinars, madame.",
    question: "Que conseille le pharmacien si la douleur continue ?",
    options: [
      "De prendre du sirop en plus des pastilles",
      "De revenir à la pharmacie le lendemain",
      "De consulter un médecin après trois jours",
      "D'arrêter les pastilles immédiatement",
    ],
    answer: 2,
    justification: "« Si la douleur continue après trois jours, il faudra consulter votre médecin »",
    explanation:
      "Le pharmacien juge le sirop inutile pour le moment. Son conseil est clair : si la douleur persiste après trois jours de pastilles, il faut consulter un médecin.",
  },
  {
    id: "co11",
    kind: "message",
    title: "Message d'une professeure",
    transcript:
      "Bonjour à tous, c'est Madame Cherif, votre professeure de français. Je vous informe que le cours de jeudi après-midi est annulé car je dois participer à une réunion pédagogique. Le cours sera rattrapé la semaine prochaine, le mardi à la même heure, dans la salle douze. Pensez à apporter vos dossiers pour le projet de fin de trimestre. Merci et à mardi.",
    question: "Quand le cours annulé aura-t-il lieu ?",
    options: [
      "Le jeudi suivant, à la même heure",
      "Le mardi de cette semaine, dans la salle douze",
      "Il n'y aura pas de cours de rattrapage",
      "Le mardi de la semaine prochaine, dans la salle douze",
    ],
    answer: 3,
    justification: "« Le cours sera rattrapé la semaine prochaine, le mardi à la même heure, dans la salle douze »",
    explanation:
      "Le cours de jeudi est annulé à cause d'une réunion pédagogique, mais il est rattrapé la semaine suivante, le mardi, à la même heure et dans la salle douze.",
  },
  {
    id: "co12",
    kind: "annonce",
    title: "Annonce dans un aéroport",
    transcript:
      "Mesdames et messieurs, votre attention s'il vous plaît. Les passagers du vol AH mille deux cent quarante à destination de Montréal sont invités à se présenter à la porte d'embarquement numéro douze. L'embarquement commencera dans dix minutes. Nous rappelons aux passagers que les bagages à main ne doivent pas dépasser huit kilos. Les passagers voyageant avec des enfants sont priés d'embarquer en premier.",
    question: "Qui est invité à embarquer en premier ?",
    options: [
      "Les passagers voyageant avec des enfants",
      "Les passagers sans bagages à main",
      "Les passagers du vol pour Oran",
      "Les passagers arrivés en retard",
    ],
    answer: 0,
    justification: "« Les passagers voyageant avec des enfants sont priés d'embarquer en premier »",
    explanation:
      "L'annonce concerne le vol pour Montréal, porte douze. La priorité d'embarquement est donnée aux passagers qui voyagent avec des enfants ; les huit kilos concernent le poids maximal des bagages à main.",
  },
  {
    id: "co13",
    kind: "dialogue",
    title: "Au restaurant",
    transcript:
      "— Bonjour monsieur, vous avez réservé ? — Non, je n'ai pas réservé. Vous avez une table pour deux personnes ? — Oui, il me reste une table près de la fenêtre, suivez-moi. Voici le menu. — Merci. Qu'est-ce que vous nous conseillez aujourd'hui ? — Le plat du jour est un couscous aux légumes, et notre poisson grillé est très apprécié. — Je vais prendre le poisson, et pour ma femme, le couscous. — Très bien. Et comme boisson ? — Une grande bouteille d'eau minérale, s'il vous plaît. — Je vous apporte ça tout de suite.",
    question: "Qu'est-ce que l'homme a commandé pour sa femme ?",
    options: [
      "Le poisson grillé",
      "Une grande bouteille d'eau minérale",
      "Le couscous aux légumes",
      "Le menu complet du jour",
    ],
    answer: 2,
    justification: "« Je vais prendre le poisson, et pour ma femme, le couscous »",
    explanation:
      "L'homme choisit le poisson grillé pour lui-même et le couscous aux légumes — le plat du jour — pour sa femme. L'eau minérale est la boisson des deux.",
  },
  {
    id: "co14",
    kind: "entretien",
    title: "Entretien avec un écrivain",
    transcript:
      "— Bonjour, vous venez de publier votre troisième roman. Pouvez-vous nous dire de quoi il parle ? — C'est l'histoire d'une famille de pêcheurs sur trois générations, entre tradition et modernité. — Combien de temps avez-vous mis pour l'écrire ? — Près de quatre ans. J'ai passé beaucoup de temps dans les ports, à écouter les anciens pêcheurs raconter leur vie. — Votre roman a reçu le prix des libraires. Vous vous y attendiez ? — Pas du tout ! C'est une immense surprise, et je remercie surtout mes lecteurs, qui ont fait vivre ce livre par le bouche-à-oreille.",
    question: "Comment l'écrivain a-t-il préparé son roman ?",
    options: [
      "En voyageant à l'étranger pendant quatre ans",
      "En lisant les romans des autres écrivains primés",
      "En travaillant avec des libraires de la région",
      "En écoutant les récits des anciens pêcheurs dans les ports",
    ],
    answer: 3,
    justification: "« J'ai passé beaucoup de temps dans les ports, à écouter les anciens pêcheurs raconter leur vie »",
    explanation:
      "Les quatre ans correspondent à la durée d'écriture, pas à un voyage. La préparation s'est faite dans les ports, à écouter les anciens pêcheurs — c'est là qu'il a recueilli la matière de son histoire de famille de pêcheurs.",
  },
  {
    id: "co15",
    kind: "annonce",
    title: "Annonce d'un musée",
    transcript:
      "Le musée national vous accueille du mardi au dimanche, de neuf heures à dix-huit heures. L'entrée est gratuite pour les moins de dix-huit ans et pour les étudiants. Chaque premier dimanche du mois, l'entrée est gratuite pour tous les visiteurs. Des visites guidées sont organisées à dix heures et à quinze heures, sans réservation. Nous vous rappelons que les photographies sont autorisées, mais sans flash, afin de protéger les œuvres.",
    question: "Quand l'entrée du musée est-elle gratuite pour tout le monde ?",
    options: [
      "Tous les dimanches du mois",
      "Le premier dimanche de chaque mois",
      "Les mardis et les jeudis",
      "Uniquement pendant les visites guidées",
    ],
    answer: 1,
    justification: "« Chaque premier dimanche du mois, l'entrée est gratuite pour tous les visiteurs »",
    explanation:
      "La gratuité permanente concerne seulement les moins de dix-huit ans et les étudiants. Pour tous les visiteurs, elle vaut uniquement le premier dimanche du mois — pas tous les dimanches.",
  },
  {
    id: "co16",
    kind: "dialogue",
    title: "Chez le médecin",
    transcript:
      "— Bonjour, asseyez-vous. Alors, qu'est-ce qui vous amène ? — Bonjour docteur. Depuis une semaine, je suis très fatigué, et j'ai mal à la tête presque tous les jours. — Vous dormez bien en ce moment ? — Non, je me réveille plusieurs fois par nuit. Et au travail, je passe huit heures devant l'écran. — Je vois. Je vais vous prescrire des vitamines, mais surtout, il faut vous reposer : couchez-vous plus tôt et faites des pauses loin de l'écran toutes les deux heures. — Et pour le sport ? — Marchez trente minutes par jour, cela suffira pour commencer.",
    question: "Quel conseil principal la médecin donne-t-elle au patient ?",
    options: [
      "Se reposer : dormir plus tôt et faire des pauses loin de l'écran",
      "Prendre des vitamines pendant un mois complet",
      "Arrêter de travailler pendant une semaine",
      "Faire du sport intensif tous les jours",
    ],
    answer: 0,
    justification: "« mais surtout, il faut vous reposer : couchez-vous plus tôt et faites des pauses loin de l'écran toutes les deux heures »",
    explanation:
      "Les vitamines sont prescrites, mais le « surtout » marque le conseil principal : le repos, un coucher plus tôt et des pauses loin de l'écran. Le sport conseillé est doux : trente minutes de marche par jour.",
  },
  {
    id: "co17",
    kind: "message",
    title: "Message d'une collègue",
    transcript:
      "Bonjour Samir, c'est Leïla. Je t'appelle au sujet du rapport pour le client de Constantine. Le directeur vient de me dire que la réunion de présentation est avancée à demain matin, à neuf heures, au lieu de jeudi. Il faut donc terminer la partie financière ce soir. Je m'occupe des graphiques. Appelle-moi quand tu as ce message pour qu'on se répartisse le travail. Merci !",
    question: "Pourquoi Leïla appelle-t-elle Samir ?",
    options: [
      "Pour lui demander de reporter la réunion à jeudi",
      "Pour lui annoncer que le directeur est absent",
      "Parce que la réunion est avancée et que le rapport doit être terminé ce soir",
      "Pour lui demander de préparer les graphiques du rapport",
    ],
    answer: 2,
    justification: "« la réunion de présentation est avancée à demain matin, à neuf heures, au lieu de jeudi »",
    explanation:
      "La réunion n'est pas reportée mais avancée : de jeudi à demain matin. Le rapport doit donc être terminé ce soir ; les graphiques, c'est Leïla qui s'en occupe.",
  },
  {
    id: "co18",
    kind: "reportage",
    title: "Reportage : les jardins partagés",
    transcript:
      "Dans le quartier des Oliviers, un terrain vague abandonné depuis des années est devenu un jardin partagé. Une quarantaine de familles y cultivent tomates, courgettes et herbes aromatiques. Pour les habitants, l'intérêt n'est pas seulement de produire des légumes : le jardin est devenu un lieu de rencontre entre voisins qui, hier encore, ne se connaissaient pas. La mairie, qui prête le terrain gratuitement, envisage maintenant d'ouvrir deux autres jardins dans la ville, devant le succès de l'initiative.",
    question: "D'après ce reportage, quel est l'intérêt principal du jardin pour les habitants ?",
    options: [
      "Produire des légumes gratuitement",
      "Vendre leurs produits au marché du quartier",
      "Apprendre le jardinage avec des professionnels",
      "Rencontrer leurs voisins et créer du lien",
    ],
    answer: 3,
    justification: "« le jardin est devenu un lieu de rencontre entre voisins qui, hier encore, ne se connaissaient pas »",
    explanation:
      "Le reportage le dit explicitement : « l'intérêt n'est pas seulement de produire des légumes ». Le jardin est avant tout devenu un lieu de rencontre entre voisins qui ne se connaissaient pas.",
  },
  {
    id: "co19",
    kind: "dialogue",
    title: "Location de voiture",
    transcript:
      "— Bonjour, je voudrais louer une voiture pour le week-end prochain. — Bonjour monsieur. Pour combien de jours ? — Trois jours, de vendredi à dimanche soir. — Nous avons des petites voitures à six mille dinars par jour, et des modèles familiaux à neuf mille. — Je préfère la petite. Est-ce que le kilométrage est illimité ? — Non, deux cents kilomètres par jour sont inclus ; au-delà, c'est vingt dinars le kilomètre supplémentaire. — D'accord. De quoi avez-vous besoin pour la réservation ? — Votre permis de conduire et une carte bancaire pour la caution.",
    question: "Qu'est-ce qui est inclus dans le prix de la location ?",
    options: [
      "Le kilométrage illimité",
      "Deux cents kilomètres par jour",
      "Le carburant pour les trois jours",
      "Un conducteur supplémentaire gratuit",
    ],
    answer: 1,
    justification: "« deux cents kilomètres par jour sont inclus »",
    explanation:
      "À la question du client, l'employée répond « Non » pour le kilométrage illimité : deux cents kilomètres par jour sont inclus, et chaque kilomètre supplémentaire coûte vingt dinars.",
  },
  {
    id: "co20",
    kind: "annonce",
    title: "Programme d'un cinéma",
    transcript:
      "Cinéma Le Zénith, votre programme de la semaine. Ce soir, à vingt heures, projection du film « Les Enfants du soleil », en version originale sous-titrée. Tarif réduit pour tous les spectateurs le mercredi : huit cents dinars la séance. Les étudiants bénéficient du tarif réduit toute la semaine sur présentation de leur carte. La caisse ouvre trente minutes avant chaque séance ; la réservation en ligne est fortement conseillée le week-end.",
    question: "Qui peut bénéficier du tarif réduit toute la semaine ?",
    options: [
      "Les étudiants, sur présentation de leur carte",
      "Tous les spectateurs, sans condition",
      "Les spectateurs de la séance de vingt heures",
      "Les groupes de plus de dix personnes",
    ],
    answer: 0,
    justification: "« Les étudiants bénéficient du tarif réduit toute la semaine sur présentation de leur carte »",
    explanation:
      "Le mercredi, le tarif réduit vaut pour tous. Mais toute la semaine, il est réservé aux étudiants, sur présentation de leur carte.",
  },
  {
    id: "co21",
    kind: "entretien",
    title: "Entretien avec un boulanger",
    transcript:
      "— Vous êtes boulanger depuis plus de trente ans. Qu'est-ce qui a le plus changé dans votre métier ? — Les horaires, d'abord. Avant, je commençais à deux heures du matin. Aujourd'hui, grâce aux nouvelles machines, je commence à quatre heures, mais le pain demande toujours autant de patience. — Vos clients ont-ils les mêmes goûts qu'avant ? — Pas tout à fait. Ils demandent de plus en plus de pains complets et de pains aux céréales. Le pain traditionnel reste le plus vendu, mais les habitudes évoluent. — Un conseil pour les jeunes qui veulent apprendre ce métier ? — Il faut aimer se lever tôt et ne pas compter ses heures au début. C'est un métier dur, mais voir les clients repartir avec le sourire, ça n'a pas de prix.",
    question: "Selon le boulanger, qu'est-ce qui a changé dans les goûts des clients ?",
    options: [
      "Ils achètent beaucoup moins de pain qu'avant",
      "Ils préfèrent désormais le pain industriel",
      "Ils demandent davantage de pains complets et aux céréales",
      "Ils viennent chercher leur pain plus tôt le matin",
    ],
    answer: 2,
    justification: "« Ils demandent de plus en plus de pains complets et de pains aux céréales »",
    explanation:
      "Le pain traditionnel reste le plus vendu, mais les habitudes évoluent : les clients demandent de plus en plus de pains complets et de pains aux céréales.",
  },
  {
    id: "co22",
    kind: "dialogue",
    title: "À la banque",
    transcript:
      "— Bonjour madame, je voudrais ouvrir un compte pour mon fils qui commence ses études à l'université. — Bonjour monsieur. Bien sûr. Il nous faudra sa pièce d'identité, un justificatif de domicile et son certificat de scolarité. — Est-ce qu'il recevra une carte bancaire ? — Oui, une carte gratuite la première année. Les retraits sont gratuits dans nos agences ; dans les autres banques, chaque retrait coûte cinquante dinars. — Et pour suivre le compte ? — Il pourra tout suivre sur l'application mobile, et recevoir une alerte à chaque opération.",
    question: "Combien coûte un retrait dans une autre banque ?",
    options: [
      "Il est gratuit pendant la première année",
      "Il est toujours gratuit",
      "Six mille dinars par an",
      "Cinquante dinars par retrait",
    ],
    answer: 3,
    justification: "« dans les autres banques, chaque retrait coûte cinquante dinars »",
    explanation:
      "La gratuité concerne la carte la première année et les retraits dans les agences de la banque. Dans les autres banques, chaque retrait coûte cinquante dinars.",
  },
  {
    id: "co23",
    kind: "message",
    title: "Message d'une école",
    transcript:
      "Bonjour, vous êtes bien sur le répondeur de l'école primaire Les Jasmins. Nous informons les parents que la sortie au musée prévue vendredi est reportée à la semaine prochaine en raison des intempéries annoncées. Les enfants doivent tout de même apporter leur goûter comme d'habitude. Le pique-nique prévu sera organisé dans la cour de l'école si le temps le permet. Merci de signer le mot dans le cahier de correspondance.",
    question: "Pourquoi la sortie au musée est-elle reportée ?",
    options: [
      "À cause du mauvais temps annoncé",
      "Parce que le musée est fermé vendredi",
      "Parce que les enfants ont oublié leur goûter",
      "À cause d'un problème de transport",
    ],
    answer: 0,
    justification: "« la sortie au musée prévue vendredi est reportée à la semaine prochaine en raison des intempéries annoncées »",
    explanation:
      "La sortie n'est ni annulée ni liée à un problème de transport : elle est reportée à la semaine suivante « en raison des intempéries annoncées ».",
  },
  {
    id: "co24",
    kind: "reportage",
    title: "Reportage : le covoiturage",
    transcript:
      "Le covoiturage séduit de plus en plus d'automobilistes pour les trajets entre le domicile et le travail. Partager sa voiture permet d'abord de diviser les frais de carburant, mais les usagers citent aussi la convivialité et la réduction du nombre de voitures sur les routes. Certaines entreprises encouragent la pratique en réservant des places de parking aux covoitureurs. Reste un obstacle important : la difficulté de trouver des personnes qui font exactement le même trajet aux mêmes horaires.",
    question: "Quel est le principal obstacle au covoiturage mentionné dans ce reportage ?",
    options: [
      "Le prix élevé du carburant",
      "Le manque de places de parking en ville",
      "La difficulté de trouver des personnes avec le même trajet et les mêmes horaires",
      "La méfiance entre automobilistes",
    ],
    answer: 2,
    justification: "« la difficulté de trouver des personnes qui font exactement le même trajet aux mêmes horaires »",
    explanation:
      "Les avantages cités sont les frais partagés, la convivialité et moins de voitures sur les routes. L'obstacle, présenté en conclusion, est la difficulté de trouver des personnes qui font exactement le même trajet aux mêmes horaires.",
  },
  {
    id: "co25",
    kind: "annonce",
    title: "Information circulation",
    transcript:
      "Information circulation. En raison de travaux de rénovation, l'avenue principale du centre-ville sera fermée à la circulation de lundi à jeudi, entre vingt-deux heures et cinq heures du matin. Une déviation sera mise en place par le boulevard nord. Les riverains pourront accéder à leur domicile sur présentation d'un justificatif. Les lignes de bus numéro trois et numéro sept seront déviées pendant toute la durée des travaux, estimée à trois semaines.",
    question: "Pendant les travaux, comment les habitants du quartier peuvent-ils rentrer chez eux ?",
    options: [
      "Ils ne peuvent pas rentrer chez eux le soir",
      "Uniquement à pied, par les petites rues",
      "En prenant la déviation du boulevard nord",
      "En présentant un justificatif de domicile",
    ],
    answer: 3,
    justification: "« Les riverains pourront accéder à leur domicile sur présentation d'un justificatif »",
    explanation:
      "La déviation par le boulevard nord concerne la circulation générale. Pour les riverains, l'annonce prévoit un accès à leur domicile « sur présentation d'un justificatif ».",
  },
  {
    id: "co26",
    kind: "dialogue",
    title: "Chez le vétérinaire",
    transcript:
      "— Bonjour docteur, mon chien ne mange plus depuis hier et il semble très fatigué. — Bonjour monsieur. Il a quel âge, votre chien ? — Il a six ans. D'habitude, il est plein d'énergie. — Je vais l'examiner… Il a un peu de fièvre, mais rien de grave a priori. Je pense qu'il a mangé quelque chose qui ne lui convenait pas. — Il faut lui donner un médicament ? — Oui, ce traitement pendant cinq jours, matin et soir. Et pendant deux jours, donnez-lui seulement du riz et du poulet bouilli. — Et si ça ne va pas mieux ? — Revenez me voir jeudi, ou appelez-moi avant si son état s'aggrave.",
    question: "Pendant le traitement, que doit manger le chien ?",
    options: [
      "Ses croquettes habituelles, en plus petite quantité",
      "Uniquement du riz et du poulet bouilli pendant deux jours",
      "Rien du tout pendant cinq jours",
      "De la viande rouge et des légumes",
    ],
    answer: 1,
    justification: "« pendant deux jours, donnez-lui seulement du riz et du poulet bouilli »",
    explanation:
      "Les cinq jours correspondent à la durée du traitement, matin et soir. Le régime spécial — riz et poulet bouilli uniquement — dure deux jours.",
  },
  {
    id: "co27",
    kind: "entretien",
    title: "Entretien avec un champion de natation",
    transcript:
      "— Vous venez de remporter le championnat national de natation. Quelle est la première chose que vous avez ressentie ? — Du soulagement, d'abord ! Cela fait deux ans que je m'entraîne deux fois par jour pour cette compétition. — Comment organisez-vous vos journées ? — Je me lève à cinq heures, je nage de six heures à huit heures, puis je travaille comme professeur de sport dans un collège, et je retourne à la piscine le soir. — Quel est votre prochain objectif ? — Les championnats d'Afrique, l'année prochaine. Mais avant, je veux prendre deux semaines de repos complet, c'est essentiel pour récupérer.",
    question: "Que compte faire l'athlète avant son prochain grand objectif ?",
    options: [
      "Prendre deux semaines de repos complet",
      "Changer de club de natation",
      "Arrêter son travail de professeur de sport",
      "S'entraîner trois fois par jour",
    ],
    answer: 0,
    justification: "« je veux prendre deux semaines de repos complet, c'est essentiel pour récupérer »",
    explanation:
      "Son prochain objectif est les championnats d'Afrique l'année prochaine, mais avant cela, il veut prendre deux semaines de repos complet pour récupérer.",
  },
  {
    id: "co28",
    kind: "annonce",
    title: "Inscriptions à l'université",
    transcript:
      "L'université informe les nouveaux étudiants que les inscriptions pour la rentrée auront lieu du premier au quinze septembre, uniquement en ligne, sur le site de l'université. Les étudiants doivent téléverser une copie de leur diplôme, une photo d'identité et leur relevé de notes. Attention : aucune inscription ne sera acceptée après le quinze septembre. Les cours commenceront le premier octobre. Une journée d'accueil est organisée le vingt-cinq septembre pour visiter le campus et rencontrer les enseignants.",
    question: "Comment les étudiants doivent-ils s'inscrire ?",
    options: [
      "En se rendant au secrétariat de l'université",
      "Par courrier, avant le premier octobre",
      "En ligne, sur le site de l'université, entre le 1er et le 15 septembre",
      "Pendant la journée d'accueil du vingt-cinq septembre",
    ],
    answer: 2,
    justification: "« les inscriptions pour la rentrée auront lieu du premier au quinze septembre, uniquement en ligne, sur le site de l'université »",
    explanation:
      "Les inscriptions se font « uniquement en ligne », du 1er au 15 septembre, sans aucune exception après cette date. La journée d'accueil du 25 septembre sert à visiter le campus, pas à s'inscrire.",
  },
  {
    id: "co29",
    kind: "dialogue",
    title: "Un déménagement entre amis",
    transcript:
      "— Alors, tu as trouvé un appartement ? — Oui, enfin ! Un trois-pièces près de la gare. Je déménage samedi prochain. — Tu veux que je vienne t'aider ? — Ce serait super. J'ai déjà fait la plupart des cartons, mais j'ai besoin d'aide pour les meubles lourds, surtout le canapé et l'armoire. — Pas de problème, je viendrai avec mon frère, il a une camionnette. — Génial ! À quelle heure vous pouvez venir ? — Vers neuf heures, ça te va ? — Parfait. Je prévoirai le petit-déjeuner pour tout le monde.",
    question: "Pourquoi l'homme a-t-il surtout besoin d'aide ?",
    options: [
      "Pour faire ses cartons",
      "Pour trouver une camionnette",
      "Pour nettoyer le nouvel appartement",
      "Pour déplacer les meubles lourds",
    ],
    answer: 3,
    justification: "« j'ai besoin d'aide pour les meubles lourds, surtout le canapé et l'armoire »",
    explanation:
      "Les cartons sont déjà presque tous faits, et la camionnette est celle du frère de son amie. Ce qu'il demande, c'est de l'aide pour les meubles lourds : le canapé et l'armoire.",
  },
  {
    id: "co30",
    kind: "reportage",
    title: "Reportage : lire sur écran",
    transcript:
      "Les lecteurs sont de plus en plus nombreux à lire sur écran : selon une enquête récente, un lecteur sur quatre déclare avoir lu un livre numérique au cours de l'année. Les liseuses séduisent par leur légèreté en voyage, mais le livre papier garde ses défenseurs, qui évoquent le plaisir de tourner les pages et l'absence de batterie. Les libraires, eux, constatent que les deux formats se complètent plus qu'ils ne se concurrencent : beaucoup de lecteurs achètent le papier pour la maison et le numérique pour les déplacements.",
    question: "D'après ce reportage, que constatent les libraires ?",
    options: [
      "Le livre numérique est en train de remplacer le livre papier",
      "Les deux formats se complètent plutôt qu'ils ne se concurrencent",
      "Les liseuses se vendent moins bien que l'année dernière",
      "Les lecteurs n'achètent plus de livres papier",
    ],
    answer: 1,
    justification: "« les deux formats se complètent plus qu'ils ne se concurrencent »",
    explanation:
      "Le reportage ne conclut pas au remplacement du papier : les libraires constatent que les deux formats se complètent — le papier pour la maison, le numérique pour les déplacements.",
  },
  {
    id: "co31",
    kind: "message",
    title: "Message d'un hôtel",
    transcript:
      "Bonjour, ici la réception de l'hôtel El Djazaïr. Nous vous confirmons la réservation d'une chambre double pour deux nuits, du vendredi douze au dimanche quatorze. Le petit-déjeuner est servi de six heures trente à dix heures au restaurant du rez-de-chaussée. L'enregistrement se fait à partir de quatorze heures ; si vous arrivez plus tard que vingt-deux heures, merci de nous prévenir. Le parking de l'hôtel est gratuit pour nos clients.",
    question: "Que doit faire le client s'il arrive après vingt-deux heures ?",
    options: [
      "Payer un supplément pour le parking",
      "Attendre le lendemain matin pour s'enregistrer",
      "Prévenir l'hôtel de son arrivée tardive",
      "Présenter sa carte d'étudiant à la réception",
    ],
    answer: 2,
    justification: "« si vous arrivez plus tard que vingt-deux heures, merci de nous prévenir »",
    explanation:
      "L'enregistrement commence à quatorze heures et le parking est gratuit. La seule demande de l'hôtel : être prévenu si l'arrivée a lieu après vingt-deux heures.",
  },
  {
    id: "co32",
    kind: "dialogue",
    title: "Au marché",
    transcript:
      "— Bonjour madame, elles sont à combien, vos oranges ? — Bonjour monsieur, mille deux cents dinars le filet de trois kilos. Elles viennent de la région de Blida, elles sont très douces. — Et vos dattes, là ? — Deux mille dinars le kilo, mais si vous prenez deux kilos, je vous fais un prix : trois mille cinq cents. — D'accord, je prends un filet d'oranges et deux kilos de dattes. — Voilà monsieur. Je vous mets quelques figues en plus, c'est cadeau. — Merci beaucoup, madame, c'est gentil.",
    question: "Combien le client va-t-il payer en tout ?",
    options: [
      "Trois mille deux cents dinars",
      "Cinq mille deux cents dinars",
      "Deux mille dinars",
      "Quatre mille sept cents dinars",
    ],
    answer: 3,
    justification: "« mille deux cents dinars le filet de trois kilos » et « si vous prenez deux kilos, je vous fais un prix : trois mille cinq cents »",
    explanation:
      "Le filet d'oranges coûte 1 200 dinars et les deux kilos de dattes bénéficient d'un prix spécial de 3 500 dinars au lieu de 4 000. Total : 1 200 + 3 500 = 4 700 dinars. Les figues sont offertes.",
  },
  {
    id: "co33",
    kind: "annonce",
    title: "Annonce d'un festival",
    transcript:
      "Le festival de musique de la ville se déroulera du dix-huit au vingt juillet, dans le parc municipal. Au programme : trois scènes, plus de quarante concerts, et un espace spécialement dédié aux enfants l'après-midi. L'entrée est gratuite pour les habitants de la commune sur présentation d'un justificatif de domicile ; pour les autres visiteurs, le pass trois jours coûte trois mille dinars. Les concerts commencent chaque jour à dix-sept heures et se terminent à minuit.",
    question: "Qui peut entrer gratuitement au festival ?",
    options: [
      "Les habitants de la commune, avec un justificatif de domicile",
      "Tous les enfants, sans condition",
      "Les visiteurs qui achètent le pass trois jours",
      "Uniquement les musiciens du festival",
    ],
    answer: 0,
    justification: "« L'entrée est gratuite pour les habitants de la commune sur présentation d'un justificatif de domicile »",
    explanation:
      "Les enfants ont un espace dédié, mais l'annonce ne dit pas que leur entrée est gratuite. La gratuité est réservée aux habitants de la commune, sur présentation d'un justificatif de domicile.",
  },
  {
    id: "co34",
    kind: "entretien",
    title: "Entretien avec un chercheur",
    transcript:
      "— Vous étudiez le climat de la région depuis quinze ans. Quelles évolutions observez-vous ? — Les étés sont devenus plus chauds et plus longs, et les pluies, quand elles arrivent, sont souvent plus intenses mais plus rares. — Quelles sont les conséquences pour l'agriculture ? — Les agriculteurs doivent s'adapter : choisir des cultures qui demandent moins d'eau et mieux stocker l'eau de pluie. Certains ont déjà commencé, avec de bons résultats. — Êtes-vous optimiste pour l'avenir ? — Je suis réaliste : l'adaptation est possible, mais elle demande du temps, des investissements et une vraie coopération entre les régions.",
    question: "Comment les agriculteurs peuvent-ils s'adapter, selon le chercheur ?",
    options: [
      "En cultivant uniquement pendant l'été",
      "En arrêtant l'agriculture dans les régions chaudes",
      "En choisissant des cultures qui demandent moins d'eau et en stockant l'eau de pluie",
      "En attendant que le climat redevienne comme avant",
    ],
    answer: 2,
    justification: "« choisir des cultures qui demandent moins d'eau et mieux stocker l'eau de pluie »",
    explanation:
      "Le chercheur cite deux adaptations précises : des cultures qui demandent moins d'eau, et un meilleur stockage de l'eau de pluie. Certains agriculteurs ont déjà commencé, avec de bons résultats.",
  },
  {
    id: "co35",
    kind: "dialogue",
    title: "Réparation d'un téléphone",
    transcript:
      "— Bonjour, mon téléphone est tombé hier et l'écran est fissuré. Vous pouvez le réparer ? — Bonjour madame. Oui, nous avons l'écran en stock. La réparation prend environ deux heures et coûte huit mille dinars. — Est-ce que je vais perdre mes photos ? — Non, la réparation de l'écran ne touche pas à vos données. Mais je vous conseille quand même de faire une sauvegarde avant de nous laisser l'appareil. — D'accord. Je peux le récupérer quand ? — Revenez à dix-sept heures, il sera prêt. Je vous donne un ticket : gardez-le, il faudra le présenter pour récupérer le téléphone.",
    question: "Que doit garder la cliente pour récupérer son téléphone ?",
    options: [
      "Sa carte d'identité",
      "Une copie de sa facture d'achat",
      "La sauvegarde de ses photos",
      "Le ticket donné par le technicien",
    ],
    answer: 3,
    justification: "« Je vous donne un ticket : gardez-le, il faudra le présenter pour récupérer le téléphone »",
    explanation:
      "La sauvegarde des photos est un conseil de prudence, pas un document à présenter. Pour récupérer l'appareil à dix-sept heures, il faudra présenter le ticket remis par le technicien.",
  },
  {
    id: "co36",
    kind: "reportage",
    title: "Reportage : les retraités bénévoles",
    transcript:
      "De plus en plus de jeunes retraités choisissent de consacrer une partie de leur temps au bénévolat. Aide aux devoirs, visites aux personnes âgées, accueil dans les associations : les activités ne manquent pas. Pour ces bénévoles, l'engagement est d'abord une façon de rester actifs et de garder un lien social après la fin de la vie professionnelle. Les associations, de leur côté, saluent l'expérience et la régularité de ces volontaires, souvent présents plusieurs fois par semaine.",
    question: "Quelle est la motivation principale des retraités bénévoles, d'après ce reportage ?",
    options: [
      "Gagner un complément de revenu",
      "Rester actifs et garder un lien social",
      "Préparer une nouvelle carrière professionnelle",
      "Voyager gratuitement avec les associations",
    ],
    answer: 1,
    justification: "« l'engagement est d'abord une façon de rester actifs et de garder un lien social après la fin de la vie professionnelle »",
    explanation:
      "Le bénévolat n'est pas rémunéré et ne prépare pas une nouvelle carrière : pour ces retraités, c'est « d'abord » une façon de rester actifs et de garder un lien social.",
  },
  {
    id: "co37",
    kind: "annonce",
    title: "Annonce dans une gare : changement",
    transcript:
      "Votre attention s'il vous plaît, annonce importante pour les voyageurs à destination de Constantine. Le train de dix-sept heures quarante-cinq partira exceptionnellement du quai numéro sept, et non du quai numéro deux comme indiqué sur vos billets. De plus, en raison d'un incident technique, ce train ne marquera pas l'arrêt à Sétif. Les voyageurs pour Sétif sont invités à prendre le train suivant, à dix-neuf heures dix. Nous vous prions de nous excuser pour ce changement.",
    question: "Qu'est-ce qui change pour le train de dix-sept heures quarante-cinq ?",
    options: [
      "Il est annulé et remplacé par un bus",
      "Il partira avec vingt minutes de retard",
      "Il part du quai sept et ne s'arrêtera pas à Sétif",
      "Il part du quai deux, comme indiqué sur les billets",
    ],
    answer: 2,
    justification: "« partira exceptionnellement du quai numéro sept, et non du quai numéro deux » et « ce train ne marquera pas l'arrêt à Sétif »",
    explanation:
      "Deux changements sont annoncés : le départ se fait du quai sept au lieu du quai deux, et le train ne marquera pas l'arrêt à Sétif. Les voyageurs pour Sétif doivent prendre le train de dix-neuf heures dix.",
  },
  {
    id: "co38",
    kind: "dialogue",
    title: "Un entretien d'embauche",
    transcript:
      "— Bonjour monsieur, merci d'être venu. Pouvez-vous vous présenter en quelques mots ? — Bonjour madame. Je suis comptable depuis cinq ans dans une entreprise de transport. Je cherche aujourd'hui un poste avec plus de responsabilités. — Pourquoi voulez-vous quitter votre entreprise actuelle ? — J'y ai beaucoup appris, mais il n'y a pas de possibilité d'évolution. Ici, la gestion d'une équipe m'intéresse particulièrement. — Quelles sont vos principales qualités pour ce poste ? — Je suis rigoureux, à l'aise avec les chiffres, et j'ai déjà formé deux jeunes collègues. — Très bien. Nous vous donnerons une réponse avant la fin de la semaine prochaine.",
    question: "Pourquoi le candidat veut-il changer d'entreprise ?",
    options: [
      "Parce qu'il n'y a pas de possibilité d'évolution dans son entreprise actuelle",
      "Parce que son salaire actuel est trop bas",
      "Parce qu'il veut quitter le domaine de la comptabilité",
      "Parce que son entreprise déménage dans une autre ville",
    ],
    answer: 0,
    justification: "« J'y ai beaucoup appris, mais il n'y a pas de possibilité d'évolution »",
    explanation:
      "Le candidat ne critique ni son salaire ni son métier — il est comptable et cherche plus de responsabilités. Ce qui lui manque dans son entreprise actuelle, ce sont les possibilités d'évolution.",
  },
  {
    id: "co39",
    kind: "reportage",
    title: "Reportage : apprendre une langue adulte",
    transcript:
      "Apprendre une langue étrangère à l'âge adulte : mission impossible ? Les spécialistes sont formels : non, mais la méthode compte plus que l'âge. Les adultes apprennent différemment des enfants : ils comprennent plus vite les règles, mais ils ont souvent peur de faire des erreurs à l'oral. Les chercheurs recommandent une pratique régulière, même courte — vingt minutes par jour valent mieux que trois heures une fois par semaine — et surtout, de parler dès le début, sans attendre de tout maîtriser. C'est l'usage, plus que la perfection, qui fait progresser.",
    question: "Que recommandent les chercheurs pour apprendre une langue à l'âge adulte ?",
    options: [
      "Attendre de maîtriser la grammaire avant de commencer à parler",
      "Apprendre uniquement avec des livres de grammaire",
      "Faire trois heures de cours une fois par semaine",
      "Pratiquer régulièrement, même peu de temps, et parler dès le début",
    ],
    answer: 3,
    justification: "« de parler dès le début, sans attendre de tout maîtriser »",
    explanation:
      "Les chercheurs recommandent l'inverse de l'attente : une pratique régulière, même courte — vingt minutes par jour valent mieux que trois heures hebdomadaires — et parler dès le début, sans attendre de tout maîtriser.",
  },
];

export const READING_ITEMS: ObjectiveItem[] = [
  {
    id: "ce1",
    kind: "texte",
    title: "Petite annonce",
    text: "À louer : appartement de deux pièces au centre-ville, au troisième étage avec ascenseur. Cuisine équipée, salle de bains rénovée, balcon exposé au sud. Loyer : 55 000 DA par mois, charges comprises. Disponible à partir du 1er du mois prochain. Animaux non acceptés. Pour visiter, téléphoner après 18 h.",
    question: "Quelle information est donnée dans cette annonce ?",
    options: [
      "L'appartement se trouve au rez-de-chaussée",
      "Le loyer ne comprend pas les charges",
      "On peut visiter l'appartement après 18 h",
      "Les animaux sont acceptés",
    ],
    answer: 2,
    justification: "« Pour visiter, téléphoner après 18 h »",
    explanation:
      "L'appartement est au troisième étage, les charges sont comprises et les animaux sont refusés. Seules les visites après 18 h correspondent au texte.",
  },
  {
    id: "ce2",
    kind: "texte",
    title: "Message d'un collègue",
    text: "Salut Nadia,\nJe te confirme que la réunion de demain est déplacée à 14 h 30, dans la salle B. Le directeur veut qu'on présente les chiffres du trimestre, donc pense à apporter ton dossier bleu. Je m'occupe du projecteur et des photocopies.\nÀ demain,\nYacine",
    question: "Qu'est-ce que Nadia doit apporter à la réunion ?",
    options: [
      "Le projecteur",
      "Les photocopies",
      "Son dossier bleu",
      "Les chiffres du trimestre en version imprimée",
    ],
    answer: 2,
    justification: "« pense à apporter ton dossier bleu »",
    explanation:
      "Yacine prend en charge le projecteur et les photocopies ; il demande seulement à Nadia d'apporter son dossier bleu, qui contient les chiffres à présenter.",
  },
  {
    id: "ce3",
    kind: "texte",
    title: "Règlement d'une piscine municipale",
    text: "Piscine municipale — extrait du règlement intérieur. L'accès au bassin est réservé aux personnes munies d'un bonnet de bain. Les enfants de moins de huit ans doivent être accompagnés d'un adulte. Il est interdit de courir autour du bassin et de plonger dans le petit bassin. Les douches sont obligatoires avant l'entrée dans l'eau. La direction décline toute responsabilité en cas de perte ou de vol d'objets personnels.",
    question: "Selon ce règlement, qu'est-il obligatoire de faire avant d'entrer dans l'eau ?",
    options: [
      "Présenter une pièce d'identité",
      "Prendre une douche",
      "Savoir plonger",
      "Être accompagné d'un adulte",
    ],
    answer: 1,
    justification: "« Les douches sont obligatoires avant l'entrée dans l'eau »",
    explanation:
      "Le bonnet est exigé pour l'accès au bassin, l'accompagnement ne concerne que les enfants de moins de huit ans, et plonger est même interdit dans le petit bassin. La douche, elle, est explicitement « obligatoire ».",
  },
  {
    id: "ce4",
    kind: "texte",
    title: "Courriel d'une association",
    text: "Madame, Monsieur,\nNotre association organise une collecte de vêtements chauds au profit des familles démunies, du 5 au 20 décembre. Vous pouvez déposer vos dons à la mairie, du dimanche au jeudi, de 9 h à 16 h. Nous acceptons les manteaux, les couvertures et les chaussures en bon état. En revanche, pour des raisons d'hygiène, nous ne pouvons pas accepter les vêtements d'été ni le linge de maison usagé.\nLa présidente de l'association",
    question: "Qu'est-ce que l'association refuse de recevoir ?",
    options: [
      "Les manteaux en bon état",
      "Les couvertures",
      "Les vêtements d'été",
      "Les chaussures en bon état",
    ],
    answer: 2,
    justification: "« nous ne pouvons pas accepter les vêtements d'été ni le linge de maison usagé »",
    explanation:
      "L'association collecte des vêtements chauds : manteaux, couvertures et chaussures sont acceptés. Les vêtements d'été sont refusés, pour des raisons d'hygiène.",
  },
  {
    id: "ce5",
    kind: "texte",
    title: "Offre d'emploi",
    text: "Entreprise de transport recherche un ou une comptable pour son agence d'Alger. Le candidat ou la candidate devra justifier d'un diplôme en comptabilité et d'une expérience de trois ans minimum dans un poste similaire. La maîtrise de l'arabe et du français est exigée ; l'anglais serait un atout. Poste à temps plein, du dimanche au jeudi. Merci d'envoyer votre candidature avant le 30 du mois.",
    question: "Quelle condition est indispensable pour ce poste ?",
    options: [
      "Parler couramment l'anglais",
      "Habiter à Alger",
      "Avoir trois ans d'expérience dans un poste similaire",
      "Accepter de travailler le vendredi",
    ],
    answer: 2,
    justification: "« d'une expérience de trois ans minimum dans un poste similaire »",
    explanation:
      "L'anglais « serait un atout » : c'est un plus, pas une exigence. Le poste est bien à Alger, mais le texte n'exige pas d'y habiter. L'expérience de trois ans minimum est, elle, exigée.",
  },
  {
    id: "ce6",
    kind: "texte",
    title: "Article : les marchés de quartier",
    text: "Dans de nombreuses villes, les marchés de quartier connaissent un regain d'intérêt. Les habitants y retrouvent des produits frais, souvent moins chers qu'en grande surface, mais surtout un lieu d'échange et de convivialité. Les commerçants, de leur côté, apprécient le contact direct avec leurs clients. Certains marchés souffrent pourtant de problèmes d'organisation : stationnement difficile, déchets mal gérés. Plusieurs municipalités ont donc décidé d'investir dans la rénovation de ces espaces, sans pour autant changer leur esprit populaire.",
    question: "Quel est l'avantage principal des marchés, selon les habitants cités dans l'article ?",
    options: [
      "Le stationnement facile",
      "Le contact et la convivialité du lieu",
      "La rénovation des espaces par les municipalités",
      "La gestion moderne des déchets",
    ],
    answer: 1,
    justification: "« mais surtout un lieu d'échange et de convivialité »",
    explanation:
      "Les produits frais et moins chers sont mentionnés, mais le « surtout » marque l'avantage principal : l'échange et la convivialité. Le stationnement et les déchets sont au contraire cités comme des problèmes.",
  },
  {
    id: "ce7",
    kind: "texte",
    title: "Texte d'opinion : la lecture chez les jeunes",
    text: "On répète souvent que les jeunes ne lisent plus. C'est faux : ils lisent autrement. Leurs écrans regorgent de textes — articles, messages, récits publiés en ligne — qu'ils consultent plusieurs heures par jour. Le vrai problème n'est donc pas la disparition de la lecture, mais sa transformation : des lectures courtes, fragmentées, qui laissent peu de place à la concentration longue qu'exige un roman. Plutôt que de déplorer cette évolution, l'école devrait apprendre aux élèves à passer d'un format à l'autre, et à retrouver le plaisir des textes longs.",
    question: "Quelle est la position de l'auteur de ce texte ?",
    options: [
      "Les jeunes ont complètement abandonné la lecture",
      "Il faut interdire les écrans aux élèves",
      "La lecture s'est transformée, et l'école doit s'adapter à cette réalité",
      "Les romans ne présentent plus aucun intérêt",
    ],
    answer: 2,
    justification: "« Plutôt que de déplorer cette évolution, l'école devrait apprendre aux élèves à passer d'un format à l'autre »",
    explanation:
      "L'auteur conteste dès la première phrase l'idée que les jeunes ne lisent plus (« C'est faux ») et conclut que l'école doit s'adapter à la transformation des pratiques de lecture.",
  },
  {
    id: "ce8",
    kind: "texte",
    title: "Article : le recyclage en entreprise",
    text: "De plus en plus d'entreprises mettent en place des programmes de recyclage, mais toutes ne le font pas pour les mêmes raisons. Pour certaines, il s'agit d'abord de réduire les coûts : trier les déchets permet de diminuer les factures de collecte. Pour d'autres, l'enjeu est l'image : afficher une politique environnementale devient un argument commercial. Reste que, selon les spécialistes, ces programmes ne produisent des effets durables que lorsqu'ils impliquent réellement les salariés, par la formation et par des objectifs mesurables. Sans cette implication, le recyclage reste un affichage sans lendemain.",
    question: "D'après les spécialistes, à quelle condition le recyclage en entreprise est-il durable ?",
    options: [
      "Si les factures de collecte diminuent",
      "Si l'entreprise communique sur son image",
      "Si les salariés sont réellement impliqués",
      "Si les objectifs sont affichés dans les bureaux",
    ],
    answer: 2,
    justification: "« ces programmes ne produisent des effets durables que lorsqu'ils impliquent réellement les salariés »",
    explanation:
      "Réduction des coûts et image sont les motivations des entreprises, pas la condition de durabilité. Les spécialistes sont clairs : pas d'effets durables sans l'implication réelle des salariés.",
  },
  {
    id: "ce9",
    kind: "texte",
    title: "Affiche d'une gare routière",
    text: "Gare routière — Départs quotidiens pour Oran : 6 h 30, 9 h 00, 13 h 15, 17 h 45. Départs pour Constantine : 7 h 00, 11 h 30, 16 h 00. Les billets s'achètent au guichet ou en ligne, jusqu'à 30 minutes avant le départ. Les voyageurs sont priés de se présenter 20 minutes avant le départ, munis d'une pièce d'identité. Les bagages de plus de 20 kg sont soumis à un supplément de 500 DA.",
    question: "Que doivent faire les voyageurs avant le départ ?",
    options: [
      "Acheter leur billet au moins un jour à l'avance",
      "Se présenter 20 minutes avant le départ avec une pièce d'identité",
      "Payer un supplément pour tous leurs bagages",
      "Réserver leur billet uniquement en ligne",
    ],
    answer: 1,
    justification: "« Les voyageurs sont priés de se présenter 20 minutes avant le départ, munis d'une pièce d'identité »",
    explanation:
      "Les billets peuvent s'acheter jusqu'à 30 minutes avant le départ, au guichet ou en ligne. Le supplément ne concerne que les bagages de plus de 20 kg. L'obligation pour tous : se présenter 20 minutes avant, avec une pièce d'identité.",
  },
  {
    id: "ce10",
    kind: "texte",
    title: "Courriel de l'université",
    text: "Objet : modification de l'emploi du temps\nMadame, Monsieur,\nNous vous informons que le cours de méthodologie du mardi matin est déplacé au mercredi à 10 h, en salle 204, à partir de la semaine prochaine. Ce changement est définitif pour le reste du semestre. Le cours de statistiques du mercredi après-midi, lui, reste inchangé. Pour toute question, contactez le secrétariat de la faculté, ouvert du dimanche au jeudi.\nLa direction des études",
    question: "Qu'est-ce qui change dans l'emploi du temps ?",
    options: [
      "Le cours de statistiques est déplacé au mercredi",
      "Tous les cours auront lieu en salle 204",
      "Le cours de méthodologie passe du mardi au mercredi à 10 h",
      "Le semestre est prolongé d'une semaine",
    ],
    answer: 2,
    justification: "« le cours de méthodologie du mardi matin est déplacé au mercredi à 10 h, en salle 204 »",
    explanation:
      "Un seul cours change : la méthodologie, déplacée du mardi matin au mercredi à 10 h en salle 204. Les statistiques du mercredi après-midi « restent inchangées ».",
  },
  {
    id: "ce11",
    kind: "texte",
    title: "Article : des abeilles en ville",
    text: "Installer des ruches sur les toits des villes : l'idée peut surprendre, mais elle séduit de plus en plus de municipalités. Contrairement à ce qu'on pourrait croire, les abeilles trouvent en ville une nourriture variée, grâce aux jardins et aux balcons fleuris, et elles y sont moins exposées aux pesticides qu'à la campagne. Le miel produit est ensuite vendu au profit d'associations locales. Reste une condition : les ruches doivent être installées loin des passages fréquents, et leur entretien confié à des apiculteurs formés.",
    question: "Pourquoi les abeilles se portent-elles bien en ville, selon cet article ?",
    options: [
      "Parce qu'il n'y a pas d'autres insectes en ville",
      "Parce que les toits sont plus chauds qu'à la campagne",
      "Parce que les apiculteurs y habitent",
      "Parce qu'elles y trouvent une nourriture variée et moins de pesticides",
    ],
    answer: 3,
    justification: "« les abeilles trouvent en ville une nourriture variée, grâce aux jardins et aux balcons fleuris, et elles y sont moins exposées aux pesticides qu'à la campagne »",
    explanation:
      "L'article va contre l'idée reçue : en ville, les abeilles trouvent une nourriture variée grâce aux jardins et balcons fleuris, et elles sont moins exposées aux pesticides qu'à la campagne.",
  },
  {
    id: "ce12",
    kind: "texte",
    title: "Mode d'emploi : machine à laver",
    text: "Machine à laver — consignes d'utilisation. Triez le linge par couleur et par matière avant de lancer un programme. Ne remplissez jamais le tambour au-delà des deux tiers de sa capacité. Pour le linge délicat, choisissez le programme à 30 degrés et désactivez l'essorage. Après chaque lavage, laissez la porte ouverte pendant une heure pour éviter les mauvaises odeurs. En cas de fuite, fermez immédiatement le robinet d'arrivée d'eau et contactez le service après-vente.",
    question: "Que faut-il faire après chaque lavage ?",
    options: [
      "Laisser la porte ouverte pendant une heure",
      "Fermer le robinet d'arrivée d'eau",
      "Lancer un programme à 30 degrés",
      "Remplir le tambour aux deux tiers",
    ],
    answer: 0,
    justification: "« Après chaque lavage, laissez la porte ouverte pendant une heure pour éviter les mauvaises odeurs »",
    explanation:
      "Fermer le robinet ne se fait qu'en cas de fuite, et le programme à 30 degrés concerne le linge délicat. Après chaque lavage, la consigne est de laisser la porte ouverte une heure, contre les mauvaises odeurs.",
  },
  {
    id: "ce13",
    kind: "texte",
    title: "Offre d'emploi : infirmier",
    text: "La clinique El Amel recrute un infirmier ou une infirmière pour son service de nuit. Diplôme d'État exigé et première expérience souhaitée, mais les jeunes diplômés motivés peuvent postuler. Le poste comprend trois nuits de travail par semaine, de 20 h à 6 h, avec deux week-ends de repos par mois. Salaire selon expérience, repas de nuit pris en charge. Candidatures à adresser à la direction des ressources humaines avant le 15 du mois.",
    question: "Qui peut postuler pour ce poste ?",
    options: [
      "Uniquement les infirmiers ayant dix ans d'expérience",
      "Les jeunes diplômés motivés, même sans expérience",
      "Seulement les personnes disponibles en journée",
      "Uniquement les candidats qui habitent près de la clinique",
    ],
    answer: 1,
    justification: "« les jeunes diplômés motivés peuvent postuler »",
    explanation:
      "L'expérience est « souhaitée », pas exigée : l'annonce précise que les jeunes diplômés motivés peuvent postuler. C'est un poste de nuit, trois nuits par semaine.",
  },
  {
    id: "ce14",
    kind: "texte",
    title: "Texte d'opinion : les réseaux sociaux",
    text: "Faut-il se méfier des réseaux sociaux ? Ils ont certes transformé notre façon de communiquer, et permis à chacun de s'exprimer. Mais leur modèle repose sur une mécanique dangereuse : retenir notre attention le plus longtemps possible. Résultat, nous consultons nos écrans des dizaines de fois par jour, souvent sans même nous en rendre compte. Je ne propose pas de les abandonner, mais de reprendre le contrôle : désactiver les notifications inutiles, fixer des horaires de consultation, et garder de vrais moments sans écran. La technologie doit rester un outil, pas devenir un maître.",
    question: "Quelle est la proposition principale de l'auteur ?",
    options: [
      "Abandonner complètement les réseaux sociaux",
      "Interdire les réseaux sociaux aux adultes",
      "Reprendre le contrôle de leur usage par des règles simples",
      "Remplacer les réseaux sociaux par la lecture de journaux",
    ],
    answer: 2,
    justification: "« Je ne propose pas de les abandonner, mais de reprendre le contrôle »",
    explanation:
      "L'auteur le dit explicitement : il ne propose pas d'abandonner les réseaux sociaux, mais de reprendre le contrôle — notifications désactivées, horaires fixés, moments sans écran.",
  },
  {
    id: "ce15",
    kind: "texte",
    title: "Lettre de réclamation",
    text: "Madame la Directrice,\nJe vous écris au sujet de la commande n° 4521, passée le 3 novembre sur votre site. Le colis, reçu le 20 novembre, contenait une lampe dont l'abat-jour était cassé. Je vous ai déjà contactée par téléphone le 21 novembre, sans obtenir de réponse satisfaisante. Conformément à vos conditions de vente, je vous demande l'échange de cet article défectueux ou, à défaut, son remboursement sous quinze jours. Vous trouverez ci-joint la facture et une photographie du produit endommagé.\nVeuillez agréer, Madame la Directrice, l'expression de mes salutations distinguées.",
    question: "Que demande l'auteur de cette lettre ?",
    options: [
      "Un dédommagement pour le retard de livraison",
      "L'annulation de toutes ses commandes",
      "Un rendez-vous avec la directrice",
      "L'échange de l'article cassé ou son remboursement",
    ],
    answer: 3,
    justification: "« je vous demande l'échange de cet article défectueux ou, à défaut, son remboursement sous quinze jours »",
    explanation:
      "Le problème n'est pas un retard mais un article cassé : une lampe à l'abat-jour endommagé. La demande est l'échange de l'article ou, à défaut, son remboursement sous quinze jours.",
  },
  {
    id: "ce16",
    kind: "texte",
    title: "Article : le sport à l'école",
    text: "Le sport à l'école ne sert pas seulement à se dépenser. Plusieurs études montrent que les élèves qui pratiquent une activité physique régulière obtiennent de meilleurs résultats en classe, notamment en concentration et en mémoire. Le sport développe aussi des compétences sociales : respecter des règles, travailler en équipe, gérer un échec. Pourtant, dans de nombreux établissements, les heures de sport sont les premières supprimées quand l'emploi du temps se complique. Les spécialistes de l'éducation demandent au contraire de les protéger, voire de les augmenter au collège.",
    question: "D'après cet article, quel effet le sport a-t-il sur les élèves ?",
    options: [
      "Il améliore leur concentration et leur mémoire",
      "Il les fatigue et nuit à leurs résultats scolaires",
      "Il remplace progressivement les cours théoriques",
      "Il sert uniquement à se dépenser",
    ],
    answer: 0,
    justification: "« les élèves qui pratiquent une activité physique régulière obtiennent de meilleurs résultats en classe, notamment en concentration et en mémoire »",
    explanation:
      "L'article commence par dépasser l'idée que le sport « sert seulement à se dépenser » : les études citées montrent de meilleurs résultats en classe, notamment en concentration et en mémoire.",
  },
  {
    id: "ce17",
    kind: "texte",
    title: "Règlement d'une salle de sport",
    text: "Salle de sport « Forme et Santé » — règlement intérieur (extrait). Les adhérents doivent présenter leur carte à chaque entrée. Une tenue de sport propre et des chaussures réservées à l'intérieur sont obligatoires. Il est interdit de réserver un appareil en posant sa serviette dessus. Les cours collectifs sont limités à vingt participants : l'inscription se fait à l'accueil, au plus tôt la veille du cours. Tout comportement dangereux entraîne l'exclusion immédiate, sans remboursement.",
    question: "Comment s'inscrit-on à un cours collectif ?",
    options: [
      "Par téléphone, une semaine à l'avance",
      "À l'accueil, au plus tôt la veille du cours",
      "Directement auprès du professeur du cours",
      "Sur le site internet de la salle",
    ],
    answer: 1,
    justification: "« l'inscription se fait à l'accueil, au plus tôt la veille du cours »",
    explanation:
      "Les cours collectifs sont limités à vingt participants et l'inscription se fait à l'accueil, « au plus tôt la veille du cours » — ni une semaine à l'avance, ni en ligne.",
  },
  {
    id: "ce18",
    kind: "texte",
    title: "Programme d'un festival du livre",
    text: "Festival du livre et de la lecture — programme du samedi. 10 h : ouverture et rencontre avec les éditeurs de la région. 11 h 30 : atelier d'écriture pour adolescents (sur inscription, places limitées). 14 h : table ronde « Le roman algérien aujourd'hui », avec trois écrivains invités. 16 h : séance de dédicaces. 17 h 30 : lecture publique de poésie dans le jardin. L'entrée au festival est libre et gratuite ; seuls les ateliers demandent une inscription préalable.",
    question: "Quelle activité nécessite une inscription ?",
    options: [
      "La table ronde de 14 h",
      "La séance de dédicaces",
      "L'atelier d'écriture pour adolescents",
      "La lecture publique de poésie",
    ],
    answer: 2,
    justification: "« atelier d'écriture pour adolescents (sur inscription, places limitées) »",
    explanation:
      "L'entrée du festival est libre et gratuite ; le programme le confirme en conclusion : « seuls les ateliers demandent une inscription préalable ». Il s'agit ici de l'atelier d'écriture pour adolescents.",
  },
  {
    id: "ce19",
    kind: "texte",
    title: "Article : à quoi sert le sommeil ?",
    text: "Dormir n'est pas une perte de temps : c'est pendant le sommeil que le cerveau trie les informations de la journée et consolide la mémoire. Les chercheurs ont ainsi montré que des étudiants qui dorment suffisamment après avoir révisé réussissent mieux leurs examens que ceux qui révisent toute la nuit. Le manque de sommeil, lui, diminue l'attention dès le lendemain et, à long terme, augmente les risques de maladies. Les spécialistes recommandent donc sept à neuf heures de sommeil par nuit pour un adulte, avec des horaires réguliers.",
    question: "Selon les chercheurs cités, que se passe-t-il pendant le sommeil ?",
    options: [
      "Le cerveau cesse complètement son activité",
      "La mémoire s'efface progressivement",
      "Le corps produit moins d'énergie",
      "Le cerveau trie les informations et consolide la mémoire",
    ],
    answer: 3,
    justification: "« c'est pendant le sommeil que le cerveau trie les informations de la journée et consolide la mémoire »",
    explanation:
      "Dormir n'est pas une perte de temps : pendant le sommeil, le cerveau trie les informations de la journée et consolide la mémoire — d'où de meilleurs résultats aux examens après une vraie nuit de sommeil.",
  },
  {
    id: "ce20",
    kind: "texte",
    title: "Courriel d'une agence immobilière",
    text: "Bonjour Monsieur Haddad,\nSuite à votre visite de samedi, je vous confirme que l'appartement de la rue des Frères reste disponible. Le propriétaire accepte votre proposition de 62 000 DA par mois, à condition que le bail soit signé avant la fin du mois et que le premier trimestre soit payé d'avance. Les frais d'agence s'élèvent à un mois de loyer. Si ces conditions vous conviennent, je vous propose un rendez-vous jeudi à 10 h dans nos bureaux pour signer le bail.\nCordialement,\nAgence Horizon Immobilier",
    question: "Quelle condition le propriétaire pose-t-il ?",
    options: [
      "Que le bail soit signé avant la fin du mois et le premier trimestre payé d'avance",
      "Que l'appartement soit libéré avant la fin du mois",
      "Que le loyer soit augmenté à 65 000 DA",
      "Que les frais d'agence soient payés par le propriétaire",
    ],
    answer: 0,
    justification: "« à condition que le bail soit signé avant la fin du mois et que le premier trimestre soit payé d'avance »",
    explanation:
      "Le propriétaire accepte les 62 000 DA proposés, mais à deux conditions : la signature du bail avant la fin du mois et le paiement du premier trimestre d'avance.",
  },
  {
    id: "ce21",
    kind: "texte",
    title: "Texte d'opinion : le travail le dimanche",
    text: "Le travail le dimanche fait débat. Ses partisans rappellent qu'il permet aux étudiants de financer leurs études et aux consommateurs de faire leurs courses quand ils ont le temps. Ses opposants soulignent qu'un jour de repos commun est précieux pour la vie de famille et la vie sociale, et que les salariés concernés sont rarement volontaires. Pour ma part, je défends une solution intermédiaire : autoriser l'ouverture le dimanche matin seulement, avec une rémunération double et un volontariat réel, garanti par écrit.",
    question: "Quelle solution l'auteur défend-il ?",
    options: [
      "L'ouverture totale des magasins le dimanche",
      "L'interdiction complète du travail le dimanche",
      "L'ouverture le dimanche matin, avec salaire double et volontariat garanti",
      "Le travail le dimanche réservé aux étudiants",
    ],
    answer: 2,
    justification: "« autoriser l'ouverture le dimanche matin seulement, avec une rémunération double et un volontariat réel, garanti par écrit »",
    explanation:
      "Après avoir présenté les deux camps, l'auteur défend « une solution intermédiaire » : ouverture le dimanche matin seulement, rémunération double et volontariat réel garanti par écrit.",
  },
  {
    id: "ce22",
    kind: "texte",
    title: "Article : le vélo en ville",
    text: "Le vélo gagne du terrain dans les grandes villes. Pour encourager sa pratique, plusieurs municipalités ont aménagé des pistes cyclables et installé des stations de vélos en libre-service. Les résultats sont là : dans les quartiers équipés, les déplacements à vélo ont doublé en cinq ans. Mais les cyclistes réclament encore davantage de sécurité, notamment aux carrefours, et des parkings à vélos près des gares. La voiture reste dominante pour les longs trajets ; le vélo, lui, s'impose pour les distances de moins de cinq kilomètres.",
    question: "Pour quels trajets le vélo s'impose-t-il, selon l'article ?",
    options: [
      "Les longs trajets entre les villes",
      "Les trajets de moins de cinq kilomètres",
      "Tous les trajets, sans exception",
      "Uniquement les trajets vers les gares",
    ],
    answer: 1,
    justification: "« le vélo, lui, s'impose pour les distances de moins de cinq kilomètres »",
    explanation:
      "La conclusion oppose les deux modes : la voiture reste dominante pour les longs trajets, tandis que le vélo s'impose pour les distances de moins de cinq kilomètres.",
  },
  {
    id: "ce23",
    kind: "texte",
    title: "Consignes de sécurité : détartrant",
    text: "Détartrant multi-usage — consignes de sécurité. Tenir hors de portée des enfants. Ne jamais mélanger ce produit avec de l'eau de Javel : le mélange dégage un gaz dangereux. Utiliser dans un local aéré et porter des gants de protection. En cas de contact avec les yeux, rincer abondamment à l'eau claire pendant dix minutes et consulter un médecin si l'irritation persiste. Conserver le produit dans son emballage d'origine, à l'abri de la chaleur.",
    question: "Que ne faut-il jamais faire avec ce produit ?",
    options: [
      "Le conserver à l'abri de la chaleur",
      "L'utiliser en portant des gants",
      "Le rincer à l'eau claire en cas de contact",
      "Le mélanger avec de l'eau de Javel",
    ],
    answer: 3,
    justification: "« Ne jamais mélanger ce produit avec de l'eau de Javel : le mélange dégage un gaz dangereux »",
    explanation:
      "Toutes les autres propositions sont des consignes à suivre. L'interdiction absolue — « ne jamais » — concerne le mélange avec l'eau de Javel, qui dégage un gaz dangereux.",
  },
  {
    id: "ce24",
    kind: "texte",
    title: "Lettre de motivation : un stage",
    text: "Madame, Monsieur,\nActuellement étudiante en dernière année de traduction, je souhaite effectuer un stage de trois mois au sein de votre maison d'édition. Votre catalogue, qui fait une large place aux littératures du monde, correspond exactement au domaine dans lequel je veux me spécialiser. Je maîtrise l'arabe, le français et l'anglais, et j'ai déjà traduit plusieurs nouvelles dans le cadre de mes études. Disponible dès le mois de juin, je serais honorée de vous rencontrer pour vous présenter ma motivation.",
    question: "Pourquoi la candidate choisit-elle cette maison d'édition ?",
    options: [
      "Parce que son catalogue correspond au domaine où elle veut se spécialiser",
      "Parce qu'elle est proche de son université",
      "Parce qu'elle y connaît déjà des employés",
      "Parce que le stage y est rémunéré",
    ],
    answer: 0,
    justification: "« Votre catalogue, qui fait une large place aux littératures du monde, correspond exactement au domaine dans lequel je veux me spécialiser »",
    explanation:
      "La candidate motive son choix par le catalogue de la maison, tourné vers les littératures du monde — exactement le domaine où elle veut se spécialiser. Ni la proximité, ni la rémunération ne sont mentionnées.",
  },
  {
    id: "ce25",
    kind: "texte",
    title: "Article : les langues en Algérie",
    text: "L'Algérie est un pays de plusieurs langues. À côté de l'arabe et du tamazight, langues officielles, le français occupe une place particulière dans l'administration, l'enseignement supérieur et les médias. Cette diversité est souvent présentée comme une difficulté ; elle peut aussi être une richesse. Les jeunes Algériens qui maîtrisent plusieurs langues disposent d'un atout réel pour leurs études et leur carrière, à condition que l'école valorise ce plurilinguisme au lieu de le traiter comme un obstacle.",
    question: "Comment l'auteur présente-t-il la diversité des langues en Algérie ?",
    options: [
      "Comme un obstacle qu'il faudrait supprimer",
      "Comme un problème limité à l'administration",
      "Comme une richesse et un atout, si l'école la valorise",
      "Comme une réalité appelée à disparaître",
    ],
    answer: 2,
    justification: "« elle peut aussi être une richesse »",
    explanation:
      "L'auteur retourne l'idée reçue : cette diversité, « souvent présentée comme une difficulté », peut être une richesse et un atout réel — à condition que l'école valorise le plurilinguisme.",
  },
  {
    id: "ce26",
    kind: "texte",
    title: "Annonce : cours de cuisine",
    text: "Atelier « Saveurs du terroir » — cours de cuisine traditionnelle. Chaque samedi, de 10 h à 13 h, apprenez à préparer les plats de nos grands-mères : chorba, rechta, makroud… Les ingrédients et le matériel sont fournis ; vous repartez avec vos préparations et les recettes écrites. Groupe limité à huit personnes. Tarif : 3 500 DA la séance, ou 12 000 DA les quatre séances. Inscription obligatoire par téléphone, au plus tard le jeudi précédent.",
    question: "Que comprend le tarif du cours ?",
    options: [
      "Uniquement les recettes écrites",
      "Le transport jusqu'à l'atelier",
      "Un repas au restaurant après le cours",
      "Les ingrédients et le matériel fournis, et les préparations à emporter",
    ],
    answer: 3,
    justification: "« Les ingrédients et le matériel sont fournis ; vous repartez avec vos préparations et les recettes écrites »",
    explanation:
      "Le tarif couvre la séance avec ingrédients et matériel fournis, et l'on repart avec ses préparations et les recettes écrites. Aucun transport ni repas au restaurant n'est prévu.",
  },
  {
    id: "ce27",
    kind: "texte",
    title: "Texte argumentatif : les devoirs à la maison",
    text: "Faut-il supprimer les devoirs à la maison ? Les enseignants qui les défendent y voient un moyen de consolider les apprentissages et d'apprendre l'autonomie. Leurs détracteurs répondent que les devoirs creusent les inégalités : tous les enfants ne disposent pas d'un endroit calme pour travailler, ni de parents capables de les aider. Une piste fait peu à peu son chemin : déplacer les devoirs dans le temps scolaire, en fin de journée, avec l'aide d'enseignants présents. Ainsi, chacun travaillerait dans les mêmes conditions.",
    question: "Quelle solution est proposée dans ce texte ?",
    options: [
      "Supprimer définitivement tous les devoirs",
      "Faire les devoirs à l'école, en fin de journée, avec l'aide d'enseignants",
      "Demander aux parents de faire les devoirs avec leurs enfants",
      "Donner davantage de devoirs le week-end",
    ],
    answer: 1,
    justification: "« déplacer les devoirs dans le temps scolaire, en fin de journée, avec l'aide d'enseignants présents »",
    explanation:
      "Le texte présente les deux positions, puis « une piste » : déplacer les devoirs dans le temps scolaire, en fin de journée, avec des enseignants présents — pour que chacun travaille dans les mêmes conditions.",
  },
  {
    id: "ce28",
    kind: "texte",
    title: "Article : le tourisme durable",
    text: "Le tourisme durable cherche à limiter les effets négatifs des voyages sur l'environnement et sur les populations locales. Concrètement, cela signifie privilégier les hébergements tenus par des habitants, consommer des produits locaux et respecter les sites visités. Ce type de tourisme se développe lentement, car il coûte parfois plus cher et demande plus d'organisation. Mais il répond à une attente croissante des voyageurs, qui veulent donner du sens à leurs déplacements plutôt que de simplement consommer des paysages.",
    question: "Pourquoi le tourisme durable se développe-t-il lentement ?",
    options: [
      "Parce qu'il peut coûter plus cher et demande plus d'organisation",
      "Parce que les voyageurs ne s'y intéressent pas du tout",
      "Parce que les habitants refusent d'héberger des voyageurs",
      "Parce qu'il est interdit dans plusieurs pays",
    ],
    answer: 0,
    justification: "« car il coûte parfois plus cher et demande plus d'organisation »",
    explanation:
      "L'intérêt des voyageurs existe et grandit même. La lenteur du développement s'explique par le coût parfois plus élevé et l'organisation plus importante que ce tourisme demande.",
  },
  {
    id: "ce29",
    kind: "texte",
    title: "Avis d'une cliente d'hôtel",
    text: "Avis de Selma, séjour en octobre : « Hôtel très propre, personnel accueillant, et petit-déjeuner copieux. La chambre donnait sur la cour, donc très calme. Deux bémols : le wifi était lent le soir, et le parking est vite complet le week-end — mieux vaut arriver tôt. Je recommande pour un séjour en famille, mais les personnes qui travaillent en ligne chercheront peut-être un débit plus rapide. » Note : 4 sur 5.",
    question: "À qui Selma déconseille-t-elle relativement cet hôtel ?",
    options: [
      "Aux familles avec enfants",
      "Aux personnes qui aiment les chambres calmes",
      "Aux personnes qui ont besoin d'un bon wifi pour travailler en ligne",
      "Aux clients qui voyagent sans voiture",
    ],
    answer: 2,
    justification: "« les personnes qui travaillent en ligne chercheront peut-être un débit plus rapide »",
    explanation:
      "Selma recommande l'hôtel aux familles, mais signale que le wifi est lent le soir : les personnes qui travaillent en ligne « chercheront peut-être un débit plus rapide » ailleurs.",
  },
  {
    id: "ce30",
    kind: "texte",
    title: "Article : les métiers de l'artisanat",
    text: "Poterie, tissage, dinanderie : les métiers de l'artisanat attirent une nouvelle génération. Fatigués des emplois de bureau, certains jeunes choisissent d'apprendre un savoir-faire manuel et de créer leur propre atelier. Le chemin n'est pas facile : la formation dure plusieurs années et les débuts sont financièrement incertains. Mais ceux qui réussissent parlent d'une satisfaction rare : fabriquer de leurs mains des objets utiles et beaux, et transmettre à leur tour un métier parfois menacé de disparition.",
    question: "Quelle difficulté rencontrent les jeunes artisans, selon l'article ?",
    options: [
      "Ils ne trouvent aucun client pour leurs objets",
      "Ils doivent obligatoirement travailler en bureau avant",
      "Les métiers manuels sont interdits aux jeunes",
      "La formation est longue et les débuts financièrement incertains",
    ],
    answer: 3,
    justification: "« la formation dure plusieurs années et les débuts sont financièrement incertains »",
    explanation:
      "L'article est explicite : « le chemin n'est pas facile » parce que la formation dure plusieurs années et que les débuts sont financièrement incertains — même si la satisfaction est au bout.",
  },
  {
    id: "ce31",
    kind: "texte",
    title: "Texte d'opinion : la semaine de quatre jours",
    text: "Travailler quatre jours au lieu de cinq, pour le même salaire : l'idée, testée dans plusieurs pays, divise. Les entreprises qui l'ont adoptée rapportent des salariés moins fatigués et, surprise, une productivité stable, voire en hausse. Les sceptiques objectent que tous les métiers ne s'y prêtent pas : un hôpital ou une école ne peuvent pas fermer un jour de plus. Le débat ne porte donc peut-être pas sur le principe, mais sur les conditions : quelles activités, quelle organisation, et quels effets réels sur le service rendu au public ?",
    question: "Que rapportent les entreprises qui ont testé la semaine de quatre jours ?",
    options: [
      "Une baisse importante de la productivité",
      "Des salariés moins fatigués et une productivité stable ou en hausse",
      "De grandes difficultés à recruter du personnel",
      "La fermeture obligatoire un jour de plus chaque semaine",
    ],
    answer: 1,
    justification: "« des salariés moins fatigués et, surprise, une productivité stable, voire en hausse »",
    explanation:
      "Contrairement à ce qu'on pouvait craindre, les entreprises qui ont testé la formule rapportent des salariés moins fatigués et une productivité stable, voire en hausse.",
  },
  {
    id: "ce32",
    kind: "texte",
    title: "Règlement d'un parc municipal",
    text: "Parc municipal des Pins — règlement (extrait). Le parc est ouvert tous les jours de 7 h à 20 h, et jusqu'à 22 h en été. Les chiens sont admis uniquement en laisse et sont interdits dans les aires de jeux pour enfants. Les barbecues sont interdits dans tout le parc, en raison des risques d'incendie. Les groupes de plus de vingt personnes doivent demander une autorisation à la mairie au moins une semaine à l'avance. Les vélos sont autorisés uniquement sur les allées principales.",
    question: "Que doivent faire les groupes de plus de vingt personnes ?",
    options: [
      "Éviter les aires de jeux pour enfants",
      "Venir uniquement pendant l'été",
      "Rester sur les allées principales du parc",
      "Demander une autorisation à la mairie au moins une semaine à l'avance",
    ],
    answer: 3,
    justification: "« Les groupes de plus de vingt personnes doivent demander une autorisation à la mairie au moins une semaine à l'avance »",
    explanation:
      "Les allées principales concernent les vélos, et les aires de jeux sont interdites aux chiens. Pour les groupes de plus de vingt personnes, le règlement exige une autorisation de la mairie, demandée au moins une semaine à l'avance.",
  },
  {
    id: "ce33",
    kind: "texte",
    title: "Article : économiser l'eau",
    text: "Chaque geste compte pour économiser l'eau, mais certains pèsent plus lourd que d'autres. Selon l'agence de l'eau, réparer une fuite de robinet peut économiser jusqu'à cinquante litres par jour et par foyer, bien plus que de fermer le robinet pendant le brossage des dents, geste utile mais limité à quelques litres. Les spécialistes conseillent donc de commencer par traquer les fuites, puis d'équiper les robinets de réducteurs de débit, avant de s'attaquer aux habitudes quotidiennes.",
    question: "Quel geste permet la plus grande économie d'eau, selon l'article ?",
    options: [
      "Réparer une fuite de robinet",
      "Fermer le robinet pendant le brossage des dents",
      "Installer des réducteurs de débit sur les robinets",
      "Réduire le nombre de douches par semaine",
    ],
    answer: 0,
    justification: "« réparer une fuite de robinet peut économiser jusqu'à cinquante litres par jour et par foyer »",
    explanation:
      "Fermer le robinet pendant le brossage est « utile mais limité à quelques litres ». La réparation d'une fuite peut économiser jusqu'à cinquante litres par jour et par foyer : c'est le geste le plus efficace, à faire en premier.",
  },
  {
    id: "ce34",
    kind: "texte",
    title: "Courriel d'un club de sport",
    text: "Bonjour à toutes et à tous,\nNotre club organise son tournoi annuel de football le samedi 14 juin, sur le terrain municipal. Les équipes doivent être composées de huit joueurs, et chaque club peut inscrire deux équipes au maximum. L'inscription, gratuite, se fait auprès de Karim avant le 5 juin. Le jour du tournoi, rendez-vous à 8 h 30 pour le tirage au sort des matchs. Le club fournira les maillots ; pensez à apporter vos chaussures et une gourde.\nSportivement,\nLe bureau du club",
    question: "Que doivent apporter les joueurs le jour du tournoi ?",
    options: [
      "Les maillots de leur équipe",
      "Le règlement du tournoi signé",
      "Leurs chaussures et une gourde",
      "Une participation financière pour l'inscription",
    ],
    answer: 2,
    justification: "« pensez à apporter vos chaussures et une gourde »",
    explanation:
      "Les maillots sont fournis par le club et l'inscription est gratuite. Les joueurs doivent seulement penser à apporter leurs chaussures et une gourde.",
  },
  {
    id: "ce35",
    kind: "texte",
    title: "Récit : le train de 8 heures",
    text: "Ce matin-là, Yacine a failli rater son train. Arrivé à la gare à 7 h 52 pour un départ à 8 h 00, il a couru jusqu'au quai, son sac à la main. Le train était déjà là, mais les portes se fermaient. Par chance, le contrôleur l'a aperçu et a rouvert une porte en souriant : « Vous avez eu de la chance, monsieur, trente secondes plus tard et c'était fini ! » Yacine s'est promis de partir désormais une demi-heure plus tôt. Depuis ce jour, dit-il en riant, il arrive toujours en avance — même trop en avance.",
    question: "Pourquoi Yacine a-t-il failli rater son train ?",
    options: [
      "Parce que le train est parti en avance",
      "Parce qu'il s'était trompé de quai",
      "Parce que le contrôleur avait fermé les portes trop tôt",
      "Parce qu'il est arrivé à la gare quelques minutes seulement avant le départ",
    ],
    answer: 3,
    justification: "« Arrivé à la gare à 7 h 52 pour un départ à 8 h 00 »",
    explanation:
      "Yacine est arrivé à 7 h 52 pour un départ à 8 h 00 : huit minutes de marge seulement. Le contrôleur, qui l'a aperçu, lui a rouvert une porte — le train n'était ni en avance, ni parti trop tôt.",
  },
  {
    id: "ce36",
    kind: "texte",
    title: "Article : les écrans et les enfants",
    text: "Combien de temps d'écran pour les enfants ? La question divise les spécialistes. Certains insistent sur les risques d'une exposition précoce : troubles du sommeil, difficultés d'attention. D'autres rappellent que tout dépend du contenu et de l'accompagnement : un enfant qui regarde un documentaire avec ses parents et en discute ne vit pas la même expérience qu'un enfant seul devant des vidéos enchaînées automatiquement. Plutôt qu'un nombre d'heures unique pour tous, beaucoup recommandent donc des règles adaptées à l'âge, et surtout un dialogue en famille.",
    question: "Sur quoi beaucoup de spécialistes s'accordent-ils, d'après l'article ?",
    options: [
      "Sur une interdiction totale des écrans avant dix ans",
      "Sur des règles adaptées à l'âge et un dialogue en famille",
      "Sur un nombre d'heures identique pour tous les enfants",
      "Sur l'idée que les écrans sont sans aucun danger",
    ],
    answer: 1,
    justification: "« beaucoup recommandent donc des règles adaptées à l'âge, et surtout un dialogue en famille »",
    explanation:
      "Les spécialistes sont divisés sur les risques, mais beaucoup se rejoignent sur la réponse : pas de nombre d'heures unique pour tous, plutôt des règles adaptées à l'âge et un dialogue en famille.",
  },
  {
    id: "ce37",
    kind: "texte",
    title: "Annonce : brocante de quartier",
    text: "Grande brocante du quartier — dimanche prochain, de 8 h à 17 h, place du Marché. Les habitants qui souhaitent tenir un stand doivent s'inscrire à la mairie avant jeudi soir ; l'emplacement coûte 1 000 DA et comprend une table. Les objets électriques vendus doivent être en état de fonctionnement. L'argent récolté par l'association des commerçants, grâce aux inscriptions, servira à financer la fête de fin d'année du quartier. En cas de pluie, la brocante sera reportée au dimanche suivant.",
    question: "À quoi servira l'argent des inscriptions ?",
    options: [
      "À financer la fête de fin d'année du quartier",
      "À réparer la place du Marché",
      "À acheter les tables des stands",
      "À aider les commerçants en difficulté",
    ],
    answer: 0,
    justification: "« servira à financer la fête de fin d'année du quartier »",
    explanation:
      "L'emplacement comprend déjà une table pour 1 000 DA. L'argent récolté par l'association des commerçants grâce aux inscriptions servira à financer la fête de fin d'année du quartier.",
  },
  {
    id: "ce38",
    kind: "texte",
    title: "Texte d'opinion : la voiture électrique",
    text: "La voiture électrique est-elle vraiment écologique ? Ses défenseurs soulignent qu'elle ne rejette aucun gaz d'échappement en roulant, ce qui améliore la qualité de l'air en ville. Ses critiques répondent que la fabrication des batteries consomme beaucoup de ressources et que l'électricité utilisée n'est pas toujours produite proprement. La réponse honnête est donc nuancée : électrique, une voiture pollue moins sur l'ensemble de sa vie qu'un modèle essence, à condition que l'électricité soit de plus en plus verte et que les batteries soient recyclées.",
    question: "Quelle est la conclusion de l'auteur ?",
    options: [
      "La voiture électrique ne pollue jamais, dans aucun cas",
      "La voiture électrique pollue davantage que la voiture essence",
      "Il faudrait interdire les voitures électriques",
      "Elle pollue moins sur l'ensemble de sa vie, sous certaines conditions",
    ],
    answer: 3,
    justification: "« une voiture pollue moins sur l'ensemble de sa vie qu'un modèle essence, à condition que l'électricité soit de plus en plus verte et que les batteries soient recyclées »",
    explanation:
      "La conclusion est « nuancée » : sur l'ensemble de sa vie, la voiture électrique pollue moins qu'un modèle essence — à condition que l'électricité soit de plus en plus verte et que les batteries soient recyclées.",
  },
  {
    id: "ce39",
    kind: "texte",
    title: "Article : l'intelligence artificielle au travail",
    text: "L'intelligence artificielle transforme le monde du travail, mais pas de la façon spectaculaire qu'on imagine souvent. Dans la plupart des entreprises, elle ne remplace pas des métiers entiers : elle automatise certaines tâches répétitives — trier des documents, répondre aux questions fréquentes, préparer des résumés. Les salariés concernés voient alors leur travail évoluer vers des activités où le jugement humain reste central : conseiller, décider, créer. Les spécialistes en concluent que la vraie question n'est pas de savoir quels emplois vont disparaître, mais comment former les salariés à travailler avec ces nouveaux outils.",
    question: "Quelle est la conclusion des spécialistes cités dans cet article ?",
    options: [
      "L'intelligence artificielle va remplacer la plupart des métiers",
      "Les entreprises doivent cesser d'utiliser l'intelligence artificielle",
      "Il faut surtout former les salariés à travailler avec ces nouveaux outils",
      "Les tâches répétitives vont augmenter dans les entreprises",
    ],
    answer: 2,
    justification: "« la vraie question n'est pas de savoir quels emplois vont disparaître, mais comment former les salariés à travailler avec ces nouveaux outils »",
    explanation:
      "Les spécialistes déplacent la question : l'enjeu n'est pas de compter les emplois qui disparaîtront, mais de former les salariés à travailler avec ces nouveaux outils, pendant que leur travail évolue vers le conseil, la décision et la création.",
  },
];

// ---------------------------------------------------------------------------
// Sujets d'expression écrite et orale RAPPORTÉS PAR DES CANDIDATS après de
// vraies sessions du TCF Canada (recueillis le 2026-12-01 ; source :
// workspace/goals/french-exam-simulator-for-canada-visa/files/tcf-simulator-research/sujets-reels-examens-precedents.md,
// qui compile frenchpathcanada.com, mocko.ai et reussir-tcfcanada.com).
// Ce ne sont PAS des sujets officiels : France Éducation international ne
// publie pas les sujets réels, et la formulation rapportée peut différer
// légèrement du sujet exact. Dans l'interface, ils sont étiquetés « sujets
// rapportés par des candidats ». Les deux exemples signalés « exemple
// officiel FEI » sont ceux que France Éducation international publie dans le
// manuel du candidat. Pour la tâche 2, les `examinerFacts` (ce que le
// personnage joué par l'examinatrice sait et révèle quand on le lui demande)
// sont rédigés pour la simulation, dans le prolongement du sujet rapporté.
// ---------------------------------------------------------------------------

export type WritingTask = {
  id: string;
  title: string;
  consigne: string;
  minWords: number;
  maxWords: number;
  origin: string; // provenance affichée au candidat
};

// Expression écrite — combinaison rapportée de juillet 2026
// (reussir-tcfcanada.com, correction de juillet 2026, combinaison 5).
export const WRITING_TASKS: WritingTask[] = [
  {
    id: "ee1",
    title: "Tâche 1 — Un message",
    consigne:
      "Rédigez un message afin de convier vos amis à une célébration de fin d'année. Précisez la date, le lieu et le déroulement de la soirée, et dites ce que chacun peut apporter ou préparer.",
    minWords: 60,
    maxWords: 120,
    origin: "Sujet rapporté par des candidats — juillet 2026",
  },
  {
    id: "ee2",
    title: "Tâche 2 — Un commentaire de voyage",
    consigne:
      "Vous avez effectué un séjour au Canada grâce à une agence de voyages. Rédigez un commentaire pour décrire l'expérience que vous avez vécue pendant ce voyage : les lieux visités, l'organisation par l'agence, ce que vous avez aimé et ce qui vous a déçu.",
    minWords: 120,
    maxWords: 150,
    origin: "Sujet rapporté par des candidats — juillet 2026",
  },
  {
    id: "ee3",
    title: "Tâche 3 — Un texte argumenté",
    consigne:
      "Le sujet : « L'interdiction des voitures en ville ». Le document 1 présente la ville d'Oslo, qui a interdit les voitures dans son centre : le bilan y est positif (air plus pur, rues rendues aux piétons et aux cyclistes, commerces satisfaits). Le document 2 critique les villes qui interdisent les voitures sans avoir d'abord construit les infrastructures nécessaires : sans transports en commun suffisants ni parkings relais, l'interdiction pénalise les habitants des banlieues et les commerçants. Résumez les deux points de vue (40 à 60 mots), puis donnez et défendez votre opinion.",
    minWords: 120,
    maxWords: 180,
    origin: "Sujet rapporté par des candidats — juillet 2026",
  },
];

// ---------------------------------------------------------------------------
// Combinaisons mensuelles d'expression écrite (round 5, d'après l'étude du
// tableau de bord concurrent) : chaque mois, une fournée datée de
// combinaisons complètes — les 3 tâches ensemble, 60 minutes, comme le
// jour J. Les mois sont listés du plus récent au plus ancien ; le mois en
// cours est marqué « nouveau ». Les sujets de septembre à décembre 2026
// sont des sujets d'entraînement ORIGINAUX « type examen » ; seule la
// combinaison de juillet 2026 reprend les sujets rapportés par des
// candidats déjà présents dans l'application (WRITING_TASKS).
// ---------------------------------------------------------------------------

export type WritingCombination = {
  id: string;
  label: string; // « Combinaison 1 »
  monthLabel: string; // « Décembre 2026 »
  isNew?: boolean; // mois en cours
  tasks: WritingTask[];
};

function comboTask(
  id: string,
  title: string,
  consigne: string,
  minWords: number,
  maxWords: number,
  monthLabel: string,
): WritingTask {
  return {
    id,
    title,
    consigne,
    minWords,
    maxWords,
    origin: `Sujet d'entraînement type examen — combinaison de ${monthLabel.toLowerCase()}`,
  };
}

export const WRITING_COMBINATIONS: WritingCombination[] = [
  {
    id: "comb-dec-1",
    label: "Combinaison 1",
    monthLabel: "Décembre 2026",
    isNew: true,
    tasks: [
      comboTask(
        "ee-dec1-t1",
        "Tâche 1 — Un message",
        "Vous organisez un repas de fin d'année pour les habitants de votre immeuble. Écrivez un message pour les inviter : précisez la date, l'heure et le lieu, expliquez le principe (chacun apporte un plat), et demandez à chacun de confirmer sa présence et ce qu'il compte apporter.",
        60,
        120,
        "Décembre 2026",
      ),
      comboTask(
        "ee-dec1-t2",
        "Tâche 2 — Un article de blog",
        "Vous avez suivi une formation en ligne de plusieurs semaines pour changer de métier. Rédigez un article pour le blog de votre centre de formation : racontez comment la formation s'est déroulée, ce que vous avez appris, les difficultés rencontrées et si vous la recommanderiez à d'autres.",
        120,
        150,
        "Décembre 2026",
      ),
      comboTask(
        "ee-dec1-t3",
        "Tâche 3 — Un texte argumenté",
        "Le sujet : « Faut-il interdire les téléphones portables à l'école ? ». Le document 1 est favorable à l'interdiction : les téléphones nuisent à la concentration, favorisent le harcèlement et creusent les inégalités entre élèves. Le document 2 est défavorable : le téléphone est aussi un outil pédagogique et un moyen de rassurer les parents, et interdire n'apprend pas aux élèves à s'en servir correctement. Résumez les deux points de vue (40 à 60 mots), puis donnez et défendez votre opinion.",
        120,
        180,
        "Décembre 2026",
      ),
    ],
  },
  {
    id: "comb-dec-2",
    label: "Combinaison 2",
    monthLabel: "Décembre 2026",
    isNew: true,
    tasks: [
      comboTask(
        "ee-dec2-t1",
        "Tâche 1 — Un courriel",
        "Vous écrivez à un ami pour lui proposer de partir en week-end ensemble le mois prochain. Présentez la destination que vous avez en tête, les dates possibles, les activités que vous pourriez faire sur place et une idée du budget, puis demandez-lui son avis.",
        60,
        120,
        "Décembre 2026",
      ),
      comboTask(
        "ee-dec2-t2",
        "Tâche 2 — Un commentaire de spectacle",
        "Vous avez assisté à un concert ou à un festival de musique. Rédigez un commentaire pour un site de spectateurs : décrivez l'ambiance, les artistes, le public, ce que vous avez le plus aimé et ce qui vous a déçu.",
        120,
        150,
        "Décembre 2026",
      ),
      comboTask(
        "ee-dec2-t3",
        "Tâche 3 — Un texte argumenté",
        "Le sujet : « Les grandes villes doivent-elles créer davantage d'espaces verts ? ». Le document 1 est favorable : les parcs améliorent la santé, rafraîchissent la ville pendant les canicules et offrent des lieux de rencontre à tous. Le document 2 est défavorable : le foncier urbain est rare et cher, et les villes ont d'abord besoin de logements et de bureaux pour loger leurs habitants et leurs entreprises. Résumez les deux points de vue (40 à 60 mots), puis donnez et défendez votre opinion.",
        120,
        180,
        "Décembre 2026",
      ),
    ],
  },
  {
    id: "comb-nov-1",
    label: "Combinaison 1",
    monthLabel: "Novembre 2026",
    tasks: [
      comboTask(
        "ee-nov1-t1",
        "Tâche 1 — Un message",
        "Vous écrivez à votre propriétaire pour signaler une fuite d'eau dans votre salle de bain. Expliquez le problème et depuis quand il dure, dites pourquoi la réparation est urgente, et proposez deux ou trois moments où le plombier peut passer chez vous.",
        60,
        120,
        "Novembre 2026",
      ),
      comboTask(
        "ee-nov1-t2",
        "Tâche 2 — Un article",
        "Vous avez déménagé dans une nouvelle ville il y a trois mois. Rédigez un article pour le journal de votre quartier : décrivez vos premières impressions, ce qui vous plaît dans cette ville, ce qui est plus difficile que prévu et vos projets pour vous y installer durablement.",
        120,
        150,
        "Novembre 2026",
      ),
      comboTask(
        "ee-nov1-t3",
        "Tâche 3 — Un texte argumenté",
        "Le sujet : « Le travail le dimanche doit-il être autorisé ? ». Le document 1 est favorable : ouvrir le dimanche crée des emplois, souvent pour les étudiants, et rend service aux clients qui travaillent la semaine. Le document 2 est défavorable : le dimanche doit rester un jour de repos commun, consacré à la famille et aux loisirs, et les salariés subissent plus qu'ils ne choisissent ces horaires. Résumez les deux points de vue (40 à 60 mots), puis donnez et défendez votre opinion.",
        120,
        180,
        "Novembre 2026",
      ),
    ],
  },
  {
    id: "comb-nov-2",
    label: "Combinaison 2",
    monthLabel: "Novembre 2026",
    tasks: [
      comboTask(
        "ee-nov2-t1",
        "Tâche 1 — Un courriel",
        "Un collègue vous a beaucoup aidé à terminer un projet difficile. Écrivez-lui un courriel pour le remercier : rappelez précisément ce qu'il a fait pour vous, dites ce que son aide vous a permis d'accomplir, et invitez-le à déjeuner pour le remercier.",
        60,
        120,
        "Novembre 2026",
      ),
      comboTask(
        "ee-nov2-t2",
        "Tâche 2 — Un commentaire de voyage",
        "Vous avez passé une semaine dans un village de montagne. Rédigez un commentaire pour un forum de voyageurs : décrivez le village et votre hébergement, les activités que vous avez faites, et donnez vos conseils à ceux qui voudraient y aller.",
        120,
        150,
        "Novembre 2026",
      ),
      comboTask(
        "ee-nov2-t3",
        "Tâche 3 — Un texte argumenté",
        "Le sujet : « Faut-il rendre les transports en commun gratuits ? ». Le document 1 est favorable : la gratuité réduit la circulation et la pollution, et elle aide les personnes aux revenus modestes à se déplacer. Le document 2 est défavorable : la gratuité coûte très cher aux collectivités, et cet argent serait mieux utilisé pour améliorer la fréquence et la qualité du service. Résumez les deux points de vue (40 à 60 mots), puis donnez et défendez votre opinion.",
        120,
        180,
        "Novembre 2026",
      ),
    ],
  },
  {
    id: "comb-nov-3",
    label: "Combinaison 3",
    monthLabel: "Novembre 2026",
    tasks: [
      comboTask(
        "ee-nov3-t1",
        "Tâche 1 — Un message",
        "Vous écrivez à une association sportive de votre ville pour vous inscrire à un cours de natation. Présentez-vous brièvement, puis demandez les horaires des cours pour adultes débutants, les tarifs et le matériel à prévoir.",
        60,
        120,
        "Novembre 2026",
      ),
      comboTask(
        "ee-nov3-t2",
        "Tâche 2 — Un article",
        "Vous avez participé à une fête culturelle organisée dans votre ville (concerts, expositions, spécialités culinaires de plusieurs pays). Rédigez un article pour le journal de votre université ou de votre entreprise : décrivez le programme, l'ambiance et ce que cette journée vous a apporté.",
        120,
        150,
        "Novembre 2026",
      ),
      comboTask(
        "ee-nov3-t3",
        "Tâche 3 — Un texte argumenté",
        "Le sujet : « Les réseaux sociaux font-ils plus de bien que de mal aux jeunes ? ». Le document 1 défend les réseaux sociaux : ils permettent de garder le contact, de s'informer et de créer, et beaucoup de jeunes y trouvent une communauté. Le document 2 les critique : ils prennent un temps considérable, exposent à la comparaison permanente et au harcèlement, et nuisent au sommeil et à la concentration. Résumez les deux points de vue (40 à 60 mots), puis donnez et défendez votre opinion.",
        120,
        180,
        "Novembre 2026",
      ),
    ],
  },
  {
    id: "comb-oct-1",
    label: "Combinaison 1",
    monthLabel: "Octobre 2026",
    tasks: [
      comboTask(
        "ee-oct1-t1",
        "Tâche 1 — Un message",
        "Vous écrivez à trois amis pour organiser un pique-nique dimanche prochain dans un parc. Proposez le lieu et l'heure de rendez-vous, répartissez ce que chacun doit apporter (plats, boissons, jeux) et précisez ce qui se passera en cas de pluie.",
        60,
        120,
        "Octobre 2026",
      ),
      comboTask(
        "ee-oct1-t2",
        "Tâche 2 — Un commentaire de lecture",
        "Vous venez de terminer un roman que vous avez beaucoup aimé. Rédigez un commentaire pour un site de lecteurs : présentez l'histoire sans dévoiler la fin, décrivez ce qui vous a touché dans les personnages ou l'écriture, et dites à quel type de lecteur vous recommandez ce livre.",
        120,
        150,
        "Octobre 2026",
      ),
      comboTask(
        "ee-oct1-t3",
        "Tâche 3 — Un texte argumenté",
        "Le sujet : « Faut-il limiter le nombre de touristes dans les villes très visitées ? ». Le document 1 est favorable à la limitation : le tourisme de masse dégrade les monuments, fait monter les loyers et rend la vie des habitants impossible. Le document 2 est défavorable : le tourisme fait vivre les commerces, les restaurants et des milliers d'emplois, et limiter l'accès réserverait ces villes aux plus riches. Résumez les deux points de vue (40 à 60 mots), puis donnez et défendez votre opinion.",
        120,
        180,
        "Octobre 2026",
      ),
    ],
  },
  {
    id: "comb-oct-2",
    label: "Combinaison 2",
    monthLabel: "Octobre 2026",
    tasks: [
      comboTask(
        "ee-oct2-t1",
        "Tâche 1 — Un courriel",
        "Vous écrivez au service client d'un magasin : l'appareil que vous avez acheté il y a deux semaines ne fonctionne plus. Expliquez ce que vous avez acheté et quand, décrivez la panne, et demandez un échange ou un remboursement en rappelant que l'appareil est sous garantie.",
        60,
        120,
        "Octobre 2026",
      ),
      comboTask(
        "ee-oct2-t2",
        "Tâche 2 — Un article",
        "Vous avez appris une langue étrangère tout seul, sans cours. Rédigez un article pour un blog d'apprentissage : expliquez les méthodes que vous avez utilisées, les moments de découragement, vos progrès et vos conseils pour ceux qui veulent faire la même chose.",
        120,
        150,
        "Octobre 2026",
      ),
      comboTask(
        "ee-oct2-t3",
        "Tâche 3 — Un texte argumenté",
        "Le sujet : « La semaine de travail de quatre jours est-elle une bonne idée ? ». Le document 1 est favorable : les salariés reposés sont plus efficaces et en meilleure santé, et les entreprises qui l'ont essayée ne reviennent pas en arrière. Le document 2 est défavorable : beaucoup de métiers ne peuvent pas réduire leur présence, et comprimer le travail sur quatre jours allonge des journées déjà fatigantes. Résumez les deux points de vue (40 à 60 mots), puis donnez et défendez votre opinion.",
        120,
        180,
        "Octobre 2026",
      ),
    ],
  },
  {
    id: "comb-oct-3",
    label: "Combinaison 3",
    monthLabel: "Octobre 2026",
    tasks: [
      comboTask(
        "ee-oct3-t1",
        "Tâche 1 — Un message",
        "Votre voisin part en vacances pendant trois semaines. Écrivez-lui un message pour lui proposer de garder son chat et de relever son courrier pendant son absence, et demandez-lui les consignes nécessaires (nourriture de l'animal, arrosage des plantes, numéro d'urgence).",
        60,
        120,
        "Octobre 2026",
      ),
      comboTask(
        "ee-oct3-t2",
        "Tâche 2 — Un commentaire d'événement",
        "Vous avez participé à une course organisée au profit d'une association caritative. Rédigez un commentaire pour le site de l'association : racontez le déroulement de la journée, l'ambiance entre participants, ce que vous avez ressenti et pourquoi vous recommandez d'y participer l'an prochain.",
        120,
        150,
        "Octobre 2026",
      ),
      comboTask(
        "ee-oct3-t3",
        "Tâche 3 — Un texte argumenté",
        "Le sujet : « Faut-il interdire la publicité destinée aux enfants ? ». Le document 1 est favorable à l'interdiction : les enfants ne savent pas reconnaître une manipulation commerciale, et la publicité les pousse vers des produits mauvais pour leur santé. Le document 2 est défavorable : la publicité finance les programmes pour enfants, et c'est aux parents, non à la loi, d'éduquer leurs enfants à la consommation. Résumez les deux points de vue (40 à 60 mots), puis donnez et défendez votre opinion.",
        120,
        180,
        "Octobre 2026",
      ),
    ],
  },
  {
    id: "comb-sep-1",
    label: "Combinaison 1",
    monthLabel: "Septembre 2026",
    tasks: [
      comboTask(
        "ee-sep1-t1",
        "Tâche 1 — Un courriel",
        "Vous écrivez à votre employeur pour demander une semaine de congé le mois prochain. Précisez les dates souhaitées, la raison de votre demande, et expliquez comment votre travail sera organisé pendant votre absence pour rassurer votre employeur.",
        60,
        120,
        "Septembre 2026",
      ),
      comboTask(
        "ee-sep1-t2",
        "Tâche 2 — Un article",
        "Vous avez cuisiné un repas traditionnel de votre pays pour des amis étrangers. Rédigez un article pour un blog de cuisine : décrivez les plats préparés, la réaction de vos invités et ce que ce repas représente pour vous.",
        120,
        150,
        "Septembre 2026",
      ),
      comboTask(
        "ee-sep1-t3",
        "Tâche 3 — Un texte argumenté",
        "Le sujet : « Les devoirs à la maison sont-ils utiles aux élèves ? ». Le document 1 les défend : les devoirs consolident ce qui a été appris en classe et apprennent l'autonomie et l'organisation. Le document 2 les critique : ils creusent les inégalités entre les enfants aidés à la maison et les autres, et ils empiètent sur le temps de repos et de jeu. Résumez les deux points de vue (40 à 60 mots), puis donnez et défendez votre opinion.",
        120,
        180,
        "Septembre 2026",
      ),
    ],
  },
  {
    id: "comb-sep-2",
    label: "Combinaison 2",
    monthLabel: "Septembre 2026",
    tasks: [
      comboTask(
        "ee-sep2-t1",
        "Tâche 1 — Un message",
        "Vous avez retrouvé un ami d'enfance sur un réseau social, après quinze ans sans nouvelles. Écrivez-lui un message : dites votre surprise et votre joie, donnez-lui de vos nouvelles (travail, famille, ville de résidence) et proposez-lui de vous revoir bientôt.",
        60,
        120,
        "Septembre 2026",
      ),
      comboTask(
        "ee-sep2-t2",
        "Tâche 2 — Un commentaire de film",
        "Vous avez vu un film documentaire consacré à l'environnement. Rédigez un commentaire pour un site de cinéma : présentez le sujet du film, ce qu'il vous a appris, les images qui vous ont marqué et votre avis sur la façon dont le sujet est traité.",
        120,
        150,
        "Septembre 2026",
      ),
      comboTask(
        "ee-sep2-t3",
        "Tâche 3 — Un texte argumenté",
        "Le sujet : « Les entreprises doivent-elles accepter le télétravail quand le poste le permet ? ». Le document 1 est favorable : le télétravail supprime des trajets fatigants et polluants, et les salariés sont souvent aussi efficaces à distance. Le document 2 est défavorable : le travail d'équipe souffre de l'éloignement, les nouveaux salariés apprennent moins bien, et la frontière entre vie professionnelle et vie privée disparaît. Résumez les deux points de vue (40 à 60 mots), puis donnez et défendez votre opinion.",
        120,
        180,
        "Septembre 2026",
      ),
    ],
  },
  {
    id: "comb-juil-1",
    label: "Combinaison 1",
    monthLabel: "Juillet 2026",
    tasks: WRITING_TASKS,
  },
];

// Toutes les tâches d'écriture corrigeables (simulation + combinaisons).
export const ALL_WRITING_TASKS: WritingTask[] = [
  ...WRITING_TASKS,
  ...WRITING_COMBINATIONS.flatMap((c) => c.tasks).filter(
    (t) => !WRITING_TASKS.some((w) => w.id === t.id),
  ),
];

// Expression orale, tâche 1 : les questions standard de l'entretien dirigé,
// telles que les candidats les rapportent (presque chaque candidat reçoit
// une combinaison de celles-ci).
export const SPEAKING_TASK1_QUESTIONS: string[] = [
  "Bonjour, pouvez-vous vous présenter ?",
  "Parlez-moi de votre travail. En quoi consiste votre métier ?",
  "Qu'avez-vous étudié et pourquoi avoir choisi cette filière ?",
  "Parlez-moi de votre famille.",
  "Que faites-vous pendant votre temps libre ?",
  "Pourquoi apprenez-vous le français ?",
  "Quels sont vos projets pour les prochaines années ?",
  "Décrivez la ville où vous habitez.",
];

export type SpeakingTask2 = {
  id: string;
  situation: string;
  candidateRole: string;
  examinerRole: string;
  examinerFacts: string; // ce que l'examinateur « sait » et répond au candidat
  origin: string; // provenance affichée au candidat
};

export const SPEAKING_TASK2: SpeakingTask2[] = [
  {
    id: "eo2-fei",
    situation:
      "Vous partez en vacances pendant deux semaines et vous cherchez quelqu'un pour garder votre chat. Vous en parlez à votre voisin, qui accepte peut-être. Vous lui posez des questions pour organiser la garde.",
    candidateRole: "Vous êtes la personne qui part en vacances.",
    examinerRole: "L'examinateur joue votre voisin.",
    examinerFacts:
      "Le voisin est disponible les deux semaines, il aime les chats, il peut passer deux fois par jour (matin et soir), il demande ce que mange le chat, s'il peut sortir, et quoi faire en cas de problème (numéro du vétérinaire). Il n'a jamais gardé d'animal mais il est sérieux. Il accepte volontiers si tout est clair.",
    origin: "Exemple officiel publié par France Éducation international",
  },
  // ----- Novembre 2026 (rapportés par des candidats) -----
  {
    id: "eo2-n1",
    situation:
      "Je suis un ami qui vit au Canada. Vous venez d'emménager ici avec votre famille et vous cherchez quelqu'un pour s'occuper de vos enfants. Vous me posez des questions sur les modes de garde d'enfants au Canada (types de garde, tarifs, horaires, formalités…).",
    candidateRole: "Vous êtes le parent qui vient d'arriver au Canada.",
    examinerRole: "L'examinateur joue votre ami, installé au Canada depuis plusieurs années.",
    examinerFacts:
      "L'ami connaît bien le système : garderies subventionnées (places rares, longues listes d'attente), garderies privées (plus chères, environ 50 à 70 $ par jour), gardiennes à domicile et nounous. Horaires typiques : 7 h à 18 h. Formalités : inscription en ligne, carnet de santé de l'enfant, parfois visite préalable. Il conseille de s'inscrire sur les listes d'attente dès l'arrivée et de visiter plusieurs endroits.",
    origin: "Sujet rapporté par des candidats — novembre 2026",
  },
  {
    id: "eo2-n2",
    situation:
      "Je suis une voisine du coin. Vous venez de vous installer dans cette région et vous souhaitez partir en week-end avec votre famille. Vous me demandez des idées de sorties en famille pour découvrir la région (visites, loisirs, transports, budget…).",
    candidateRole: "Vous êtes le nouvel habitant qui prépare un week-end en famille.",
    examinerRole: "L'examinateur joue votre voisine, qui connaît bien la région.",
    examinerFacts:
      "La voisine propose : un parc naturel à 40 minutes en voiture (sentiers, location de canoës), un village historique avec un marché le samedi matin, un musée gratuit pour les enfants le premier dimanche du mois. Transports : train régional ou location de voiture, le bus est peu pratique le week-end. Budget : prévoir environ 150 $ pour la famille (transport, repas, activités). Elle conseille de réserver l'hébergement tôt car les week-ends sont demandés.",
    origin: "Sujet rapporté par des candidats — novembre 2026",
  },
  {
    id: "eo2-n3",
    situation:
      "Je travaille dans une boutique spécialisée pour animaux. Vous souhaitez accueillir un animal de compagnie. Vous me posez des questions pour comparer les animaux disponibles et leurs besoins (espèces, besoins, soins, coût…).",
    candidateRole: "Vous êtes le client qui veut adopter un animal.",
    examinerRole: "L'examinateur joue l'employé de la boutique pour animaux.",
    examinerFacts:
      "La boutique propose chiens, chats, poissons et petits rongeurs. Un chat demande peu de temps mais vit 15 ans ; un chien demande des promenades quotidiennes et un budget nourriture d'environ 60 $ par mois ; les poissons sont calmes mais l'aquarium demande un entretien régulier. Soins : vaccins, visites chez le vétérinaire (environ 80 $ la consultation). L'employé demande la taille du logement et le temps disponible avant de conseiller.",
    origin: "Sujet rapporté par des candidats — novembre 2026",
  },
  {
    id: "eo2-n4",
    situation:
      "Je suis votre voisine et j'ai besoin que vous veilliez sur mon enfant quand je serai partie. Vous me posez des questions pour connaître tous les détails de cette garde (durée, allergies, activités…).",
    candidateRole: "Vous êtes la personne qui va garder l'enfant de sa voisine.",
    examinerRole: "L'examinateur joue votre voisine, la mère de l'enfant.",
    examinerFacts:
      "La voisine part deux jours (vendredi soir à dimanche soir). L'enfant a 6 ans, il est allergique aux arachides : aucun produit à base d'arachide à la maison, et un médicament en cas de réaction, dans le sac bleu. Coucher à 20 h 30, pas d'écran avant de dormir. Activités aimées : dessin, vélo dans la cour, histoires. Numéro d'urgence : la voisine reste joignable, et sa sœur habite à dix minutes en cas de problème.",
    origin: "Sujet rapporté par des candidats — novembre 2026",
  },
  {
    id: "eo2-n5",
    situation:
      "Je travaille à l'accueil d'un organisme de formation aux métiers. Vous voulez changer de métier et vous me demandez comment s'organise une formation (contenu, durée, frais, inscription…).",
    candidateRole: "Vous êtes la personne qui envisage une formation à un nouveau métier.",
    examinerRole: "L'examinateur joue l'employé de l'accueil de l'organisme de formation.",
    examinerFacts:
      "L'organisme forme aux métiers de la santé, du bâtiment et de l'informatique. Formations de 6 mois à 2 ans selon le métier, avec des stages en entreprise. Frais : variables, avec des aides possibles pour les personnes en recherche d'emploi ou nouvellement arrivées. Inscription : dossier en ligne, copie des diplômes, entretien de motivation ; rentrées en septembre et en janvier. Certaines formations se font en partie à distance.",
    origin: "Sujet rapporté par des candidats — novembre 2026",
  },
  {
    id: "eo2-n6",
    situation:
      "Je vous reçois dans un centre consacré à la culture et au sport. Vous venez d'arriver au Canada et vous me posez des questions sur les activités culturelles et sportives du centre (sports, ateliers, horaires, tarifs…).",
    candidateRole: "Vous êtes le nouvel arrivant qui découvre le centre.",
    examinerRole: "L'examinateur joue l'employé du centre culturel et sportif.",
    examinerFacts:
      "Le centre propose : piscine (créneaux libres tous les jours), cours de danse et de yoga, ateliers de théâtre et de peinture, une bibliothèque et des spectacles le vendredi soir. Horaires : 7 h à 22 h en semaine, 9 h à 20 h le week-end. Tarifs : carte annuelle familiale réduite pour les nouveaux arrivants la première année, première activité d'essai gratuite. Inscription à l'accueil avec une pièce d'identité.",
    origin: "Sujet rapporté par des candidats — novembre 2026",
  },
  {
    id: "eo2-n7",
    situation:
      "Je suis un ami qui a visité un parc d'attractions. Vous voulez y aller avec votre famille et vous me posez des questions sur ce parc (activités, conseils pratiques, restauration…).",
    candidateRole: "Vous êtes l'ami qui prépare la visite du parc.",
    examinerRole: "L'examinateur joue votre ami, qui a visité le parc récemment.",
    examinerFacts:
      "L'ami a visité le parc le mois dernier : manèges pour tous les âges, spectacles l'après-midi, grande roue avec vue sur la région. Conseils : arriver à l'ouverture pour éviter la file, acheter les billets en ligne (moins chers), éviter le dimanche. Restauration : plusieurs restaurants dans le parc, assez chers ; pique-nique autorisé dans une zone prévue. Parking payant, navette depuis la gare. Prévoir la journée entière.",
    origin: "Sujet rapporté par des candidats — novembre 2026",
  },
  {
    id: "eo2-n8",
    situation:
      "Je suis un(e) ami(e). Vous hésitez sur le pays à visiter pour vos prochaines vacances et vous me demandez conseil (activités, climat, tarifs…).",
    candidateRole: "Vous êtes la personne qui hésite entre plusieurs pays.",
    examinerRole: "L'examinateur joue votre ami(e), qui voyage beaucoup.",
    examinerFacts:
      "L'ami a visité plusieurs pays et compare : un pays chaud et bon marché (plages, nourriture peu chère, mais saison des pluies à éviter), un pays de montagne (randonnées, climat frais, budget moyen), une capitale culturelle (musées, spectacles, hébergement cher). Il demande la durée du voyage et le budget avant de trancher, et conseille de réserver les billets d'avion deux à trois mois à l'avance.",
    origin: "Sujet rapporté par des candidats — novembre 2026",
  },
  {
    id: "eo2-n9",
    situation:
      "Je suis employé dans une société de déménagement. Vous préparez votre déménagement et vous me posez des questions sur les prestations, le prix et les délais de l'entreprise.",
    candidateRole: "Vous êtes le client qui prépare son déménagement.",
    examinerRole: "L'examinateur joue l'employé de la société de déménagement.",
    examinerFacts:
      "L'entreprise propose : emballage complet ou simple transport, démontage et remontage des meubles, garde-meuble si besoin. Prix : devis gratuit à domicile ou par vidéo, calculé selon le volume et la distance ; un déménagement local coûte en général entre 800 et 1 500 $. Délais : réserver trois à quatre semaines à l'avance, surtout en fin de mois. Assurance des biens incluse jusqu'à un certain montant. L'employé demande la date, les adresses et le volume approximatif.",
    origin: "Sujet rapporté par des candidats — novembre 2026",
  },
  // ----- 17 juillet 2026, Yaoundé (session complète rapportée) -----
  {
    id: "eo2-y1",
    situation:
      "Je suis votre ami(e). Je viens de m'inscrire dans le nouveau centre sportif de notre ville. Vous êtes intéressé(e) et vous me posez des questions sur ce centre (horaires, prix, sports proposés, etc.).",
    candidateRole: "Vous êtes l'ami(e) intéressé(e) par le centre sportif.",
    examinerRole: "L'examinateur joue votre ami(e), inscrit(e) au centre sportif.",
    examinerFacts:
      "L'ami s'est inscrit le mois dernier. Le centre propose football, basketball, natation, musculation et cours de danse. Horaires : 6 h à 22 h tous les jours. Prix : abonnement mensuel abordable, réduit pour les étudiants ; première semaine d'essai gratuite. Il y a des vestiaires, un coach pour les débutants, et les cours collectifs sont le soir à 18 h. L'ami y va trois fois par semaine et trouve l'ambiance très motivante.",
    origin: "Sujet rapporté par des candidats — Yaoundé, 17 juillet 2026",
  },
  {
    id: "eo2-y2",
    situation:
      "Je suis votre voisin(e). Je participe régulièrement à des sorties culturelles organisées par la mairie de notre ville. Vous êtes intéressé(e) et vous me posez des questions sur ces sorties (lieux, dates, activités, etc.).",
    candidateRole: "Vous êtes le voisin intéressé par les sorties culturelles.",
    examinerRole: "L'examinateur joue votre voisin(e), qui participe à ces sorties.",
    examinerFacts:
      "Les sorties ont lieu un samedi sur deux : visites de musées, théâtre, concerts, excursions dans les environs. Le transport en car est organisé par la mairie et le prix est faible (participation symbolique), gratuit pour les retraités. Inscription à la mairie ou sur son site, une semaine à l'avance au plus tard. La prochaine sortie est une pièce de théâtre. Le voisin y va depuis un an et trouve le groupe très sympathique.",
    origin: "Sujet rapporté par des candidats — Yaoundé, 17 juillet 2026",
  },
  {
    id: "eo2-y3",
    situation:
      "Je suis votre voisin(e). Vous venez d'emménager dans l'immeuble. Vous cherchez des informations sur le quartier (écoles, loisirs, commerces, etc.) et vous me posez des questions.",
    candidateRole: "Vous êtes le nouvel habitant de l'immeuble.",
    examinerRole: "L'examinateur joue votre voisin(e), qui habite le quartier depuis longtemps.",
    examinerFacts:
      "Le voisin décrit le quartier : une école primaire à cinq minutes à pied, un collège un peu plus loin ; un marché tous les matins, une boulangerie ouverte dès 6 h, un supermarché ouvert jusqu'à 21 h ; un parc avec des jeux pour enfants et un terrain de sport ; bus fréquents vers le centre-ville. Le quartier est calme le soir. Il prévient que le stationnement est difficile près du marché le samedi.",
    origin: "Sujet rapporté par des candidats — Yaoundé, 17 juillet 2026",
  },
  {
    id: "eo2-y4",
    situation:
      "Je travaille à l'accueil d'une agence de location de voitures. Vous voulez louer une voiture pour vos vacances. Vous me posez des questions sur les différentes offres (tarifs, types de véhicules, assurances, etc.).",
    candidateRole: "Vous êtes le client qui veut louer une voiture de vacances.",
    examinerRole: "L'examinateur joue l'employé de l'agence de location de voitures.",
    examinerFacts:
      "L'agence propose petites voitures, familiales et véhicules tout-terrain. Tarifs : à partir d'environ 40 $ par jour pour une petite voiture, kilométrage illimité sur les locations d'une semaine. Assurance de base incluse, assurance complète en supplément. Conditions : permis de conduire depuis plus d'un an, carte bancaire pour la caution. Réservation possible en ligne ou à l'agence ; annulation gratuite jusqu'à 48 h avant.",
    origin: "Sujet rapporté par des candidats — Yaoundé, 17 juillet 2026",
  },
  {
    id: "eo2-y5",
    situation:
      "Je travaille à l'accueil d'une école de langues. Vous souhaitez apprendre une nouvelle langue étrangère. Vous me demandez des renseignements (organisation, enseignants, tarifs, etc.).",
    candidateRole: "Vous êtes la personne qui veut apprendre une langue étrangère.",
    examinerRole: "L'examinateur joue l'employé de l'école de langues.",
    examinerFacts:
      "L'école enseigne l'anglais, l'espagnol, l'allemand et le français, en groupes de 8 à 12 élèves ou en cours particuliers. Les enseignants sont diplômés et expérimentés. Organisation : test de niveau gratuit, cours le soir et le samedi pour les personnes qui travaillent, sessions de 3 mois. Tarifs : réduits pour les étudiants, paiement en plusieurs fois possible. Une première leçon d'essai est offerte.",
    origin: "Sujet rapporté par des candidats — Yaoundé, 17 juillet 2026",
  },
  // ----- Octobre 2026 (rapportés par des candidats) -----
  {
    id: "eo2-o1",
    situation:
      "Je suis votre voisin. Je mets en vente un meuble dont je n'ai plus besoin. Vous êtes intéressé(e) et vous me posez des questions sur ce meuble (prix, état, transport…).",
    candidateRole: "Vous êtes le voisin intéressé par le meuble.",
    examinerRole: "L'examinateur joue votre voisin, le vendeur du meuble.",
    examinerFacts:
      "Le voisin vend une grande armoire en bois massif, en très bon état, achetée il y a trois ans. Prix demandé : 150 $, légèrement négociable. Dimensions : deux mètres de haut, un mètre vingt de large ; elle se démonte en deux parties. Transport : à la charge de l'acheteur, mais le voisin peut aider à la descendre. Il la vend parce qu'il déménage dans un logement plus petit.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o2",
    situation:
      "Je suis un ami canadien. Je reviens d'un séjour à la montagne. Vous préparez un séjour semblable et vous me posez des questions sur le mien (lieu, activités, hébergement…).",
    candidateRole: "Vous êtes l'ami qui prépare un séjour à la montagne.",
    examinerRole: "L'examinateur joue votre ami canadien, revenu de la montagne.",
    examinerFacts:
      "L'ami est allé dans les Laurentides, à deux heures de route. Activités : randonnée, baignade dans un lac, vélo ; l'hiver, ski et raquettes. Hébergement : un chalet loué pour six personnes, environ 180 $ la nuit, réservé un mois à l'avance. Il conseille de partir tôt le vendredi pour éviter la circulation et d'emporter des vêtements chauds même en été, les soirées sont fraîches.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o3",
    situation:
      "Je suis un ami. Je fais du bénévolat dans une association de notre ville. Vous aimeriez vous engager aussi et vous me posez des questions sur ce bénévolat (types d'activités, publics, horaires…).",
    candidateRole: "Vous êtes la personne qui veut devenir bénévole.",
    examinerRole: "L'examinateur joue votre ami, bénévole dans l'association.",
    examinerFacts:
      "L'association aide les personnes âgées et les familles nouvellement arrivées : visites à domicile, aide aux devoirs, distribution de repas. Publics : surtout des seniors et des enfants. Horaires libres : à partir de deux heures par semaine, souvent le samedi matin. Aucune expérience demandée, juste une rencontre avec la responsable et une petite formation au début. L'ami trouve l'expérience très enrichissante humainement.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o4",
    situation:
      "Je suis un ami. J'ai passé une journée au zoo (aquarium / réserve naturelle) au Québec avec ma famille. Vous voulez y aller aussi et vous me posez des questions sur cette journée (animaux, tarifs, conseils…).",
    candidateRole: "Vous êtes l'ami qui prépare la visite du zoo.",
    examinerRole: "L'examinateur joue votre ami, qui a visité le zoo au Québec.",
    examinerFacts:
      "L'ami a visité le zoo dimanche dernier : animaux du Québec (ours, loups, orignaux) et une section aquarium. Billet : environ 45 $ par adulte, moins cher pour les enfants ; billets en ligne conseillés le week-end. Il faut prévoir trois à quatre heures. Conseils : arriver à l'ouverture, assister au repas des animaux à 11 h, prévoir un pique-nique car les restaurants sont chers. Parking gratuit.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o5",
    situation:
      "Je suis un ami. Je fais partie d'une troupe de théâtre amateur. Vous aimeriez vous inscrire aussi et vous me posez des questions sur la troupe (répétitions, spectacles, inscription…).",
    candidateRole: "Vous êtes la personne qui veut rejoindre la troupe de théâtre.",
    examinerRole: "L'examinateur joue votre ami, membre de la troupe.",
    examinerFacts:
      "La troupe répète le mardi et le jeudi soir dans une salle municipale. Deux spectacles par an, en décembre et en juin. Inscription en septembre, mais les nouveaux peuvent essayer une répétition avant de décider. Cotisation faible (environ 60 $ par an). Aucune expérience exigée : il y a aussi des rôles techniques (décors, costumes, éclairage). L'ambiance est conviviale, la troupe cherche justement de nouveaux membres.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o6",
    situation:
      "Je suis un collègue de travail. J'ai deux billets de spectacle en trop et je vous les propose. Vous me posez des questions sur ce spectacle et ces billets (date, lieu, genre, prix…).",
    candidateRole: "Vous êtes le collègue intéressé par les billets.",
    examinerRole: "L'examinateur joue votre collègue, qui propose les billets.",
    examinerFacts:
      "Le spectacle est un concert de musique classique, samedi prochain à 20 h, dans la grande salle du centre-ville. Le collègue a deux billets parce que ses parents ne peuvent plus venir. Prix d'origine : 55 $ le billet ; il les cède au même prix, ou un peu moins si les deux sont pris. Places côte à côte, au balcon, bonne visibilité. Il faut décider vite : une autre collègue est aussi intéressée.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o7",
    situation:
      "Je travaille à la réception d'un hôtel. Vous voulez organiser quelques jours à l'hôtel et vous me posez des questions sur l'établissement (petit-déjeuner, Wi-Fi, activités…).",
    candidateRole: "Vous êtes le client qui prépare un séjour à l'hôtel.",
    examinerRole: "L'examinateur joue le réceptionniste de l'hôtel.",
    examinerFacts:
      "L'hôtel est au centre-ville, près de la gare. Petit-déjeuner buffet de 6 h 30 à 10 h, inclus dans le tarif week-end. Wi-Fi gratuit partout, piscine et petite salle de sport au sous-sol. Chambres à partir de 110 $ la nuit ; annulation gratuite jusqu'à la veille. Activités proposées : visite guidée de la ville le samedi matin. Le réceptionniste demande les dates et le nombre de personnes.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o8",
    situation:
      "Je suis une amie. C'est bientôt l'anniversaire de ma sœur et je cherche un cadeau. Vous me posez des questions pour m'aider à choisir (goûts de la sœur, budget, idées…).",
    candidateRole: "Vous êtes l'amie qui aide à choisir le cadeau.",
    examinerRole: "L'examinateur joue votre amie, qui cherche un cadeau pour sa sœur.",
    examinerFacts:
      "La sœur a 25 ans, elle aime la lecture, la cuisine et les plantes ; elle déteste les parfums. Budget : environ 50 $. L'anniversaire est samedi prochain, avec un dîner en famille. L'amie hésite entre un livre de cuisine, une belle plante et un cours d'activité manuelle. La sœur vient d'emménager dans un nouvel appartement, donc un objet pour la maison peut aussi convenir.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o9",
    situation:
      "Je suis un ami qui habite à Québec. Vous venez d'arriver et vous cherchez un médecin. Vous me posez des questions pour trouver un médecin à Québec (adresses, prix, spécialités…).",
    candidateRole: "Vous êtes le nouvel arrivant qui cherche un médecin.",
    examinerRole: "L'examinateur joue votre ami, installé à Québec.",
    examinerFacts:
      "L'ami explique : il faut d'abord s'inscrire au guichet d'accès pour obtenir un médecin de famille, mais l'attente peut être longue. En attendant, les cliniques sans rendez-vous et les urgences pour les cas sérieux. La carte d'assurance maladie couvre les consultations ; certains services (certificats, examens particuliers) sont payants. Il conseille une clinique près de chez le candidat et donne le numéro d'Info-Santé (811) pour les conseils par téléphone.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o10",
    situation:
      "Je suis un étudiant. Je propose une chambre libre dans mon appartement en colocation. Vous cherchez un logement et vous me posez des questions sur la chambre et la colocation (règles, colocataires, loyer…).",
    candidateRole: "Vous êtes la personne qui cherche une chambre en colocation.",
    examinerRole: "L'examinateur joue l'étudiant qui propose la chambre.",
    examinerFacts:
      "La chambre est libre dès le mois prochain, meublée, avec une fenêtre sur la cour (calme). Loyer : 550 $ par mois, charges et Internet inclus — le prix est FIXE et non négociable, justement parce que toutes les charges sont déjà comprises ; si le candidat trouve ça cher ou demande une réduction, réponds poliment que le prix est fixe pour cette raison. Trois colocataires : deux étudiants et un jeune salarié ; cuisine, salle de bain et toilettes communes, partagées entre tous. Règles : pas de fête en semaine, un planning de nettoyage à tour de rôle garde les espaces communs toujours propres, invités acceptés s'ils préviennent. L'appartement est à dix minutes de l'université en bus.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o11",
    situation:
      "Je suis un professeur de français. Je donne des leçons individuelles. Vous voulez améliorer votre français et vous me posez des questions sur mes cours (expérience, méthode, prix…).",
    candidateRole: "Vous êtes la personne qui cherche des cours de français.",
    examinerRole: "L'examinateur joue le professeur de français.",
    examinerFacts:
      "Le professeur enseigne depuis dix ans, notamment à des candidats au TCF. Méthode : conversation, correction des erreurs, préparation ciblée aux épreuves ; premier cours d'évaluation gratuit. Prix : 40 $ de l'heure, tarif réduit si on prend un forfait de dix cours. Cours à domicile ou en ligne, horaires flexibles y compris le soir. Il demande l'objectif du candidat (examen, travail, immigration) pour adapter le programme.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o12",
    situation:
      "Je suis un ami déjà installé au Canada. Vous venez d'arriver et vous cherchez un appartement. Vous me posez des questions sur la recherche de logement après l'arrivée au Canada (quartiers, loyer, démarches…).",
    candidateRole: "Vous êtes le nouvel arrivant qui cherche un appartement.",
    examinerRole: "L'examinateur joue votre ami, installé au Canada.",
    examinerFacts:
      "L'ami conseille : chercher sur les sites d'annonces et les groupes de nouveaux arrivants ; prévoir un loyer mensuel selon le quartier (plus cher près du centre et des transports). Démarches : visite, dossier avec pièce d'identité et parfois lettre d'emploi ; bail d'un an en général. Il prévient contre les arnaques : ne jamais envoyer d'argent avant d'avoir visité. Les premiers mois, une colocation ou un logement temporaire peut aider.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o13",
    situation:
      "Je suis un ami. Je viens de regarder une série télévisée que j'ai adorée. Vous cherchez une série à regarder et vous me posez des questions sur la mienne (genres, acteurs, plateformes…).",
    candidateRole: "Vous êtes l'ami qui cherche une série à regarder.",
    examinerRole: "L'examinateur joue votre ami, qui vient de terminer la série.",
    examinerFacts:
      "La série est un drame historique en deux saisons de huit épisodes, avec des acteurs connus. Disponible sur une grande plateforme de streaming, avec sous-titres en français. L'ami a aimé les personnages et le rythme ; chaque épisode dure environ 50 minutes. Il prévient qu'il y a quelques scènes dures, donc pas pour les enfants. Il peut prêter son compte pour essayer le premier épisode.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o14",
    situation:
      "Je suis un employé d'un service d'expédition. Vous devez expédier un colis pour un ami et vous me posez des questions sur l'envoi (date limite, taille, prix…).",
    candidateRole: "Vous êtes le client qui expédie un colis pour un ami.",
    examinerRole: "L'examinateur joue l'employé du service d'expédition.",
    examinerFacts:
      "L'employé explique : délais de livraison de 2 à 5 jours ouvrables selon la destination ; pour une arrivée avant vendredi, dépôt au plus tard mardi midi. Taille maximale : 1 mètre de long, poids jusqu'à 30 kg. Prix selon le poids et la rapidité ; suivi en ligne inclus. Emballage : cartons vendus sur place, objets fragiles à déclarer. Certains produits sont interdits à l'envoi (liquides, batteries).",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o15",
    situation:
      "Je suis votre voisin. Vous venez d'emménager et vous me posez des questions sur le quartier (commerces, sorties, transports…).",
    candidateRole: "Vous êtes le nouvel habitant du quartier.",
    examinerRole: "L'examinateur joue votre voisin.",
    examinerFacts:
      "Le voisin présente le quartier : boulangerie et petit supermarché dans la rue, marché le mercredi et le samedi ; un parc avec des jeux pour enfants à cinq minutes ; cinéma et bibliothèque à quinze minutes à pied. Bus fréquents, station de métro à dix minutes. Le quartier est vivant le jour et calme la nuit ; le stationnement est le seul point faible.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o16",
    situation:
      "Je suis un ami. Je reviens d'un voyage à la montagne. Vous voulez faire le même voyage et vous me posez des questions sur le mien (hébergement, coût, saison…).",
    candidateRole: "Vous êtes l'ami qui prépare le même voyage à la montagne.",
    examinerRole: "L'examinateur joue votre ami, revenu du voyage.",
    examinerFacts:
      "L'ami a dormi dans un refuge puis un petit hôtel de village ; coût total d'environ 400 $ pour quatre jours (transport, hébergement, repas). Meilleure saison : septembre, pour les couleurs et le peu de monde ; l'hiver est plus cher. Il conseille de bonnes chaussures, une carte des sentiers et de réserver l'hébergement car les refuges sont petits. Le trajet en voiture dure trois heures.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o17",
    situation:
      "Je suis un ami installé au Canada. Vous allez vous installer au Canada et vous me posez des questions sur les transports avant votre arrivée (aéroport, transports en commun, voiture…).",
    candidateRole: "Vous êtes la personne qui va s'installer au Canada.",
    examinerRole: "L'examinateur joue votre ami, installé au Canada.",
    examinerFacts:
      "L'ami explique : depuis l'aéroport, bus express ou taxi vers le centre-ville (environ 45 minutes). En ville : métro et bus avec une carte mensuelle ; les applications mobiles donnent les horaires en temps réel. L'hiver, les transports sont fiables mais il faut prévoir les tempêtes de neige. La voiture n'est pas indispensable au centre, mais utile pour sortir de la ville ; le permis étranger est accepté les premiers mois selon la province.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o18",
    situation:
      "Je suis votre voisin. Je pars vivre à l'étranger et je vends mes meubles avant de partir. Vous me posez des questions sur ces meubles (liste, prix, état…).",
    candidateRole: "Vous êtes le voisin intéressé par les meubles.",
    examinerRole: "L'examinateur joue votre voisin, qui part à l'étranger.",
    examinerFacts:
      "Le voisin part dans un mois et vend presque tout : canapé, table et chaises, lit, bureau et électroménager. Tout a moins de quatre ans et fonctionne bien ; prix très réduits car il faut vider l'appartement rapidement. Visite possible le soir et le week-end. L'acheteur doit organiser le transport, mais le voisin peut garder les meubles jusqu'à la fin du mois.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o19",
    situation:
      "Je suis un ami installé au Canada, père de famille. Vous allez arriver au Canada avec vos enfants et vous me posez des questions sur les écoles pour les enfants (niveaux, matières, horaires, coûts…).",
    candidateRole: "Vous êtes le parent qui prépare l'arrivée au Canada.",
    examinerRole: "L'examinateur joue votre ami, père de famille au Canada.",
    examinerFacts:
      "L'ami explique : école publique gratuite, inscription au centre de services scolaire avec acte de naissance et preuve d'adresse. Niveaux : primaire puis secondaire ; classes d'accueil pour les enfants qui doivent renforcer le français ou l'anglais selon la province. Horaires : environ 8 h à 15 h 30, service de garde avant et après (payant, prix modéré). Matières : français, mathématiques, sciences, sport, arts. Le transport scolaire est gratuit au-delà d'une certaine distance.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o20",
    situation:
      "Je suis un ami installé au Canada. Vous venez d'arriver et vous voulez rencontrer des gens. Vous me posez des questions sur les moyens de faire des rencontres au Canada (activités, clubs, endroits…).",
    candidateRole: "Vous êtes le nouvel arrivant qui veut rencontrer des gens.",
    examinerRole: "L'examinateur joue votre ami, installé au Canada.",
    examinerFacts:
      "L'ami conseille : les clubs de sport et les cours collectifs, le bénévolat (très répandu au Canada), les activités des centres communautaires et des bibliothèques, les groupes de conversation pour nouveaux arrivants. Les applications de rencontres amicales et les événements des associations culturelles fonctionnent bien aussi. Il prévient que l'hiver, les gens sortent moins : c'est au printemps que tout redémarre. Il propose de présenter le candidat à son groupe de randonnée.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o21",
    situation:
      "Je suis un ami installé au Canada. Vous cherchez à louer un logement au Canada et vous me posez des questions sur la marche à suivre (formalités, quartiers, loyer…).",
    candidateRole: "Vous êtes la personne qui cherche un logement au Canada.",
    examinerRole: "L'examinateur joue votre ami, installé au Canada.",
    examinerFacts:
      "L'ami explique les formalités : visiter le logement, remplir une demande, parfois une enquête de crédit ; le bail précise loyer, durée et règles (animaux, fumeur). Loyers : très variables selon la ville et le quartier ; près des transports, c'est plus cher mais pratique sans voiture. Il conseille de vérifier ce qui est inclus (chauffage, électricité) et de tout photographier à l'entrée. Attention aux annonces trop belles pour être vraies.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o22",
    situation:
      "Je suis un collègue. J'ai eu un petit accident pendant la visite d'un lieu avec des amis. Vous me posez des questions sur ce qui s'est passé (lieu, blessure, soins…).",
    candidateRole: "Vous êtes le collègue qui prend des nouvelles.",
    examinerRole: "L'examinateur joue votre collègue, qui a eu l'accident.",
    examinerFacts:
      "Le collègue s'est tordu la cheville en descendant les marches d'un site touristique, le week-end dernier. Rien de grave : radio à l'hôpital, pas de fracture, mais une attelle et quelques jours de repos. Les amis l'ont aidé et conduit aux urgences ; l'attente a été longue mais les soins étaient gratuits avec la carte d'assurance maladie. Il marche avec une canne cette semaine et plaisante sur sa mésaventure.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o23",
    situation:
      "Je suis une amie canadienne. Nous ne nous sommes pas vus depuis longtemps et nous nous retrouvons. Vous me posez des questions pour prendre de mes nouvelles (vie au Canada, travail, famille…).",
    candidateRole: "Vous êtes l'ami qui retrouve son amie canadienne.",
    examinerRole: "L'examinateur joue votre amie canadienne.",
    examinerFacts:
      "L'amie raconte : elle a déménagé à Montréal il y a deux ans pour un nouvel emploi dans une école ; elle s'est bien adaptée, même aux hivers. Elle s'est mariée l'an dernier et attend un enfant. Elle suit des cours de perfectionnement le soir. Elle propose de se voir plus souvent et invite le candidat à un repas chez elle le week-end prochain.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o24",
    situation:
      "Je travaille pour une agence de location de chalets. Vous voulez réserver un chalet au bord de la mer et vous me posez des questions sur la location (dates, conditions, tarif…).",
    candidateRole: "Vous êtes le client qui réserve un chalet au bord de la mer.",
    examinerRole: "L'examinateur joue l'employé de l'agence de location de chalets.",
    examinerFacts:
      "L'agence propose des chalets de 4 à 10 personnes au bord de la mer. Tarifs : selon la saison, environ 900 à 1 600 $ la semaine ; haute saison (juillet-août) vite complète. Conditions : acompte de 30 % à la réservation, caution pour le ménage, arrivée à partir de 16 h et départ à 11 h. Draps fournis sur demande, animaux acceptés dans certains chalets. L'employé demande les dates et le nombre de personnes.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o25",
    situation:
      "Je travaille à l'accueil d'une école de danse. Vous voulez vous inscrire à des cours de danse et vous me posez des questions sur l'école (niveaux, prix, horaires, styles…).",
    candidateRole: "Vous êtes la personne qui veut s'inscrire aux cours de danse.",
    examinerRole: "L'examinateur joue l'employé de l'école de danse.",
    examinerFacts:
      "L'école propose salsa, danse classique, hip-hop et danses de salon, pour débutants et confirmés. Horaires : cours le soir en semaine et le samedi matin. Prix : environ 180 $ par session de trois mois, premier cours d'essai gratuit. Tenue : vêtements souples, chaussures de danse conseillées mais pas obligatoires au début. Spectacle de fin d'année pour ceux qui le souhaitent.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o26",
    situation:
      "Je suis un ami. Je suis allé au cinéma hier soir. Vous me posez des questions sur le film que j'ai vu (titre, genre, histoire, acteurs…).",
    candidateRole: "Vous êtes l'ami curieux au sujet du film.",
    examinerRole: "L'examinateur joue votre ami, qui est allé au cinéma.",
    examinerFacts:
      "L'ami a vu une comédie dramatique québécoise dont il donne le titre ; l'histoire suit une famille qui se retrouve après des années. Acteurs appréciés, images magnifiques. Le film dure deux heures ; la fin l'a ému. Il conseille de le voir en version originale. Séances tous les soirs à 19 h et 21 h 30 dans le cinéma du centre-ville.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o27",
    situation:
      "Je suis un ami. Je reviens de deux semaines de vacances au Canada. Vous préparez votre propre voyage au Canada et vous me posez des questions sur le mien (itinéraire, budget, conseils…).",
    candidateRole: "Vous êtes l'ami qui prépare son voyage au Canada.",
    examinerRole: "L'examinateur joue votre ami, revenu de deux semaines au Canada.",
    examinerFacts:
      "L'ami a visité Montréal, Québec et un parc national ; il a voyagé en train et en voiture de location. Budget total : environ 2 500 $ (vol, hébergements, repas, activités). Conseils : réserver les hébergements tôt, prévoir des journées libres, goûter la poutine et visiter un marché. La météo change vite : emporter des vêtements pour toutes les saisons. Il recommande au moins trois jours à Québec, sa ville préférée du voyage.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o28",
    situation:
      "Je travaille dans une agence de location de voitures au Québec. Vous voulez louer une voiture pour vos vacances au Québec et vous me posez des questions sur la location (modèles, tarifs, conditions…).",
    candidateRole: "Vous êtes le client qui loue une voiture au Québec.",
    examinerRole: "L'examinateur joue l'employé de l'agence de location au Québec.",
    examinerFacts:
      "L'agence propose voitures compactes, familiales et VUS (utiles l'hiver). Tarifs : à partir de 55 $ par jour, kilométrage souvent limité à 200 km par jour, supplément au-delà. Conditions : permis valide, 21 ans minimum (25 ans pour certaines catégories), carte de crédit pour la caution. Assurance responsabilité incluse. L'employé conseille de réserver à l'avance en été et de vérifier les pneus d'hiver, obligatoires au Québec en saison froide.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o29",
    situation:
      "Je suis un ami. Nous préparons ensemble une sortie en famille pour dimanche prochain. Vous me posez des questions et me faites des propositions pour organiser cette sortie (lieu, activités, repas…).",
    candidateRole: "Vous êtes l'ami qui organise la sortie de dimanche.",
    examinerRole: "L'examinateur joue votre ami, qui participe à l'organisation.",
    examinerFacts:
      "L'ami a deux enfants de 5 et 8 ans ; il propose un parc avec aire de jeux et possibilité de pique-nique, ou la visite d'une ferme pédagogique à 30 minutes. Il faut prévoir le repas (sandwichs ou petit restaurant), les boissons et une solution en cas de pluie (musée ou cinéma). Départ vers 10 h pour profiter de la journée ; retour avant 18 h car les enfants se couchent tôt. Il demande ce que le candidat propose comme activité.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o30",
    situation:
      "Je suis un voisin. Nous nous rencontrons dans l'ascenseur de l'immeuble et nous commençons à discuter. Vous me posez des questions sur la vie dans le quartier (habitants, commerces, ambiance…).",
    candidateRole: "Vous êtes le nouvel habitant qui discute dans l'ascenseur.",
    examinerRole: "L'examinateur joue votre voisin, rencontré dans l'ascenseur.",
    examinerFacts:
      "Le voisin habite l'immeuble depuis cinq ans : les habitants sont plutôt discrets mais serviables, beaucoup de familles et quelques retraités. Commerces en bas de l'immeuble, parc à deux rues. L'immeuble est calme, bien entretenu ; concierge présent le matin. Le voisin invite le candidat à passer un jour prendre un café pour faire connaissance.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o31",
    situation:
      "Je suis un collègue. Nous organisons la fête de départ en retraite d'un autre collègue. Vous me posez des questions et me proposez des idées pour cette fête (date, lieu, cadeau…).",
    candidateRole: "Vous êtes le collègue qui organise la fête de départ.",
    examinerRole: "L'examinateur joue votre collègue, qui participe à l'organisation.",
    examinerFacts:
      "Le collègue qui part a travaillé 30 ans dans l'entreprise ; il aime la musique et les voyages. Idées : un repas au restaurant près du bureau un vendredi midi, ou une fête dans la salle commune avec un buffet. Cadeau commun : une cagnotte circule (environ 20 $ par personne) pour offrir un beau livre de voyage ou un week-end. Il faudra un petit discours et peut-être un album photo souvenir. La date doit être avant son dernier jour, le 28.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o32",
    situation:
      "Je travaille à l'accueil d'une école au Québec. Vous venez d'arriver au Québec et vous voulez inscrire votre enfant à l'école. Vous me posez des questions sur l'inscription et l'école (documents, horaires, niveaux…).",
    candidateRole: "Vous êtes le parent qui inscrit son enfant à l'école au Québec.",
    examinerRole: "L'examinateur joue l'employé de l'accueil de l'école.",
    examinerFacts:
      "L'employé explique : documents demandés (acte de naissance, preuve d'adresse, carnet de vaccination) ; inscription possible toute l'année au centre de services scolaire ou à l'école du quartier. Horaires : 8 h à 15 h 30 environ, service de garde le matin et le soir (environ 9 $ par jour). Classes d'accueil si l'enfant doit renforcer son français. Transport scolaire gratuit selon la distance. La rentrée des nouveaux peut se faire en cours d'année, avec un accompagnement.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o33",
    situation:
      "Je suis un ami. Je vends mon vélo. Vous êtes intéressé(e) et vous me posez des questions sur ce vélo (couleur, état, modèle, prix…).",
    candidateRole: "Vous êtes l'ami intéressé par le vélo.",
    examinerRole: "L'examinateur joue votre ami, le vendeur du vélo.",
    examinerFacts:
      "Le vélo est un modèle de ville bleu, acheté il y a deux ans et très peu utilisé (l'ami a déménagé près de son travail). Freins et pneus vérifiés récemment, antivol et panier inclus. Prix : 180 $, légèrement négociable. Il est possible de l'essayer ce week-end. L'ami le vend uniquement parce qu'il manque de place dans son appartement.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o34",
    situation:
      "Je suis un ami. J'ai visité un parc d'attractions avec mes enfants le week-end dernier. Vous me posez des questions sur ce parc (attractions, prix, conseils…).",
    candidateRole: "Vous êtes l'ami qui veut visiter le parc d'attractions.",
    examinerRole: "L'examinateur joue votre ami, qui a visité le parc.",
    examinerFacts:
      "Le parc propose des manèges doux pour les petits et des montagnes russes pour les plus grands ; spectacles et parade en fin de journée. Billet familial moins cher en ligne ; gratuit pour les moins de 3 ans. Conseils : arriver tôt, commencer par les attractions les plus demandées, prévoir crème solaire et eau. Restauration sur place assez chère ; aire de pique-nique à l'entrée. Les enfants ont adoré, surtout le spectacle de l'après-midi.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o35",
    situation:
      "Je suis un ami. Je loue chaque été une maison au bord de la mer. Vous voulez faire la même chose et vous me posez des questions sur cette location (période, prix, équipement…).",
    candidateRole: "Vous êtes l'ami intéressé par la location au bord de la mer.",
    examinerRole: "L'examinateur joue votre ami, qui loue la maison chaque été.",
    examinerFacts:
      "La maison est à 200 mètres de la plage, pour six personnes, avec jardin et terrasse. Prix : environ 1 200 $ la semaine en juillet, beaucoup moins en juin et septembre. Réservation dès janvier pour l'été, directement auprès du propriétaire (site d'annonces). Équipement : cuisine complète, machine à laver, vélos. L'ami conseille les semaines de septembre : mer encore chaude et presque personne.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o36",
    situation:
      "Je suis votre voisin. Je pars en voyage et je cherche quelqu'un pour garder mon enfant pendant mon absence. Vous acceptez peut-être et vous me posez des questions sur cette garde (durée, habitudes, consignes…).",
    candidateRole: "Vous êtes le voisin qui va peut-être garder l'enfant.",
    examinerRole: "L'examinateur joue votre voisin, le parent de l'enfant.",
    examinerFacts:
      "Le voisin part quatre jours pour son travail. L'enfant a 8 ans, il est autonome et calme ; école à dix minutes à pied, devoirs le soir avant le dîner. Pas d'allergie ; coucher à 20 h 30 avec une histoire. Les grands-parents habitent la même ville en cas d'urgence, et le voisin reste joignable par téléphone. Il propose une compensation et ramènera un cadeau du voyage.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o37",
    situation:
      "Je suis un ami. Je déménage le mois prochain et j'ai besoin d'aide. Vous me posez des questions pour préparer mon déménagement et savoir comment m'aider (date, meubles, transport…).",
    candidateRole: "Vous êtes l'ami qui va aider au déménagement.",
    examinerRole: "L'examinateur joue votre ami, qui déménage.",
    examinerFacts:
      "L'ami déménage le samedi 15, dans un appartement à vingt minutes de l'actuel. Il a déjà loué un petit camion et acheté des cartons. Meubles lourds : un canapé, une armoire et un piano droit — c'est pour le piano qu'il faut le plus de bras. Il cherche quatre ou cinq personnes le matin dès 9 h ; pizza et boissons offertes à midi. L'ancien appartement est au troisième étage sans ascenseur, le nouveau au premier avec ascenseur.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o38",
    situation:
      "Je suis un ami. Je pratique une activité physique régulièrement. Vous voulez vous mettre au sport et vous me posez des questions sur mon activité (sport, fréquence, bienfaits…).",
    candidateRole: "Vous êtes l'ami qui veut commencer une activité physique.",
    examinerRole: "L'examinateur joue votre ami, sportif régulier.",
    examinerFacts:
      "L'ami fait de la course à pied trois fois par semaine, environ 45 minutes, souvent le matin avant le travail. Il a commencé il y a deux ans, progressivement, avec une application gratuite. Bienfaits : meilleur sommeil, moins de stress, plus d'énergie. Équipement : de bonnes chaussures suffisent au début. Il propose au candidat de l'accompagner dimanche pour une première sortie douce, et conseille de consulter un médecin avant de commencer si on n'a pas fait de sport depuis longtemps.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o39",
    situation:
      "Je travaille à l'accueil d'une bibliothèque. Vous voulez emprunter des documents et vous me posez des questions sur l'abonnement et les emprunts (tarifs, durée, nombre…).",
    candidateRole: "Vous êtes la personne qui veut s'abonner à la bibliothèque.",
    examinerRole: "L'examinateur joue l'employé de la bibliothèque.",
    examinerFacts:
      "L'abonnement est gratuit pour les habitants de la ville, sur présentation d'une pièce d'identité et d'un justificatif de domicile. Emprunts : jusqu'à 10 documents (livres, films, magazines) pour trois semaines, renouvelables en ligne. Retards : petite amende par jour, mais les rappels sont envoyés par courriel. La bibliothèque propose aussi des ordinateurs, des ateliers et des heures de conte pour les enfants. Horaires : fermée le lundi.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o40",
    situation:
      "Je suis votre voisin. Je suis des cours de jardinage et je vous en parle. Vous êtes intéressé(e) et vous me posez des questions sur ces cours (contenu, horaires, prix…).",
    candidateRole: "Vous êtes le voisin intéressé par les cours de jardinage.",
    examinerRole: "L'examinateur joue votre voisin, élève des cours de jardinage.",
    examinerFacts:
      "Les cours ont lieu le samedi matin au jardin communautaire, de mars à octobre. Contenu : préparer la terre, semer, entretenir un potager, jardiner sans produits chimiques. Prix modique (environ 40 $ pour la saison), outils fournis au début. Le groupe est petit et l'ambiance amicale ; chacun repart avec des légumes du jardin commun. Inscription auprès de l'association du quartier ; débutants bienvenus.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o41",
    situation:
      "Je travaille dans une école de danse. Vous hésitez à vous inscrire et vous me posez des questions sur l'école (types de danse, horaires, tarifs…).",
    candidateRole: "Vous êtes la personne intéressée par l'école de danse.",
    examinerRole: "L'examinateur joue l'employé de l'école de danse.",
    examinerFacts:
      "L'école enseigne la danse classique, le modern jazz, la salsa et le tango, pour enfants et adultes, débutants acceptés dans tous les cours. Horaires : le soir après 18 h et le samedi. Tarifs : environ 150 $ par trimestre pour un cours hebdomadaire ; cours d'essai gratuit. Un spectacle est organisé en fin d'année. L'employé demande l'âge et le style préféré pour orienter vers le bon cours.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o42",
    situation:
      "Je travaille à l'accueil de la piscine de votre quartier. Vous voulez suivre des cours de natation et vous me posez des questions sur ces cours (niveaux, horaires, tarifs…).",
    candidateRole: "Vous êtes la personne qui veut suivre des cours de natation.",
    examinerRole: "L'examinateur joue l'employé de la piscine du quartier.",
    examinerFacts:
      "La piscine propose des cours pour débutants (apprendre à nager), perfectionnement et aquagym. Cours en groupe de huit maximum, deux fois par semaine, le matin tôt ou le soir. Tarifs : environ 90 $ pour une session de huit semaines ; bonnet obligatoire, casiers gratuits. Test de niveau gratuit pour choisir le bon groupe. Inscription à l'accueil ou en ligne, places limitées.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o43",
    situation:
      "Je suis un ami. Je joue d'un instrument de musique et je donne parfois des concerts. Vous me posez des questions sur ma pratique (instrument, apprentissage, concerts…).",
    candidateRole: "Vous êtes l'ami curieux au sujet de la musique.",
    examinerRole: "L'examinateur joue votre ami, musicien amateur.",
    examinerFacts:
      "L'ami joue du violon depuis l'enfance ; il a appris au conservatoire puis a continué seul. Il joue dans un petit orchestre amateur qui répète le mercredi soir et donne trois concerts par an, souvent gratuits, dans des églises ou des salles municipales. Le prochain concert a lieu le mois prochain ; il peut obtenir des places. Il pratique environ une heure par jour et conseille de commencer par des cours en groupe, moins chers et motivants.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o44",
    situation:
      "Je suis un étudiant. Il y a une chambre libre dans ma colocation. Vous cherchez un logement étudiant et vous me posez des questions sur cette chambre (loyer, colocataires, emplacement…).",
    candidateRole: "Vous êtes l'étudiant qui cherche une chambre.",
    examinerRole: "L'examinateur joue l'étudiant de la colocation.",
    examinerFacts:
      "La chambre est petite mais lumineuse, meublée (lit, bureau, armoire), libre tout de suite. Loyer : 480 $ par mois tout compris — prix FIXE, non négociable, car l'eau, l'électricité et Internet sont déjà inclus ; si le candidat négocie, explique-le poliment avec cette raison. Deux colocataires, étudiants en master, plutôt calmes en semaine ; cuisine et salle de bain partagées, avec un planning de nettoyage commun. Appartement à quinze minutes à pied du campus, supermarché en bas de l'immeuble. Visites possibles cette semaine ; bail jusqu'à la fin de l'année universitaire, renouvelable.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o45",
    situation:
      "Je suis un habitant de votre immeuble. Vous venez d'arriver et vous me posez des questions sur l'immeuble (règles, habitants, espaces communs…).",
    candidateRole: "Vous êtes le nouvel habitant de l'immeuble.",
    examinerRole: "L'examinateur joue un habitant de l'immeuble.",
    examinerFacts:
      "L'habitant explique : règles principales — calme après 22 h, pas de bruit le dimanche matin, tri des déchets obligatoire. Espaces communs : cour avec quelques bancs, local à vélos, buanderie au sous-sol avec machines payantes. Le concierge est présent du lundi au vendredi. Les habitants sont de tous âges ; une fête des voisins est organisée chaque printemps. Le stationnement dans la cour est réservé et payant.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o46",
    situation:
      "Je suis un ami. Je fais partie d'un club de randonnée. Vous voulez découvrir cette activité et vous me posez des questions sur le club (niveaux, lieux, participants…).",
    candidateRole: "Vous êtes l'ami intéressé par le club de randonnée.",
    examinerRole: "L'examinateur joue votre ami, membre du club de randonnée.",
    examinerFacts:
      "Le club organise une sortie chaque dimanche : niveaux débutant (10 km, peu de dénivelé) et confirmé (jusqu'à 25 km en montagne). Participants : une vingtaine de personnes de tous âges, ambiance détendue. Départ en covoiturage depuis le parking de la mairie à 8 h. Cotisation annuelle faible ; il suffit de bonnes chaussures et d'un sac à dos. La première sortie d'essai est gratuite et l'ami propose d'inscrire le candidat pour dimanche prochain.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o47",
    situation:
      "Je suis un collègue. Je participe à un club de jeux de société. Vous êtes intéressé(e) et vous me posez des questions sur ce club (jeux, réunions, membres…).",
    candidateRole: "Vous êtes le collègue intéressé par le club de jeux de société.",
    examinerRole: "L'examinateur joue votre collègue, membre du club.",
    examinerFacts:
      "Le club se réunit chaque vendredi soir dans une salle prêtée par la mairie. Jeux : jeux de stratégie, jeux de cartes et jeux d'ambiance ; chacun peut apporter les siens. Une quinzaine de membres, de 20 à 60 ans. Participation gratuite, il suffit de s'inscrire sur le groupe en ligne. Le collègue propose au candidat de venir essayer vendredi prochain ; débutants bienvenus, les règles sont expliquées sur place.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o48",
    situation:
      "Je suis un ami. Je reviens d'un week-end dans une ville que vous ne connaissez pas. Vous me posez des questions sur les lieux à explorer dans cette ville (monuments, quartiers, restaurants…).",
    candidateRole: "Vous êtes l'ami qui veut visiter la même ville.",
    examinerRole: "L'examinateur joue votre ami, revenu du week-end.",
    examinerFacts:
      "L'ami décrit la ville : un vieux quartier avec une cathédrale et des rues piétonnes, un marché couvert le matin, un musée d'art moderne très apprécié. Il conseille de loger près de la gare, de tout faire à pied, et donne le nom d'un petit restaurant familial où il a très bien mangé pour pas cher. Deux jours suffisent pour l'essentiel ; il déconseille la voiture, le stationnement est presque impossible dans le centre.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o49",
    situation:
      "Je suis un ami qui habite à Montréal. Vous venez d'arriver à Montréal et vous me posez des questions sur les commerces proches de chez vous (magasins, services, lieux…).",
    candidateRole: "Vous êtes le nouvel arrivant à Montréal.",
    examinerRole: "L'examinateur joue votre ami, qui habite à Montréal.",
    examinerFacts:
      "L'ami décrit le quartier : un supermarché ouvert jusqu'à 23 h, une boulangerie française très réputée, un marché public le week-end. Services : pharmacie ouverte le dimanche, banque et bureau de poste à dix minutes. Il conseille les petits commerces de la rue principale, souvent moins chers que les grandes surfaces, et prévient que beaucoup de commerces ferment tôt le dimanche.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o50",
    situation:
      "Je suis un ami. Je connais bien les restaurants de notre quartier. Vous organisez un anniversaire et vous me posez des questions sur ces restaurants (cuisine, prix, réservation…).",
    candidateRole: "Vous êtes l'ami qui organise l'anniversaire.",
    examinerRole: "L'examinateur joue votre ami, qui connaît les restaurants du quartier.",
    examinerFacts:
      "L'ami propose trois adresses : un restaurant italien convivial (menus autour de 35 $), un restaurant gastronomique pour les grandes occasions (plus cher, réservation indispensable), et un buffet asiatique pratique pour les grands groupes. Pour un anniversaire de 12 personnes, il conseille l'italien : salle privatisable gratuitement, gâteau extérieur accepté. Il faut réserver au moins deux semaines à l'avance le samedi.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o51",
    situation:
      "Je suis un collègue. Je vends des billets pour un festival qui a lieu bientôt. Vous êtes intéressé(e) et vous me posez des questions sur ce festival et ces billets (programme, prix, dates…).",
    candidateRole: "Vous êtes le collègue intéressé par les billets du festival.",
    examinerRole: "L'examinateur joue votre collègue, qui vend les billets.",
    examinerFacts:
      "Le festival dure trois jours (vendredi à dimanche) : concerts en plein air, spectacles de rue et stands de cuisine. Le collègue vend deux pass trois jours à 90 $ pièce (au lieu de 120 $) parce que ses amis se sont désistés. Le programme complet est sur le site du festival ; les têtes d'affiche jouent le samedi soir. Camping possible sur place, navettes depuis la gare. Il conseille de décider avant mercredi.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o52",
    situation:
      "Je suis un ami. Je propose un logement à partager. Vous cherchez un logement et vous me posez des questions sur celui-ci (pièces, loyer, autres habitants…).",
    candidateRole: "Vous êtes la personne qui cherche un logement à partager.",
    examinerRole: "L'examinateur joue votre ami, qui propose le logement.",
    examinerFacts:
      "Le logement est une grande maison avec quatre chambres, dont deux libres ; jardin et garage partagés. Loyer : 500 $ par personne, charges comprises. Les autres habitants : un couple de jeunes travailleurs et un étudiant ; ambiance calme, repas communs parfois le dimanche. La maison est à vingt minutes du centre en bus. Visite possible samedi ; emménagement dès le mois prochain.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o53",
    situation:
      "Je suis un collègue. Je vends ma voiture. Vous êtes intéressé(e) et vous me posez des questions sur cette voiture (prix, modèle, état…).",
    candidateRole: "Vous êtes le collègue intéressé par la voiture.",
    examinerRole: "L'examinateur joue votre collègue, le vendeur de la voiture.",
    examinerFacts:
      "La voiture est une berline compacte de cinq ans, 90 000 km, essence, boîte automatique. Entretien complet chez le garagiste, factures disponibles ; pneus d'hiver inclus. Prix : 12 500 $, négociable dans une limite raisonnable. Le collègue la vend parce qu'il passe à une voiture électrique. Essai possible cette semaine après le travail ; la voiture est visible sur le parking de l'entreprise.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o54",
    situation:
      "Je suis un ami. Mon enfant a fait un séjour linguistique à l'étranger. Vous envisagez la même chose pour votre enfant et vous me posez des questions sur ce séjour (pays, durée, coût…).",
    candidateRole: "Vous êtes le parent intéressé par le séjour linguistique.",
    examinerRole: "L'examinateur joue votre ami, dont l'enfant a fait le séjour.",
    examinerFacts:
      "L'enfant de l'ami (14 ans) est parti trois semaines en Angleterre, dans une famille d'accueil, avec des cours le matin et des activités l'après-midi. Coût total : environ 2 200 $ (voyage, cours, hébergement). L'organisme s'occupe de tout et envoie des nouvelles régulières. L'enfant est revenu enchanté et beaucoup plus à l'aise à l'oral. L'ami conseille de réserver tôt et de choisir une famille avec un enfant du même âge.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
  {
    id: "eo2-o55",
    situation:
      "Je suis un voisin. Vous venez d'arriver dans le quartier et vous me posez des questions sur les commerces du quartier (heures d'ouverture, magasins, boulangeries…).",
    candidateRole: "Vous êtes le nouvel arrivant dans le quartier.",
    examinerRole: "L'examinateur joue votre voisin.",
    examinerFacts:
      "Le voisin détaille : boulangerie ouverte de 6 h 30 à 20 h (fermée le lundi), petit supermarché jusqu'à 21 h, pharmacie ouverte le dimanche matin à tour de rôle avec les autres pharmacies. Le marché a lieu le mercredi et le samedi matin sur la place. Il y a aussi une librairie, un salon de coiffure et un café très fréquenté par les habitants. Tout se fait à pied dans le quartier.",
    origin: "Sujet rapporté par des candidats — octobre 2026",
  },
];

export type SpeakingTask3 = {
  id: string;
  topic: string;
  origin: string; // provenance affichée au candidat
  rank?: number; // rang au classement des sujets les plus rapportés (mocko.ai)
  // Fiche de l'examinateur (jamais montrée au candidat) : les faits et les
  // angles des deux camps sur ce sujet, pour relancer le candidat avec des
  // contre-arguments concrets plutôt que des questions génériques.
  examinerBrief?: string;
};

export const SPEAKING_TASK3: SpeakingTask3[] = [
  {
    id: "eo3-fei",
    topic: "Participer à une activité humanitaire est une expérience enrichissante. Qu'en pensez-vous ?",
    origin: "Exemple officiel publié par France Éducation international",
    examinerBrief:
      "Faits et angles : le bénévolat peut être local (banques alimentaires, associations de quartier) ou international (missions de quelques semaines à plusieurs mois) ; il développe des compétences réelles (organisation, langues, travail d'équipe) et un réseau. Contre-arguments concrets à lancer : le « volontourisme » (missions courtes payantes qui aident peu les populations), l'engagement qui s'arrête dès que la vie professionnelle reprend, et le fait que les associations ont surtout besoin de régularité, pas d'un passage unique.",
  },
  // ----- Les sujets les plus répétés, tous examens confondus (classement
  // par fréquence des sujets rapportés par les candidats, source : mocko.ai).
  // Les rangs 11 à 16 ont aussi été rapportés à la session du 17 juillet 2026
  // à Yaoundé.
  { id: "eo3-f1", topic: "Faire des études permet de réussir sa carrière professionnelle. Qu'en pensez-vous ?", origin: "Sujet rapporté par des candidats — parmi les plus fréquents", rank: 1, examinerBrief: "Faits et angles : certains métiers exigent un diplôme (médecine, droit, enseignement) et les diplômés accèdent en moyenne à des salaires plus élevés ; mais l'expérience, le réseau et les compétences pratiques comptent autant, des entrepreneurs et artisans réussissent sans longues études, et un diplôme ne garantit ni un emploi ni une promotion. Contre-argument à lancer : « Pourtant, certains réussissent très bien sans diplôme — qu'est-ce qui fait vraiment la différence, selon vous ? »" },
  { id: "eo3-f2", topic: "Apprendre la langue du pays où l'on vit est essentiel pour s'intégrer. Êtes-vous d'accord ?", origin: "Sujet rapporté par des candidats — parmi les plus fréquents", rank: 2, examinerBrief: "Faits et angles : la langue conditionne l'accès à l'emploi qualifié, aux services (santé, administration), à l'école des enfants et à la vie sociale ; sans elle, beaucoup de nouveaux arrivants restent dans des emplois sous-qualifiés. Nuances : l'intégration passe aussi par le travail, les associations et les voisins ; apprendre une langue adulte prend des années, et on peut être intégré à sa communauté avant de la maîtriser. Contre-argument à lancer : « Certains vivent des années dans un pays sans parler la langue et se sentent intégrés — qu'en pensez-vous ? »" },
  { id: "eo3-f3", topic: "La voiture est indispensable dans notre vie. Êtes-vous d'accord ?", origin: "Sujet rapporté par des candidats — parmi les plus fréquents", rank: 3, examinerBrief: "Faits et angles : à la campagne et dans les petites villes sans transports en commun, la voiture est souvent le seul moyen de travailler, de faire les courses et d'aller chez le médecin ; en grande ville, métro, bus, vélo et covoiturage la rendent optionnelle. Coûts concrets : achat, essence, assurance, entretien, stationnement — et pollution. Contre-argument à lancer selon la position du candidat : « Et pour quelqu'un qui vit à la campagne, sans aucun bus ? » ou « Pourtant, en ville, entre le métro et le vélo, est-elle vraiment indispensable ? »" },
  { id: "eo3-f4", topic: "Travailler jusqu'à 70 ans, est-ce une bonne idée ?", origin: "Sujet rapporté par des candidats — parmi les plus fréquents", rank: 4, examinerBrief: "Faits et angles : l'espérance de vie augmente et les systèmes de retraite sont sous pression financière, ce qui pousse les États à reculer l'âge de départ ; mais tout dépend du métier — un travail de bureau n'use pas comme le bâtiment ou les soins — et de la santé. Certains seniors veulent continuer (revenu, lien social, sentiment d'utilité), d'autres attendent la retraite depuis des années. Contre-argument à lancer : « Est-ce juste de demander la même chose à un maçon et à un comptable ? »" },
  { id: "eo3-f5", topic: "Pensez-vous que l'autorité soit indispensable dans l'éducation d'un enfant ?", origin: "Sujet rapporté par des candidats — parmi les plus fréquents", rank: 5, examinerBrief: "Faits et angles : les enfants ont besoin d'un cadre et de limites constantes pour se sentir en sécurité et apprendre la vie en société ; mais l'autorité peut aller de la règle expliquée à la punition systématique, et l'excès produit peur ou révolte plutôt que respect. Les styles éducatifs varient selon les cultures et les époques. Contre-argument à lancer : « Où placez-vous la limite entre autorité nécessaire et autorité excessive ? Donnez-moi un exemple concret. »" },
  { id: "eo3-f6", topic: "Il est plus facile de vivre seul(e) qu'en famille. Qu'en pensez-vous ?", origin: "Sujet rapporté par des candidats — parmi les plus fréquents", rank: 6, examinerBrief: "Faits et angles : vivre seul donne liberté et tranquillité, mais le loyer et les charges sont payés par une seule personne et la solitude pèse, surtout en vieillissant ; la vie de famille partage les coûts et apporte un soutien quotidien, au prix de compromis permanents et d'une charge mentale réelle. La colocation est un entre-deux de plus en plus choisi. Contre-argument à lancer : « Facile pour le budget, ou facile pour la tête ? Ce n'est pas la même chose… »" },
  { id: "eo3-f7", topic: "Le salaire est-il la principale source de motivation pour les employés ?", origin: "Sujet rapporté par des candidats — parmi les plus fréquents", rank: 7, examinerBrief: "Faits et angles : le salaire décide souvent d'accepter ou de quitter un poste, surtout quand il ne couvre pas les besoins ; mais les enquêtes sur le travail citent aussi la reconnaissance, l'ambiance, l'autonomie, le sens du travail et l'équilibre vie privée. Beaucoup de démissions viennent d'un manager ou d'un manque de reconnaissance plutôt que du salaire seul. Contre-argument à lancer : « Si on vous propose 20 % de plus pour un travail que vous détestez, vous acceptez ? »" },
  { id: "eo3-f8", topic: "Est-il facile de se faire des amis quand on s'installe dans un nouveau pays ?", origin: "Sujet rapporté par des candidats — parmi les plus fréquents", rank: 8, examinerBrief: "Faits et angles : les occasions existent (travail, associations, sport, communauté d'origine, voisins), mais la langue, les codes sociaux différents et la fatigue de l'installation freinent ; les amitiés d'adulte se construisent lentement, et beaucoup de nouveaux arrivants restent d'abord dans leur communauté avant d'élargir. Les enfants scolarisés créent souvent le premier réseau des parents. Contre-argument à lancer : « Vous diriez que c'est plus facile à 25 ans qu'à 45 ans ? Pourquoi ? »" },
  { id: "eo3-f9", topic: "Le téléphone portable est indispensable. Qu'en pensez-vous ?", origin: "Sujet rapporté par des candidats — parmi les plus fréquents", rank: 9, examinerBrief: "Faits et angles : banque, administration, billets, cartes, urgences, travail — beaucoup de services sont devenus numériques d'abord, parfois uniquement sur téléphone ; sans lui, certaines démarches deviennent très compliquées. Revers : dépendance, notifications permanentes, temps d'écran des enfants, et fracture pour les personnes âgées ou sans argent pour un appareil récent. Contre-argument à lancer : « Pourrait-on vivre une semaine sans téléphone aujourd'hui ? Qu'est-ce qui bloquerait en premier ? »" },
  { id: "eo3-f10", topic: "Pour rester en bonne santé, bien manger est-il l'élément le plus essentiel ?", origin: "Sujet rapporté par des candidats — parmi les plus fréquents", rank: 10, examinerBrief: "Faits et angles : l'alimentation joue sur le poids, le diabète, le cœur ; mais le sommeil, l'activité physique régulière, le tabac et l'alcool pèsent aussi très lourd, sans oublier la génétique et le suivi médical. Bien manger coûte aussi plus cher et demande du temps, ce qui pose une question d'égalité. Contre-argument à lancer : « Entre quelqu'un qui mange équilibré mais ne bouge jamais, et quelqu'un qui mange moyennement mais fait du sport chaque jour — qui est en meilleure santé ? »" },
  { id: "eo3-f11", topic: "Est-ce que les bénéfices de vivre à l'étranger surpassent ses inconvénients ?", origin: "Sujet rapporté par des candidats — parmi les plus fréquents ; aussi rapporté à Yaoundé, 17 juillet 2026", rank: 11, examinerBrief: "Faits et angles : bénéfices souvent cités — meilleures opportunités professionnelles, qualité de vie, ouverture d'esprit, avenir des enfants ; inconvénients — éloignement de la famille (parents qui vieillissent loin), langue, reconnaissance des diplômes parfois longue, sentiment de ne plus être tout à fait chez soi nulle part. Beaucoup d'immigrants décrivent un bilan qui change avec les années. Contre-argument à lancer : « Le bilan est-il le même après un an et après dix ans ? »" },
  { id: "eo3-f12", topic: "Il faut faire de longues études pour gagner beaucoup d'argent. Qu'en pensez-vous ?", origin: "Sujet rapporté par des candidats — parmi les plus fréquents ; aussi rapporté à Yaoundé, 17 juillet 2026", rank: 12, examinerBrief: "Faits et angles : en moyenne, les diplômés du supérieur gagnent plus au cours d'une carrière, et certaines professions très bien payées exigent de longues études ; mais des métiers techniques et manuels qualifiés (plombier, électricien, entrepreneur) atteignent de très bons revenus sans longues études, et de longues études coûtent des années de salaire non gagné. Le secteur et l'expérience comptent autant que le diplôme. Contre-argument à lancer : « Un plombier expérimenté peut gagner plus qu'un diplômé de master — alors, les études sont-elles vraiment la voie ? »" },
  { id: "eo3-f13", topic: "Les lieux culturels (musées, théâtres, etc.) devraient être gratuits. Qu'en pensez-vous ?", origin: "Sujet rapporté par des candidats — parmi les plus fréquents ; aussi rapporté à Yaoundé, 17 juillet 2026", rank: 13, examinerBrief: "Faits et angles : la gratuité ouvrirait la culture aux familles modestes et aux jeunes ; certains musées pratiquent déjà la gratuité certains jours ou pour les moins de 26 ans. Mais quelqu'un doit payer : entretien des collections, personnel, sécurité — soit les impôts de tous, y compris ceux qui n'y vont jamais, soit des files d'attente et une qualité qui baisse. Les tarifs réduits ciblés sont un compromis souvent cité. Contre-argument à lancer : « Si c'est gratuit, qui paie l'entretien des œuvres ? Est-ce juste pour ceux qui ne visitent jamais de musée ? »" },
  { id: "eo3-f14", topic: "L'accès aux soins médicaux doit être gratuit pour tous. Qu'en pensez-vous ?", origin: "Sujet rapporté par des candidats — parmi les plus fréquents ; aussi rapporté à Yaoundé, 17 juillet 2026", rank: 14, examinerBrief: "Faits et angles : des pays comme le Canada financent les soins par l'impôt, sans facture au patient, ce qui protège les plus modestes ; en contrepartie, les délais d'attente peuvent être longs et le système coûte très cher à l'État. À l'inverse, les systèmes largement privés traitent vite ceux qui peuvent payer et laissent les autres renoncer aux soins. « Gratuit » signifie toujours « payé autrement ». Contre-argument à lancer : « Gratuit pour le patient, mais payé par les impôts de tout le monde — et avec des mois d'attente : est-ce vraiment mieux ? »" },
  { id: "eo3-f15", topic: "Pour protéger l'environnement, les États doivent limiter les voyages en avion de chaque citoyen. Qu'en pensez-vous ?", origin: "Sujet rapporté par des candidats — parmi les plus fréquents ; aussi rapporté à Yaoundé, 17 juillet 2026", rank: 15, examinerBrief: "Faits et angles : l'avion émet beaucoup de CO₂ par passager, surtout sur les vols courts où le train existe ; mais une minorité de voyageurs fréquents produit une grande part de ces émissions, et beaucoup de gens ne prennent l'avion qu'une fois par an pour voir leur famille — crucial pour les personnes immigrées. Limiter toucherait aussi le tourisme, qui fait vivre des régions entières. Alternatives citées : taxer les vols fréquents, développer le train. Contre-argument à lancer : « Pour quelqu'un dont la famille vit sur un autre continent, cette limite serait-elle juste ? »" },
  { id: "eo3-f16", topic: "Selon vous, quelle est la place des vêtements dans nos sociétés modernes ?", origin: "Sujet rapporté par des candidats — parmi les plus fréquents ; aussi rapporté à Yaoundé, 17 juillet 2026", rank: 16, examinerBrief: "Faits et angles : le vêtement est à la fois protection, expression de soi et signal social — au travail, un code vestimentaire reste souvent implicite et influence le jugement des autres. L'industrie de la mode rapide produit énormément de déchets et pousse à acheter sans cesse ; en réaction, seconde main et vêtements durables progressent. Contre-argument à lancer : « Peut-on vraiment dire que l'habit ne fait pas le moine quand un employeur juge un candidat dès la première minute ? »" },
  // ----- 17 juillet 2026, Yaoundé (session complète rapportée) -----
  // Les 6 sujets de tâche 3 de cette session correspondent exactement aux
  // rangs 11 à 16 ci-dessus ; ils sont aussi chargés ici, sous l'étiquette
  // de la session, pour que le candidat puisse travailler la session
  // complète de Yaoundé.
  { id: "eo3-y1", topic: "Est-ce que les bénéfices de vivre à l'étranger surpassent ses inconvénients ?", origin: "Sujet rapporté par des candidats — Yaoundé, 17 juillet 2026" },
  { id: "eo3-y2", topic: "Il faut faire de longues études pour gagner beaucoup d'argent. Qu'en pensez-vous ?", origin: "Sujet rapporté par des candidats — Yaoundé, 17 juillet 2026" },
  { id: "eo3-y3", topic: "Les lieux culturels (musées, théâtres, etc.) devraient être gratuits. Qu'en pensez-vous ?", origin: "Sujet rapporté par des candidats — Yaoundé, 17 juillet 2026" },
  { id: "eo3-y4", topic: "L'accès aux soins médicaux doit être gratuit pour tous. Qu'en pensez-vous ?", origin: "Sujet rapporté par des candidats — Yaoundé, 17 juillet 2026" },
  { id: "eo3-y5", topic: "Pour protéger l'environnement, les États doivent limiter les voyages en avion de chaque citoyen. Qu'en pensez-vous ?", origin: "Sujet rapporté par des candidats — Yaoundé, 17 juillet 2026" },
  { id: "eo3-y6", topic: "Selon vous, quelle est la place des vêtements dans nos sociétés modernes ?", origin: "Sujet rapporté par des candidats — Yaoundé, 17 juillet 2026" },
  // ----- Novembre 2026 (rapportés par des candidats) -----
  { id: "eo3-n1", topic: "Pour obtenir un revenu élevé, faut-il nécessairement poursuivre des études ? Que pensez-vous de cette idée ?", origin: "Sujet rapporté par des candidats — novembre 2026" },
  { id: "eo3-n2", topic: "Faut-il parler la langue locale pour vivre dans un pays ? Êtes-vous d'accord avec cette idée ?", origin: "Sujet rapporté par des candidats — novembre 2026" },
  { id: "eo3-n3", topic: "À la maison, devrait-on empêcher les enfants d'utiliser Internet ? Êtes-vous d'accord avec cette position ?", origin: "Sujet rapporté par des candidats — novembre 2026" },
  { id: "eo3-n4", topic: "Les parcs zoologiques jouent-ils encore un rôle nécessaire ? Expliquez votre réponse.", origin: "Sujet rapporté par des candidats — novembre 2026" },
  { id: "eo3-n5", topic: "Certains experts estiment que les progrès technologiques pourraient supprimer de nombreux emplois. Êtes-vous de cet avis ?", origin: "Sujet rapporté par des candidats — novembre 2026" },
  { id: "eo3-n6", topic: "Est-il facile de partir de son pays natal ? Qu'en pensez-vous ?", origin: "Sujet rapporté par des candidats — novembre 2026" },
  { id: "eo3-n7", topic: "Les plateformes sociales aident-elles à rencontrer des personnes et à nouer de nouvelles amitiés ? Quel est votre avis ?", origin: "Sujet rapporté par des candidats — novembre 2026" },
  { id: "eo3-n8", topic: "Les appareils mobiles et les plateformes sociales peuvent-ils avoir des effets positifs chez les jeunes enfants ? Quel est votre point de vue ?", origin: "Sujet rapporté par des candidats — novembre 2026" },
  { id: "eo3-n9", topic: "Les personnes immigrées doivent-elles connaître la société de leur pays d'accueil ? Donnez votre avis.", origin: "Sujet rapporté par des candidats — novembre 2026" },
  // ----- Octobre 2026 (rapportés par des candidats) -----
  { id: "eo3-o1", topic: "Le gouvernement devrait-il bannir les cigarettes et les boissons alcoolisées ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o2", topic: "Grâce au Web, la planète entière semble aujourd'hui toute petite. Êtes-vous d'accord ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o3", topic: "On s'intéresse aussi aux artistes lorsqu'on découvre leur pays. Quel est votre avis ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o4", topic: "Pensez-vous qu'il soit avantageux de commencer une activité sportive après 50 ans ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o5", topic: "S'adapter à un pays étranger, est-ce plus simple pour les jeunes que pour les adultes plus âgés ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o6", topic: "Pensez-vous qu'il soit nécessaire de posséder beaucoup d'argent pour être heureux dans la vie ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o7", topic: "À votre avis, est-il encore possible aujourd'hui de vivre sans téléphone portable ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o8", topic: "Les informations à la télé devraient-elles montrer moins de scènes choquantes ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o9", topic: "Peut-on mener une vie heureuse sans amis ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o10", topic: "Entre Internet, réseaux sociaux, journaux, télévision et radio, quel média consultez-vous le plus souvent pour vous informer ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o11", topic: "Aujourd'hui, peut-on encore se passer des médicaments ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o12", topic: "Faut-il empêcher les enfants de se servir d'un smartphone ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o13", topic: "L'État devrait-il garantir l'accès gratuit aux soins médicaux pour ses citoyens ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o14", topic: "Pour bien vivre dans un pays étranger, jugez-vous important de faire connaissance avec les habitants ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o15", topic: "De plus en plus de couples décident de rester sans enfant. Comment voyez-vous ce choix ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o16", topic: "Une attitude autoritaire envers ses enfants vous paraît-elle importante ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o17", topic: "Quand l'État soutient beaucoup les gens, les familles s'entraident-elles moins ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o18", topic: "Selon vous, tous les employés d'une société devraient-ils gagner autant les uns que les autres ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o19", topic: "L'école permet-elle à tous les élèves d'avoir les mêmes opportunités ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o20", topic: "La télévision participe à l'éducation des enfants. Quel regard portez-vous sur cette affirmation ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o21", topic: "Il arrive que le stress produise des résultats positifs et pousse les individus à entreprendre des actions. Quel est votre avis ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o22", topic: "Pensez-vous que partir s'installer à l'étranger pour des raisons professionnelles ne comporte aucune difficulté ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o23", topic: "À l'heure d'Internet, les livres n'ont plus d'utilité. Partagez-vous ce point de vue ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o24", topic: "Envoyer des gens dans l'espace, est-ce un gaspillage d'argent ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o25", topic: "À cinquante ans, est-il trop tard pour se lancer dans une nouvelle profession ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o26", topic: "Selon vous, Internet a-t-il transformé les pratiques dans le domaine professionnel ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o27", topic: "Aujourd'hui, chaque enfant et adolescent devrait posséder un portable à lui. Quel avis portez-vous sur cette idée ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o28", topic: "Peut-on réussir dans la vie sans diplôme universitaire ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o29", topic: "Lorsqu'une famille déménage dans un autre pays, vaut-il mieux communiquer avec les enfants dans la langue du pays d'accueil ou dans celle d'origine ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o30", topic: "Quel est votre avis concernant la qualité des aliments dans votre pays ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o31", topic: "Quel est votre point de vue concernant le développement de l'agriculture biologique ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o32", topic: "Pensez-vous qu'apprendre la langue d'un pays soit essentiel pour bien s'intégrer dans celui-ci ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o33", topic: "Il faudrait initier les enfants à l'écologie dès le plus jeune âge. Partagez-vous cette opinion ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o34", topic: "Jugez-vous normal que les jeunes travaillent pour payer leurs études ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o35", topic: "Selon vous, est-il vraiment nécessaire aujourd'hui de suivre des études pour pouvoir décrocher un emploi ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o36", topic: "Les jardins zoologiques répondent-ils à une nécessité ? Pour quelles raisons ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o37", topic: "Selon vous, est-il indispensable que les personnes immigrantes aient une bonne connaissance du pays où elles souhaitent s'installer ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o38", topic: "Pensez-vous que voyager apporte des avantages ? Quelles en sont les raisons selon vous ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o39", topic: "Pensez-vous que chacun devrait avoir la possibilité de travailler à distance ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o40", topic: "De nos jours, pensez-vous que les livres n'ont plus d'utilité ? Êtes-vous d'accord avec cette idée ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o41", topic: "Pensez-vous que les nouvelles technologies pourraient rendre le travail inutile à l'avenir ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o42", topic: "Est-ce que les emplois les plus exigeants devraient bénéficier d'une rémunération supérieure ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o43", topic: "Pensez-vous qu'il faudrait rendre les transports en commun gratuits afin de protéger l'environnement ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o44", topic: "Pour quelles raisons certaines personnes souhaitent-elles avoir un animal à leur domicile ?", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o45", topic: "Quel métier aimeriez-vous essayer ? Précisez les raisons de votre choix.", origin: "Sujet rapporté par des candidats — octobre 2026" },
  { id: "eo3-o46", topic: "Exprimez votre opinion sur l'intérêt de manger local et de saison pour l'environnement.", origin: "Sujet rapporté par des candidats — octobre 2026" },
];

// Conversion IRCC : score -> NCLC (bandes issues des grilles d'équivalence IRCC).
export function listeningToNclc(score699: number): number {
  if (score699 >= 549) return 10;
  if (score699 >= 523) return 9;
  if (score699 >= 503) return 8;
  if (score699 >= 458) return 7;
  if (score699 >= 398) return 6;
  if (score699 >= 369) return 5;
  if (score699 >= 331) return 4;
  if (score699 >= 263) return 3;
  if (score699 >= 181) return 2;
  return 1;
}

export function readingToNclc(score699: number): number {
  if (score699 >= 549) return 10;
  if (score699 >= 524) return 9;
  if (score699 >= 499) return 8;
  if (score699 >= 453) return 7;
  if (score699 >= 406) return 6;
  if (score699 >= 375) return 5;
  if (score699 >= 342) return 4;
  if (score699 >= 280) return 3;
  if (score699 >= 207) return 2;
  return 1;
}

export function productionToNclc(score20: number): number {
  if (score20 >= 16) return 10;
  if (score20 >= 14) return 9;
  if (score20 >= 12) return 8;
  if (score20 >= 10) return 7;
  if (score20 >= 7) return 6;
  if (score20 >= 6) return 5;
  if (score20 >= 4) return 4;
  return 3;
}

// Estimation bêta : transforme une proportion de bonnes réponses en score
// sur l'échelle /699. Le vrai score TCF est pondéré par la difficulté des
// questions ; cette estimation est indicative et présentée comme telle.
export function estimate699(correct: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((correct / total) * 699);
}

// ---------------------------------------------------------------------------
// Conversion CECR (grille officielle France Éducation international).
// C'est le niveau affiché en premier dans les résultats ; le NCLC reste
// l'équivalent « immigration » affiché en secondaire.
// Compréhensions (score /699) : 0–99 A1 non atteint, 100–199 A1,
// 200–299 A2, 300–399 B1, 400–499 B2, 500–599 C1, 600–699 C2.
// Expressions (note /20) : 0 A1 non atteint, 1 A1, 2–5 A2, 6–9 B1,
// 10–13 B2, 14–17 C1, 18–20 C2.
// ---------------------------------------------------------------------------

export type CecrLevel = "A1 non atteint" | "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export const CECR_ORDER: CecrLevel[] = ["A1 non atteint", "A1", "A2", "B1", "B2", "C1", "C2"];

export function cecrFor699(score699: number): CecrLevel {
  if (score699 >= 600) return "C2";
  if (score699 >= 500) return "C1";
  if (score699 >= 400) return "B2";
  if (score699 >= 300) return "B1";
  if (score699 >= 200) return "A2";
  if (score699 >= 100) return "A1";
  return "A1 non atteint";
}

export function cecrFor20(score20: number): CecrLevel {
  if (score20 >= 18) return "C2";
  if (score20 >= 14) return "C1";
  if (score20 >= 10) return "B2";
  if (score20 >= 6) return "B1";
  if (score20 >= 2) return "A2";
  if (score20 >= 1) return "A1";
  return "A1 non atteint";
}

// ---------------------------------------------------------------------------
// Séries datées (round 4) : trois séries complètes de 39 questions par
// compréhension, étiquetées par leur mois de publication (« Série 1 —
// publiée en septembre 2026 », etc.) — jamais « Session », pour ne pas
// laisser croire à de vraies sessions d'examen passées. La série servie à une
// tentative est toujours différente de celle de la tentative précédente.
// Ce sont des séries d'entraînement « type examen » créées pour ce
// simulateur — les sujets réels du TCF sont confidentiels.
// ---------------------------------------------------------------------------

export type ObjectiveSeries = {
  id: string;
  label: string;
  items: ObjectiveItem[];
};

export const LISTENING_SERIES: ObjectiveSeries[] = [
  { id: "septembre-2026", label: "Série 1 — publiée en septembre 2026", items: LISTENING_ITEMS },
  { id: "octobre-2026", label: "Série 2 — publiée en octobre 2026", items: LISTENING_ITEMS_B },
  { id: "novembre-2026", label: "Série 3 — publiée en novembre 2026", items: LISTENING_ITEMS_C },
];

export const READING_SERIES: ObjectiveSeries[] = [
  { id: "septembre-2026", label: "Série 1 — publiée en septembre 2026", items: READING_ITEMS },
  { id: "octobre-2026", label: "Série 2 — publiée en octobre 2026", items: READING_ITEMS_B },
  { id: "novembre-2026", label: "Série 3 — publiée en novembre 2026", items: READING_ITEMS_C },
];

export function findSeries(series: ObjectiveSeries[], id: string | undefined): ObjectiveSeries {
  return series.find((s) => s.id === id) ?? series[0]!;
}
