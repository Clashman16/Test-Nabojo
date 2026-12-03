import type { Adventure } from "@/lib/adventure/Adventure";
import type {
  ValidationIssue,
  ValidationRule,
} from "@/lib/adventure/ValidationRule";

/**
 * Applies a list of rules to an adventure and gathers the issues.
 * The prerequisite rule is checked first: when it fails, the other rules are skipped.
 */
export class AdventureValidator {
  constructor(
    private readonly prerequisite: ValidationRule,
    private readonly rules: readonly ValidationRule[],
  ) {}

  /** Returns every broken rule; an empty list means the adventure is valid. */
  validate(adventure: Adventure): readonly ValidationIssue[] {
    const prerequisiteIssues = this.prerequisite.check(adventure);
    if (prerequisiteIssues.length > 0) {
      return prerequisiteIssues;
    }
    return this.rules.flatMap((rule) => rule.check(adventure));
  }
}
