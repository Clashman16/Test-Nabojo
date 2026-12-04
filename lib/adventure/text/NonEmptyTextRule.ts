import type { TextIssue } from "@/lib/adventure/text/TextIssue";
import type { TextRule } from "@/lib/adventure/text/TextRule";

/** R11: a text is not empty, nor made only of spaces and line breaks. */
export class NonEmptyTextRule implements TextRule {
  check(text: string): TextIssue | null {
    return text.trim().length === 0 ? { kind: "empty" } : null;
  }
}
