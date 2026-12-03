import type { Adventure } from "@/lib/adventure/Adventure";
import { ENDING_COUNT } from "@/lib/adventure/adventureLimits";
import type {
  ValidationIssue,
  ValidationRule,
} from "@/lib/adventure/ValidationRule";

/** R2: exactly 2 endings. */
export class EndingCountRule implements ValidationRule {
  readonly id = "R2";

  check(adventure: Adventure): readonly ValidationIssue[] {
    const endingCount = adventure.scenes.filter(
      (scene) => scene.isEnding,
    ).length;
    return endingCount === ENDING_COUNT ? [] : [{ ruleId: this.id }];
  }
}
