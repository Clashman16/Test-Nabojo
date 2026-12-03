import type { Adventure } from "@/lib/adventure/Adventure";
import {
  MAX_CHOICE_COUNT,
  MIN_CHOICE_COUNT,
} from "@/lib/adventure/adventureLimits";
import type {
  ValidationIssue,
  ValidationRule,
} from "@/lib/adventure/ValidationRule";

/** R3: every scene that is not an ending offers 2 or 3 choices. */
export class ChoiceCountRule implements ValidationRule {
  readonly id = "R3";

  check(adventure: Adventure): readonly ValidationIssue[] {
    return adventure.scenes
      .filter((scene) => !scene.isEnding)
      .filter(
        (scene) =>
          scene.choices.length < MIN_CHOICE_COUNT ||
          scene.choices.length > MAX_CHOICE_COUNT,
      )
      .map((scene) => ({ ruleId: this.id, sceneId: scene.id }));
  }
}
