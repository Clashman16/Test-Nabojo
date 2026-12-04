import type { TextFieldKind } from "@/lib/adventure/text/TextField";
import type { TextIssue } from "@/lib/adventure/text/TextIssue";

/** A rule on a single text. Adding a text rule means adding a class (open/closed principle). */
export interface TextRule {
  /** Returns the problem of the text, or null if the text follows the rule. */
  check(text: string, kind: TextFieldKind): TextIssue | null;
}
