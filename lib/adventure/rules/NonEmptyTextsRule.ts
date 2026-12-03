import type { Adventure } from "@/lib/adventure/Adventure";
import type {
  ValidationIssue,
  ValidationRule,
} from "@/lib/adventure/ValidationRule";

const isBlank = (text: string): boolean => text.trim().length === 0;

/** R11: the adventure title, scene titles and texts, and choice texts are not empty. */
export class NonEmptyTextsRule implements ValidationRule {
  readonly id = "R11";

  check(adventure: Adventure): readonly ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    if (isBlank(adventure.title)) {
      issues.push({ ruleId: this.id });
    }
    for (const scene of adventure.scenes) {
      if (isBlank(scene.title) || isBlank(scene.text)) {
        issues.push({ ruleId: this.id, sceneId: scene.id });
      }
      for (const choice of scene.choices) {
        if (isBlank(choice.text)) {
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
