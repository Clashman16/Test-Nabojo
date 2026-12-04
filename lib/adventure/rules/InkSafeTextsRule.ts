import type { Adventure } from "@/lib/adventure/Adventure";
import { adventureTextFields } from "@/lib/adventure/text/AdventureTextFields";
import { InkSafeTextRule } from "@/lib/adventure/text/InkSafeTextRule";
import type {
  ValidationIssue,
  ValidationRule,
} from "@/lib/adventure/ValidationRule";

/** R12: no text of the adventure contains a character that has a meaning in Ink. */
export class InkSafeTextsRule implements ValidationRule {
  readonly id = "R12";

  constructor(private readonly textRule = new InkSafeTextRule()) {}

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
