/** Problem of a single text. */
export type TextIssue =
  /** R11: the text is empty. */
  | { readonly kind: "empty" }
  /** R12: the text contains a forbidden Ink sequence at a position. */
  | {
      readonly kind: "forbidden";
      readonly sequence: string;
      /** Line of the sequence, counted from 1. */
      readonly line: number;
      /** Column of its first character on that line, counted from 1. */
      readonly column: number;
    }
  /** R14: the text has more characters than allowed. */
  | {
      readonly kind: "tooLong";
      readonly length: number;
      readonly maxLength: number;
    }
  /** R14: the text has more lines than allowed. */
  | { readonly kind: "tooManyLines"; readonly maxLines: number };
