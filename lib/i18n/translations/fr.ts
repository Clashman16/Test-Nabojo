import type { Messages } from "@/lib/i18n/Messages";

const plural = (count: number, word: string) =>
  `${count} ${word}${count > 1 ? "s" : ""}`;

/** Texts of the interface in French. */
export const fr: Messages = {
  page: {
    title: "Mini-aventure à choix",
    intro:
      "Décrivez en quelques lignes l'histoire que vous imaginez : une courte aventure à choix sera générée à partir de votre idée.",
  },
  language: {
    label: "Langue de l'interface",
    names: { fr: "Français", en: "English" },
  },
  panel: {
    hide: "Masquer",
    show: "Afficher",
    hideLabel: "Masquer le panneau",
    showLabel: "Afficher le panneau",
    resize: "Largeur du panneau",
  },
  idea: {
    label: "Votre idée",
    placeholder: "Ex. : Un chat cherche la clé d'un grenier mystérieux…",
    counter: (length, max) => `${length} / ${max} caractères`,
    tooLong: (max) =>
      `Votre idée dépasse ${max} caractères. Raccourcissez-la pour pouvoir générer l'aventure.`,
    generate: "Générer",
    refine: "Affiner l'aventure",
    newAdventure: "Nouvelle aventure",
    generating: "Génération en cours…",
    refineBlocked: "Corrigez les textes signalés pour affiner l'aventure.",
    confirmDiscardEdits:
      "Vos modifications seront perdues. Générer une nouvelle aventure ?",
  },
  generation: {
    pending: "Génération de l'aventure en cours… Cela peut prendre une minute.",
    errors: {
      INVALID_IDEA: "Votre idée est vide ou dépasse 1 000 caractères.",
      MISSING_API_KEY:
        "Aucune clé d'API OpenAI n'est configurée. Ajoutez OPENAI_API_KEY dans le fichier .env.local, puis redémarrez l'application.",
      INVALID_API_KEY:
        "La clé d'API OpenAI est refusée. Vérifiez OPENAI_API_KEY dans le fichier .env.local, puis redémarrez l'application.",
      NETWORK_ERROR:
        "Le service OpenAI est injoignable ou n'a pas répondu à temps. Réessayez dans un instant.",
      RATE_LIMITED:
        "Trop de demandes envoyées en peu de temps. Patientez quelques secondes, puis réessayez.",
      QUOTA_EXCEEDED:
        "Le crédit du compte OpenAI est épuisé. Vérifiez la facturation du compte.",
      REFUSED: "Le modèle a refusé de traiter cette idée. Reformulez-la.",
      INVALID_ADVENTURE:
        "L'aventure générée ne respecte pas les règles. Reformulez ou précisez votre idée, puis réessayez.",
      UNKNOWN_ERROR: "Une erreur inattendue est survenue. Réessayez.",
    },
  },
  graph: {
    label: "Graphe de l'aventure",
    adventureTitle: "Titre de l'aventure",
    sceneTitle: "Titre de la scène",
    sceneText: "Texte de la scène",
    choiceText: "Texte du choix",
    start: "Départ",
    ending: "Fin",
    controls: {
      panel: "Commandes du graphe",
      zoomIn: "Zoom avant",
      zoomOut: "Zoom arrière",
      fitView: "Afficher tout le graphe",
    },
  },
  textIssues: {
    empty: "Ce texte est vide.",
    forbidden: (sequence, line, column) =>
      `Caractère interdit « ${sequence} » (ligne ${line}, colonne ${column}).`,
    tooLong: (length, max) =>
      `Texte trop long : ${length} / ${max} caractères.`,
    oneLine: "Ce texte doit tenir sur une seule ligne.",
    tooManyLines: (max) => `Ce texte ne doit pas dépasser ${max} lignes.`,
  },
  rules: {
    bannerLabel: "Vérification des règles",
    counts: (scenes, endings) =>
      `${plural(scenes, "scène")} · ${plural(endings, "fin")}`,
    allFollowed: "Toutes les règles sont respectées",
    broken: (count) =>
      `${plural(count, "règle")} non ${count > 1 ? "respectées" : "respectée"}`,
    unchecked: "Des règles n'ont pas pu être vérifiées",
    details: "Détails",
    hideDetails: "Masquer le détail",
    status: {
      passed: "respectée",
      failed: "non respectée",
      allowed: "autorisation",
      skipped: "non vérifiée",
    },
    descriptions: {
      REFERENCES: "Chaque choix mène à une scène existante",
      R1: "4 à 6 scènes, les 2 fins comprises",
      R2: "Exactement 2 fins",
      R3: "Chaque scène non finale propose 2 ou 3 choix",
      R4: "Une scène qui mène aux deux fins n'a que ces 2 choix",
      R5: "Une scène qui mène à une seule fin peut avoir 1 ou 2 autres choix",
      R6: "Plusieurs scènes peuvent mener aux fins",
      R7: "Les choix d'une scène mènent à des scènes différentes",
      R8: "Aucune boucle sur un parcours",
      R9: "Toutes les scènes et les fins sont atteignables depuis le départ",
      R10: "Une fin n'a aucun choix",
      R11: "Aucun texte vide",
      R12: "Aucun caractère spécial d'Ink",
      R13: "Aventure rédigée dans la langue de l'idée",
      R14: "Chaque texte tient dans son champ",
    },
    sceneProblems: {
      REFERENCES: "un choix mène à une scène inexistante",
      R3: "nombre de choix incorrect",
      R4: "mène aux deux fins avec d'autres choix",
      R7: "deux choix mènent à la même scène",
      R9: "scène inatteignable depuis le départ",
      R10: "une fin ne doit avoir aucun choix",
    },
  },
  actions: {
    heading: "Votre aventure",
    blocked: "Corrigez les erreurs signalées pour jouer ou exporter.",
  },
  play: {
    open: "Jouer",
    dialogLabel: (title) => `Lecture : ${title}`,
    preparing: "Préparation de la lecture…",
    failed: "La lecture n'a pas pu démarrer :",
    ending: "Fin",
    choices: "Choix",
    controls: "Lecture",
    previous: "Précédent",
    restart: "Recommencer",
    quit: "Quitter",
  },
  export: {
    open: "Exporter en .ink",
    title: "Exporter l'aventure",
    fileName: "Nom du fichier",
    hint: "L'extension .ink est ajoutée si elle manque. Le fichier va dans le dossier de téléchargement du navigateur.",
    emptyName: "Saisissez un nom de fichier.",
    forbiddenCharacters: (characters) =>
      `Caractères interdits dans un nom de fichier : ${characters.map((character) => `« ${character} »`).join(" ")}`,
    failed: "Le fichier n'a pas été créé :",
    download: "Télécharger",
    preparing: "Préparation…",
    cancel: "Annuler",
  },
};
