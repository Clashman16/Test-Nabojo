import type { TextFieldKind } from "@/lib/adventure/text/TextField";
import type { TextIssue } from "@/lib/adventure/text/TextIssue";
import type { TextRule } from "@/lib/adventure/text/TextRule";

/** Forbidden anywhere, longest first so that "->" is reported rather than "-". */
const ANYWHERE = ["->", "<-", "<>", "//", "/*", "#", "{", "}", "\\"] as const;

/** Forbidden at the start of a line, after optional spaces. */
const LINE_START = ["-", "*", "+", "=", "~"] as const;

/** Forbidden in a choice text only. */
const IN_CHOICE = ["[", "]"] as const;

/**
 * R12: a text contains no character that has a meaning in Ink at its position
 * (functional specifications, section 3). Reports the first forbidden sequence.
 */
export class InkSafeTextRule implements TextRule {
  check(text: string, kind: TextFieldKind): TextIssue | null {
    const lines = text.split("\n");
    for (const [index, line] of lines.entries()) {
      const column = this.firstForbiddenColumn(line, kind);
      if (column !== null) {
        return {
          kind: "forbidden",
          sequence: column.sequence,
          line: index + 1,
          column: column.index + 1,
        };
      }
    }
    return null;
  }

  private firstForbiddenColumn(
    line: string,
    kind: TextFieldKind,
  ): { readonly sequence: string; readonly index: number } | null {
    const anywhere: readonly string[] =
      kind === "choiceText" ? [...ANYWHERE, ...IN_CHOICE] : ANYWHERE;
    const lineStart = line.length - line.trimStart().length;

    for (let index = 0; index < line.length; index++) {
      const sequence = anywhere.find((candidate) =>
        line.startsWith(candidate, index),
      );
      if (sequence !== undefined) {
        return { sequence, index };
      }
      if (
        index === lineStart &&
        (LINE_START as readonly string[]).includes(line[index])
      ) {
        return { sequence: line[index], index };
      }
    }
    return null;
  }
}
