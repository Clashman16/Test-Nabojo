import type { TextFieldKind } from "@/lib/adventure/text/TextField";
import type { TextIssue } from "@/lib/adventure/text/TextIssue";
import { TEXT_LIMITS, type TextLimit } from "@/lib/adventure/text/textLimits";
import type { TextRule } from "@/lib/adventure/text/TextRule";

/** R14: a text fits its field, in characters and in lines. */
export class TextLengthRule implements TextRule {
  constructor(
    private readonly limits: Readonly<
      Record<TextFieldKind, TextLimit>
    > = TEXT_LIMITS,
  ) {}

  check(text: string, kind: TextFieldKind): TextIssue | null {
    const { maxLength, maxLines } = this.limits[kind];
    if (text.length > maxLength) {
      return { kind: "tooLong", length: text.length, maxLength };
    }
    if (text.split("\n").length > maxLines) {
      return { kind: "tooManyLines", maxLines };
    }
    return null;
  }
}
