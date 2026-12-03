import type { Adventure } from "@/lib/adventure/Adventure";
import { ENDING_COUNT } from "@/lib/adventure/adventureLimits";
import type {
  ValidationIssue,
  ValidationRule,
} from "@/lib/adventure/ValidationRule";

/** R4: a scene leading to both endings only offers these 2 choices. */
export class BothEndingsSceneRule implements ValidationRule {
  readonly id = "R4";

  check(adventure: Adventure): readonly ValidationIssue[] {
    const endingIds = new Set(
      adventure.scenes
        .filter((scene) => scene.isEnding)
        .map((scene) => scene.id),
    );

    return adventure.scenes
      .filter((scene) => {
        const reachedEndings = new Set(
          scene.choices
            .map((choice) => choice.targetSceneId)
            .filter((targetId) => endingIds.has(targetId)),
        );
        return (
          reachedEndings.size === ENDING_COUNT &&
          scene.choices.length !== ENDING_COUNT
        );
      })
      .map((scene) => ({ ruleId: this.id, sceneId: scene.id }));
  }
}
