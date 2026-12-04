import type { RuleId } from "@/lib/adventure/ValidationRule";

/** Short sentence of each rule, shown in the banner details (functional specifications, section 3). */
export const RULE_DESCRIPTIONS: Readonly<Record<RuleId, string>> = {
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
};

/** Problem shown on a scene card, when a structure rule is broken for this scene. */
export const SCENE_PROBLEMS: Readonly<Partial<Record<RuleId, string>>> = {
  REFERENCES: "un choix mène à une scène inexistante",
  R3: "nombre de choix incorrect",
  R4: "mène aux deux fins avec d'autres choix",
  R7: "deux choix mènent à la même scène",
  R9: "scène inatteignable depuis le départ",
  R10: "une fin ne doit avoir aucun choix",
};

/** Problem of a scene for a rule, or the rule itself when no specific sentence exists. */
export function sceneProblem(ruleId: RuleId): string {
  return SCENE_PROBLEMS[ruleId] ?? RULE_DESCRIPTIONS[ruleId];
}

/** Short name of a rule: its number, or "Liens" for the references between scenes. */
export function ruleLabel(ruleId: RuleId): string {
  return ruleId === "REFERENCES" ? "Liens" : ruleId;
}
