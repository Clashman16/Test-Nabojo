import type { Messages } from "@/lib/i18n/Messages";

const plural = (count: number, word: string) =>
  `${count} ${word}${count > 1 ? "s" : ""}`;

/** Texts of the interface in English. */
export const en: Messages = {
  page: {
    title: "Mini choice adventure",
    intro:
      "Describe the story you have in mind in a few lines: a short choice adventure will be generated from your idea.",
  },
  language: {
    label: "Interface language",
    names: { fr: "Français", en: "English" },
  },
  panel: {
    hide: "Hide",
    show: "Show",
    hideLabel: "Hide panel",
    showLabel: "Show panel",
    resize: "Panel width",
  },
  idea: {
    label: "Your idea",
    placeholder: "E.g.: A cat looks for the key to a mysterious attic…",
    counter: (length, max) => `${length} / ${max} characters`,
    tooLong: (max) =>
      `Your idea is longer than ${max} characters. Shorten it to generate the adventure.`,
    generate: "Generate",
    refine: "Refine the adventure",
    newAdventure: "New adventure",
    generating: "Generating…",
    refineBlocked: "Fix the flagged texts to refine the adventure.",
    confirmDiscardEdits: "Your changes will be lost. Generate a new adventure?",
  },
  generation: {
    pending: "Generating the adventure… This can take a minute.",
    errors: {
      INVALID_IDEA: "Your idea is empty or longer than 1,000 characters.",
      MISSING_API_KEY:
        "No OpenAI API key is set. Add OPENAI_API_KEY to the .env.local file, then restart the application.",
      INVALID_API_KEY:
        "The OpenAI API key is refused. Check OPENAI_API_KEY in the .env.local file, then restart the application.",
      NETWORK_ERROR:
        "The OpenAI service cannot be reached or did not answer in time. Try again in a moment.",
      RATE_LIMITED:
        "Too many requests in a short time. Wait a few seconds, then try again.",
      QUOTA_EXCEEDED:
        "The OpenAI account has no credit left. Check the billing of the account.",
      REFUSED: "The model refused to process this idea. Rephrase it.",
      INVALID_ADVENTURE:
        "The generated adventure does not follow the rules. Rephrase or detail your idea, then try again.",
      UNKNOWN_ERROR: "An unexpected error occurred. Try again.",
    },
  },
  graph: {
    label: "Adventure graph",
    adventureTitle: "Adventure title",
    sceneTitle: "Scene title",
    sceneText: "Scene text",
    choiceText: "Choice text",
    start: "Start",
    ending: "Ending",
    controls: {
      panel: "Graph controls",
      zoomIn: "Zoom in",
      zoomOut: "Zoom out",
      fitView: "Show the whole graph",
    },
  },
  textIssues: {
    empty: "This text is empty.",
    forbidden: (sequence, line, column) =>
      `Forbidden character "${sequence}" (line ${line}, column ${column}).`,
    tooLong: (length, max) => `Text too long: ${length} / ${max} characters.`,
    oneLine: "This text must fit on a single line.",
    tooManyLines: (max) => `This text must not exceed ${max} lines.`,
  },
  rules: {
    bannerLabel: "Rule check",
    counts: (scenes, endings) =>
      `${plural(scenes, "scene")} · ${plural(endings, "ending")}`,
    allFollowed: "Every rule is followed",
    broken: (count) => `${plural(count, "rule")} not followed`,
    unchecked: "Some rules could not be checked",
    details: "Details",
    hideDetails: "Hide details",
    status: {
      passed: "followed",
      failed: "not followed",
      allowed: "permission",
      skipped: "not checked",
    },
    descriptions: {
      REFERENCES: "Every choice leads to an existing scene",
      R1: "4 to 6 scenes, including the 2 endings",
      R2: "Exactly 2 endings",
      R3: "Every non-ending scene offers 2 or 3 choices",
      R4: "A scene leading to both endings has only these 2 choices",
      R5: "A scene leading to a single ending may have 1 or 2 other choices",
      R6: "Several scenes may lead to the endings",
      R7: "The choices of a scene lead to different scenes",
      R8: "No loop on a path",
      R9: "Every scene and ending can be reached from the start",
      R10: "An ending has no choices",
      R11: "No empty text",
      R12: "No special Ink character",
      R13: "Adventure written in the language of the idea",
      R14: "Every text fits its field",
    },
    sceneProblems: {
      REFERENCES: "a choice leads to a missing scene",
      R3: "wrong number of choices",
      R4: "leads to both endings with other choices",
      R7: "two choices lead to the same scene",
      R9: "cannot be reached from the start",
      R10: "an ending must have no choices",
    },
  },
  actions: {
    heading: "Your adventure",
    blocked: "Fix the flagged errors to play or export.",
  },
  play: {
    open: "Play",
    dialogLabel: (title) => `Playing: ${title}`,
    preparing: "Preparing the game…",
    failed: "The game could not start:",
    ending: "The end",
    choices: "Choices",
    controls: "Game",
    previous: "Previous",
    restart: "Restart",
    quit: "Quit",
  },
  export: {
    open: "Export as .ink",
    title: "Export the adventure",
    fileName: "File name",
    hint: "The .ink extension is added if missing. The file goes to the download folder of the browser.",
    emptyName: "Enter a file name.",
    forbiddenCharacters: (characters) =>
      `Forbidden characters in a file name: ${characters.map((character) => `"${character}"`).join(" ")}`,
    failed: "The file was not created:",
    download: "Download",
    preparing: "Preparing…",
    cancel: "Cancel",
  },
};
