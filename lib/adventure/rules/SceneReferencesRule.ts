import type { Adventure } from "@/lib/adventure/Adventure";
import type {
  ValidationIssue,
  ValidationRule,
} from "@/lib/adventure/ValidationRule";

/**
 * Scene identifiers are unique, and the start scene and every choice target exist.
 * Checked first: the other rules cannot walk through broken references.
 */
export class SceneReferencesRule implements ValidationRule {
  readonly id = "REFERENCES";

  check(adventure: Adventure): readonly ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    const sceneIds = new Set<string>();

    for (const scene of adventure.scenes) {
      if (sceneIds.has(scene.id)) {
        issues.push({ ruleId: this.id, sceneId: scene.id });
      }
      sceneIds.add(scene.id);
    }

    if (!sceneIds.has(adventure.startSceneId)) {
      issues.push({ ruleId: this.id });
    }

    for (const scene of adventure.scenes) {
      for (const choice of scene.choices) {
        if (!sceneIds.has(choice.targetSceneId)) {
          issues.push({
            ruleId: this.id,
            sceneId: scene.id,
            choiceId: choice.id,
          });
        }
      }
    }
    return issues;
  }
}
