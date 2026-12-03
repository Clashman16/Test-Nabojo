import type { Adventure } from "@/lib/adventure/Adventure";
import { AdventureGraph } from "@/lib/adventure/AdventureGraph";
import type {
  ValidationIssue,
  ValidationRule,
} from "@/lib/adventure/ValidationRule";

/** R8: no loop, a choice never leads back to a scene already met on the path. */
export class NoCycleRule implements ValidationRule {
  readonly id = "R8";

  check(adventure: Adventure): readonly ValidationIssue[] {
    return new AdventureGraph(adventure).hasCycle()
      ? [{ ruleId: this.id }]
      : [];
  }
}
