import type { Adventure } from "@/lib/adventure/Adventure";
import { adventureTextFields } from "@/lib/adventure/text/AdventureTextFields";
import type { TextRule } from "@/lib/adventure/text/TextRule";
import type {
  RuleId,
  ValidationIssue,
  ValidationRule,
} from "@/lib/adventure/ValidationRule";

/** Adventure rule made of a text rule applied to every text, each issue located on its scene or choice. */
export abstract class FieldTextsRule implements ValidationRule {
  abstract readonly id: RuleId;

  protected constructor(private readonly textRule: TextRule) {}

  check(adventure: Adventure): readonly ValidationIssue[] {
    return adventureTextFields(adventure)
      .filter(({ ref, text }) => this.textRule.check(text, ref.kind) !== null)
      .map(({ ref }): ValidationIssue => {
        switch (ref.kind) {
          case "adventureTitle":
            return { ruleId: this.id };
          case "sceneTitle":
          case "sceneText":
            return { ruleId: this.id, sceneId: ref.sceneId };
          case "choiceText":
            return {
              ruleId: this.id,
              sceneId: ref.sceneId,
              choiceId: ref.choiceId,
            };
        }
      });
  }
}
