import { FieldTextsRule } from "@/lib/adventure/rules/FieldTextsRule";
import { InkSafeTextRule } from "@/lib/adventure/text/InkSafeTextRule";

/** R12: no text of the adventure contains a character that has a meaning in Ink. */
export class InkSafeTextsRule extends FieldTextsRule {
  readonly id = "R12";

  constructor(textRule = new InkSafeTextRule()) {
    super(textRule);
  }
}
