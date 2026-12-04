import type { RuleId, ValidationIssue } from "@/lib/adventure/ValidationRule";

/**
 * State of a rule: followed, broken, a permission with nothing to check (R5, R6),
 * or not checked because a choice leads to an unknown scene.
 */
export type RuleStatus = "passed" | "failed" | "allowed" | "skipped";

export interface RuleReport {
  readonly ruleId: RuleId;
  readonly status: RuleStatus;
  readonly issues: readonly ValidationIssue[];
}

/** What the rule banner shows: counts, the state of every rule, and the problems of each scene. */
export interface AdventureReport {
  readonly sceneCount: number;
  readonly endingCount: number;
  /** Every displayed rule, in the order of the functional specifications. */
  readonly rules: readonly RuleReport[];
  /** Identifiers of the broken rules, in the same order. */
  readonly failedRuleIds: readonly RuleId[];
  /** Broken structure rules of each scene; text rules (R11, R12) are reported on the fields. */
  readonly issuesByScene: ReadonlyMap<string, readonly RuleId[]>;
  /** True when no rule is broken nor left unchecked. */
  readonly isValid: boolean;
}
