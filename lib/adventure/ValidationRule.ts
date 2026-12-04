import type { Adventure } from "@/lib/adventure/Adventure";

/** Identifier of an adventure rule (functional specifications, section 3). */
export type RuleId =
  | "REFERENCES"
  | "R1"
  | "R2"
  | "R3"
  | "R4"
  | "R5"
  | "R6"
  | "R7"
  | "R8"
  | "R9"
  | "R10"
  | "R11"
  | "R12"
  | "R13"
  | "R14";

/** A broken rule, located on a scene or a choice when relevant. */
export interface ValidationIssue {
  readonly ruleId: RuleId;
  readonly sceneId?: string;
  readonly choiceId?: string;
}

/** A single adventure rule. Adding a rule means adding a class (open/closed principle). */
export interface ValidationRule {
  readonly id: RuleId;
  check(adventure: Adventure): readonly ValidationIssue[];
}
