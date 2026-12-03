import type { Adventure } from "@/lib/adventure/Adventure";
import {
  MAX_SCENE_COUNT,
  MIN_SCENE_COUNT,
} from "@/lib/adventure/adventureLimits";
import type {
  ValidationIssue,
  ValidationRule,
} from "@/lib/adventure/ValidationRule";

/** R1: 4 to 6 scenes in total, both endings included. */
export class SceneCountRule implements ValidationRule {
  readonly id = "R1";

  check(adventure: Adventure): readonly ValidationIssue[] {
    const count = adventure.scenes.length;
    return count >= MIN_SCENE_COUNT && count <= MAX_SCENE_COUNT
      ? []
      : [{ ruleId: this.id }];
  }
}
