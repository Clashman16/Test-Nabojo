import type { Adventure } from "@/lib/adventure/Adventure";
import { AdventureGraph } from "@/lib/adventure/AdventureGraph";
import type {
  ValidationIssue,
  ValidationRule,
} from "@/lib/adventure/ValidationRule";

/** R9: the start scene is not an ending, and every scene is reachable from it. */
export class ReachabilityRule implements ValidationRule {
  readonly id = "R9";

  check(adventure: Adventure): readonly ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    const startScene = adventure.scenes.find(
      (scene) => scene.id === adventure.startSceneId,
    );
    if (startScene?.isEnding) {
      issues.push({ ruleId: this.id, sceneId: startScene.id });
    }

    const reachable = new AdventureGraph(adventure).reachableFrom(
      adventure.startSceneId,
    );
    for (const scene of adventure.scenes) {
      if (!reachable.has(scene.id)) {
        issues.push({ ruleId: this.id, sceneId: scene.id });
      }
    }
    return issues;
  }
}
