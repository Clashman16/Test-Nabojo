import type { Adventure } from "@/lib/adventure/Adventure";
import { adventureTextFields } from "@/lib/adventure/text/AdventureTextFields";
import { InkSafeTextRule } from "@/lib/adventure/text/InkSafeTextRule";
import { NonEmptyTextRule } from "@/lib/adventure/text/NonEmptyTextRule";
import { textFieldKey } from "@/lib/adventure/text/TextField";
import type { TextIssue } from "@/lib/adventure/text/TextIssue";
import { TextLengthRule } from "@/lib/adventure/text/TextLengthRule";
import type { TextRule } from "@/lib/adventure/text/TextRule";

/** Problems of the texts of an adventure, by field key (see textFieldKey). */
export type TextIssues = ReadonlyMap<string, TextIssue>;

/** Applies the text rules to every field of an adventure and keeps the first problem of each. */
export class AdventureTextChecker {
  constructor(
    private readonly rules: readonly TextRule[] = [
      new NonEmptyTextRule(),
      new InkSafeTextRule(),
      new TextLengthRule(),
    ],
  ) {}

  check(adventure: Adventure): TextIssues {
    const issues = new Map<string, TextIssue>();
    for (const { ref, text } of adventureTextFields(adventure)) {
      for (const rule of this.rules) {
        const issue = rule.check(text, ref.kind);
        if (issue !== null) {
          issues.set(textFieldKey(ref), issue);
          break;
        }
      }
    }
    return issues;
  }
}
