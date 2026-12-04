/** Problem of a single text: empty, or containing a forbidden Ink sequence at a position. */
export type TextIssue =
  | { readonly kind: "empty" }
  | {
      readonly kind: "forbidden";
      readonly sequence: string;
      /** Line of the sequence, counted from 1. */
      readonly line: number;
      /** Column of its first character on that line, counted from 1. */
      readonly column: number;
    };
