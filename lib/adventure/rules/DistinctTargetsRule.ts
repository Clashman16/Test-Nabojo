import type { Adventure } from "@/lib/adventure/Adventure";
import type {
  ValidationIssue,
  ValidationRule,
} from "@/lib/adventure/ValidationRule";

/** R7: the choices of a scene lead to different scenes. */
export class DistinctTargetsRule implements ValidationRule {
  readonly id = "R7";

  check(adventure: Adventure): readonly ValidationIssue[] {
    return adventure.scenes
      .filter((scene) => {
        const targets = scene.choices.map((choice) => choice.targetSceneId);
        return new Set(targets).size !== targets.length;
      })
      .map((scene) => ({ ruleId: this.id, sceneId: scene.id }));
  }
}
