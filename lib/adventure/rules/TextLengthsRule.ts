import { FieldTextsRule } from "@/lib/adventure/rules/FieldTextsRule";
import { TextLengthRule } from "@/lib/adventure/text/TextLengthRule";

/** R14: every text of the adventure fits its field, in characters and in lines. */
export class TextLengthsRule extends FieldTextsRule {
  readonly id = "R14";

  constructor(textRule = new TextLengthRule()) {
    super(textRule);
  }
}
