import type { Adventure } from "@/lib/adventure/Adventure";
import type {
  ValidationIssue,
  ValidationRule,
} from "@/lib/adventure/ValidationRule";

/** R10: an ending has no choices (non-endings always have some, see R3). */
export class EndingChoicesRule implements ValidationRule {
  readonly id = "R10";

  check(adventure: Adventure): readonly ValidationIssue[] {
    return adventure.scenes
      .filter((scene) => scene.isEnding && scene.choices.length > 0)
      .map((scene) => ({ ruleId: this.id, sceneId: scene.id }));
  }
}
