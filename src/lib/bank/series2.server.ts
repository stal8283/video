// Séries datées supplémentaires (compréhension orale et écrite).
//
// Round 4 : pour que l'entraînement ne soit jamais le même, la banque
// comprend TROIS séries complètes de 39 questions par compréhension,
// chacune étiquetée par une date de session (« Série 1 — septembre 2026 »
// pour la série d'origine, dans content.ts ; « Série 2 — octobre 2026 » et
// « Série 3 — novembre 2026 » ici). À chaque tentative, la série servie est
// différente de celle de la tentative précédente.
//
// HONNÊTETÉ : ce sont des documents d'entraînement « type examen »,
// rédigés et enregistrés pour ce simulateur et regroupés sous un mois de
// publication. Les vrais audios et textes du TCF sont confidentiels et ne
// circulent pas : rien ici n'est un sujet réel « fuité ».
//
// Les dialogues et entretiens sont enregistrés avec deux voix distinctes
// (femme / homme), sans jamais annoncer le nom des personnages.
// `firstVoice` indique qui parle en premier dans le document audio.

import type { ObjectiveItem } from "./content.server";

// ---------------------------------------------------------------------------
// Compréhension orale — Série 2 — octobre 2026 (cob1 à cob39)
// ---------------------------------------------------------------------------

export const LISTENING_ITEMS_B: ObjectiveItem[] = [
  {
    id: "cob1",
    kind: "annonce",
    title: "Annonce à la gare routière",
    transcript:
      "Attention, s'il vous plaît. Le car à destination de Béjaïa, départ prévu à sept heures quarante-cinq, partira avec trente minutes de retard en raison d'un accident sur l'autoroute. Les passagers sont invités à patienter dans la salle d'attente. Le départ s'effectuera depuis le quai numéro deux. Merci de votre compréhension.",
    question: "Pourquoi le car part-il en retard ?",
    options: [
      "Parce qu'il y a un accident sur l'autoroute",
      "Parce que le car est en panne",
      "Parce que les chauffeurs sont en grève",
      "Parce qu'il fait mauvais temps",
    ],
    answer: 0,
    justification: "« partira avec trente minutes de retard en raison d'un accident sur l'autoroute »",
    explanation:
      "La cause du retard est l'accident sur l'autoroute. Le quai numéro deux et les trente minutes de retard sont des détails, pas la cause.",
  },
  {
    id: "cob2",
    kind: "dialogue",
    title: "Au marché",
    firstVoice: "femme",
    transcript:
      "— Bonjour monsieur, combien coûtent les dattes ? — Cinq cents dinars le kilo, madame. Elles viennent de Tolga, elles sont excellentes. — Et les oranges ? — Trois cents dinars le kilo. — Je vais prendre deux kilos de dattes et un kilo d'oranges. — Ça vous fera mille trois cents dinars en tout. — Voici. Merci, bonne journée ! — Merci à vous, au revoir madame.",
    question: "Combien la cliente paie-t-elle en tout ?",
    options: ["Huit cents dinars", "Mille dinars", "Mille trois cents dinars", "Mille cinq cents dinars"],
    answer: 2,
    justification: "« Ça vous fera mille trois cents dinars en tout »",
    explanation:
      "Deux kilos de dattes à cinq cents dinars (mille dinars) plus un kilo d'oranges à trois cents dinars : mille trois cents dinars au total, comme le dit le vendeur.",
  },
  {
    id: "cob3",
    kind: "message",
    title: "Message de la pharmacie",
    transcript:
      "Bonjour, vous êtes bien à la pharmacie Les Oliviers. Votre commande est prête, vous pouvez venir la chercher à partir de demain matin, neuf heures. Pensez à apporter votre ordonnance et votre carte de mutuelle. Nous sommes ouverts tous les jours de huit heures à vingt heures. À bientôt.",
    question: "Que faut-il apporter pour récupérer la commande ?",
    options: [
      "Uniquement de l'argent liquide",
      "L'ordonnance et la carte de mutuelle",
      "Une pièce d'identité et un justificatif de domicile",
      "Le numéro de la commande seulement",
    ],
    answer: 1,
    justification: "« Pensez à apporter votre ordonnance et votre carte de mutuelle »",
    explanation:
      "La pharmacie demande deux documents précis : l'ordonnance et la carte de mutuelle. Les horaires d'ouverture sont un détail secondaire.",
  },
  {
    id: "cob4",
    kind: "dialogue",
    title: "À la banque",
    firstVoice: "homme",
    transcript:
      "— Bonjour madame, je voudrais ouvrir un compte pour mon fils qui part étudier à l'étranger. — Bien sûr, monsieur. Il me faut sa pièce d'identité, un certificat de scolarité et un premier versement de dix mille dinars minimum. — Est-ce qu'il pourra utiliser sa carte à l'étranger ? — Oui, la carte internationale est activée automatiquement, mais les retraits sont limités à deux cents euros par semaine. — D'accord, nous reviendrons demain avec tous les documents. — Parfait, je vous attends.",
    question: "Quelle est la limite de retrait avec la carte à l'étranger ?",
    options: [
      "Cent euros par semaine",
      "Deux cents euros par semaine",
      "Deux cents euros par jour",
      "Il n'y a aucune limite",
    ],
    answer: 1,
    justification: "« les retraits sont limités à deux cents euros par semaine »",
    explanation:
      "La limite est hebdomadaire : deux cents euros par semaine. Les dix mille dinars sont le premier versement, pas la limite de retrait.",
  },
  {
    id: "cob5",
    kind: "annonce",
    title: "Annonce à l'aéroport",
    transcript:
      "Mesdames et messieurs, le vol à destination de Montréal, embarquement prévu à quinze heures vingt, est retardé. Le nouvel embarquement aura lieu à seize heures dix, porte B sept. Les passagers en correspondance sont priés de se présenter au comptoir d'information. Nous nous excusons pour ce retard indépendant de notre volonté.",
    question: "À quelle heure aura lieu le nouvel embarquement ?",
    options: ["À quinze heures vingt", "À quinze heures cinquante", "À seize heures dix", "À dix-sept heures"],
    answer: 2,
    justification: "« Le nouvel embarquement aura lieu à seize heures dix, porte B sept »",
    explanation:
      "Quinze heures vingt était l'heure prévue au départ ; le vol étant retardé, l'embarquement est repoussé à seize heures dix, porte B sept.",
  },
  {
    id: "cob6",
    kind: "annonce",
    title: "Bulletin météo",
    transcript:
      "Voici votre bulletin météo. Demain, le ciel sera dégagé sur le nord du pays, avec des températures entre vingt-quatre et vingt-huit degrés. Dans le sud, le vent de sable réduira la visibilité sur les routes ; les conducteurs sont invités à la prudence. Sur les côtes est, la mer sera agitée en fin de journée.",
    question: "Quel temps fera-t-il dans le sud du pays ?",
    options: [
      "Un ciel dégagé et chaud",
      "De fortes pluies",
      "Un vent de sable qui réduit la visibilité",
      "De la neige sur les routes",
    ],
    answer: 2,
    justification: "« Dans le sud, le vent de sable réduira la visibilité sur les routes »",
    explanation:
      "Le sud connaîtra un vent de sable dangereux pour les conducteurs. Le ciel dégagé concerne le nord, et la mer agitée les côtes est.",
  },
  {
    id: "cob7",
    kind: "dialogue",
    title: "Chez le médecin",
    firstVoice: "femme",
    transcript:
      "— Bonjour docteur, je viens parce que j'ai mal au dos depuis une semaine. — Vous portez des choses lourdes à votre travail ? — Oui, je suis aide-soignante, je déplace souvent les patients. — Je vais vous prescrire un traitement de dix jours et trois séances de kinésithérapie. Évitez de porter des charges pendant deux semaines. — Et si la douleur continue ? — Revenez me voir, nous ferons une radio.",
    question: "Quel est le métier de la patiente ?",
    options: ["Infirmière", "Aide-soignante", "Kinésithérapeute", "Secrétaire médicale"],
    answer: 1,
    justification: "« je suis aide-soignante, je déplace souvent les patients »",
    explanation:
      "La patiente le dit elle-même : elle est aide-soignante et déplace les patients, ce qui explique son mal de dos. La kinésithérapie est le traitement prescrit, pas son métier.",
  },
  {
    id: "cob8",
    kind: "message",
    title: "Message de l'école",
    transcript:
      "Bonjour, ici l'école primaire El Amel. Nous informons les parents que la réunion de rentrée aura lieu jeudi prochain à dix-sept heures dans la grande salle. La cantine sera fermée vendredi en raison de travaux dans la cuisine ; les enfants devront apporter un repas froid ce jour-là. Merci de votre attention.",
    question: "Pourquoi la cantine sera-t-elle fermée vendredi ?",
    options: [
      "Parce que c'est un jour férié",
      "Parce qu'il y a des travaux dans la cuisine",
      "Parce que le personnel est en grève",
      "Parce qu'il n'y a pas assez d'enfants inscrits",
    ],
    answer: 1,
    justification: "« La cantine sera fermée vendredi en raison de travaux dans la cuisine »",
    explanation:
      "La fermeture est due aux travaux dans la cuisine ; les enfants devront donc apporter un repas froid. La réunion de jeudi est une autre information du message.",
  },
  {
    id: "cob9",
    kind: "reportage",
    title: "Reportage : les bibliothèques ouvertes la nuit",
    transcript:
      "À Alger, trois bibliothèques municipales ouvrent désormais leurs portes jusqu'à minuit pendant la période des examens. L'objectif : offrir aux étudiants un endroit calme pour réviser. L'expérience, lancée l'an dernier dans une seule bibliothèque, a attiré plus de deux mille étudiants. La municipalité envisage maintenant d'étendre le dispositif à d'autres quartiers, à condition de recruter des gardiens supplémentaires.",
    question: "Pourquoi les bibliothèques ouvrent-elles jusqu'à minuit ?",
    options: [
      "Pour attirer davantage de touristes",
      "Pour offrir aux étudiants un endroit calme où réviser",
      "Pour vendre des livres le soir",
      "Pour remplacer les salles de cours fermées",
    ],
    answer: 1,
    justification: "« offrir aux étudiants un endroit calme pour réviser »",
    explanation:
      "L'ouverture tardive a lieu pendant les examens et vise les étudiants qui révisent. Le recrutement de gardiens est une condition pour étendre le projet, pas sa raison d'être.",
  },
  {
    id: "cob10",
    kind: "entretien",
    title: "Entretien avec un boulanger",
    firstVoice: "femme",
    transcript:
      "— Bonjour, vous vous levez à quelle heure pour préparer le pain ? — À deux heures du matin, tous les jours, sauf le vendredi. — Qu'est-ce qui a le plus changé dans votre métier ? — Les clients demandent de plus en plus de pains spéciaux, aux céréales, au levain... Avant, on ne faisait que la baguette classique. — Et les jeunes veulent-ils encore apprendre ce métier ? — C'est difficile de recruter : les horaires découragent beaucoup de candidats.",
    question: "Qu'est-ce qui a le plus changé dans le métier de boulanger ?",
    options: [
      "Les boulangers travaillent moins la nuit",
      "Les clients demandent de plus en plus de pains spéciaux",
      "Le prix du pain a baissé",
      "Les jeunes sont nombreux à apprendre le métier",
    ],
    answer: 1,
    justification: "« Les clients demandent de plus en plus de pains spéciaux, aux céréales, au levain »",
    explanation:
      "Le changement principal concerne la demande des clients : pains spéciaux aux céréales et au levain, alors qu'avant on ne faisait que la baguette classique. Le recrutement des jeunes reste difficile.",
  },
  {
    id: "cob11",
    kind: "annonce",
    title: "Annonce au supermarché",
    transcript:
      "Chers clients, aujourd'hui seulement, pour tout achat supérieur à cinq mille dinars, un kilo de pommes vous est offert à la caisse. Notre boucherie vous propose également le poulet fermier à prix réduit jusqu'à samedi. Le magasin fermera exceptionnellement à dix-neuf heures dimanche pour l'inventaire annuel.",
    question: "Que reçoivent les clients qui dépensent plus de cinq mille dinars ?",
    options: [
      "Un poulet fermier gratuit",
      "Un kilo de pommes offert",
      "Une réduction sur tout le magasin",
      "Un bon d'achat pour dimanche",
    ],
    answer: 1,
    justification: "« pour tout achat supérieur à cinq mille dinars, un kilo de pommes vous est offert à la caisse »",
    explanation:
      "L'offre est précise : au-delà de cinq mille dinars d'achat, un kilo de pommes est offert. Le poulet est seulement à prix réduit, pas gratuit.",
  },
  {
    id: "cob12",
    kind: "dialogue",
    title: "Réserver une chambre d'hôtel",
    firstVoice: "femme",
    transcript:
      "— Bonjour, je voudrais réserver une chambre pour deux personnes, du douze au quinze août. — Il nous reste une chambre double avec vue sur la mer, à dix-huit mille dinars la nuit, petit-déjeuner compris. — Est-ce que l'hôtel a un parking ? — Oui, mais il est payant : mille dinars par jour. — Très bien, je réserve. Au nom de Madame Cherif. — C'est noté, madame. Nous vous enverrons la confirmation par courrier électronique.",
    question: "Combien coûte le parking de l'hôtel par jour ?",
    options: ["Il est gratuit", "Cinq cents dinars", "Mille dinars", "Dix-huit mille dinars"],
    answer: 2,
    justification: "« il est payant : mille dinars par jour »",
    explanation:
      "Le parking coûte mille dinars par jour. Dix-huit mille dinars, c'est le prix de la chambre par nuit, petit-déjeuner compris.",
  },
  {
    id: "cob13",
    kind: "dialogue",
    title: "Conversation entre voisins",
    firstVoice: "homme",
    transcript:
      "— Bonjour madame, vous avez entendu du bruit cette nuit ? — Oui, vers minuit, dans la cage d'escalier. C'était la porte du local à vélos qui claquait avec le vent. — Il faudrait prévenir le gardien pour qu'il la répare. — Je l'ai déjà appelé ce matin, il passera jeudi. — Merci. Au fait, l'ascenseur est encore en panne... — Oui, jusqu'à la fin de la semaine, paraît-il.",
    question: "Que doit faire le gardien de l'immeuble ?",
    options: [
      "Réparer l'ascenseur",
      "Réparer la porte du local à vélos",
      "Fermer la cage d'escalier la nuit",
      "Appeler les voisins jeudi",
    ],
    answer: 1,
    justification: "« Il faudrait prévenir le gardien pour qu'il la répare »",
    explanation:
      "La voisine a appelé le gardien pour la porte du local à vélos qui claque ; il passera jeudi. L'ascenseur en panne est un autre sujet, sans lien avec la visite du gardien.",
  },
  {
    id: "cob14",
    kind: "entretien",
    title: "Entretien avec une professeure de français",
    firstVoice: "homme",
    transcript:
      "— Bonjour, vous enseignez le français depuis combien de temps ? — Depuis quinze ans, dans le même lycée, à Oran. — Quelle est la plus grande difficulté de vos élèves ? — L'oral, sans hésiter. Ils lisent correctement, mais ils ont peur de parler, peur de se tromper devant les autres. — Comment les aidez-vous ? — Je fais beaucoup de débats et de jeux de rôle. Quand ils oublient qu'ils sont en cours, ils parlent enfin librement.",
    question: "Quelle est la principale difficulté des élèves, selon la professeure ?",
    options: [
      "Ils ne savent pas lire",
      "Ils ont peur de parler devant les autres",
      "Ils ne font pas leurs devoirs",
      "Ils trouvent la grammaire trop facile",
    ],
    answer: 1,
    justification: "« ils ont peur de parler, peur de se tromper devant les autres »",
    explanation:
      "La lecture ne pose pas de problème ; c'est la peur de parler et de se tromper devant les autres qui bloque les élèves à l'oral. Les débats et jeux de rôle sont sa solution.",
  },
  {
    id: "cob15",
    kind: "annonce",
    title: "Annonce à la piscine municipale",
    transcript:
      "La piscine municipale vous informe que les cours de natation pour enfants reprendront le premier samedi du mois prochain. Les inscriptions sont ouvertes à l'accueil, du lundi au jeudi, de neuf heures à seize heures. Les enfants doivent être accompagnés d'un adulte pour l'inscription et présenter un certificat médical de moins de trois mois.",
    question: "Que doivent présenter les enfants pour s'inscrire aux cours ?",
    options: [
      "Une photo d'identité",
      "Un certificat médical récent",
      "Leur carnet de notes",
      "Une autorisation de l'école",
    ],
    answer: 1,
    justification: "« présenter un certificat médical de moins de trois mois »",
    explanation:
      "Le seul document exigé est un certificat médical de moins de trois mois, et l'enfant doit être accompagné d'un adulte pour l'inscription.",
  },
  {
    id: "cob16",
    kind: "dialogue",
    title: "Au guichet de la poste",
    firstVoice: "femme",
    transcript:
      "— Bonjour, je voudrais envoyer ce colis au Canada, s'il vous plaît. — Il pèse combien ? — Deux kilos, environ. — Pour le Canada, comptez trois mille cinq cents dinars, et le colis arrivera dans dix à quinze jours. — C'est un peu long... Il n'y a pas plus rapide ? — Si, le service express : cinq jours, mais c'est six mille dinars. — Je vais prendre le service normal, ce n'est pas urgent. — Très bien, remplissez ce formulaire, s'il vous plaît.",
    question: "Pourquoi la cliente choisit-elle le service normal ?",
    options: [
      "Parce qu'il est plus rapide",
      "Parce que son envoi n'est pas urgent",
      "Parce que l'express ne livre pas au Canada",
      "Parce que le colis est trop lourd pour l'express",
    ],
    answer: 1,
    justification: "« Je vais prendre le service normal, ce n'est pas urgent »",
    explanation:
      "L'express est plus rapide (cinq jours) mais plus cher ; la cliente choisit le service normal précisément parce que son envoi n'est pas urgent.",
  },
  {
    id: "cob17",
    kind: "message",
    title: "Message d'un garage automobile",
    transcript:
      "Bonjour monsieur, ici le garage Moderne. Votre voiture est prête, vous pouvez venir la récupérer aujourd'hui avant dix-neuf heures. Nous avons remplacé les freins, comme prévu. En revanche, nous avons remarqué que les pneus avant sont usés : il faudra penser à les changer avant l'hiver. La facture est de douze mille dinars. À tout à l'heure.",
    question: "Qu'est-ce que le garage conseille de faire avant l'hiver ?",
    options: [
      "Remplacer les freins",
      "Changer les pneus avant",
      "Faire une vidange",
      "Revenir pour un contrôle gratuit",
    ],
    answer: 1,
    justification: "« les pneus avant sont usés : il faudra penser à les changer avant l'hiver »",
    explanation:
      "Les freins ont déjà été remplacés. Le conseil pour l'hiver concerne les pneus avant, qui sont usés.",
  },
  {
    id: "cob18",
    kind: "reportage",
    title: "Reportage : le retour des trains de nuit",
    transcript:
      "Après vingt ans d'absence, les trains de nuit reviennent sur les rails du pays. La première ligne relie la capitale à la grande ville de l'ouest, avec un départ à vingt-deux heures et une arrivée à six heures du matin. Les voyageurs disposent de cabines de quatre couchettes et d'une voiture-restaurant. Les billets coûtent à peine plus cher que ceux du train de jour, et la compagnie annonce déjà un taux de remplissage de quatre-vingts pour cent.",
    question: "Que peut-on dire des billets du train de nuit ?",
    options: [
      "Ils sont beaucoup plus chers que le train de jour",
      "Ils coûtent à peine plus cher que le train de jour",
      "Ils sont gratuits pour les étudiants",
      "Ils ne sont vendus qu'à la gare",
    ],
    answer: 1,
    justification: "« Les billets coûtent à peine plus cher que ceux du train de jour »",
    explanation:
      "Le reportage précise que les billets sont seulement un peu plus chers que le train de jour — pas beaucoup plus. Le taux de remplissage de 80 % montre le succès de la ligne.",
  },
  {
    id: "cob19",
    kind: "dialogue",
    title: "Organiser un anniversaire",
    firstVoice: "femme",
    transcript:
      "— Pour l'anniversaire de papa, on fait un repas à la maison ou au restaurant ? — À la maison, ce sera plus chaleureux. On invite combien de personnes ? — Une vingtaine, avec les cousins. — Qui s'occupe du gâteau ? — Ma sœur, elle fait de très bons gâteaux au chocolat. Et moi, je prépare le plat principal. — D'accord. Et pour la musique, je demanderai à mon frère d'apporter ses enceintes.",
    question: "Qui préparera le gâteau d'anniversaire ?",
    options: [
      "La femme qui parle",
      "Le frère de l'homme",
      "La sœur de la femme",
      "Un pâtissier du quartier",
    ],
    answer: 2,
    justification: "« Ma sœur, elle fait de très bons gâteaux au chocolat »",
    explanation:
      "Le gâteau est confié à la sœur de la femme. La femme prépare le plat principal, et le frère de l'homme s'occupe de la musique.",
  },
  {
    id: "cob20",
    kind: "annonce",
    title: "Annonce dans un musée",
    transcript:
      "Le musée national vous rappelle que l'entrée est gratuite chaque premier dimanche du mois pour tous les visiteurs. L'exposition temporaire sur les bijoux traditionnels se termine dimanche prochain : il ne reste que quelques jours pour la découvrir. Les photographies sont autorisées dans les salles permanentes, mais le flash est interdit dans tout le musée.",
    question: "Quand l'entrée du musée est-elle gratuite ?",
    options: [
      "Tous les dimanches",
      "Le premier dimanche de chaque mois",
      "Le dernier dimanche de chaque mois",
      "Uniquement pour les étudiants",
    ],
    answer: 1,
    justification: "« l'entrée est gratuite chaque premier dimanche du mois pour tous les visiteurs »",
    explanation:
      "La gratuité concerne le premier dimanche du mois, pour tous les visiteurs — pas tous les dimanches. La fin de l'exposition temporaire est une autre information.",
  },
  {
    id: "cob21",
    kind: "entretien",
    title: "Entretien avec un jeune entrepreneur",
    firstVoice: "femme",
    transcript:
      "— Vous avez créé votre entreprise il y a deux ans. Qu'est-ce qui vous a décidé ? — Je travaillais dans une grande société, mais je voulais être mon propre patron et travailler de chez moi. — Votre activité, c'est quoi exactement ? — Je crée des sites internet pour les petits commerces : boulangeries, coiffeurs, restaurants. — Et le plus difficile, au début ? — Trouver les premiers clients. Aujourd'hui, c'est le bouche-à-oreille qui m'amène la plupart des commandes.",
    question: "Comment l'entrepreneur trouve-t-il la plupart de ses clients aujourd'hui ?",
    options: [
      "Grâce à la publicité à la radio",
      "Grâce au bouche-à-oreille",
      "Grâce aux réseaux sociaux uniquement",
      "Grâce à sa famille",
    ],
    answer: 1,
    justification: "« c'est le bouche-à-oreille qui m'amène la plupart des commandes »",
    explanation:
      "Au début, trouver des clients était le plus difficile ; aujourd'hui, c'est le bouche-à-oreille qui apporte la plupart des commandes.",
  },
  {
    id: "cob22",
    kind: "dialogue",
    title: "Chez le coiffeur",
    firstVoice: "homme",
    transcript:
      "— Bonjour, j'ai rendez-vous à dix heures pour une coupe. — C'est à quel nom ? — Monsieur Larbi. — Ah oui, je vous attendais. Asseyez-vous. Vous voulez la même coupe que la dernière fois ? — Presque : un peu plus court sur les côtés, s'il vous plaît. — D'accord. Et la barbe, je la taille aussi ? — Non, pas aujourd'hui, je suis pressé, je dois être au bureau à onze heures.",
    question: "Pourquoi le client ne veut-il pas faire tailler sa barbe ?",
    options: [
      "Parce que c'est trop cher",
      "Parce qu'il est pressé",
      "Parce qu'il préfère la garder longue",
      "Parce que le coiffeur est en retard",
    ],
    answer: 1,
    justification: "« je suis pressé, je dois être au bureau à onze heures »",
    explanation:
      "Le client refuse la taille de la barbe faute de temps : il doit être au bureau à onze heures. Le prix n'est jamais mentionné.",
  },
  {
    id: "cob23",
    kind: "reportage",
    title: "Reportage : les jardins partagés",
    transcript:
      "Dans plusieurs quartiers de la capitale, des habitants transforment des terrains abandonnés en jardins partagés. Chacun entretient une petite parcelle et récolte ses légumes : tomates, courgettes, herbes aromatiques. Au-delà des récoltes, ces jardins créent du lien entre voisins qui ne se parlaient jamais. Certaines associations y organisent aussi des ateliers pour apprendre aux enfants d'où viennent les aliments.",
    question: "Quel est l'autre avantage des jardins partagés, en plus des récoltes ?",
    options: [
      "Ils permettent de vendre des légumes au marché",
      "Ils créent du lien entre les voisins",
      "Ils remplacent les supermarchés",
      "Ils sont entretenus par la mairie",
    ],
    answer: 1,
    justification: "« ces jardins créent du lien entre voisins qui ne se parlaient jamais »",
    explanation:
      "Le reportage insiste sur le lien social créé entre voisins. Les jardins sont entretenus par les habitants eux-mêmes, pas par la mairie.",
  },
  {
    id: "cob24",
    kind: "message",
    title: "Message d'une agence immobilière",
    transcript:
      "Bonjour madame, ici l'agence Horizon Immobilier. L'appartement que vous avez visité mardi est toujours disponible, mais nous avons reçu une autre proposition ce matin. Si vous êtes toujours intéressée, merci de nous rappeler avant vendredi pour bloquer le dossier. Nous pouvons aussi vous proposer une visite d'un appartement similaire, dans le même quartier, samedi matin.",
    question: "Pourquoi l'agence demande-t-elle à la cliente de rappeler avant vendredi ?",
    options: [
      "Parce que l'agence ferme vendredi",
      "Parce qu'une autre proposition a été reçue pour l'appartement",
      "Parce que les prix vont augmenter",
      "Parce que la visite de samedi est annulée",
    ],
    answer: 1,
    justification: "« nous avons reçu une autre proposition ce matin »",
    explanation:
      "L'urgence vient de la proposition concurrente reçue le matin même : la cliente doit rappeler avant vendredi pour bloquer le dossier.",
  },
  {
    id: "cob25",
    kind: "dialogue",
    title: "À la pharmacie de garde",
    firstVoice: "homme",
    transcript:
      "— Bonsoir, vous êtes bien la pharmacie de garde ? — Oui, monsieur, jusqu'à demain matin huit heures. — J'ai une ordonnance pour un sirop contre la toux, pour mon fils de six ans. — Je l'ai en stock. Attention, ce sirop rend un peu somnolent : donnez-le plutôt le soir, après le repas. — D'accord. Et il faut le prendre combien de temps ? — Cinq jours maximum. Si la toux continue après, il faudra revoir le médecin.",
    question: "Quand faut-il donner le sirop à l'enfant ?",
    options: [
      "Le matin, avant le repas",
      "Le soir, après le repas",
      "À midi, pendant le repas",
      "Uniquement quand il tousse",
    ],
    answer: 1,
    justification: "« ce sirop rend un peu somnolent : donnez-le plutôt le soir, après le repas »",
    explanation:
      "Le sirop rend somnolent, donc il se prend le soir, après le repas. Les cinq jours sont la durée maximale du traitement, pas le moment de la prise.",
  },
  {
    id: "cob26",
    kind: "entretien",
    title: "Entretien avec une infirmière",
    firstVoice: "femme",
    transcript:
      "— Vous travaillez de nuit depuis combien de temps ? — Depuis huit ans, aux urgences. — Qu'est-ce qui vous plaît dans ce travail de nuit ? — L'équipe est plus soudée, et on a davantage de temps avec chaque patient, parce qu'il y a moins d'allées et venues. — Et le plus dur ? — Le rythme de vie, évidemment. Dormir le jour, ce n'est jamais pareil. Et puis, voir sa famille moins souvent, surtout les week-ends.",
    question: "Quel avantage du travail de nuit l'infirmière mentionne-t-elle ?",
    options: [
      "Le salaire est plus élevé",
      "L'équipe est plus soudée et il y a plus de temps pour chaque patient",
      "Il y a moins de patients graves",
      "Les horaires sont plus courts",
    ],
    answer: 1,
    justification: "« L'équipe est plus soudée, et on a davantage de temps avec chaque patient »",
    explanation:
      "Deux avantages sont cités : une équipe plus soudée et plus de temps avec chaque patient. Le salaire et la gravité des cas ne sont pas évoqués.",
  },
  {
    id: "cob27",
    kind: "annonce",
    title: "Annonce pour un cours de cuisine",
    transcript:
      "L'association Saveurs et Traditions propose un cours de cuisine traditionnelle chaque samedi après-midi, de quatorze heures à dix-sept heures. Le cours est ouvert aux débutants, et tous les ingrédients sont fournis. Le nombre de places est limité à douze personnes : pensez à réserver votre place à l'accueil de l'association avant jeudi soir.",
    question: "Que doivent faire les personnes intéressées avant jeudi soir ?",
    options: [
      "Apporter leurs ingrédients",
      "Réserver leur place à l'accueil",
      "Passer un test de niveau",
      "Payer la totalité de l'année",
    ],
    answer: 1,
    justification: "« pensez à réserver votre place à l'accueil de l'association avant jeudi soir »",
    explanation:
      "Les ingrédients sont fournis, donc rien à apporter ; la seule démarche est de réserver sa place avant jeudi soir, les places étant limitées à douze.",
  },
  {
    id: "cob28",
    kind: "dialogue",
    title: "Préparer un déménagement",
    firstVoice: "femme",
    transcript:
      "— On déménage dans trois semaines, il faut s'organiser. Tu as trouvé des cartons ? — Oui, le supermarché m'en a gardé une vingtaine. — Et pour le camion, on loue ou on demande à ton cousin ? — Mon cousin travaille ce week-end-là. Mieux vaut louer un petit camion, ce sera plus simple. — D'accord. Je commence à trier les affaires de la cave ce soir, il y a beaucoup de choses à jeter. — Je t'aiderai après le dîner.",
    question: "Comment le couple va-t-il transporter ses affaires ?",
    options: [
      "Avec le camion du cousin",
      "En louant un petit camion",
      "Avec leur voiture personnelle, en plusieurs voyages",
      "En faisant appel à une entreprise de déménagement",
    ],
    answer: 1,
    justification: "« Mieux vaut louer un petit camion, ce sera plus simple »",
    explanation:
      "Le cousin travaille ce week-end-là, donc impossible d'utiliser son aide ; le couple choisit de louer un petit camion.",
  },
  {
    id: "cob29",
    kind: "reportage",
    title: "Reportage : les cours en ligne pour adultes",
    transcript:
      "Ils ont entre trente et soixante ans, un travail, une famille, et ils se sont remis aux études... en ligne. Les formations à distance pour adultes connaissent un succès grandissant : elles permettent d'apprendre à son rythme, le soir ou le week-end, sans se déplacer. Mais les formateurs le rappellent : la réussite demande une discipline de fer, car personne ne vérifie si vous travaillez. Les diplômés interrogés conseillent de se fixer des horaires fixes, comme pour un vrai cours.",
    question: "Quelle est la principale difficulté des formations en ligne, selon le reportage ?",
    options: [
      "Elles coûtent trop cher",
      "Elles demandent une grande discipline personnelle",
      "Elles ne donnent pas de diplôme reconnu",
      "Elles exigent un ordinateur très puissant",
    ],
    answer: 1,
    justification: "« la réussite demande une discipline de fer, car personne ne vérifie si vous travaillez »",
    explanation:
      "La flexibilité est l'avantage ; la difficulté, c'est l'autodiscipline, car aucun professeur ne contrôle le travail. Le prix et le matériel ne sont pas mentionnés.",
  },
  {
    id: "cob30",
    kind: "dialogue",
    title: "À la librairie",
    firstVoice: "homme",
    transcript:
      "— Bonjour, je cherche le dernier roman de Yasmina Khadra. — Il est au rayon littérature, là-bas, mais il ne nous en reste qu'un seul exemplaire. — Je le prends. Vous avez aussi des livres pour apprendre le français, niveau intermédiaire ? — Bien sûr, au premier étage. Je vous conseille cette méthode avec les exercices corrigés, elle est très demandée par les candidats aux examens de langue. — Parfait, je monte la voir. Merci !",
    question: "Où se trouvent les livres pour apprendre le français ?",
    options: ["Au rayon littérature", "À l'entrée du magasin", "Au premier étage", "Derrière la caisse"],
    answer: 2,
    justification: "« Bien sûr, au premier étage »",
    explanation:
      "Le roman est au rayon littérature, mais les livres de français sont au premier étage. Le client monte donc voir la méthode conseillée.",
  },
  {
    id: "cob31",
    kind: "message",
    title: "Message d'un club de sport",
    transcript:
      "Bonjour à tous, ici votre club Forme et Santé. La salle sera fermée lundi prochain toute la journée pour l'installation de nouvelles machines. Les cours de yoga du mardi sont déplacés à dix-huit heures au lieu de dix-neuf heures, pour tout le mois. Enfin, pensez à renouveler vos abonnements avant la fin du mois pour garder votre tarif actuel.",
    question: "Pourquoi la salle de sport sera-t-elle fermée lundi ?",
    options: [
      "Pour des travaux de peinture",
      "Pour installer de nouvelles machines",
      "Parce que c'est un jour férié",
      "Pour un contrôle de sécurité",
    ],
    answer: 1,
    justification: "« La salle sera fermée lundi prochain toute la journée pour l'installation de nouvelles machines »",
    explanation:
      "La fermeture de lundi sert à installer de nouvelles machines. Le déplacement des cours de yoga et le renouvellement des abonnements sont d'autres informations du message.",
  },
  {
    id: "cob32",
    kind: "entretien",
    title: "Entretien avec un chauffeur de taxi",
    firstVoice: "femme",
    transcript:
      "— Vous êtes chauffeur de taxi depuis longtemps ? — Vingt ans, dans cette ville. Je connais chaque rue. — Qu'est-ce qui a changé avec les applications de transport ? — Au début, j'étais contre. Mais finalement, je me suis inscrit sur une application, et maintenant la moitié de mes clients viennent de là. — Vous conseillez ce métier aux jeunes ? — Oui, si on aime conduire et discuter avec les gens. Mais il faut accepter de travailler le soir et le week-end.",
    question: "Que dit le chauffeur au sujet des applications de transport ?",
    options: [
      "Il les refuse toujours",
      "Il s'y est inscrit et la moitié de ses clients viennent de là",
      "Elles lui ont fait perdre tous ses clients",
      "Il les utilise seulement le week-end",
    ],
    answer: 1,
    justification: "« je me suis inscrit sur une application, et maintenant la moitié de mes clients viennent de là »",
    explanation:
      "D'abord réticent, le chauffeur s'est adapté : il s'est inscrit sur une application, qui lui apporte maintenant la moitié de ses clients.",
  },
  {
    id: "cob33",
    kind: "annonce",
    title: "Annonce à la mairie",
    transcript:
      "La mairie informe les habitants que le service de l'état civil sera exceptionnellement fermé samedi matin. Les demandes de passeport et de carte d'identité se font désormais uniquement sur rendez-vous, à prendre sur le site internet de la mairie. Pour les urgences, un service téléphonique reste ouvert sept jours sur sept, de huit heures à vingt heures.",
    question: "Comment faut-il faire pour demander un passeport ?",
    options: [
      "Se présenter directement à la mairie",
      "Prendre rendez-vous sur le site internet de la mairie",
      "Appeler le service des urgences",
      "Envoyer une lettre recommandée",
    ],
    answer: 1,
    justification: "« Les demandes de passeport et de carte d'identité se font désormais uniquement sur rendez-vous, à prendre sur le site internet de la mairie »",
    explanation:
      "Les demandes se font uniquement sur rendez-vous pris en ligne. Le service téléphonique est réservé aux urgences, pas aux demandes de passeport.",
  },
  {
    id: "cob34",
    kind: "dialogue",
    title: "Choisir un cadeau",
    firstVoice: "femme",
    transcript:
      "— L'anniversaire de maman est samedi, tu as une idée de cadeau ? — Elle aime lire... Un livre ? — On lui en a déjà offert un l'an dernier. Et si on lui offrait un cours de poterie ? Elle en parle depuis des mois. — Excellente idée ! Il y a un atelier près de chez elle, je crois que les inscriptions pour le trimestre commencent cette semaine. — Alors on fait ça : je m'occupe de l'inscription, et toi, tu organises le repas de samedi.",
    question: "Quel cadeau le frère et la sœur choisissent-ils pour leur mère ?",
    options: [
      "Un livre",
      "Un cours de poterie",
      "Un repas au restaurant",
      "Un atelier de cuisine",
    ],
    answer: 1,
    justification: "« Et si on lui offrait un cours de poterie ? Elle en parle depuis des mois »",
    explanation:
      "Le livre est écarté car déjà offert l'an dernier ; le choix final est le cours de poterie dont la mère parle depuis des mois. Le repas de samedi est organisé en plus, ce n'est pas le cadeau.",
  },
  {
    id: "cob35",
    kind: "reportage",
    title: "Reportage : télétravail et petites villes",
    transcript:
      "Depuis que le télétravail s'est développé, de nombreuses familles quittent les grandes villes pour s'installer dans des communes plus petites. Elles y gagnent des logements plus grands et moins chers, et une vie plus calme. Mais tout n'est pas parfait : certaines communes manquent de médecins et les connexions internet ne sont pas toujours suffisantes pour travailler. Plusieurs mairies investissent donc dans la fibre optique pour attirer ces nouveaux habitants.",
    question: "Quel problème certaines petites communes rencontrent-elles ?",
    options: [
      "Les logements y sont trop chers",
      "Il y manque de médecins et la connexion internet est insuffisante",
      "Les familles n'y restent pas longtemps",
      "Il n'y a pas d'écoles pour les enfants",
    ],
    answer: 1,
    justification: "« certaines communes manquent de médecins et les connexions internet ne sont pas toujours suffisantes pour travailler »",
    explanation:
      "Les avantages cités sont les logements moins chers et le calme ; les problèmes sont le manque de médecins et une connexion internet parfois insuffisante pour télétravailler.",
  },
  {
    id: "cob36",
    kind: "dialogue",
    title: "Au service des réclamations",
    firstVoice: "femme",
    transcript:
      "— Bonjour, j'ai acheté cette machine à laver il y a deux mois et elle fait un bruit bizarre depuis hier. — Avez-vous votre facture et le certificat de garantie ? — Oui, voici. — La garantie couvre les réparations pendant deux ans. Un technicien passera chez vous jeudi entre neuf heures et midi. — Et si elle n'est pas réparable ? — Dans ce cas, nous vous l'échangeons contre un modèle équivalent, sans frais.",
    question: "Que se passera-t-il si la machine n'est pas réparable ?",
    options: [
      "La cliente sera remboursée en espèces",
      "Elle sera échangée contre un modèle équivalent, sans frais",
      "La cliente devra payer la moitié d'une nouvelle machine",
      "La garantie sera prolongée de deux ans",
    ],
    answer: 1,
    justification: "« nous vous l'échangeons contre un modèle équivalent, sans frais »",
    explanation:
      "La garantie de deux ans couvre la réparation ; si la machine est irréparable, elle est échangée gratuitement contre un modèle équivalent — pas remboursée en espèces.",
  },
  {
    id: "cob37",
    kind: "message",
    title: "Message d'une compagnie aérienne",
    transcript:
      "Bonjour, ici la compagnie Air Horizon. Nous vous confirmons que l'enregistrement de votre vol de demain pour Paris est ouvert. Vous pouvez vous enregistrer en ligne dès maintenant et choisir votre siège gratuitement. Attention, les bagages en soute sont limités à vingt-trois kilos par passager ; tout excédent sera facturé à l'aéroport.",
    question: "Quel est le poids maximal autorisé pour les bagages en soute ?",
    options: ["Vingt kilos", "Vingt-trois kilos", "Vingt-cinq kilos", "Trente kilos"],
    answer: 1,
    justification: "« les bagages en soute sont limités à vingt-trois kilos par passager »",
    explanation:
      "La limite est de vingt-trois kilos par passager ; au-delà, l'excédent est facturé. Le choix gratuit du siège est une autre information du message.",
  },
  {
    id: "cob38",
    kind: "entretien",
    title: "Entretien avec une étudiante à l'étranger",
    firstVoice: "homme",
    transcript:
      "— Vous étudiez à Montréal depuis un an. Qu'est-ce qui vous a le plus surprise en arrivant ? — L'hiver ! Je savais qu'il ferait froid, mais moins trente degrés, je n'imaginais pas. — Et vos études, comment ça se passe ? — Très bien. Les professeurs sont accessibles, on peut les rencontrer facilement. C'est très différent de chez moi, où les classes sont très grandes. — Vous comptez rester au Canada après vos études ? — Je ne sais pas encore. J'aimerais d'abord travailler deux ou trois ans là-bas pour avoir de l'expérience.",
    question: "Que souhaite faire l'étudiante après ses études ?",
    options: [
      "Rentrer immédiatement dans son pays",
      "Travailler deux ou trois ans au Canada pour avoir de l'expérience",
      "Changer d'université",
      "Arrêter ses études et voyager",
    ],
    answer: 1,
    justification: "« J'aimerais d'abord travailler deux ou trois ans là-bas pour avoir de l'expérience »",
    explanation:
      "Elle ne sait pas encore si elle restera définitivement, mais elle souhaite d'abord travailler deux ou trois ans au Canada pour acquérir de l'expérience.",
  },
  {
    id: "cob39",
    kind: "reportage",
    title: "Reportage : réparer plutôt que jeter",
    transcript:
      "Jeter un appareil en panne pour en acheter un neuf ? De plus en plus de consommateurs choisissent de réparer. Dans les ateliers de réparation qui ouvrent dans de nombreux quartiers, des bénévoles aident les habitants à remettre en état grille-pains, vélos ou ordinateurs. L'objectif est double : faire des économies et produire moins de déchets. Selon une association, près de sept objets sur dix apportés dans ces ateliers repartent en état de marche.",
    question: "Quels sont les deux objectifs de ces ateliers de réparation ?",
    options: [
      "Vendre des appareils neufs et former des techniciens",
      "Faire des économies et produire moins de déchets",
      "Créer des emplois et attirer des touristes",
      "Apprendre l'informatique aux enfants",
    ],
    answer: 1,
    justification: "« L'objectif est double : faire des économies et produire moins de déchets »",
    explanation:
      "Les deux objectifs sont énoncés clairement : économiser de l'argent et réduire les déchets. Sept objets sur dix repartent réparés, ce qui montre l'efficacité de ces ateliers.",
  },
];

// ---------------------------------------------------------------------------
// Compréhension orale — Série 3 — novembre 2026 (coc1 à coc39)
// ---------------------------------------------------------------------------

export const LISTENING_ITEMS_C: ObjectiveItem[] = [
  {
    id: "coc1",
    kind: "annonce",
    title: "Annonce dans un train",
    transcript:
      "Mesdames et messieurs, bienvenue à bord du train à destination de Sétif. Nous vous rappelons que les places sont numérotées : merci de vérifier le numéro indiqué sur votre billet. La voiture-restaurant, située au milieu du train, ouvrira dans quelques minutes. L'arrivée est prévue à douze heures quarante-cinq, avec dix minutes d'avance sur l'horaire prévu.",
    question: "À quelle heure le train arrivera-t-il à destination ?",
    options: ["À douze heures trente-cinq", "À douze heures quarante-cinq", "À douze heures cinquante-cinq", "À treize heures"],
    answer: 1,
    justification: "« L'arrivée est prévue à douze heures quarante-cinq, avec dix minutes d'avance sur l'horaire prévu »",
    explanation:
      "L'arrivée est prévue à douze heures quarante-cinq — avec dix minutes d'avance, ce qui est rare et précisé dans l'annonce.",
  },
  {
    id: "coc2",
    kind: "dialogue",
    title: "Au restaurant",
    firstVoice: "femme",
    transcript:
      "— Bonsoir monsieur, une table pour deux, s'il vous plaît. — Bien sûr, suivez-moi. Voici la carte. Vous désirez un apéritif ? — Deux jus d'orange, s'il vous plaît. Et pour manger... Qu'est-ce que vous nous conseillez ? — Le couscous du chef est la spécialité de la maison, il est excellent. — Alors deux couscous. Mais sans piment pour moi, je ne mange pas épicé. — C'est noté, madame.",
    question: "Que demande la cliente pour son couscous ?",
    options: ["Un supplément de légumes", "Pas de piment, car elle ne mange pas épicé", "Une double portion", "La sauce à part"],
    answer: 1,
    justification: "« sans piment pour moi, je ne mange pas épicé »",
    explanation:
      "La cliente commande le couscous conseillé par le serveur, mais demande expressément qu'il soit sans piment, car elle ne mange pas épicé.",
  },
  {
    id: "coc3",
    kind: "message",
    title: "Message d'un professeur",
    transcript:
      "Bonjour, ici monsieur Haddad, le professeur de mathématiques de votre fils. Je vous appelle pour vous dire que le cours de soutien de samedi est annulé, car je dois assister à une formation. En revanche, les exercices pour lundi restent à faire : ce sont les numéros quatre, cinq et six du chapitre trois. Merci, et à lundi.",
    question: "Pourquoi le cours de soutien de samedi est-il annulé ?",
    options: [
      "Parce que le professeur est malade",
      "Parce que le professeur doit assister à une formation",
      "Parce que les élèves sont en vacances",
      "Parce que la salle est occupée",
    ],
    answer: 1,
    justification: "« le cours de soutien de samedi est annulé, car je dois assister à une formation »",
    explanation:
      "Le professeur annule le cours parce qu'il doit assister à une formation. Les exercices pour lundi, eux, restent à faire.",
  },
  {
    id: "coc4",
    kind: "dialogue",
    title: "Louer un appartement",
    firstVoice: "homme",
    transcript:
      "— Bonjour madame, je vous appelle pour l'appartement annoncé dans le journal. Il est toujours libre ? — Oui, mais je préfère le louer à une famille, pour une longue durée. — Nous sommes quatre, et nous cherchons justement pour plusieurs années. Le loyer est de combien ? — Quarante mille dinars par mois, charges comprises, sauf l'électricité. — Et il y a un ascenseur ? — Non, c'est au deuxième étage, mais l'immeuble est calme et le quartier est bien desservi.",
    question: "Qu'est-ce qui n'est pas compris dans le loyer ?",
    options: ["L'eau", "Le chauffage", "L'électricité", "L'entretien de l'immeuble"],
    answer: 2,
    justification: "« charges comprises, sauf l'électricité »",
    explanation:
      "Le loyer de quarante mille dinars inclut les charges, à une exception près : l'électricité, qui reste à la charge du locataire.",
  },
  {
    id: "coc5",
    kind: "annonce",
    title: "Annonce à la bibliothèque universitaire",
    transcript:
      "La bibliothèque universitaire prolonge ses horaires pendant la période des examens : elle sera ouverte de huit heures à vingt-deux heures, y compris le vendredi. L'inscription est gratuite pour les étudiants de l'université, sur présentation de la carte d'étudiant. Les livres peuvent être empruntés pour trois semaines, et renouvelés une fois en ligne.",
    question: "Combien de temps peut-on garder un livre emprunté, au maximum ?",
    options: ["Trois semaines", "Six semaines, si on renouvelle en ligne", "Deux semaines", "Un mois"],
    answer: 1,
    justification: "« Les livres peuvent être empruntés pour trois semaines, et renouvelés une fois en ligne »",
    explanation:
      "L'emprunt dure trois semaines, renouvelable une fois en ligne : six semaines au maximum. Les horaires prolongés concernent la période des examens.",
  },
  {
    id: "coc6",
    kind: "annonce",
    title: "Annonce pour un festival",
    transcript:
      "Le festival international de musique de la ville aura lieu du dix au treize juillet, dans le théâtre de verdure. Cette année, des artistes de douze pays sont attendus. Les billets sont en vente à partir de lundi prochain, au théâtre et sur internet. Les concerts de l'après-midi sont gratuits pour les moins de seize ans accompagnés d'un adulte.",
    question: "Pour qui les concerts de l'après-midi sont-ils gratuits ?",
    options: [
      "Pour les étudiants",
      "Pour les moins de seize ans accompagnés d'un adulte",
      "Pour les habitants de la ville",
      "Pour tout le monde, le premier jour",
    ],
    answer: 1,
    justification: "« Les concerts de l'après-midi sont gratuits pour les moins de seize ans accompagnés d'un adulte »",
    explanation:
      "La gratuité de l'après-midi est réservée aux moins de seize ans accompagnés d'un adulte. Les autres visiteurs achètent leurs billets au théâtre ou sur internet.",
  },
  {
    id: "coc7",
    kind: "dialogue",
    title: "Chez le vétérinaire",
    firstVoice: "femme",
    transcript:
      "— Bonjour docteur, mon chat ne mange plus depuis deux jours et il dort tout le temps. — Quel âge a-t-il ? — Huit ans. — Je vais l'examiner... Il a un peu de fièvre. Je lui fais une prise de sang, et je vous donne un traitement pour trois jours. S'il ne remange pas d'ici jeudi, revenez me voir. — D'accord. Et pour la nourriture, je continue la même ? — Oui, mais en petites quantités, plusieurs fois par jour.",
    question: "Que doit faire la propriétaire si le chat ne remange pas d'ici jeudi ?",
    options: [
      "Changer sa nourriture",
      "Revenir voir le vétérinaire",
      "Lui donner un autre médicament",
      "Attendre encore une semaine",
    ],
    answer: 1,
    justification: "« S'il ne remange pas d'ici jeudi, revenez me voir »",
    explanation:
      "Le traitement dure trois jours ; si le chat ne remange pas d'ici jeudi, la consigne est de revenir consulter. La nourriture reste la même, en petites quantités.",
  },
  {
    id: "coc8",
    kind: "message",
    title: "Message d'une auto-école",
    transcript:
      "Bonjour, ici l'auto-école Volant d'Or. Votre examen du code de la route est fixé au mardi vingt-trois, à neuf heures précises, au centre d'examen de la wilaya. Présentez-vous une demi-heure avant avec votre pièce d'identité et votre convocation. En cas d'échec, une nouvelle date vous sera proposée dans un délai d'un mois.",
    question: "À quelle heure le candidat doit-il se présenter au centre d'examen ?",
    options: ["À neuf heures", "À huit heures trente", "À neuf heures trente", "La veille"],
    answer: 1,
    justification: "« Présentez-vous une demi-heure avant avec votre pièce d'identité et votre convocation »",
    explanation:
      "L'examen commence à neuf heures précises, mais le candidat doit arriver une demi-heure avant, soit huit heures trente, avec sa pièce d'identité et sa convocation.",
  },
  {
    id: "coc9",
    kind: "reportage",
    title: "Reportage : les abeilles en ville",
    transcript:
      "Des ruches sur les toits des immeubles, en pleine ville : le phénomène se développe. Les apiculteurs urbains expliquent que les abeilles trouvent en ville une nourriture variée, dans les parcs et les jardins, et souvent moins de pesticides qu'à la campagne. Le miel produit est vendu dans les commerces du quartier. Mais les spécialistes préviennent : il ne faut pas installer trop de ruches au même endroit, sinon les abeilles manquent de fleurs.",
    question: "Quel avertissement les spécialistes donnent-ils ?",
    options: [
      "Les abeilles sont dangereuses pour les habitants",
      "Il ne faut pas installer trop de ruches au même endroit",
      "Le miel de ville est de mauvaise qualité",
      "Les pesticides sont plus nombreux en ville",
    ],
    answer: 1,
    justification: "« il ne faut pas installer trop de ruches au même endroit, sinon les abeilles manquent de fleurs »",
    explanation:
      "Les spécialistes mettent en garde contre la concentration des ruches : trop de ruches au même endroit et les abeilles manquent de fleurs. C'est le contraire pour les pesticides : il y en a souvent moins en ville.",
  },
  {
    id: "coc10",
    kind: "entretien",
    title: "Entretien avec un libraire",
    firstVoice: "homme",
    transcript:
      "— On dit que les jeunes ne lisent plus. C'est vrai, selon vous ? — C'est plus compliqué. Ils lisent autrement : beaucoup de mangas, de bandes dessinées, et des livres dont ils ont entendu parler sur les réseaux sociaux. — Qu'est-ce qui fait vendre un livre, aujourd'hui ? — Un film ou une série adaptée du roman, ça reste le plus efficace. Le lendemain de la diffusion, tout le monde vient le demander. — Et le livre papier résiste-t-il au numérique ? — Dans ma librairie, oui : neuf clients sur dix choisissent encore le papier.",
    question: "Qu'est-ce qui fait le plus vendre un livre, selon le libraire ?",
    options: [
      "Les conseils des professeurs",
      "Un film ou une série adaptée du roman",
      "Les promotions du magasin",
      "Les réseaux sociaux uniquement",
    ],
    answer: 1,
    justification: "« Un film ou une série adaptée du roman, ça reste le plus efficace »",
    explanation:
      "Les réseaux sociaux font connaître les livres aux jeunes, mais le moteur de vente le plus efficace reste l'adaptation en film ou en série.",
  },
  {
    id: "coc11",
    kind: "annonce",
    title: "Annonce dans un centre commercial",
    transcript:
      "Mesdames et messieurs, le centre commercial vous informe que le parking du niveau moins deux fermera à partir de vingt heures pour des travaux de peinture. Les autres niveaux restent ouverts jusqu'à la fermeture du centre, à vingt-deux heures. Un service de garderie gratuite pour les enfants de trois à huit ans est ouvert au premier étage, jusqu'à dix-neuf heures.",
    question: "Jusqu'à quelle heure le centre commercial est-il ouvert ?",
    options: ["Dix-neuf heures", "Vingt heures", "Vingt et une heures", "Vingt-deux heures"],
    answer: 3,
    justification: "« Les autres niveaux restent ouverts jusqu'à la fermeture du centre, à vingt-deux heures »",
    explanation:
      "Vingt heures, c'est la fermeture du parking du niveau moins deux pour travaux ; le centre lui-même ferme à vingt-deux heures. La garderie ferme à dix-neuf heures.",
  },
  {
    id: "coc12",
    kind: "dialogue",
    title: "Inscrire son enfant au sport",
    firstVoice: "femme",
    transcript:
      "— Bonjour, je voudrais inscrire ma fille au judo. Elle a neuf ans. — Les cours des neuf-douze ans ont lieu le mercredi et le samedi, de quatorze heures à quinze heures trente. — Il faut acheter un équipement ? — Juste le kimono ; le club prête les ceintures. La première séance d'essai est gratuite, samedi prochain si vous voulez. — Très bien. Et l'inscription coûte combien pour l'année ? — Quinze mille dinars, avec la licence et l'assurance comprises.",
    question: "Que comprend le prix de l'inscription annuelle ?",
    options: [
      "Le kimono et les ceintures",
      "La licence et l'assurance",
      "Les transports pour les compétitions",
      "Les cours particuliers",
    ],
    answer: 1,
    justification: "« Quinze mille dinars, avec la licence et l'assurance comprises »",
    explanation:
      "Les quinze mille dinars incluent la licence et l'assurance. Le kimono est à acheter, et les ceintures sont seulement prêtées par le club.",
  },
  {
    id: "coc13",
    kind: "dialogue",
    title: "Entre amis : préparer un voyage",
    firstVoice: "homme",
    transcript:
      "— Alors, pour notre voyage dans le sud, on part en voiture ou en avion ? — En avion jusqu'à Tamanrasset, ce sera plus rapide. Ensuite, on peut louer une voiture sur place. — Tu as regardé les prix des billets ? — Oui, si on réserve maintenant, c'est beaucoup moins cher que le mois prochain. — Et l'hébergement ? — J'ai trouvé un petit hôtel familial, bien noté, avec des excursions dans le désert. Je t'envoie le lien ce soir.",
    question: "Pourquoi l'homme conseille-t-il de réserver les billets maintenant ?",
    options: [
      "Parce que les prix sont moins chers en réservant tôt",
      "Parce qu'il n'y aura bientôt plus de places dans l'hôtel",
      "Parce que la location de voiture est gratuite",
      "Parce que le voyage a lieu la semaine prochaine",
    ],
    answer: 0,
    justification: "« si on réserve maintenant, c'est beaucoup moins cher que le mois prochain »",
    explanation:
      "Réserver tôt fait baisser le prix des billets d'avion. L'hôtel est déjà trouvé, mais ce n'est pas la raison de réserver vite.",
  },
  {
    id: "coc14",
    kind: "entretien",
    title: "Entretien avec un agriculteur",
    firstVoice: "femme",
    transcript:
      "— Vous cultivez des olives depuis toujours ? — Mon grand-père plantait déjà ces arbres. Moi, je m'en occupe depuis trente ans. — Quelle est votre plus grande inquiétude ? — L'eau. Les pluies sont de moins en moins régulières. Nous avons installé un système d'arrosage qui économise l'eau, goutte par goutte. — Et la récolte de cette année ? — Plutôt bonne, malgré la chaleur. L'huile sera d'excellente qualité, mais il y en aura un peu moins que l'an dernier.",
    question: "Quelle est la plus grande inquiétude de l'agriculteur ?",
    options: [
      "Le prix de l'huile d'olive",
      "Le manque d'eau et les pluies irrégulières",
      "Le manque de main-d'œuvre",
      "Les maladies des oliviers",
    ],
    answer: 1,
    justification: "« L'eau. Les pluies sont de moins en moins régulières »",
    explanation:
      "L'inquiétude principale est l'eau : des pluies de moins en moins régulières, auxquelles il répond par un arrosage goutte à goutte économe.",
  },
  {
    id: "coc15",
    kind: "annonce",
    title: "Annonce pour un concert",
    transcript:
      "Le concert de l'orchestre national, prévu ce samedi à vingt heures au théâtre municipal, est reporté au samedi suivant, à la même heure, en raison de l'indisponibilité du chef d'orchestre. Les billets déjà achetés restent valables pour la nouvelle date. Les personnes qui ne peuvent pas venir pourront se faire rembourser à la billetterie jusqu'à vendredi.",
    question: "Que peuvent faire les personnes qui ne peuvent pas venir à la nouvelle date ?",
    options: [
      "Donner leur billet à quelqu'un d'autre uniquement",
      "Se faire rembourser à la billetterie jusqu'à vendredi",
      "Échanger leur billet contre un autre spectacle",
      "Rien, les billets sont perdus",
    ],
    answer: 1,
    justification: "« Les personnes qui ne peuvent pas venir pourront se faire rembourser à la billetterie jusqu'à vendredi »",
    explanation:
      "Les billets restent valables pour la nouvelle date, mais ceux qui ne peuvent pas venir ont droit à un remboursement à la billetterie, jusqu'à vendredi.",
  },
  {
    id: "coc16",
    kind: "dialogue",
    title: "Au bureau des inscriptions universitaires",
    firstVoice: "femme",
    transcript:
      "— Bonjour, je viens pour m'inscrire en master d'informatique. — Vous avez votre relevé de notes de licence et votre diplôme ? — Oui, voici les originaux et les photocopies. — Parfait. Il manque seulement la photo d'identité et le formulaire en ligne, à remplir avant vendredi. — Et quand saurai-je si mon dossier est accepté ? — Les résultats seront affichés le quinze septembre, sur le site de l'université et à l'entrée de la faculté.",
    question: "Que manque-t-il encore au dossier de l'étudiante ?",
    options: [
      "Son relevé de notes de licence",
      "Une photo d'identité et le formulaire en ligne",
      "Son diplôme original",
      "Une lettre de motivation",
    ],
    answer: 1,
    justification: "« Il manque seulement la photo d'identité et le formulaire en ligne, à remplir avant vendredi »",
    explanation:
      "Le relevé de notes et le diplôme sont déjà fournis. Il ne manque que la photo d'identité et le formulaire en ligne, à remplir avant vendredi.",
  },
  {
    id: "coc17",
    kind: "message",
    title: "Message d'un dentiste",
    transcript:
      "Bonjour, ici le cabinet du docteur Mansouri. Je vous rappelle que votre rendez-vous de demain est à dix heures trente. Merci d'arriver quelques minutes en avance et d'apporter votre carte de soins. Si vous devez annuler, prévenez-nous dès aujourd'hui : un autre patient en liste d'attente pourra prendre votre place.",
    question: "Pourquoi faut-il prévenir dès aujourd'hui en cas d'annulation ?",
    options: [
      "Parce que le cabinet ferme demain",
      "Pour qu'un patient en liste d'attente puisse prendre la place",
      "Parce que l'annulation est payante le jour même",
      "Parce que le docteur part en vacances",
    ],
    answer: 1,
    justification: "« un autre patient en liste d'attente pourra prendre votre place »",
    explanation:
      "Prévenir tôt permet de donner le créneau à un patient en liste d'attente. Aucun frais d'annulation n'est mentionné.",
  },
  {
    id: "coc18",
    kind: "reportage",
    title: "Reportage : le succès des vélos en libre-service",
    transcript:
      "Un an après leur lancement, les vélos en libre-service de la métropole comptent déjà quarante mille abonnés. Les trajets sont courts — quinze minutes en moyenne — et remplacent souvent la voiture pour aller au travail. La ville va donc installer deux cents vélos supplémentaires, notamment près des universités. Seul point noir : les vols et les dégradations, qui coûtent cher à la collectivité.",
    question: "Quel est le point noir du système de vélos en libre-service ?",
    options: [
      "Les abonnements sont trop chers",
      "Les trajets sont trop courts",
      "Les vols et les dégradations coûtent cher",
      "Il n'y a pas assez d'universités desservies",
    ],
    answer: 2,
    justification: "« Seul point noir : les vols et les dégradations, qui coûtent cher à la collectivité »",
    explanation:
      "Le bilan est positif (quarante mille abonnés), mais les vols et dégradations coûtent cher : c'est le seul point noir cité. Les trajets courts sont un constat, pas un problème.",
  },
  {
    id: "coc19",
    kind: "dialogue",
    title: "Acheter un téléphone",
    firstVoice: "homme",
    transcript:
      "— Bonjour, je cherche un téléphone avec un bon appareil photo, mais pas trop cher. — Ce modèle est en promotion cette semaine : il est à trente-cinq mille dinars au lieu de quarante-deux mille. — Et la garantie ? — Deux ans, comme tous nos téléphones. La protection d'écran et la coque sont offertes ce mois-ci. — Vous faites des paiements en plusieurs fois ? — Oui, en quatre fois sans frais, avec une pièce d'identité et un justificatif de revenus.",
    question: "Qu'est-ce qui est offert ce mois-ci avec le téléphone ?",
    options: [
      "Une deuxième batterie",
      "La protection d'écran et la coque",
      "Un an d'abonnement gratuit",
      "Une carte mémoire",
    ],
    answer: 1,
    justification: "« La protection d'écran et la coque sont offertes ce mois-ci »",
    explanation:
      "L'offre du mois porte sur les accessoires : protection d'écran et coque offertes. Le paiement en quatre fois sans frais est un service séparé, pas un cadeau.",
  },
  {
    id: "coc20",
    kind: "annonce",
    title: "Annonce d'une école de langues",
    transcript:
      "L'école de langues Polyglotte ouvre les inscriptions pour ses cours de français du soir, destinés aux adultes qui préparent un examen officiel. Les cours ont lieu deux fois par semaine, en petits groupes de huit personnes maximum. Un test de niveau gratuit est proposé avant l'inscription, chaque lundi à dix-huit heures, sans rendez-vous.",
    question: "Comment se passe le test de niveau de l'école ?",
    options: [
      "Il est payant et sur rendez-vous",
      "Il est gratuit, chaque lundi à dix-huit heures, sans rendez-vous",
      "Il se fait uniquement en ligne",
      "Il est réservé aux étudiants",
    ],
    answer: 1,
    justification: "« Un test de niveau gratuit est proposé avant l'inscription, chaque lundi à dix-huit heures, sans rendez-vous »",
    explanation:
      "Le test de niveau est gratuit et sans rendez-vous, le lundi à dix-huit heures. Les cours eux-mêmes visent les adultes qui préparent un examen officiel.",
  },
  {
    id: "coc21",
    kind: "entretien",
    title: "Entretien avec une photographe",
    firstVoice: "femme",
    transcript:
      "— Comment êtes-vous devenue photographe professionnelle ? — Par hasard ! J'ai commencé en photographiant les mariages de mes amies, et le bouche-à-oreille a fait le reste. — Qu'est-ce que vous préférez photographier ? — Les portraits. Capturer une émotion vraie, un regard, c'est ce qui me passionne. — Un conseil pour les débutants ? — Photographiez tous les jours, même avec un simple téléphone. C'est l'œil qui compte, pas l'appareil.",
    question: "Quel conseil la photographe donne-t-elle aux débutants ?",
    options: [
      "Acheter l'appareil le plus cher",
      "Photographier tous les jours, car c'est l'œil qui compte",
      "Commencer par les mariages",
      "Suivre une formation longue",
    ],
    answer: 1,
    justification: "« Photographiez tous les jours, même avec un simple téléphone. C'est l'œil qui compte, pas l'appareil »",
    explanation:
      "Son conseil est la pratique quotidienne : l'œil compte plus que l'appareil, même un simple téléphone suffit pour débuter.",
  },
  {
    id: "coc22",
    kind: "dialogue",
    title: "Au salon de thé",
    firstVoice: "femme",
    transcript:
      "— Ce salon de thé est nouveau, tu l'as déjà essayé ? — Oui, la semaine dernière. Leur thé à la menthe est délicieux, et ils servent des pâtisseries faites maison. — On s'assied où ? La terrasse est complète... — Il reste une table près de la fenêtre, à l'intérieur. — Parfait. Au fait, ils ferment à quelle heure ? — À vingt-trois heures, mais la cuisine ferme à vingt-deux heures. Dépêchons-nous de commander si on veut manger quelque chose.",
    question: "Pourquoi les deux amies doivent-elles se dépêcher de commander ?",
    options: [
      "Parce que la terrasse va fermer",
      "Parce que la cuisine ferme à vingt-deux heures",
      "Parce que leur table est réservée par d'autres clients",
      "Parce que le salon ferme à vingt-deux heures",
    ],
    answer: 1,
    justification: "« la cuisine ferme à vingt-deux heures »",
    explanation:
      "Le salon ferme à vingt-trois heures, mais la cuisine s'arrête à vingt-deux heures : pour manger, il faut commander avant. La terrasse complète est un autre détail.",
  },
  {
    id: "coc23",
    kind: "reportage",
    title: "Reportage : apprendre à nager après 50 ans",
    transcript:
      "Ils ont plus de cinquante ans et ils apprennent à nager pour la première fois. Dans les piscines qui proposent ces cours pour adultes débutants, les motivations sont variées : accompagner les petits-enfants à la mer, faire un sport doux pour le dos, ou simplement vaincre une peur ancienne. Les maîtres-nageurs s'adaptent : les groupes sont petits, et chacun avance à son rythme, sans jugement.",
    question: "Pourquoi ces adultes apprennent-ils à nager ?",
    options: [
      "Pour participer à des compétitions",
      "Pour accompagner leurs petits-enfants, faire un sport doux ou vaincre une peur",
      "Parce que leur médecin les y oblige tous",
      "Pour devenir maîtres-nageurs",
    ],
    answer: 1,
    justification: "« accompagner les petits-enfants à la mer, faire un sport doux pour le dos, ou simplement vaincre une peur ancienne »",
    explanation:
      "Trois motivations personnelles sont citées : les petits-enfants, un sport doux pour le dos, et vaincre une peur ancienne. Aucune obligation médicale générale n'est évoquée.",
  },
  {
    id: "coc24",
    kind: "message",
    title: "Message d'une association de quartier",
    transcript:
      "Bonjour, l'association du quartier organise samedi prochain une grande opération de nettoyage du parc, de neuf heures à midi. Des gants et des sacs seront fournis par l'association. Les enfants sont les bienvenus, accompagnés de leurs parents. Un goûter sera offert à tous les participants à la fin de la matinée. Venez nombreux !",
    question: "Que doivent apporter les participants à l'opération de nettoyage ?",
    options: ["Des gants et des sacs", "Rien : le matériel est fourni par l'association", "Un goûter à partager", "Leur pièce d'identité"],
    answer: 1,
    justification: "« Des gants et des sacs seront fournis par l'association »",
    explanation:
      "Le matériel (gants et sacs) est fourni par l'association, et même le goûter est offert : les participants n'ont rien à apporter.",
  },
  {
    id: "coc25",
    kind: "dialogue",
    title: "Chez l'opticien",
    firstVoice: "homme",
    transcript:
      "— Bonjour, je viens chercher mes lunettes, commandées la semaine dernière. — Monsieur Amrane ? Elles sont prêtes depuis hier. Essayez-les, je vous en prie. — Elles sont un peu serrées sur les côtés. — Je peux les ajuster tout de suite, ça prend deux minutes. Voilà... C'est mieux ? — Oui, parfait. Je vous dois combien pour l'ajustement ? — Rien du tout, l'ajustement est gratuit pendant un an.",
    question: "Combien coûte l'ajustement des lunettes ?",
    options: ["Mille dinars", "Rien : il est gratuit pendant un an", "Cinq cents dinars", "Le prix d'une nouvelle monture"],
    answer: 1,
    justification: "« Rien du tout, l'ajustement est gratuit pendant un an »",
    explanation:
      "L'ajustement est gratuit pendant un an après l'achat. Il prend deux minutes, mais il ne coûte rien.",
  },
  {
    id: "coc26",
    kind: "entretien",
    title: "Entretien avec un guide touristique",
    firstVoice: "homme",
    transcript:
      "— Qu'est-ce que les touristes préfèrent visiter dans la vieille ville ? — La casbah, bien sûr, mais ce qui les surprend le plus, ce sont les artisans : les bijoutiers, les fabricants de tapis. Ils aiment les voir travailler. — Les visites se font en quelles langues ? — En français et en anglais, et depuis cette année, aussi en espagnol, parce que nous recevons de plus en plus de visiteurs d'Espagne. — Combien de temps dure une visite complète ? — Environ trois heures, avec des pauses. Il faut de bonnes chaussures : les ruelles montent et descendent sans arrêt.",
    question: "Pourquoi les visites sont-elles aussi proposées en espagnol depuis cette année ?",
    options: [
      "Parce que le guide est espagnol",
      "Parce qu'il y a de plus en plus de visiteurs d'Espagne",
      "Parce que l'espagnol est obligatoire pour les guides",
      "Parce que les touristes français le demandent",
    ],
    answer: 1,
    justification: "« depuis cette année, aussi en espagnol, parce que nous recevons de plus en plus de visiteurs d'Espagne »",
    explanation:
      "L'espagnol a été ajouté en raison du nombre croissant de visiteurs venus d'Espagne. Les visites existaient déjà en français et en anglais.",
  },
  {
    id: "coc27",
    kind: "annonce",
    title: "Annonce pour un stage de théâtre",
    transcript:
      "La troupe Les Planches propose un stage de théâtre pour adultes débutants, pendant les vacances de printemps, du lundi au vendredi, de dix heures à treize heures. Aucune expérience n'est demandée : le stage est ouvert à tous ceux qui veulent découvrir le jeu d'acteur. Une petite représentation devant les familles clôturera la semaine, le vendredi soir.",
    question: "À qui s'adresse le stage de théâtre ?",
    options: [
      "Aux acteurs professionnels",
      "Aux adultes débutants, sans expérience demandée",
      "Aux enfants uniquement",
      "Aux étudiants en art dramatique",
    ],
    answer: 1,
    justification: "« Aucune expérience n'est demandée : le stage est ouvert à tous ceux qui veulent découvrir le jeu d'acteur »",
    explanation:
      "Le stage vise les adultes débutants et n'exige aucune expérience. La représentation du vendredi soir est la clôture du stage, pas son public.",
  },
  {
    id: "coc28",
    kind: "dialogue",
    title: "Réviser ensemble",
    firstVoice: "femme",
    transcript:
      "— Tu viens réviser à la bibliothèque demain ? On a l'examen de français dans deux semaines. — Demain, je travaille le matin, mais je peux venir l'après-midi. — Parfait, je réserve une salle de travail pour quatre personnes, comme ça on peut parler sans déranger. — Bonne idée. On révise quoi en premier ? — L'expression orale : on se pose des questions comme à l'examen, et on se corrige mutuellement. — D'accord, j'apporte la liste des sujets les plus fréquents.",
    question: "Que vont réviser les deux étudiants en premier ?",
    options: ["La grammaire écrite", "L'expression orale, en se posant des questions comme à l'examen", "La compréhension écrite", "Le vocabulaire du chapitre cinq"],
    answer: 1,
    justification: "« L'expression orale : on se pose des questions comme à l'examen, et on se corrige mutuellement »",
    explanation:
      "La priorité est l'expression orale, révisée en conditions réelles : questions comme à l'examen et correction mutuelle. La salle réservée permet de parler sans déranger.",
  },
  {
    id: "coc29",
    kind: "reportage",
    title: "Reportage : les marchés de producteurs",
    transcript:
      "Acheter ses fruits et légumes directement à ceux qui les produisent : les marchés de producteurs attirent de plus en plus de monde. Les clients apprécient de connaître l'origine des produits et de discuter avec les agriculteurs. Pour les producteurs, ces marchés représentent un revenu plus juste, car il n'y a pas d'intermédiaire. Certaines villes prêtent gratuitement les emplacements pour encourager ce commerce de proximité.",
    question: "Pourquoi les producteurs préfèrent-ils ces marchés ?",
    options: [
      "Parce que les clients y sont plus nombreux qu'ailleurs",
      "Parce que, sans intermédiaire, leur revenu est plus juste",
      "Parce que les emplacements sont toujours gratuits",
      "Parce qu'ils n'ont pas besoin de transport",
    ],
    answer: 1,
    justification: "« ces marchés représentent un revenu plus juste, car il n'y a pas d'intermédiaire »",
    explanation:
      "L'avantage pour les producteurs est économique : sans intermédiaire, le revenu est plus juste. Les emplacements gratuits sont seulement une aide de certaines villes, pas la règle.",
  },
  {
    id: "coc30",
    kind: "dialogue",
    title: "À la gare : un billet de train",
    firstVoice: "homme",
    transcript:
      "— Bonjour, un aller-retour pour Annaba, s'il vous plaît. Départ vendredi matin, retour dimanche soir. — Il reste des places sur le train de huit heures quinze vendredi, et pour le retour, celui de dix-huit heures quarante dimanche. — Très bien. C'est combien ? — Trois mille deux cents dinars l'aller-retour, en deuxième classe. La première classe est à quatre mille cinq cents. — Je reste en deuxième classe. Il y a une réduction pour les étudiants ? — Oui, moins vingt pour cent avec la carte d'étudiant, mais elle ne s'applique qu'à l'aller simple.",
    question: "Sur quel billet la réduction étudiant s'applique-t-elle ?",
    options: [
      "Sur l'aller-retour complet",
      "Uniquement sur l'aller simple",
      "Sur la première classe seulement",
      "Sur aucun billet",
    ],
    answer: 1,
    justification: "« elle ne s'applique qu'à l'aller simple »",
    explanation:
      "La réduction de vingt pour cent existe, mais elle est limitée à l'aller simple : elle ne s'applique pas à l'aller-retour que le client achète.",
  },
  {
    id: "coc31",
    kind: "message",
    title: "Message d'un club de lecture",
    transcript:
      "Bonjour chers lecteurs, notre prochaine rencontre aura lieu le jeudi quinze, à la librairie du centre-ville, à partir de dix-huit heures. Nous discuterons du roman « Le Fleuve détourné ». Ceux qui n'ont pas terminé le livre sont quand même les bienvenus : la rencontre est aussi l'occasion de découvrir les nouveautés du mois. Pensez à vous inscrire à l'accueil, les places sont limitées à vingt personnes.",
    question: "Qui peut venir à la rencontre du club de lecture ?",
    options: [
      "Uniquement ceux qui ont terminé le roman",
      "Tout le monde, même ceux qui n'ont pas terminé le livre",
      "Uniquement les membres inscrits depuis un an",
      "Uniquement les personnes invitées par la librairie",
    ],
    answer: 1,
    justification: "« Ceux qui n'ont pas terminé le livre sont quand même les bienvenus »",
    explanation:
      "La rencontre est ouverte même à ceux qui n'ont pas fini le roman. Seule limite : s'inscrire, car les places sont limitées à vingt personnes.",
  },
  {
    id: "coc32",
    kind: "entretien",
    title: "Entretien avec une architecte",
    firstVoice: "femme",
    transcript:
      "— Vous construisez des écoles. Qu'est-ce qui compte le plus dans vos projets ? — La lumière naturelle. Un enfant apprend mieux dans une classe lumineuse. Je place donc de grandes fenêtres, mais protégées du soleil direct en été. — Et les matériaux ? — J'essaie d'utiliser des matériaux locaux, comme la pierre de la région : ils coûtent moins cher à transporter et ils s'adaptent au climat. — Votre dernier projet ? — Une école de montagne, où les classes sont chauffées grâce à l'énergie solaire.",
    question: "Pourquoi l'architecte utilise-t-elle des matériaux locaux ?",
    options: [
      "Parce qu'ils sont plus beaux",
      "Parce qu'ils coûtent moins cher à transporter et s'adaptent au climat",
      "Parce que la loi l'y oblige",
      "Parce qu'ils sont plus rapides à poser",
    ],
    answer: 1,
    justification: "« ils coûtent moins cher à transporter et ils s'adaptent au climat »",
    explanation:
      "Deux raisons pratiques : un transport moins cher et une meilleure adaptation au climat. La lumière naturelle est son autre priorité, pour les classes.",
  },
  {
    id: "coc33",
    kind: "annonce",
    title: "Annonce à la piscine",
    transcript:
      "La direction de la piscine informe les nageurs que le grand bassin sera réservé à une compétition scolaire samedi matin, jusqu'à treize heures. Le petit bassin et les cours d'aquagym restent ouverts au public aux horaires habituels. Nous vous rappelons que le port du bonnet de bain est obligatoire dans tous les bassins.",
    question: "Que peuvent faire les nageurs samedi matin ?",
    options: [
      "Utiliser le grand bassin avant treize heures",
      "Utiliser le petit bassin et suivre les cours d'aquagym",
      "Rien, la piscine est entièrement fermée",
      "Participer à la compétition scolaire",
    ],
    answer: 1,
    justification: "« Le petit bassin et les cours d'aquagym restent ouverts au public aux horaires habituels »",
    explanation:
      "Seul le grand bassin est réservé à la compétition jusqu'à treize heures ; le petit bassin et l'aquagym restent ouverts au public.",
  },
  {
    id: "coc34",
    kind: "dialogue",
    title: "Un problème d'ordinateur",
    firstVoice: "femme",
    transcript:
      "— Mon ordinateur ne s'allume plus depuis ce matin, et j'ai un dossier important à terminer pour demain ! — Tu as essayé de le brancher sur une autre prise ? — Oui, et j'ai changé le câble, ça ne change rien. — Ça peut être la batterie ou l'alimentation. Apporte-le à l'atelier de Karim, il est rapide et honnête. — Il est ouvert jusqu'à quelle heure ? — Vingt heures. Si tu y vas maintenant, il pourra peut-être le regarder aujourd'hui.",
    question: "Pourquoi la femme doit-elle se dépêcher d'aller à l'atelier ?",
    options: [
      "Parce que l'atelier ferme à vingt heures et qu'il pourra peut-être regarder l'ordinateur aujourd'hui",
      "Parce que la garantie se termine demain",
      "Parce qu'elle part en voyage ce soir",
      "Parce que l'atelier est fermé le lendemain",
    ],
    answer: 0,
    justification: "« Si tu y vas maintenant, il pourra peut-être le regarder aujourd'hui »",
    explanation:
      "En y allant tout de suite, elle a une chance que le réparateur examine l'ordinateur dès aujourd'hui — important, car son dossier est pour demain. L'atelier ferme à vingt heures.",
  },
  {
    id: "coc35",
    kind: "reportage",
    title: "Reportage : la sieste au travail",
    transcript:
      "Dormir vingt minutes après le déjeuner pour mieux travailler l'après-midi : certaines entreprises aménagent désormais des salles de repos pour leurs employés. Les médecins du travail confirment les bienfaits d'une courte sieste : elle améliore la concentration et diminue le stress. Mais attention, précisent-ils, elle ne doit pas dépasser trente minutes, sinon le réveil devient difficile et l'effet est inverse.",
    question: "Quelle limite les médecins donnent-ils à la sieste au travail ?",
    options: [
      "Elle doit durer au moins une heure",
      "Elle ne doit pas dépasser trente minutes",
      "Elle est interdite après seize heures",
      "Elle remplace la pause déjeuner",
    ],
    answer: 1,
    justification: "« elle ne doit pas dépasser trente minutes, sinon le réveil devient difficile et l'effet est inverse »",
    explanation:
      "La sieste est bénéfique à condition d'être courte : au-delà de trente minutes, le réveil devient difficile et l'effet s'inverse.",
  },
  {
    id: "coc36",
    kind: "dialogue",
    title: "Au bureau de tabac",
    firstVoice: "homme",
    transcript:
      "— Bonjour, je voudrais un carnet de timbres et le journal d'aujourd'hui. — Voici. Vous voulez aussi des enveloppes ? — Oui, un paquet de dix, s'il vous plaît. Au fait, est-ce que je peux payer ma facture de téléphone ici ? — Non, monsieur, nous ne faisons plus les paiements de factures depuis le mois dernier. Il faut aller à la poste ou payer en ligne. — D'accord, merci pour l'information.",
    question: "Où le client doit-il aller pour payer sa facture de téléphone ?",
    options: [
      "Au bureau de tabac, comme avant",
      "À la poste ou en ligne",
      "À la mairie",
      "Chez son opérateur uniquement le matin",
    ],
    answer: 1,
    justification: "« Il faut aller à la poste ou payer en ligne »",
    explanation:
      "Le bureau de tabac ne prend plus les paiements de factures depuis le mois dernier ; les deux solutions sont la poste ou le paiement en ligne.",
  },
  {
    id: "coc37",
    kind: "message",
    title: "Message d'une salle de cinéma",
    transcript:
      "Bonjour, ici le cinéma Le Zéphyr. La séance de ce soir, prévue à vingt heures, commencera avec quinze minutes de retard en raison d'un problème technique sur le projecteur. En compensation, une boisson sera offerte à tous les spectateurs de cette séance. Les billets restent échangeables pour une autre séance de la semaine, à la caisse du cinéma.",
    question: "Qu'est-ce qui est offert aux spectateurs de la séance de ce soir ?",
    options: ["Un billet gratuit pour la semaine prochaine", "Une boisson", "Du pop-corn", "Une place en première rangée"],
    answer: 1,
    justification: "« une boisson sera offerte à tous les spectateurs de cette séance »",
    explanation:
      "La compensation pour le retard de quinze minutes est une boisson offerte. Les billets sont échangeables, mais pas offerts.",
  },
  {
    id: "coc38",
    kind: "entretien",
    title: "Entretien avec un médecin de campagne",
    firstVoice: "femme",
    transcript:
      "— Vous êtes médecin dans un village depuis vingt-cinq ans. Qu'est-ce qui vous retient ici ? — Les patients, bien sûr. Je soigne des familles entières, parfois trois générations. On se connaît, il y a une confiance qui n'existe pas en ville. — Mais les jeunes médecins ne veulent pas s'installer à la campagne... — C'est le grand problème. Quand je partirai à la retraite, personne ne me remplacera si rien ne change. Il faudrait aider les jeunes médecins à s'installer : un logement, un local, ce serait déjà beaucoup.",
    question: "Que propose le médecin pour attirer de jeunes confrères à la campagne ?",
    options: [
      "Augmenter fortement les salaires",
      "Les aider à s'installer, avec un logement et un local",
      "Rendre le service à la campagne obligatoire",
      "Fermer les cabinets de ville",
    ],
    answer: 1,
    justification: "« Il faudrait aider les jeunes médecins à s'installer : un logement, un local, ce serait déjà beaucoup »",
    explanation:
      "Sa proposition est pratique : aider l'installation des jeunes médecins avec un logement et un local. Il ne parle ni d'obligation ni de salaires.",
  },
  {
    id: "coc39",
    kind: "reportage",
    title: "Reportage : apprendre un métier après 40 ans",
    transcript:
      "Changer de métier après quarante ans n'est plus une exception. Dans les centres de formation, les élèves de plus de quarante ans sont de plus en plus nombreux : anciens employés de bureau devenus plombiers, cuisiniers ou informaticiens. Leur motivation principale n'est pas le salaire, mais le sens : beaucoup disent vouloir enfin faire un travail qui leur plaît vraiment. Les formateurs notent aussi que ces élèves sont souvent les plus assidus de la classe.",
    question: "Quelle est la motivation principale de ces adultes en reconversion ?",
    options: [
      "Gagner plus d'argent",
      "Faire enfin un travail qui leur plaît vraiment",
      "Travailler moins d'heures",
      "Se rapprocher de leur domicile",
    ],
    answer: 1,
    justification: "« Leur motivation principale n'est pas le salaire, mais le sens : beaucoup disent vouloir enfin faire un travail qui leur plaît vraiment »",
    explanation:
      "Le reportage oppose explicitement le salaire au sens : la motivation principale est de faire enfin un travail qui plaît vraiment.",
  },
];

// ---------------------------------------------------------------------------
// Compréhension écrite — Série 2 — octobre 2026 (ceb1 à ceb39)
// ---------------------------------------------------------------------------

export const READING_ITEMS_B: ObjectiveItem[] = [
  {
    id: "ceb1",
    kind: "texte",
    title: "Petite annonce : vélo à vendre",
    text: "À vendre : vélo de ville en très bon état, peu utilisé. Taille adulte, six vitesses, panier à l'avant. Prix : 18 000 dinars, non négociable. À venir chercher dans le quartier des Oliviers, le soir après 18 heures ou le week-end. Me contacter par téléphone uniquement.",
    question: "Comment peut-on récupérer le vélo ?",
    options: [
      "Il est livré à domicile",
      "Il faut venir le chercher, le soir ou le week-end",
      "Il est envoyé par la poste",
      "Le vendeur le dépose à la gare",
    ],
    answer: 1,
    justification: "« À venir chercher dans le quartier des Oliviers, le soir après 18 heures ou le week-end »",
    explanation:
      "L'annonce précise que l'acheteur doit venir chercher le vélo lui-même, le soir après 18 heures ou le week-end. Aucune livraison n'est proposée.",
  },
  {
    id: "ceb2",
    kind: "texte",
    title: "Note à l'entrée d'un immeuble",
    text: "Avis aux résidents : en raison de travaux sur les canalisations, l'eau sera coupée jeudi 12, de 9 heures à 13 heures, dans tout l'immeuble. Merci de prévoir des réserves d'eau pour la matinée. Le gardien reste à votre disposition pour toute question.",
    question: "Pourquoi l'eau sera-t-elle coupée jeudi ?",
    options: [
      "Parce que les résidents n'ont pas payé leurs factures",
      "Parce qu'il y a des travaux sur les canalisations",
      "Parce que le gardien est absent",
      "Parce qu'il y a une fuite chez un résident",
    ],
    answer: 1,
    justification: "« en raison de travaux sur les canalisations, l'eau sera coupée jeudi 12 »",
    explanation:
      "La coupure est annoncée à cause de travaux sur les canalisations, de 9 heures à 13 heures ; les résidents doivent prévoir des réserves d'eau.",
  },
  {
    id: "ceb3",
    kind: "texte",
    title: "Courriel d'une entreprise à ses clients",
    text: "Madame, Monsieur,\nNous avons le plaisir de vous annoncer l'ouverture de notre nouveau magasin, le 3 novembre prochain, dans le centre commercial Les Arcades. À cette occasion, une réduction de 20 % sera offerte sur tous les articles, uniquement le jour de l'ouverture.\nNous vous attendons nombreux.\nLa direction",
    question: "Que se passera-t-il le 3 novembre ?",
    options: [
      "Le magasin actuel fermera définitivement",
      "Un nouveau magasin ouvrira, avec une réduction de 20 % ce jour-là",
      "Tous les articles seront gratuits",
      "Le magasin changera de nom",
    ],
    answer: 1,
    justification: "« l'ouverture de notre nouveau magasin, le 3 novembre prochain »",
    explanation:
      "Le 3 novembre est le jour de l'ouverture du nouveau magasin ; la réduction de 20 % ne vaut que ce jour-là, pas en permanence.",
  },
  {
    id: "ceb4",
    kind: "texte",
    title: "Règlement d'une salle de sport",
    text: "Règlement intérieur — Salle Forme Plus\n• Les chaussures de ville sont interdites dans les salles d'entraînement : prévoir des chaussures de sport propres.\n• Les casiers doivent être libérés chaque soir ; tout objet oublié sera donné à une association après un mois.\n• Les enfants de moins de 14 ans ne sont pas admis, même accompagnés.",
    question: "Que devient un objet oublié dans un casier après un mois ?",
    options: [
      "Il est jeté à la poubelle",
      "Il est donné à une association",
      "Il est vendu par la salle",
      "Il est rendu au propriétaire contre paiement",
    ],
    answer: 1,
    justification: "« tout objet oublié sera donné à une association après un mois »",
    explanation:
      "Les casiers doivent être libérés chaque soir, et les objets oubliés sont donnés à une association au bout d'un mois — ni jetés ni vendus.",
  },
  {
    id: "ceb5",
    kind: "texte",
    title: "Annonce d'un cours de danse",
    text: "L'association Rythme et Mouvement propose des cours de danse orientale pour débutantes, chaque mardi et vendredi de 18 h 30 à 20 h. Premier cours d'essai gratuit. Tenue confortable exigée. Inscriptions au secrétariat de l'association, avant le 30 septembre. Nombre de places limité à 15 participantes.",
    question: "Que faut-il faire avant le 30 septembre ?",
    options: [
      "Acheter la tenue de danse",
      "S'inscrire au secrétariat de l'association",
      "Passer le premier cours d'essai",
      "Payer l'année complète",
    ],
    answer: 1,
    justification: "« Inscriptions au secrétariat de l'association, avant le 30 septembre »",
    explanation:
      "La date du 30 septembre concerne la fin des inscriptions. Le cours d'essai gratuit et la tenue confortable sont d'autres informations de l'annonce.",
  },
  {
    id: "ceb6",
    kind: "texte",
    title: "Message d'une école de musique",
    text: "Chers parents,\nLes cours de piano du samedi matin seront désormais assurés par Madame Cherif, en remplacement de Monsieur Bensaïd, parti à la retraite. Les horaires restent inchangés. Le concert de fin d'année aura lieu le 20 juin à 18 heures, dans la grande salle. L'entrée est libre pour les familles.\nLa direction de l'école de musique",
    question: "Pourquoi Madame Cherif assure-t-elle les cours de piano ?",
    options: [
      "Parce que Monsieur Bensaïd est malade",
      "Parce que Monsieur Bensaïd est parti à la retraite",
      "Parce qu'elle est plus expérimentée",
      "Parce que les parents l'ont demandé",
    ],
    answer: 1,
    justification: "« en remplacement de Monsieur Bensaïd, parti à la retraite »",
    explanation:
      "Le changement de professeur s'explique par le départ à la retraite de Monsieur Bensaïd. Les horaires, eux, ne changent pas.",
  },
  {
    id: "ceb7",
    kind: "texte",
    title: "Offre d'emploi : vendeur en librairie",
    text: "Librairie Le Troisième Pont recrute un vendeur ou une vendeuse à temps plein. Missions : accueil des clients, conseils de lecture, gestion des commandes. Profil recherché : aimer les livres, être à l'aise avec l'informatique, accepter de travailler un samedi sur deux. Expérience souhaitée mais débutants motivés acceptés. Envoyer CV et lettre de motivation avant le 15 octobre.",
    question: "Qui peut postuler à cette offre ?",
    options: [
      "Uniquement les personnes expérimentées",
      "Aussi les débutants, s'ils sont motivés",
      "Uniquement les étudiants en littérature",
      "Uniquement les personnes disponibles tous les week-ends",
    ],
    answer: 1,
    justification: "« Expérience souhaitée mais débutants motivés acceptés »",
    explanation:
      "L'expérience est seulement « souhaitée » : les débutants motivés sont acceptés. Le travail demandé est d'un samedi sur deux, pas tous les week-ends.",
  },
  {
    id: "ceb8",
    kind: "texte",
    title: "Article : le marché du samedi matin",
    text: "Chaque samedi matin, la grande place du quartier se transforme en marché. Les producteurs des environs y vendent fruits, légumes, miel et fromages. Les habitants apprécient autant les produits que l'ambiance : on y croise ses voisins, on discute, on goûte. Pour la mairie, ce marché hebdomadaire fait partie de la vie du quartier et elle vient d'autoriser son extension sur la rue adjacente.",
    question: "Pourquoi la mairie autorise-t-elle l'extension du marché ?",
    options: [
      "Parce que les commerçants paient plus cher leurs emplacements",
      "Parce que le marché fait partie de la vie du quartier",
      "Parce que la place est devenue trop petite pour les voitures",
      "Parce que les touristes le demandent",
    ],
    answer: 1,
    justification: "« ce marché hebdomadaire fait partie de la vie du quartier et elle vient d'autoriser son extension »",
    explanation:
      "La mairie considère le marché comme un élément de la vie du quartier : c'est sa raison d'autoriser l'extension sur la rue adjacente.",
  },
  {
    id: "ceb9",
    kind: "texte",
    title: "Lettre de réclamation",
    text: "Madame la Directrice,\nJe vous écris au sujet de la machine à laver achetée dans votre magasin le 12 mars dernier. Malgré deux réparations, elle tombe en panne pour la troisième fois. La garantie étant toujours valable, je vous demande l'échange de l'appareil contre un modèle neuf, conformément à vos conditions de vente.\nJe reste à votre disposition et vous prie d'agréer mes salutations distinguées.\nN. Amrani",
    question: "Que demande la cliente au magasin ?",
    options: [
      "Une troisième réparation gratuite",
      "L'échange de l'appareil contre un modèle neuf",
      "Le remboursement intégral sans échange",
      "Une prolongation de la garantie",
    ],
    answer: 1,
    justification: "« je vous demande l'échange de l'appareil contre un modèle neuf »",
    explanation:
      "Après deux réparations et une troisième panne, la cliente ne veut plus de réparation : elle demande un échange contre un modèle neuf, la garantie étant toujours valable.",
  },
  {
    id: "ceb10",
    kind: "texte",
    title: "Informations pratiques : la déchetterie",
    text: "La déchetterie municipale est ouverte du lundi au samedi, de 8 h 30 à 17 h 30. Elle accepte gratuitement les meubles, les appareils électriques, les gravats et les déchets verts des particuliers. L'accès est réservé aux habitants de la commune : un justificatif de domicile de moins de trois mois est demandé à l'entrée. Les professionnels doivent s'adresser à la déchetterie de la zone industrielle.",
    question: "Qui peut utiliser la déchetterie municipale ?",
    options: [
      "Tout le monde, sans condition",
      "Uniquement les habitants de la commune, avec un justificatif de domicile",
      "Uniquement les professionnels",
      "Les habitants des communes voisines aussi",
    ],
    answer: 1,
    justification: "« L'accès est réservé aux habitants de la commune : un justificatif de domicile de moins de trois mois est demandé à l'entrée »",
    explanation:
      "L'accès est réservé aux habitants de la commune, qui doivent prouver leur domicile. Les professionnels sont dirigés vers une autre déchetterie.",
  },
  {
    id: "ceb11",
    kind: "texte",
    title: "Texte d'opinion : faut-il interdire les écrans aux enfants le soir ?",
    text: "De nombreux pédiatres le répètent : les écrans le soir retardent l'endormissement des enfants et fatiguent leurs yeux. Pourtant, interdire totalement serait illusoire : les écrans font partie de la vie des familles. La vraie question n'est pas « pour ou contre », mais « combien de temps et pour quoi faire ». Un dessin animé regardé ensemble, dont on parle ensuite, n'a rien à voir avec une heure de vidéos enchaînées en solitaire avant de dormir.",
    question: "Quelle est la position de l'auteur sur les écrans le soir ?",
    options: [
      "Il faut les interdire totalement aux enfants",
      "Il ne s'agit pas d'interdire, mais de contrôler le temps et l'usage",
      "Les écrans n'ont aucun effet sur le sommeil",
      "Les enfants devraient regarder des vidéos seuls pour se calmer",
    ],
    answer: 1,
    justification: "« La vraie question n'est pas « pour ou contre », mais « combien de temps et pour quoi faire » »",
    explanation:
      "L'auteur rejette l'interdiction totale, jugée illusoire, et déplace le débat vers la durée et l'usage des écrans — tout en rappelant leurs effets sur le sommeil.",
  },
  {
    id: "ceb12",
    kind: "texte",
    title: "Récit : le premier jour de classe de Leïla",
    text: "Leïla n'avait pas dormi de la nuit. À sept heures, elle était déjà prête, son cartable neuf sur le dos, à regarder par la fenêtre si le bus arrivait. Sa mère souriait : trente ans plus tôt, elle avait ressenti exactement la même impatience, devant la même école. Quand le bus est enfin apparu au bout de la rue, Leïla a serré très fort la main de sa mère, puis elle l'a lâchée et elle est montée, sans se retourner.",
    question: "Pourquoi la mère de Leïla sourit-elle ?",
    options: [
      "Parce qu'elle trouve le cartable de sa fille amusant",
      "Parce qu'elle a ressenti la même impatience, trente ans plus tôt, devant la même école",
      "Parce que le bus est en retard",
      "Parce que Leïla a oublié quelque chose",
    ],
    answer: 1,
    justification: "« trente ans plus tôt, elle avait ressenti exactement la même impatience, devant la même école »",
    explanation:
      "Le sourire de la mère vient d'un souvenir : elle a connu la même impatience d'écolière, trente ans plus tôt, devant la même école.",
  },
  {
    id: "ceb13",
    kind: "texte",
    title: "Article : les bienfaits de la marche quotidienne",
    text: "Marcher trente minutes par jour suffirait à réduire sensiblement les risques de maladies cardiovasculaires, selon plusieurs études récentes. Pas besoin d'équipement coûteux ni d'abonnement : une paire de chaussures confortables suffit. Les médecins conseillent d'intégrer la marche au quotidien — descendre du bus un arrêt plus tôt, prendre les escaliers, aller chercher le pain à pied — plutôt que de tout miser sur une longue sortie le week-end.",
    question: "Que conseillent les médecins pour marcher davantage ?",
    options: [
      "Acheter un équipement professionnel",
      "Intégrer la marche aux gestes du quotidien",
      "Ne marcher que le week-end, mais longtemps",
      "Courir trente minutes par jour",
    ],
    answer: 1,
    justification: "« Les médecins conseillent d'intégrer la marche au quotidien »",
    explanation:
      "Le conseil est d'ajouter de la marche aux déplacements quotidiens (bus, escaliers, courses à pied), plutôt qu'une seule longue sortie hebdomadaire.",
  },
  {
    id: "ceb14",
    kind: "texte",
    title: "Annonce : location de salle pour fêtes",
    text: "La salle des fêtes « Les Jasmins » (capacité : 200 personnes) est disponible à la location pour mariages et fêtes de famille. Tarifs : 60 000 dinars la soirée, nettoyage compris. La réservation est confirmée après versement d'un acompte de 30 %. En cas d'annulation moins de quinze jours avant la date, l'acompte n'est pas remboursé.",
    question: "Que se passe-t-il si on annule la réservation dix jours avant la fête ?",
    options: [
      "L'acompte est intégralement remboursé",
      "L'acompte n'est pas remboursé",
      "On paie seulement le nettoyage",
      "La date peut être reportée gratuitement",
    ],
    answer: 1,
    justification: "« En cas d'annulation moins de quinze jours avant la date, l'acompte n'est pas remboursé »",
    explanation:
      "Dix jours avant, c'est moins de quinze jours : l'acompte de 30 % est perdu. Le nettoyage, lui, est compris dans le tarif de location.",
  },
  {
    id: "ceb15",
    kind: "texte",
    title: "Courriel : confirmation de rendez-vous",
    text: "Bonjour Monsieur Diallo,\nNous vous confirmons votre rendez-vous du jeudi 18 avril à 14 h 30 avec Madame Petit, responsable des admissions. Merci de vous présenter à l'accueil avec une pièce d'identité. Si vous souhaitez déplacer ce rendez-vous, vous pouvez le faire en ligne jusqu'à 48 heures avant, sans frais. Passé ce délai, merci de nous téléphoner.\nCordialement,\nLe secrétariat",
    question: "Jusqu'à quand peut-on déplacer le rendez-vous en ligne, sans frais ?",
    options: [
      "Jusqu'au jour même",
      "Jusqu'à 48 heures avant le rendez-vous",
      "Jusqu'à une semaine avant",
      "Le déplacement en ligne est impossible",
    ],
    answer: 1,
    justification: "« vous pouvez le faire en ligne jusqu'à 48 heures avant, sans frais »",
    explanation:
      "Le déplacement en ligne sans frais est possible jusqu'à 48 heures avant ; passé ce délai, il faut téléphoner au secrétariat.",
  },
  {
    id: "ceb16",
    kind: "texte",
    title: "Article : les librairies résistent",
    text: "On annonçait leur disparition avec l'arrivée du livre numérique. Dix ans plus tard, les petites librairies de quartier sont toujours là, et certaines ouvrent même le dimanche. Leur secret ? Le conseil. Les lecteurs viennent chercher ce qu'aucun site ne peut offrir : un libraire qui a lu le livre, qui connaît leurs goûts et qui leur met entre les mains le roman qu'ils n'auraient jamais choisi seuls. Les rencontres avec les auteurs, organisées le soir, attirent aussi un public fidèle.",
    question: "Selon l'article, quel est le secret de la résistance des librairies ?",
    options: [
      "Des prix plus bas que sur internet",
      "Le conseil personnalisé du libraire",
      "La vente de livres numériques",
      "L'ouverture sept jours sur sept",
    ],
    answer: 1,
    justification: "« Leur secret ? Le conseil. Les lecteurs viennent chercher ce qu'aucun site ne peut offrir : un libraire qui a lu le livre »",
    explanation:
      "L'article attribue la résistance des librairies au conseil personnalisé, impossible à reproduire en ligne. Certaines ouvrent le dimanche, mais ce n'est pas présenté comme le secret.",
  },
  {
    id: "ceb17",
    kind: "texte",
    title: "Texte d'opinion : le travail le dimanche",
    text: "Faut-il autoriser tous les magasins à ouvrir le dimanche ? Les partisans y voient des emplois supplémentaires et un service apprécié des consommateurs. Les opposants rappellent que le dimanche est souvent le seul jour où les familles se retrouvent, et que les petits commerces, eux, ne pourront pas suivre le rythme des grandes surfaces. Entre liberté de consommer et protection de la vie familiale, le débat est loin d'être tranché.",
    question: "Quel argument les opposants à l'ouverture du dimanche avancent-ils ?",
    options: [
      "Les consommateurs ne viendront pas le dimanche",
      "Le dimanche est le jour où les familles se retrouvent, et les petits commerces ne pourront pas suivre",
      "Les grandes surfaces refusent d'ouvrir",
      "Les emplois créés seraient mal payés",
    ],
    answer: 1,
    justification: "« le dimanche est souvent le seul jour où les familles se retrouvent, et que les petits commerces, eux, ne pourront pas suivre le rythme des grandes surfaces »",
    explanation:
      "Les opposants défendent la vie familiale et les petits commerces. Les emplois supplémentaires sont l'argument des partisans, pas des opposants.",
  },
  {
    id: "ceb18",
    kind: "texte",
    title: "Règlement d'une bibliothèque",
    text: "Bibliothèque municipale — Extrait du règlement\nChaque lecteur peut emprunter cinq documents au maximum (livres, revues ou DVD) pour une durée de trois semaines. Tout retard est sanctionné par une suspension du prêt d'une durée égale au retard. Les documents perdus ou abîmés doivent être remplacés ou remboursés. Le silence est de rigueur dans les salles de lecture ; les téléphones doivent être éteints.",
    question: "Que risque un lecteur qui rend un livre avec dix jours de retard ?",
    options: [
      "Une amende de dix dinars par jour",
      "Une suspension du prêt de dix jours",
      "L'exclusion définitive de la bibliothèque",
      "Le remboursement du livre",
    ],
    answer: 1,
    justification: "« Tout retard est sanctionné par une suspension du prêt d'une durée égale au retard »",
    explanation:
      "La sanction du retard est une suspension du prêt d'une durée égale au retard : dix jours de retard, dix jours sans pouvoir emprunter. Le remboursement ne concerne que les documents perdus ou abîmés.",
  },
  {
    id: "ceb19",
    kind: "texte",
    title: "Article : cuisiner pour ne pas gaspiller",
    text: "Chaque année, des tonnes d'aliments encore consommables finissent à la poubelle. Pour lutter contre ce gaspillage, des applications proposent désormais les invendus des boulangeries et restaurants à prix réduit, le soir même. Des associations organisent aussi des ateliers pour apprendre à cuisiner les restes : une soupe avec des légumes fatigués, un gratin avec le pain de la veille. Le message est simple : avant de jeter, il y a presque toujours une recette.",
    question: "Quel est le message principal de ces initiatives anti-gaspillage ?",
    options: [
      "Il faut acheter moins de nourriture",
      "Avant de jeter un aliment, on peut presque toujours en faire une recette",
      "Les restaurants doivent donner leurs invendus gratuitement",
      "Les applications remplacent les associations",
    ],
    answer: 1,
    justification: "« Le message est simple : avant de jeter, il y a presque toujours une recette »",
    explanation:
      "Le texte le dit explicitement : le message est de transformer plutôt que jeter. Applications et ateliers sont deux moyens au service de cette idée.",
  },
  {
    id: "ceb20",
    kind: "texte",
    title: "Annonce : recherche de bénévoles",
    text: "La banque alimentaire de la ville recherche des bénévoles pour sa collecte annuelle, les vendredi 6 et samedi 7 décembre, dans les supermarchés partenaires. Aucune expérience n'est nécessaire : il s'agit d'accueillir les clients et de trier les produits donnés. Les volontaires peuvent s'inscrire pour une demi-journée seulement. Contact : association Aide et Partage, bureau ouvert du lundi au jeudi.",
    question: "Que feront les bénévoles pendant la collecte ?",
    options: [
      "Conduire les camions de l'association",
      "Accueillir les clients et trier les produits donnés",
      "Cuisiner pour les familles aidées",
      "Distribuer des tracts dans la rue",
    ],
    answer: 1,
    justification: "« il s'agit d'accueillir les clients et de trier les produits donnés »",
    explanation:
      "Les tâches sont l'accueil des clients et le tri des produits, sans expérience nécessaire. Une demi-journée d'engagement suffit.",
  },
  {
    id: "ceb21",
    kind: "texte",
    title: "Courriel : une demande de stage",
    text: "Madame,\nActuellement en deuxième année de licence de biologie, je souhaite effectuer un stage de deux mois dans votre laboratoire, entre juin et août. Ce stage, prévu dans mon cursus, me permettrait de découvrir les techniques d'analyse que vous utilisez. Je suis disponible pour un entretien à votre convenance et je vous joins mon CV ainsi que ma convention de stage.\nDans l'attente de votre réponse, je vous prie d'agréer, Madame, mes salutations respectueuses.\nS. Meziane",
    question: "Pourquoi l'étudiante écrit-elle ce courriel ?",
    options: [
      "Pour demander un emploi à durée indéterminée",
      "Pour demander un stage de deux mois prévu dans son cursus",
      "Pour s'inscrire en licence de biologie",
      "Pour proposer ses services comme technicienne",
    ],
    answer: 1,
    justification: "« je souhaite effectuer un stage de deux mois dans votre laboratoire, entre juin et août. Ce stage, prévu dans mon cursus »",
    explanation:
      "Il s'agit d'une demande de stage de deux mois, entre juin et août, dans le cadre de sa licence — pas d'une candidature à un emploi.",
  },
  {
    id: "ceb22",
    kind: "texte",
    title: "Article : les seniors et le sport",
    text: "Ils ont 70, 80, parfois 90 ans, et ils font du sport chaque semaine. Dans les clubs qui leur sont dédiés, les activités sont adaptées : gymnastique douce, marche nordique, natation. Les médecins sont unanimes : une activité physique régulière, même modérée, entretient la mémoire, l'équilibre et le moral. Mais le premier bénéfice cité par les participants est ailleurs : « On vient pour le sport, on reste pour les copains », résume un adhérent de 78 ans.",
    question: "Quel est le premier bénéfice du sport, selon les participants eux-mêmes ?",
    options: [
      "La mémoire",
      "L'équilibre",
      "Le plaisir d'être avec les autres",
      "Le moral",
    ],
    answer: 2,
    justification: "« On vient pour le sport, on reste pour les copains »",
    explanation:
      "Mémoire, équilibre et moral sont les bénéfices médicaux ; mais le premier bénéfice cité par les participants est social : les copains, comme le résume l'adhérent de 78 ans.",
  },
  {
    id: "ceb23",
    kind: "texte",
    title: "Texte d'opinion : les devoirs à la maison",
    text: "Chaque soir, la même scène se répète dans des millions de foyers : les devoirs transforment la fin de journée en épreuve de force. Certains pédagogues proposent de les supprimer à l'école primaire : les enfants ont déjà passé six heures en classe, et les devoirs creusent les inégalités entre ceux qui sont aidés à la maison et les autres. D'autres enseignants défendent une courte révision quotidienne, qui apprend l'autonomie. Une chose est sûre : un devoir qui dure une heure à huit ans n'apprend rien, sinon à détester l'école.",
    question: "Quel argument est avancé contre les devoirs à l'école primaire ?",
    options: [
      "Ils coûtent trop cher aux familles",
      "Ils creusent les inégalités entre les enfants aidés à la maison et les autres",
      "Les enseignants n'ont pas le temps de les corriger",
      "Les enfants préfèrent les écrans",
    ],
    answer: 1,
    justification: "« les devoirs creusent les inégalités entre ceux qui sont aidés à la maison et les autres »",
    explanation:
      "L'argument central contre les devoirs au primaire est l'inégalité : tous les enfants ne sont pas aidés de la même façon à la maison. L'autonomie est l'argument des défenseurs d'une courte révision.",
  },
  {
    id: "ceb24",
    kind: "texte",
    title: "Récit : la dernière traversée du vieux ferry",
    text: "Ce matin-là, une petite foule s'était rassemblée sur le quai pour saluer le départ du vieux ferry. Pendant quarante ans, il avait relié les deux rives du fleuve, par tous les temps, transportant écoliers, marchands et amoureux. Le capitaine, qui prenait sa retraite le même jour, a fait sonner la sirène une dernière fois, longuement. Puis le bateau s'est éloigné lentement, suivi par les mouettes, pendant que les gens applaudissaient en silence, émus.",
    question: "Pourquoi les gens applaudissent-ils « en silence » ?",
    options: [
      "Parce qu'il est interdit de faire du bruit sur le quai",
      "Parce qu'ils sont émus par ce départ définitif",
      "Parce que le capitaine leur a demandé le silence",
      "Parce qu'ils sont peu nombreux",
    ],
    answer: 1,
    justification: "« pendant que les gens applaudissaient en silence, émus »",
    explanation:
      "L'applaudissement silencieux traduit l'émotion devant un départ définitif : le ferry part après quarante ans de service, le jour même de la retraite de son capitaine.",
  },
  {
    id: "ceb25",
    kind: "texte",
    title: "Informations : le permis de conduire international",
    text: "Vous partez conduire à l'étranger ? Selon les pays, votre permis national peut suffire, ou un permis de conduire international peut être exigé. Ce document, qui traduit votre permis en plusieurs langues, se demande auprès des services de la wilaya. Délai d'obtention : environ deux semaines. Il est valable trois ans, mais il n'est jamais valable seul : il doit toujours accompagner votre permis national.",
    question: "Que faut-il savoir sur le permis de conduire international ?",
    options: [
      "Il remplace complètement le permis national",
      "Il doit toujours accompagner le permis national",
      "Il s'obtient en une journée",
      "Il est valable dix ans",
    ],
    answer: 1,
    justification: "« il n'est jamais valable seul : il doit toujours accompagner votre permis national »",
    explanation:
      "Le permis international est une traduction valable trois ans, obtenue en environ deux semaines — mais il ne remplace jamais le permis national, qu'il doit accompagner.",
  },
  {
    id: "ceb26",
    kind: "texte",
    title: "Article : les métiers qui recrutent",
    text: "Plombiers, électriciens, aides à domicile, infirmiers : les métiers manuels et les métiers du soin manquent de candidats, alors que les offres d'emploi y sont nombreuses. Paradoxalement, beaucoup de jeunes diplômés peinent à trouver un poste dans leur domaine. Les conseillers en orientation pointent un problème d'image : ces métiers, souvent exigeants physiquement, sont aussi parmi les plus utiles et les plus stables. Plusieurs régions financent désormais des formations courtes pour les adultes en reconversion.",
    question: "Quel paradoxe l'article met-il en évidence ?",
    options: [
      "Les jeunes refusent de travailler",
      "Des métiers manquent de candidats pendant que des diplômés ne trouvent pas de poste dans leur domaine",
      "Les formations sont trop longues",
      "Les salaires sont plus élevés dans les métiers manuels",
    ],
    answer: 1,
    justification: "« Paradoxalement, beaucoup de jeunes diplômés peinent à trouver un poste dans leur domaine »",
    explanation:
      "Le paradoxe est double : des secteurs qui recrutent sans trouver de candidats, et des diplômés sans poste dans leur domaine. L'article l'explique par un problème d'image de ces métiers.",
  },
  {
    id: "ceb27",
    kind: "texte",
    title: "Annonce : vide-grenier du quartier",
    text: "Le comité de quartier organise son vide-grenier annuel le dimanche 14 mai, de 8 heures à 18 heures, dans les rues du centre. Les habitants qui souhaitent tenir un stand doivent s'inscrire avant le 5 mai à la maison de quartier ; l'emplacement de trois mètres coûte 1 500 dinars. Les objets électriques doivent être testés devant l'acheteur. Le stationnement sera interdit dans les rues concernées dès le samedi soir.",
    question: "Que doivent faire les habitants qui veulent tenir un stand ?",
    options: [
      "Arriver dès 8 heures le dimanche",
      "S'inscrire avant le 5 mai à la maison de quartier",
      "Apporter leur propre table obligatoirement",
      "Payer 1 500 dinars le jour même uniquement",
    ],
    answer: 1,
    justification: "« Les habitants qui souhaitent tenir un stand doivent s'inscrire avant le 5 mai à la maison de quartier »",
    explanation:
      "L'inscription préalable, avant le 5 mai, est la démarche demandée. Le tarif de 1 500 dinars concerne l'emplacement de trois mètres.",
  },
  {
    id: "ceb28",
    kind: "texte",
    title: "Texte d'opinion : la semaine de quatre jours",
    text: "Travailler quatre jours au lieu de cinq, pour le même salaire : les entreprises qui l'ont expérimenté dressent un bilan plutôt positif. Les salariés se disent moins fatigués et plus efficaces, et les candidatures affluent. Reste une difficulté réelle : dans les métiers de service, il faut continuer à répondre aux clients cinq ou six jours par semaine, ce qui impose des rotations d'équipes complexes. La semaine de quatre jours ne sera donc sans doute jamais universelle, mais elle pourrait devenir une option parmi d'autres.",
    question: "Quelle difficulté la semaine de quatre jours pose-t-elle dans les métiers de service ?",
    options: [
      "Les clients refusent d'être servis par des équipes différentes",
      "Il faut continuer à répondre aux clients cinq ou six jours, ce qui impose des rotations complexes",
      "Les salariés travaillent moins bien",
      "Les entreprises perdent de l'argent",
    ],
    answer: 1,
    justification: "« dans les métiers de service, il faut continuer à répondre aux clients cinq ou six jours par semaine, ce qui impose des rotations d'équipes complexes »",
    explanation:
      "Le bilan est positif pour les salariés, mais les métiers de service doivent couvrir cinq ou six jours de présence client : d'où des rotations d'équipes complexes à organiser.",
  },
  {
    id: "ceb29",
    kind: "texte",
    title: "Article : apprendre une langue, une affaire de régularité",
    text: "Les applications de langues le promettent : quinze minutes par jour suffisent pour progresser. Les chercheurs en apprentissage confirment l'essentiel : la régularité compte plus que la durée. Mieux vaut vingt minutes quotidiennes qu'un cours de trois heures le dimanche, car la mémoire consolide ce qui est revu souvent. À condition, ajoutent-ils, de pratiquer aussi la parole : écouter et répéter ne remplace pas une vraie conversation, même courte, même avec des erreurs.",
    question: "Que disent les chercheurs sur la meilleure façon d'apprendre une langue ?",
    options: [
      "Il faut étudier au moins trois heures d'affilée",
      "La régularité compte plus que la durée, et il faut aussi pratiquer la parole",
      "Les applications sont inutiles",
      "Il ne faut jamais faire d'erreurs en parlant",
    ],
    answer: 1,
    justification: "« la régularité compte plus que la durée »",
    explanation:
      "Deux idées : la régularité prime sur la durée, et la conversation réelle reste irremplaçable — même courte, même avec des erreurs.",
  },
  {
    id: "ceb30",
    kind: "texte",
    title: "Règlement d'un concours de photographie",
    text: "Concours photo « Ma ville en noir et blanc » — Règlement : chaque participant peut envoyer trois photographies au maximum, prises dans la ville au cours des douze derniers mois. Les photos retouchées par intelligence artificielle ne sont pas acceptées. Le jury, composé de photographes professionnels, récompensera l'originalité du regard plutôt que la qualité technique. Date limite d'envoi : 30 novembre à minuit.",
    question: "Sur quel critère le jury choisira-t-il les photos gagnantes ?",
    options: [
      "La qualité technique des photos",
      "L'originalité du regard, plutôt que la technique",
      "Le nombre de photos envoyées",
      "L'ancienneté du participant",
    ],
    answer: 1,
    justification: "« récompensera l'originalité du regard plutôt que la qualité technique »",
    explanation:
      "Le règlement le précise : le jury récompense l'originalité du regard, avant la qualité technique. Trois photos maximum, prises dans l'année, sans retouche par IA.",
  },
  {
    id: "ceb31",
    kind: "texte",
    title: "Courriel : retard de livraison",
    text: "Bonjour,\nVotre commande n° 4521, expédiée le 2 avril, connaît un retard de livraison en raison de difficultés de transport. Nous estimons la livraison au plus tard le 15 avril. Si ce délai ne vous convient pas, vous pouvez annuler votre commande depuis votre espace client et être intégralement remboursé sous cinq jours ouvrés.\nNous vous prions d'accepter nos excuses pour ce désagrément.\nLe service client",
    question: "Que peut faire le client si le nouveau délai ne lui convient pas ?",
    options: [
      "Attendre obligatoirement jusqu'au 15 avril",
      "Annuler sa commande en ligne et être intégralement remboursé",
      "Recevoir un produit différent",
      "Payer un supplément pour une livraison express",
    ],
    answer: 1,
    justification: "« vous pouvez annuler votre commande depuis votre espace client et être intégralement remboursé sous cinq jours ouvrés »",
    explanation:
      "Le client a le choix : attendre le 15 avril au plus tard, ou annuler en ligne avec remboursement intégral sous cinq jours ouvrés.",
  },
  {
    id: "ceb32",
    kind: "texte",
    title: "Article : les transports en commun gratuits ?",
    text: "Une métropole de taille moyenne a rendu ses bus et tramways entièrement gratuits il y a deux ans. Résultat : la fréquentation a augmenté de 40 %, et le trafic automobile a légèrement diminué au centre-ville. Mais la gratuité a un coût : la collectivité a dû augmenter certains impôts locaux pour compenser la perte des recettes des billets. Les usagers, eux, sont largement satisfaits, tout en réclamant davantage de bus aux heures de pointe.",
    question: "Comment la collectivité a-t-elle compensé la gratuité des transports ?",
    options: [
      "En réduisant le nombre de bus",
      "En augmentant certains impôts locaux",
      "En supprimant d'autres services publics",
      "En demandant une aide aux entreprises",
    ],
    answer: 1,
    justification: "« la collectivité a dû augmenter certains impôts locaux pour compenser la perte des recettes des billets »",
    explanation:
      "La gratuité a fait ses preuves sur la fréquentation, mais elle se finance : certains impôts locaux ont augmenté pour compenser la perte des recettes des billets.",
  },
  {
    id: "ceb33",
    kind: "texte",
    title: "Texte d'opinion : faut-il noter les professeurs ?",
    text: "Dans certains pays, les élèves donnent une note à leurs professeurs en fin d'année. L'idée séduit : qui est mieux placé que les élèves pour dire si un cours est clair et intéressant ? Mais une note peut aussi devenir un règlement de comptes : le professeur exigeant, qui met de mauvaises notes, risque d'être sanctionné pour sa rigueur. Évaluer l'enseignement, oui ; transformer la classe en concours de popularité, non. C'est sans doute dans la manière de recueillir l'avis des élèves que tout se joue.",
    question: "Quel risque l'auteur voit-il dans la notation des professeurs par les élèves ?",
    options: [
      "Les élèves refuseront de répondre honnêtement",
      "Le professeur exigeant pourrait être sanctionné pour sa rigueur",
      "Les professeurs donneront de meilleures notes à tout le monde",
      "Les parents s'opposeront au système",
    ],
    answer: 1,
    justification: "« le professeur exigeant, qui met de mauvaises notes, risque d'être sanctionné pour sa rigueur »",
    explanation:
      "Le risque identifié est un règlement de comptes : l'élève mal noté pourrait punir le professeur exigeant. L'auteur ne rejette pas l'évaluation, mais refuse le concours de popularité.",
  },
  {
    id: "ceb34",
    kind: "texte",
    title: "Récit : la boulangerie de monsieur Slimane",
    text: "À cinq heures du matin, quand la ville dort encore, la boulangerie de monsieur Slimane est déjà illuminée. Il a appris le métier à quatorze ans, auprès de son père, et il n'a jamais changé de fournil. « Un bon pain, dit-il, ça ne se programme pas : ça s'écoute, ça se sent. » À sept heures, la file des clients s'étire sur le trottoir. Certains viennent de l'autre bout de la ville, pour ce pain-là, et pour aucun autre.",
    question: "Selon monsieur Slimane, comment reconnaît-on un bon pain ?",
    options: [
      "Grâce à des machines modernes bien réglées",
      "En l'écoutant et en le sentant : c'est une affaire de sens, pas de programmation",
      "Grâce à la farine la plus chère",
      "Grâce à la taille de la boulangerie",
    ],
    answer: 1,
    justification: "« Un bon pain, dit-il, ça ne se programme pas : ça s'écoute, ça se sent »",
    explanation:
      "Pour ce boulanger formé dès quatorze ans, le bon pain relève des sens — écouter, sentir — et non de la programmation des machines.",
  },
  {
    id: "ceb35",
    kind: "texte",
    title: "Article : les jardins sur les toits",
    text: "Potagers, ruches, parfois même petits vergers : les toits des immeubles deviennent des jardins. Ces espaces verts en hauteur présentent plusieurs avantages : ils isolent les bâtiments, rafraîchissent l'air en été et absorbent une partie des eaux de pluie. Leur limite est technique : un toit doit pouvoir supporter le poids de la terre et de l'eau, ce qui exclut beaucoup d'immeubles anciens. Les architectes réclament que les constructions nouvelles prévoient dès le départ des toits végétalisables.",
    question: "Quelle est la principale limite des jardins sur les toits ?",
    options: [
      "Ils attirent trop d'insectes",
      "Tous les toits ne peuvent pas supporter le poids de la terre et de l'eau",
      "Ils coûtent moins cher que les jardins classiques",
      "Les habitants refusent de les entretenir",
    ],
    answer: 1,
    justification: "« un toit doit pouvoir supporter le poids de la terre et de l'eau, ce qui exclut beaucoup d'immeubles anciens »",
    explanation:
      "La limite est structurelle : le poids de la terre et de l'eau exclut beaucoup d'immeubles anciens. Les avantages (isolation, fraîcheur, absorption des pluies) sont réels mais conditionnés.",
  },
  {
    id: "ceb36",
    kind: "texte",
    title: "Informations : renouveler sa carte d'identité",
    text: "La carte d'identité est valable dix ans pour les majeurs. Son renouvellement est gratuit, sauf en cas de perte ou de vol, où un timbre fiscal est demandé. La demande se fait en mairie, sur rendez-vous, avec une photo d'identité récente et un justificatif de domicile. Le délai moyen d'obtention est de trois semaines ; il peut doubler avant les vacances d'été, période de forte demande. Pensez donc à vérifier la date de validité de votre carte avant de réserver un voyage.",
    question: "Pourquoi est-il conseillé de s'y prendre à l'avance pour renouveler sa carte ?",
    options: [
      "Parce que le renouvellement devient payant en été",
      "Parce que le délai d'obtention peut doubler avant les vacances d'été",
      "Parce que les mairies ferment en été",
      "Parce que la carte n'est valable que cinq ans",
    ],
    answer: 1,
    justification: "« il peut doubler avant les vacances d'été, période de forte demande »",
    explanation:
      "Le délai moyen est de trois semaines, mais il peut doubler avant l'été en raison de la forte demande — d'où le conseil de vérifier sa carte avant de réserver un voyage.",
  },
  {
    id: "ceb37",
    kind: "texte",
    title: "Texte d'opinion : la lecture à voix haute",
    text: "Lire une histoire à un enfant, chaque soir, ne prend que dix minutes. Pourtant, les études le montrent, ces dix minutes pèsent lourd : les enfants à qui l'on lit des histoires disposent, à l'entrée à l'école, d'un vocabulaire bien plus riche que les autres. Et ce n'est pas tout : ce moment partagé crée un rapport affectif aux livres qui dure souvent toute la vie. Le plus beau cadeau qu'un parent puisse faire à son enfant ne coûte donc rien : c'est du temps, et une voix.",
    question: "Quel double bénéfice la lecture à voix haute apporte-t-elle aux enfants ?",
    options: [
      "Elle les fatigue et les aide à dormir",
      "Un vocabulaire plus riche et un rapport affectif durable aux livres",
      "Elle remplace l'école maternelle",
      "Elle apprend à lire avant les autres méthodes",
    ],
    answer: 1,
    justification: "« les enfants à qui l'on lit des histoires disposent, à l'entrée à l'école, d'un vocabulaire bien plus riche que les autres »",
    explanation:
      "Deux bénéfices sont cités : un vocabulaire plus riche à l'entrée à l'école, et un attachement durable aux livres né de ce moment partagé.",
  },
  {
    id: "ceb38",
    kind: "texte",
    title: "Article : le retour du train dans les petites villes",
    text: "Fermées il y a trente ans car jugées non rentables, plusieurs petites gares rouvrent leurs portes. Le contexte a changé : le prix des carburants, les embouteillages et les préoccupations environnementales rendent le train à nouveau attractif. Les régions qui ont rouvert des lignes constatent une fréquentation supérieure aux prévisions, notamment chez les jeunes qui travaillent dans la grande ville voisine mais choisissent de vivre au calme. La réouverture d'une gare peut ainsi changer le destin d'une petite ville.",
    question: "Pourquoi les petites gares rouvrent-elles ?",
    options: [
      "Parce que les trains sont devenus gratuits",
      "Parce que le carburant cher, les embouteillages et l'environnement rendent le train attractif",
      "Parce que les habitants ont voté pour les fermer il y a trente ans",
      "Parce que les voitures sont interdites dans les petites villes",
    ],
    answer: 1,
    justification: "« le prix des carburants, les embouteillages et les préoccupations environnementales rendent le train à nouveau attractif »",
    explanation:
      "Trois facteurs expliquent le retour du train : le prix des carburants, les embouteillages et les préoccupations environnementales. La fréquentation dépasse ensuite les prévisions.",
  },
  {
    id: "ceb39",
    kind: "texte",
    title: "Texte d'opinion : l'expérience vaut-elle un diplôme ?",
    text: "Un candidat sans diplôme mais avec dix ans d'expérience vaut-il moins qu'un jeune diplômé sans expérience ? De plus en plus d'entreprises répondent non, et certaines ont même supprimé l'exigence du diplôme pour des postes où seule la compétence compte. Des dispositifs officiels permettent d'ailleurs de transformer l'expérience en diplôme reconnu. Reste que, dans les faits, beaucoup de recruteurs continuent de trier les CV sur le diplôme, par habitude ou par facilité. Le changement des mentalités prendra plus de temps que le changement des règles.",
    question: "Quelle contradiction l'auteur souligne-t-il à la fin du texte ?",
    options: [
      "Les entreprises demandent des diplômes mais n'embauchent personne",
      "Les règles évoluent en faveur de l'expérience, mais les recruteurs continuent de trier sur le diplôme",
      "Les diplômés refusent les postes sans expérience demandée",
      "L'expérience n'est jamais reconnue officiellement",
    ],
    answer: 1,
    justification: "« beaucoup de recruteurs continuent de trier les CV sur le diplôme, par habitude ou par facilité. Le changement des mentalités prendra plus de temps que le changement des règles »",
    explanation:
      "La contradiction finale : les dispositifs reconnaissent l'expérience, certaines entreprises ont abandonné l'exigence du diplôme, mais les pratiques de tri des recruteurs changent plus lentement que les règles.",
  },
];

// ---------------------------------------------------------------------------
// Compréhension écrite — Série 3 — novembre 2026 (cec1 à cec39)
// ---------------------------------------------------------------------------

export const READING_ITEMS_C: ObjectiveItem[] = [
  {
    id: "cec1",
    kind: "texte",
    title: "Petite annonce : cours de soutien",
    text: "Professeure de mathématiques expérimentée propose cours de soutien pour lycéens, à domicile ou en ligne. Préparation au baccalauréat, remise à niveau pendant les vacances. Premier cours d'évaluation gratuit et sans engagement. Tarifs dégressifs pour les fratries. Me contacter le soir après 19 heures.",
    question: "Que propose la professeure gratuitement ?",
    options: [
      "Le premier mois de cours",
      "Un premier cours d'évaluation, sans engagement",
      "Les livres de mathématiques",
      "Les cours pour les fratries",
    ],
    answer: 1,
    justification: "« Premier cours d'évaluation gratuit et sans engagement »",
    explanation:
      "Seul le premier cours d'évaluation est gratuit. Les fratries bénéficient de tarifs réduits, pas de la gratuité.",
  },
  {
    id: "cec2",
    kind: "texte",
    title: "Note d'une crèche aux parents",
    text: "Chers parents,\nNous vous rappelons que la crèche fermera exceptionnellement à 16 heures vendredi prochain, en raison d'une réunion de toute l'équipe. Les enfants inscrits au goûter seront gardés jusqu'à 16 heures comme d'habitude.\nMerci de votre compréhension.\nLa directrice",
    question: "Pourquoi la crèche fermera-t-elle plus tôt vendredi ?",
    options: [
      "Parce qu'il y a des travaux dans les locaux",
      "Parce que toute l'équipe a une réunion",
      "Parce que c'est un jour férié",
      "Parce qu'il manque du personnel",
    ],
    answer: 1,
    justification: "« la crèche fermera exceptionnellement à 16 heures vendredi prochain, en raison d'une réunion de toute l'équipe »",
    explanation:
      "La fermeture anticipée de vendredi est due à une réunion de toute l'équipe. Les enfants du goûter sont gardés jusqu'à 16 heures, comme d'habitude.",
  },
  {
    id: "cec3",
    kind: "texte",
    title: "Publicité : un stage de photographie",
    text: "Stage photo « Regards sur la ville » — Deux jours pour apprendre à photographier l'architecture et la vie des rues, avec un photographe professionnel. Appareil photo ou smartphone récent acceptés. Groupe limité à dix personnes. Le stage comprend une sortie au lever du soleil et une séance de critique collective des images. Inscription avant le 20 du mois.",
    question: "Que comprend le stage de photographie ?",
    options: [
      "La fourniture d'un appareil photo professionnel",
      "Une sortie au lever du soleil et une critique collective des images",
      "Un diplôme de photographe",
      "Une exposition dans une galerie",
    ],
    answer: 1,
    justification: "« Le stage comprend une sortie au lever du soleil et une séance de critique collective des images »",
    explanation:
      "Le programme comprend la sortie au lever du soleil et la séance de critique collective. Les participants utilisent leur propre appareil ou smartphone.",
  },
  {
    id: "cec4",
    kind: "texte",
    title: "Règlement d'un camping",
    text: "Bienvenue au camping Les Pins. Extrait du règlement : le silence est exigé entre 22 heures et 7 heures du matin. Les barbecues sont autorisés uniquement sur l'aire prévue près de l'accueil, en raison des risques d'incendie. Les visiteurs des campeurs doivent garer leur véhicule sur le parking extérieur et quitter le camping avant 22 heures.",
    question: "Où les campeurs peuvent-ils faire un barbecue ?",
    options: [
      "Devant leur tente, avec précaution",
      "Uniquement sur l'aire prévue près de l'accueil",
      "Sur le parking extérieur",
      "Les barbecues sont totalement interdits",
    ],
    answer: 1,
    justification: "« Les barbecues sont autorisés uniquement sur l'aire prévue près de l'accueil, en raison des risques d'incendie »",
    explanation:
      "Les barbecues ne sont pas interdits, mais limités à l'aire prévue près de l'accueil, à cause des risques d'incendie.",
  },
  {
    id: "cec5",
    kind: "texte",
    title: "Courriel : invitation à une soutenance",
    text: "Chers collègues,\nJ'ai le plaisir de vous inviter à ma soutenance de thèse, qui aura lieu le vendredi 9 juin à 14 heures, dans l'amphithéâtre B de la faculté des sciences. Ma thèse porte sur les effets du changement climatique sur les cultures de blé dans les régions sèches. La soutenance, ouverte au public, sera suivie d'un pot auquel vous êtes également conviés.\nBien cordialement,\nYasmine K.",
    question: "Sur quel sujet porte la thèse de Yasmine ?",
    options: [
      "Sur l'histoire des cultures de blé",
      "Sur les effets du changement climatique sur les cultures de blé dans les régions sèches",
      "Sur les techniques d'irrigation modernes",
      "Sur l'économie agricole",
    ],
    answer: 1,
    justification: "« Ma thèse porte sur les effets du changement climatique sur les cultures de blé dans les régions sèches »",
    explanation:
      "Le sujet est énoncé précisément : les effets du changement climatique sur les cultures de blé dans les régions sèches. L'irrigation n'est pas mentionnée.",
  },
  {
    id: "cec6",
    kind: "texte",
    title: "Annonce : fermeture d'une route",
    text: "En raison de la course cycliste régionale, la route départementale 12 sera fermée à la circulation dimanche, de 8 heures à 14 heures, entre les villages de Aïn el Bia et de Mers el Kébir. Une déviation sera mise en place par la route 35. Les riverains munis d'un justificatif pourront franchir les barrages pour rentrer chez eux.",
    question: "Qui pourra passer malgré la fermeture de la route ?",
    options: [
      "Les cyclistes uniquement",
      "Les riverains munis d'un justificatif, pour rentrer chez eux",
      "Les camions de livraison",
      "Personne, sans exception",
    ],
    answer: 1,
    justification: "« Les riverains munis d'un justificatif pourront franchir les barrages pour rentrer chez eux »",
    explanation:
      "Une exception est prévue pour les riverains avec justificatif, qui peuvent franchir les barrages pour rentrer chez eux. Les autres usagers suivent la déviation par la route 35.",
  },
  {
    id: "cec7",
    kind: "texte",
    title: "Offre d'emploi : cuisinier en collectivité",
    text: "La résidence Les Orangers recherche un cuisinier ou une cuisinière pour sa cuisine collective (150 repas par jour). Horaires : 6 h – 14 h, du lundi au vendredi, un week-end travaillé par mois. Le candidat doit connaître les règles d'hygiène alimentaire et savoir travailler en équipe. Poste à pourvoir immédiatement. Adresser CV au directeur de la résidence.",
    question: "Quels sont les horaires de travail du poste ?",
    options: [
      "De 14 h à 22 h, tous les jours",
      "De 6 h à 14 h, du lundi au vendredi, avec un week-end travaillé par mois",
      "Uniquement le week-end",
      "De 6 h à 14 h, sept jours sur sept",
    ],
    answer: 1,
    justification: "« Horaires : 6 h – 14 h, du lundi au vendredi, un week-end travaillé par mois »",
    explanation:
      "Les horaires sont le matin (6 h – 14 h), en semaine, avec un seul week-end travaillé par mois — pas tous les jours.",
  },
  {
    id: "cec8",
    kind: "texte",
    title: "Article : le succès des podcasts",
    text: "Écoutés dans les transports, en cuisinant ou en faisant du sport, les podcasts sont devenus un compagnon du quotidien pour des millions d'auditeurs. Leur force : ils laissent les mains et les yeux libres, contrairement à la vidéo. Les sujets sont infinis — histoire, sciences, humour, langues étrangères — et la plupart sont gratuits. Pour les créateurs, le podcast est aussi un format peu coûteux à produire : un micro, un logiciel de montage, et une bonne idée.",
    question: "Quel est l'avantage principal des podcasts, selon l'article ?",
    options: [
      "Ils sont toujours très courts",
      "Ils laissent les mains et les yeux libres",
      "Ils remplacent les livres",
      "Ils sont produits par des professionnels uniquement",
    ],
    answer: 1,
    justification: "« Leur force : ils laissent les mains et les yeux libres, contrairement à la vidéo »",
    explanation:
      "La force du podcast est de pouvoir être écouté en faisant autre chose : mains et yeux libres. Le faible coût de production est un avantage pour les créateurs, pas l'avantage principal pour les auditeurs.",
  },
  {
    id: "cec9",
    kind: "texte",
    title: "Lettre : demande de remboursement",
    text: "Monsieur,\nLe 5 mai dernier, j'ai réservé sur votre site deux billets de train pour le 20 mai. Le train ayant été annulé par votre compagnie, nous n'avons pas pu voyager. Je vous demande donc le remboursement intégral des deux billets, soit 6 400 dinars, conformément à vos conditions générales qui prévoient le remboursement en cas d'annulation du fait de la compagnie.\nVeuillez trouver ci-joint la copie des billets.\nRecevez, Monsieur, mes salutations distinguées.",
    question: "Pourquoi le client demande-t-il un remboursement ?",
    options: [
      "Parce qu'il a changé d'avis sur son voyage",
      "Parce que la compagnie a annulé le train",
      "Parce que les billets étaient trop chers",
      "Parce qu'il a manqué le train",
    ],
    answer: 1,
    justification: "« Le train ayant été annulé par votre compagnie, nous n'avons pas pu voyager »",
    explanation:
      "Le remboursement est demandé parce que l'annulation vient de la compagnie elle-même — cas prévu par ses conditions générales. Le client n'a ni manqué le train ni changé d'avis.",
  },
  {
    id: "cec10",
    kind: "texte",
    title: "Informations : la carte de transport étudiante",
    text: "Les étudiants peuvent bénéficier d'une carte de transport à tarif réduit, valable sur les bus et le tramway de l'agglomération. La carte coûte 2 000 dinars par an et se demande en ligne, avec un certificat de scolarité de l'année en cours. Elle est strictement personnelle : en cas de contrôle, une pièce d'identité est demandée. En cas de perte, le duplicata coûte 500 dinars.",
    question: "Que faut-il présenter pour obtenir la carte de transport étudiante ?",
    options: [
      "Une pièce d'identité seulement",
      "Un certificat de scolarité de l'année en cours",
      "Un justificatif de domicile des parents",
      "Une photo et 500 dinars",
    ],
    answer: 1,
    justification: "« se demande en ligne, avec un certificat de scolarité de l'année en cours »",
    explanation:
      "Le document demandé est le certificat de scolarité de l'année en cours. Les 500 dinars sont le prix du duplicata en cas de perte, pas de la carte.",
  },
  {
    id: "cec11",
    kind: "texte",
    title: "Texte d'opinion : les devoirs de vacances",
    text: "Faut-il donner des devoirs pendant les vacances ? Pour les enseignants qui les défendent, il s'agit d'éviter que les élèves « oublient tout » pendant deux mois. Mais les vacances ont aussi une fonction : reposer, découvrir autre chose que l'école, lire par plaisir. Un enfant qui lit des bandes dessinées tout l'été n'a pas « rien fait » : il a lu, et souvent bien plus que pendant l'année scolaire. Plutôt que des cahiers d'exercices, encourageons les bibliothèques de plage et les livres prêtés entre amis.",
    question: "Que propose l'auteur à la place des devoirs de vacances ?",
    options: [
      "Des cours particuliers obligatoires",
      "Encourager la lecture plaisir : bibliothèques de plage et livres prêtés entre amis",
      "Raccourcir les vacances d'été",
      "Des examens à la rentrée pour vérifier le travail",
    ],
    answer: 1,
    justification: "« Plutôt que des cahiers d'exercices, encourageons les bibliothèques de plage et les livres prêtés entre amis »",
    explanation:
      "L'auteur ne propose pas de supprimer toute activité, mais de remplacer les cahiers d'exercices par la lecture plaisir, présentée comme un vrai apprentissage.",
  },
  {
    id: "cec12",
    kind: "texte",
    title: "Récit : le gardien de phare",
    text: "Pendant trente ans, monsieur Ferrand a gardé le phare de l'île aux Mouettes. Chaque soir, à la même heure, il montait les cent vingt marches pour allumer la lampe qui guidait les bateaux. Aujourd'hui, le phare est automatisé et la maison du gardien est devenue un petit musée. Quand on lui demande ce qui lui manque le plus, il répond sans hésiter : « Le silence, et les tempêtes. On se sentait utile, là-haut, quand la mer était mauvaise. »",
    question: "Qu'est-ce qui manque le plus à l'ancien gardien ?",
    options: [
      "La vue sur la mer",
      "Le silence, les tempêtes et le sentiment d'être utile",
      "La compagnie des marins",
      "Son salaire de gardien",
    ],
    answer: 1,
    justification: "« Le silence, et les tempêtes. On se sentait utile, là-haut, quand la mer était mauvaise »",
    explanation:
      "Il cite le silence et les tempêtes, liées au sentiment d'utilité quand la mer était mauvaise. Le phare automatisé et le musée sont le présent, pas ce qui lui manque.",
  },
  {
    id: "cec13",
    kind: "texte",
    title: "Article : boire de l'eau, un réflexe à réapprendre",
    text: "Beaucoup de personnes boivent trop peu au cours de la journée, sans s'en rendre compte : la sensation de soif diminue avec l'âge et avec l'habitude des boissons sucrées. Les nutritionnistes conseillent de garder une bouteille d'eau à portée de main, au bureau comme à la maison, et de boire par petites quantités régulières plutôt qu'un grand verre d'un coup le soir. Pendant les fortes chaleurs, les personnes âgées et les enfants doivent être particulièrement surveillés.",
    question: "Quel conseil les nutritionnistes donnent-ils ?",
    options: [
      "Boire un grand verre d'eau le soir seulement",
      "Boire par petites quantités régulières, en gardant une bouteille à portée de main",
      "Ne boire que des boissons sucrées pendant les chaleurs",
      "Attendre d'avoir très soif pour boire",
    ],
    answer: 1,
    justification: "« boire par petites quantités régulières plutôt qu'un grand verre d'un coup le soir »",
    explanation:
      "Le conseil est la régularité : petites quantités tout au long de la journée, avec une bouteille à portée de main — l'inverse du grand verre unique du soir.",
  },
  {
    id: "cec14",
    kind: "texte",
    title: "Annonce : atelier de réparation de vélos",
    text: "Samedi 25 mai, de 10 heures à 16 heures, l'association Vélo pour Tous organise un atelier gratuit de réparation de vélos, place de la Mairie. Des mécaniciens bénévoles vous apprendront à réparer une crevaison, régler vos freins et entretenir votre chaîne. Les outils sont fournis ; apportez simplement votre vélo. Les enfants doivent être accompagnés d'un adulte.",
    question: "Que doivent apporter les participants à l'atelier ?",
    options: ["Leurs propres outils", "Simplement leur vélo", "Une pièce de rechange", "Une inscription payante"],
    answer: 1,
    justification: "« Les outils sont fournis ; apportez simplement votre vélo »",
    explanation:
      "L'atelier est gratuit et les outils sont fournis : la seule chose à apporter est son vélo. Les enfants doivent en plus être accompagnés d'un adulte.",
  },
  {
    id: "cec15",
    kind: "texte",
    title: "Courriel : changement d'horaires d'un magasin",
    text: "Chers clients,\nÀ partir du 1er septembre, votre magasin change ses horaires : il ouvrira à 9 heures (au lieu de 8 h 30) mais fermera plus tard, à 20 h 30, du lundi au samedi. Le dimanche, les horaires restent inchangés : 10 h – 13 h. Ces nouveaux horaires répondent à vos demandes, exprimées lors de notre enquête du printemps.\nMerci de votre fidélité.\nLa direction",
    question: "Qu'est-ce qui change dans les horaires du magasin ?",
    options: [
      "Le magasin fermera le dimanche",
      "Il ouvrira plus tard le matin mais fermera plus tard le soir, en semaine",
      "Il ouvrira plus tôt le matin",
      "Le dimanche, il sera ouvert toute la journée",
    ],
    answer: 1,
    justification: "« il ouvrira à 9 heures (au lieu de 8 h 30) mais fermera plus tard, à 20 h 30, du lundi au samedi. Le dimanche, les horaires restent inchangés »",
    explanation:
      "En semaine, ouverture retardée (9 h au lieu de 8 h 30) mais fermeture plus tardive (20 h 30). Le dimanche ne change pas : 10 h – 13 h.",
  },
  {
    id: "cec16",
    kind: "texte",
    title: "Article : les fermes urbaines",
    text: "Cultiver des légumes au cœur de la ville, sur des terrains parfois minuscules : les fermes urbaines se multiplient. Certaines produisent pour les restaurants du quartier, d'autres accueillent des écoles pour des ateliers de jardinage. Leurs rendements étonnent : en cultivant en hauteur et en choisissant des variétés adaptées, un petit terrain peut produire beaucoup. Leur principale fragilité reste le prix du foncier : en ville, chaque mètre carré est convoité.",
    question: "Quelle est la principale fragilité des fermes urbaines ?",
    options: [
      "Le manque d'eau en ville",
      "Le prix du terrain en ville",
      "Le manque de clients",
      "Les rendements trop faibles",
    ],
    answer: 1,
    justification: "« Leur principale fragilité reste le prix du foncier : en ville, chaque mètre carré est convoité »",
    explanation:
      "Les rendements sont au contraire étonnamment bons ; la fragilité est économique : le prix du terrain urbain, convoité de toutes parts.",
  },
  {
    id: "cec17",
    kind: "texte",
    title: "Texte d'opinion : le vote à 16 ans",
    text: "Plusieurs pays ont abaissé l'âge du vote à seize ans pour certaines élections. Les partisans font valoir que les jeunes sont concernés par les décisions sur le climat ou l'éducation, et qu'un premier vote tôt crée une habitude civique durable. Les opposants répondent qu'à seize ans, on est encore largement influencé par son entourage. Le débat divise, mais une chose rassemble les chercheurs : quand les jeunes votent une première fois, ils continuent de voter toute leur vie bien plus souvent que les autres.",
    question: "Quel fait les chercheurs constatent-ils au sujet du vote des jeunes ?",
    options: [
      "Les jeunes votent moins que leurs parents",
      "Ceux qui votent une première fois tôt continuent de voter toute leur vie plus souvent",
      "Les jeunes de seize ans votent comme leur entourage",
      "L'âge du vote n'a aucun effet sur la participation",
    ],
    answer: 1,
    justification: "« quand les jeunes votent une première fois, ils continuent de voter toute leur vie bien plus souvent que les autres »",
    explanation:
      "Le constat des chercheurs porte sur la durée : un premier vote précoce crée une habitude civique qui persiste toute la vie, plus que chez les autres électeurs.",
  },
  {
    id: "cec18",
    kind: "texte",
    title: "Règlement d'un parc naturel",
    text: "Parc naturel des Cèdres — Pour protéger la faune et la flore, merci de respecter les règles suivantes : rester sur les sentiers balisés ; ne pas cueillir de plantes ; tenir les chiens en laisse ; rapporter tous ses déchets. Le camping sauvage et les feux sont strictement interdits. Des visites guidées gratuites sont proposées chaque dimanche à 10 heures, au départ de la maison du parc.",
    question: "Que peuvent faire gratuitement les visiteurs le dimanche ?",
    options: [
      "Camper dans le parc",
      "Participer à une visite guidée au départ de la maison du parc",
      "Se promener hors des sentiers",
      "Promener leur chien sans laisse",
    ],
    answer: 1,
    justification: "« Des visites guidées gratuites sont proposées chaque dimanche à 10 heures, au départ de la maison du parc »",
    explanation:
      "La seule activité gratuite proposée est la visite guidée du dimanche. Le camping, les feux, la cueillette et les chiens sans laisse sont interdits.",
  },
  {
    id: "cec19",
    kind: "texte",
    title: "Article : les vêtements d'occasion",
    text: "Acheter des vêtements déjà portés n'est plus réservé aux petits budgets : les friperies attirent désormais une clientèle jeune et soucieuse de l'environnement. L'industrie textile étant l'une des plus polluantes, donner une seconde vie à un vêtement réduit son impact. Les plateformes de revente entre particuliers ont accéléré le mouvement. Certains vendeurs y voient même un complément de revenu régulier, en vidant leurs placards chaque saison.",
    question: "Pourquoi les friperies attirent-elles une nouvelle clientèle ?",
    options: [
      "Parce que les vêtements neufs ont disparu des magasins",
      "Parce que des clients jeunes et soucieux de l'environnement veulent réduire l'impact de la mode",
      "Parce que les prix des vêtements d'occasion ont augmenté",
      "Parce que les plateformes obligent à revendre",
    ],
    answer: 1,
    justification: "« les friperies attirent désormais une clientèle jeune et soucieuse de l'environnement. L'industrie textile étant l'une des plus polluantes, donner une seconde vie à un vêtement réduit son impact »",
    explanation:
      "La nouvelle clientèle est jeune et motivée par l'environnement : prolonger la vie d'un vêtement réduit l'impact d'une industrie très polluante.",
  },
  {
    id: "cec20",
    kind: "texte",
    title: "Annonce : recherche d'un professeur de piano",
    text: "Famille cherche professeur de piano pour deux enfants (8 et 11 ans), débutants, à domicile, dans le quartier de Hydra. Cours souhaités le mercredi après-midi et le samedi matin, une heure par enfant. Piano disponible à la maison. Merci de laisser un message avec vos tarifs et vos références.",
    question: "Quand les cours de piano doivent-ils avoir lieu ?",
    options: [
      "Le mercredi après-midi et le samedi matin",
      "Tous les soirs après l'école",
      "Le dimanche uniquement",
      "Pendant les vacances scolaires seulement",
    ],
    answer: 0,
    justification: "« Cours souhaités le mercredi après-midi et le samedi matin, une heure par enfant »",
    explanation:
      "Les deux créneaux demandés sont le mercredi après-midi et le samedi matin, une heure par enfant. Les cours ont lieu à domicile, où un piano est disponible.",
  },
  {
    id: "cec21",
    kind: "texte",
    title: "Courriel : candidature spontanée",
    text: "Madame la Directrice,\nPermettez-moi de vous proposer ma candidature au poste d'assistant administratif. Diplômé en gestion, je dispose de trois ans d'expérience dans un cabinet comptable, où j'ai appris la rigueur et le contact avec la clientèle. Je maîtrise les logiciels de bureautique et je parle couramment le français et l'anglais. Je me tiens à votre disposition pour un entretien.\nVeuillez agréer, Madame la Directrice, l'expression de mes salutations distinguées.\nKarim B.",
    question: "Quelle expérience le candidat met-il en avant ?",
    options: [
      "Dix ans dans l'administration publique",
      "Trois ans dans un cabinet comptable",
      "Un stage de six mois",
      "Une expérience d'enseignant",
    ],
    answer: 1,
    justification: "« je dispose de trois ans d'expérience dans un cabinet comptable »",
    explanation:
      "L'expérience mise en avant est de trois ans en cabinet comptable, avec la rigueur et le contact client qui l'accompagnent.",
  },
  {
    id: "cec22",
    kind: "texte",
    title: "Article : les enfants et la cuisine",
    text: "Mettre la main à la pâte dès le plus jeune âge aurait des effets durables : les enfants qui cuisinent régulièrement mangent plus volontiers des légumes et comprennent mieux d'où viennent les aliments. Dans les écoles qui ont introduit des ateliers cuisine, les enseignants constatent aussi des progrès en mathématiques — peser, mesurer, diviser une recette, c'est déjà calculer. Sans compter la fierté de l'enfant qui fait goûter « son » plat à toute la famille.",
    question: "Quel effet scolaire inattendu les ateliers cuisine produisent-ils ?",
    options: [
      "Ils améliorent l'orthographe",
      "Ils font progresser les enfants en mathématiques",
      "Ils rendent les enfants plus sportifs",
      "Ils remplacent les cours de sciences",
    ],
    answer: 1,
    justification: "« les enseignants constatent aussi des progrès en mathématiques — peser, mesurer, diviser une recette, c'est déjà calculer »",
    explanation:
      "L'effet inattendu est mathématique : peser, mesurer et diviser une recette sont des calculs concrets. Les légumes mieux acceptés sont l'effet alimentaire, attendu celui-là.",
  },
  {
    id: "cec23",
    kind: "texte",
    title: "Texte d'opinion : les grandes surfaces et les centres-villes",
    text: "À la périphérie des villes, les zones commerciales continuent de s'étendre, pendant que les rideaux des boutiques des centres-villes tombent les uns après les autres. Faut-il interdire toute nouvelle grande surface ? Ce serait oublier que beaucoup de familles, pressées et motorisées, y trouvent des prix bas et un choix large. Mais une ville dont le centre meurt perd plus que des commerces : elle perd ses lieux de rencontre, son identité. L'équilibre est possible, à condition que les élus aient le courage de limiter l'extension des périphéries avant qu'il ne soit trop tard.",
    question: "Que perd une ville dont le centre meurt, selon l'auteur ?",
    options: [
      "Uniquement des recettes fiscales",
      "Ses lieux de rencontre et son identité, pas seulement des commerces",
      "Ses parkings gratuits",
      "Ses habitants les plus âgés",
    ],
    answer: 1,
    justification: "« une ville dont le centre meurt perd plus que des commerces : elle perd ses lieux de rencontre, son identité »",
    explanation:
      "L'auteur ne nie pas les avantages des grandes surfaces (prix, choix), mais il souligne qu'un centre-ville mort fait perdre à la ville ses lieux de rencontre et son identité.",
  },
  {
    id: "cec24",
    kind: "texte",
    title: "Récit : le train de nuit de Nadia",
    text: "Nadia n'avait jamais pris le train de nuit. À vingt-deux heures, elle a rangé sa valise au-dessus de sa couchette et regardé la ville s'éloigner dans le noir. Elle a peu dormi, bercée par le bruit régulier des rails, réveillée à chaque gare par les annonces et les portes qui claquent. Mais quand le soleil s'est levé sur la campagne couverte de brume, elle s'est dit que ce voyage lent valait bien une nuit blanche.",
    question: "Comment Nadia juge-t-elle finalement son voyage ?",
    options: [
      "Elle regrette de ne pas avoir pris l'avion",
      "Malgré une mauvaise nuit, elle trouve que ce voyage lent valait la peine",
      "Elle décide de ne plus jamais voyager de nuit",
      "Elle a dormi profondément toute la nuit",
    ],
    answer: 1,
    justification: "« elle s'est dit que ce voyage lent valait bien une nuit blanche »",
    explanation:
      "Elle a peu dormi, réveillée à chaque gare, mais le lever de soleil sur la campagne brumeuse la convainc : le voyage lent valait bien cette nuit blanche.",
  },
  {
    id: "cec25",
    kind: "texte",
    title: "Informations : ouvrir un compte pour un enfant",
    text: "Plusieurs banques proposent un compte d'épargne pour les mineurs, ouvert par les parents ou le représentant légal. L'ouverture est gratuite et ne demande que l'acte de naissance de l'enfant et la pièce d'identité du parent. Les versements sont libres, sans montant minimum. À la majorité de l'enfant, le compte lui est transféré automatiquement ; il peut alors décider de le conserver ou de le fermer.",
    question: "Que se passe-t-il quand l'enfant devient majeur ?",
    options: [
      "Le compte est fermé automatiquement",
      "Le compte lui est transféré automatiquement",
      "Les parents gardent le contrôle du compte",
      "L'argent est versé à la banque",
    ],
    answer: 1,
    justification: "« À la majorité de l'enfant, le compte lui est transféré automatiquement »",
    explanation:
      "À la majorité, le transfert au jeune adulte est automatique ; c'est ensuite lui qui décide de conserver ou de fermer le compte.",
  },
  {
    id: "cec26",
    kind: "texte",
    title: "Article : la sieste des écoliers",
    text: "À la maternelle, la sieste fait partie de la journée. Mais à quel âge faut-il l'arrêter ? Les spécialistes du sommeil rappellent que les besoins varient beaucoup d'un enfant à l'autre : certains n'ont plus besoin de dormir l'après-midi dès trois ans, d'autres en ont besoin jusqu'à cinq ans. Les écoles qui proposent un temps calme « à la carte » — sieste pour ceux qui dorment, activités silencieuses pour les autres — semblent avoir trouvé un compromis qui respecte le rythme de chacun.",
    question: "Quel compromis certaines écoles ont-elles trouvé pour la sieste ?",
    options: [
      "Supprimer la sieste pour tous les enfants",
      "Un temps calme à la carte : sieste pour ceux qui dorment, activités silencieuses pour les autres",
      "Allonger la sieste jusqu'à seize heures",
      "Faire dormir les enfants uniquement le vendredi",
    ],
    answer: 1,
    justification: "« un temps calme « à la carte » — sieste pour ceux qui dorment, activités silencieuses pour les autres »",
    explanation:
      "Les besoins de sommeil varient d'un enfant à l'autre ; le temps calme « à la carte » respecte ce rythme : sieste ou activités silencieuses, selon l'enfant.",
  },
  {
    id: "cec27",
    kind: "texte",
    title: "Annonce : stage de secourisme",
    text: "La Protection civile organise un stage de secourisme ouvert à tous, le samedi 18 et le dimanche 19 juin, de 9 heures à 17 heures, dans ses locaux de la rue des Frères. À l'issue du stage, une attestation de formation aux premiers secours est délivrée. Nombre de places : 20. Inscription obligatoire avant le 10 juin ; participation aux frais : 1 000 dinars.",
    question: "Que reçoit-on à la fin du stage de secourisme ?",
    options: [
      "Une trousse de secours complète",
      "Une attestation de formation aux premiers secours",
      "Un emploi à la Protection civile",
      "Un remboursement des frais",
    ],
    answer: 1,
    justification: "« À l'issue du stage, une attestation de formation aux premiers secours est délivrée »",
    explanation:
      "Le stage débouche sur une attestation de formation aux premiers secours. L'inscription avant le 10 juin et les 1 000 dinars de participation sont les conditions d'accès.",
  },
  {
    id: "cec28",
    kind: "texte",
    title: "Texte d'opinion : les animaux en appartement",
    text: "Vivre avec un chien ou un chat en appartement : bonheur pour les uns, source de conflits de voisinage pour les autres. Les défenseurs des animaux rappellent qu'un animal bien éduqué et sorti régulièrement ne gêne personne, et que sa présence combat la solitude, notamment chez les personnes âgées. Les syndics d'immeubles, eux, reçoivent les plaintes pour les aboiements et les odeurs dans les parties communes. La loi, dans beaucoup de pays, tranche en faveur des propriétaires d'animaux, à condition que ceux-ci ne causent pas de troubles anormaux.",
    question: "À quelle condition la loi protège-t-elle les propriétaires d'animaux en appartement ?",
    options: [
      "Si l'animal est de petite taille",
      "Si l'animal ne cause pas de troubles anormaux",
      "Si tous les voisins sont d'accord",
      "Si le propriétaire paie une taxe supplémentaire",
    ],
    answer: 1,
    justification: "« à condition que ceux-ci ne causent pas de troubles anormaux »",
    explanation:
      "La condition légale citée est l'absence de troubles anormaux. Les aboiements et odeurs sont les plaintes reçues, pas la condition elle-même.",
  },
  {
    id: "cec29",
    kind: "texte",
    title: "Article : le covoiturage du quotidien",
    text: "Longtemps associé aux longs trajets de vacances, le covoiturage s'installe dans les déplacements quotidiens : travail, université, courses. Les plateformes spécialisées dans les courts trajets se développent, et certaines entreprises encouragent leurs salariés à partager leurs voitures en leur réservant des places de parking. L'argument est triple : moins de dépenses pour les conducteurs, moins de voitures sur les routes, et des trajets souvent plus conviviaux qu'en solitaire.",
    question: "Comment certaines entreprises encouragent-elles le covoiturage ?",
    options: [
      "En interdisant les voitures individuelles",
      "En réservant des places de parking aux salariés qui covoiturent",
      "En remboursant l'essence à tous les salariés",
      "En organisant des concours entre services",
    ],
    answer: 1,
    justification: "« certaines entreprises encouragent leurs salariés à partager leurs voitures en leur réservant des places de parking »",
    explanation:
      "L'encouragement concret cité est la réservation de places de parking pour les covoitureurs. Les trois arguments (dépenses, circulation, convivialité) expliquent l'intérêt du covoiturage en général.",
  },
  {
    id: "cec30",
    kind: "texte",
    title: "Règlement d'une résidence universitaire",
    text: "Résidence universitaire El Badr — Les résidents sont priés de respecter le calme après 22 heures. Les visites sont autorisées jusqu'à 20 heures ; tout visiteur doit se présenter à l'accueil avec une pièce d'identité. Il est interdit de cuisiner dans les chambres ; une cuisine commune est à disposition au rez-de-chaussée. Toute absence de plus d'une semaine doit être signalée à l'administration.",
    question: "Que doit faire un résident qui s'absente dix jours ?",
    options: [
      "Laisser sa clé à un voisin",
      "Signaler son absence à l'administration",
      "Payer un supplément",
      "Vider entièrement sa chambre",
    ],
    answer: 1,
    justification: "« Toute absence de plus d'une semaine doit être signalée à l'administration »",
    explanation:
      "Dix jours dépassent une semaine : l'absence doit donc être signalée à l'administration. Les autres règles concernent le calme, les visites et la cuisine.",
  },
  {
    id: "cec31",
    kind: "texte",
    title: "Courriel : réponse à une réclamation",
    text: "Madame,\nNous avons bien reçu votre réclamation du 12 septembre concernant le retard de votre vol du 8 septembre. Après vérification, ce retard de quatre heures était dû à une panne technique imprévisible. Conformément au règlement, nous vous proposons un avoir de 10 000 dinars valable un an sur nos lignes, ou, si vous le préférez, le remboursement de votre billet sous trente jours. Merci de nous indiquer votre choix par retour de courriel.\nLe service relations clientèle",
    question: "Quel choix la compagnie propose-t-elle à la cliente ?",
    options: [
      "Un surclassement gratuit uniquement",
      "Un avoir valable un an ou le remboursement du billet sous trente jours",
      "Un nouveau vol le lendemain",
      "Une nuit d'hôtel offerte",
    ],
    answer: 1,
    justification: "« nous vous proposons un avoir de 10 000 dinars valable un an sur nos lignes, ou, si vous le préférez, le remboursement de votre billet sous trente jours »",
    explanation:
      "La cliente a le choix entre deux compensations : un avoir d'un an ou le remboursement sous trente jours. La panne technique imprévisible est la cause du retard de quatre heures.",
  },
  {
    id: "cec32",
    kind: "texte",
    title: "Article : les bibliothèques de rue",
    text: "Une ancienne cabine téléphonique transformée en bibliothèque, une boîte en bois accrochée à un arbre : les bibliothèques de rue se multiplient dans les quartiers. Le principe est simple et repose sur la confiance : prenez un livre, laissez-en un autre. Aucune inscription, aucun délai. Les associations qui les installent constatent que les livres tournent bien, et que les boîtes deviennent des lieux de conversation entre voisins qui ne se connaissaient pas.",
    question: "Sur quoi repose le fonctionnement des bibliothèques de rue ?",
    options: [
      "Sur une inscription obligatoire",
      "Sur la confiance : prendre un livre et en laisser un autre",
      "Sur la surveillance des associations",
      "Sur des amendes en cas de retard",
    ],
    answer: 1,
    justification: "« Le principe est simple et repose sur la confiance : prenez un livre, laissez-en un autre. Aucune inscription, aucun délai »",
    explanation:
      "Aucune inscription, aucun délai, aucune amende : tout repose sur la confiance et l'échange. Les boîtes créent en plus des conversations entre voisins.",
  },
  {
    id: "cec33",
    kind: "texte",
    title: "Texte d'opinion : la publicité pour les enfants",
    text: "Un enfant de huit ans voit des milliers de publicités par an, et la plupart le visent directement : jouets, céréales, jeux. Or, avant un certain âge, l'enfant ne comprend pas l'intention commerciale d'une publicité : il la prend pour une information. Plusieurs pays ont donc interdit la publicité destinée aux jeunes enfants à la télévision. Faut-il aller plus loin et l'interdire aussi sur internet, où elle est souvent déguisée en jeu ou en vidéo amusante ? La question mérite mieux que des réponses rapides.",
    question: "Pourquoi la publicité pose-t-elle un problème particulier avec les jeunes enfants ?",
    options: [
      "Parce qu'ils regardent trop la télévision",
      "Parce qu'ils ne comprennent pas l'intention commerciale de la publicité et la prennent pour une information",
      "Parce que les produits annoncés sont toujours de mauvaise qualité",
      "Parce que les parents refusent d'acheter",
    ],
    answer: 1,
    justification: "« avant un certain âge, l'enfant ne comprend pas l'intention commerciale d'une publicité : il la prend pour une information »",
    explanation:
      "Le problème est cognitif : le jeune enfant ne distingue pas la publicité d'une information, ce qui justifie les interdictions déjà en vigueur à la télévision dans plusieurs pays.",
  },
  {
    id: "cec34",
    kind: "texte",
    title: "Récit : la première neige d'Adam",
    text: "Adam avait sept ans quand il a vu la neige pour la première fois. Sa famille venait de s'installer à Montréal, et un matin de décembre, la ville s'est réveillée blanche et silencieuse. Il est sorti en pyjama sur le balcon, malgré les appels de sa mère, et il a attrapé des flocons avec la langue, en riant. Dix ans plus tard, devenu lycéen, il râle comme tout le monde contre les tempêtes de neige — mais il garde de ce premier matin un souvenir qu'il raconte à chaque nouvel arrivant.",
    question: "Comment Adam réagit-il à la neige dix ans plus tard ?",
    options: [
      "Il refuse toujours de sortir quand il neige",
      "Il râle contre les tempêtes comme tout le monde, mais garde un souvenir précieux du premier jour",
      "Il a oublié son premier jour de neige",
      "Il est retourné vivre dans son pays d'origine",
    ],
    answer: 1,
    justification: "« il râle comme tout le monde contre les tempêtes de neige — mais il garde de ce premier matin un souvenir qu'il raconte à chaque nouvel arrivant »",
    explanation:
      "Dix ans après, Adam s'est habitué au point de râler contre les tempêtes, mais le souvenir du premier matin reste vivant et il le raconte aux nouveaux arrivants.",
  },
  {
    id: "cec35",
    kind: "texte",
    title: "Article : travailler debout, travailler assis",
    text: "Passer sa journée assis devant un écran fatigue le dos, les épaules et les yeux. Certains bureaux s'équipent désormais de tables réglables qui permettent de travailler debout une partie de la journée. Les ergonomes approuvent, à condition d'alterner : travailler debout toute la journée est aussi fatigant que rester assis. L'idéal, disent-ils, est de changer de position toutes les heures et de marcher quelques minutes entre deux tâches.",
    question: "Que recommandent les ergonomes pour le travail de bureau ?",
    options: [
      "Travailler debout toute la journée",
      "Alterner les positions, changer toutes les heures et marcher entre les tâches",
      "Rester assis mais avec une meilleure chaise uniquement",
      "Faire du sport pendant les réunions",
    ],
    answer: 1,
    justification: "« L'idéal, disent-ils, est de changer de position toutes les heures et de marcher quelques minutes entre deux tâches »",
    explanation:
      "Ni tout assis ni tout debout : la recommandation est l'alternance, avec un changement de position toutes les heures et quelques minutes de marche.",
  },
  {
    id: "cec36",
    kind: "texte",
    title: "Informations : le don du sang",
    text: "Donner son sang prend moins d'une heure, prélèvement compris, et peut sauver jusqu'à trois vies. Pour donner, il faut être majeur, peser plus de cinquante kilos et se sentir en bonne santé le jour du don. Un entretien confidentiel avec un médecin précède toujours le prélèvement. Après le don, il est conseillé de bien boire et d'éviter les efforts importants pendant quelques heures. Les hommes peuvent donner jusqu'à six fois par an, les femmes jusqu'à quatre fois.",
    question: "Quelles sont les conditions pour donner son sang ?",
    options: [
      "Être majeur, peser plus de cinquante kilos et être en bonne santé le jour du don",
      "Avoir déjà donné au moins une fois",
      "Être à jeun depuis la veille",
      "Avoir entre 25 et 50 ans uniquement",
    ],
    answer: 0,
    justification: "« il faut être majeur, peser plus de cinquante kilos et se sentir en bonne santé le jour du don »",
    explanation:
      "Trois conditions sont énoncées : la majorité, un poids supérieur à cinquante kilos et une bonne santé le jour du don. Le jeûne n'est pas demandé.",
  },
  {
    id: "cec37",
    kind: "texte",
    title: "Texte d'opinion : les notes à l'école primaire",
    text: "Supprimer les notes à l'école primaire pour les remplacer par des appréciations : l'idée revient régulièrement dans les débats sur l'éducation. Ses partisans soulignent qu'une mauvaise note décourage durablement les élèves fragiles, alors qu'un commentaire précis leur dit quoi améliorer. Ses adversaires répondent que les parents comprennent les notes, qu'elles préparent aux exigences du collège, et que supprimer les notes ne supprime pas les différences de niveau, seulement leur visibilité. Entre évaluation qui blesse et évaluation qui informe, l'école cherche encore son équilibre.",
    question: "Quel argument les adversaires de la suppression des notes avancent-ils ?",
    options: [
      "Les appréciations prennent trop de temps à écrire",
      "Supprimer les notes ne supprime pas les différences de niveau, seulement leur visibilité",
      "Les élèves préfèrent les notes",
      "Les notes sont obligatoires dans tous les pays",
    ],
    answer: 1,
    justification: "« supprimer les notes ne supprime pas les différences de niveau, seulement leur visibilité »",
    explanation:
      "L'argument des adversaires est que la suppression des notes masque les écarts sans les résorber — à quoi s'ajoute la lisibilité des notes pour les parents. Le découragement des élèves fragiles est l'argument des partisans.",
  },
  {
    id: "cec38",
    kind: "texte",
    title: "Article : les Français et le vélo électrique",
    text: "Le vélo à assistance électrique a changé le profil des cyclistes : plus âgés, moins sportifs, et des trajets plus longs. Pour beaucoup d'utilisateurs, il remplace la voiture sur les trajets de cinq à quinze kilomètres, trop longs à vélo classique et trop courts pour justifier les embouteillages. Les villes adaptent leurs aménagements : pistes protégées, parkings sécurisés près des gares. Reste le prix d'achat, encore élevé malgré les aides publiques, qui freine les foyers les plus modestes.",
    question: "Sur quels trajets le vélo électrique remplace-t-il souvent la voiture ?",
    options: [
      "Les trajets de moins d'un kilomètre",
      "Les trajets de cinq à quinze kilomètres",
      "Les trajets de plus de cinquante kilomètres",
      "Uniquement les trajets de vacances",
    ],
    answer: 1,
    justification: "« il remplace la voiture sur les trajets de cinq à quinze kilomètres, trop longs à vélo classique et trop courts pour justifier les embouteillages »",
    explanation:
      "La zone de remplacement est de cinq à quinze kilomètres : trop long à vélo classique, trop court pour subir les embouteillages en voiture. Le prix d'achat reste le frein principal.",
  },
  {
    id: "cec39",
    kind: "texte",
    title: "Texte d'opinion : faut-il apprendre à coder à tous les enfants ?",
    text: "Apprendre à programmer dès l'école primaire : la proposition séduit les uns, inquiète les autres. Pour ses défenseurs, comprendre comment fonctionnent les programmes est devenu aussi fondamental que lire ou compter, dans un monde saturé d'écrans. Pour ses détracteurs, l'école n'a pas à suivre chaque mode technologique : mieux vaut des bases solides en langue et en mathématiques, qui serviront à tous, programmeurs ou non. Entre les deux, une voie médiane se dessine : initier tous les élèves à la logique du code, sans prétendre en faire des informaticiens.",
    question: "Quelle position le texte présente-t-il comme une voie médiane ?",
    options: [
      "Rendre la programmation obligatoire jusqu'au baccalauréat",
      "Initier tous les élèves à la logique du code, sans vouloir en faire des informaticiens",
      "Réserver le code aux élèves scientifiques",
      "Supprimer les cours d'informatique",
    ],
    answer: 1,
    justification: "« une voie médiane se dessine : initier tous les élèves à la logique du code, sans prétendre en faire des informaticiens »",
    explanation:
      "La voie médiane consiste à donner à tous une initiation à la logique du code, sans objectif de former des informaticiens — entre l'obligation totale et le refus des bases technologiques.",
  },
];
