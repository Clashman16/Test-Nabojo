/** Maximum number of characters of an idea (functional specifications, F1). */
export const MAX_IDEA_LENGTH = 1000;

/** Reason why an idea cannot be used to generate an adventure. */
export type IdeaValidationError = "EMPTY" | "TOO_LONG";

/** Outcome of the validation of an idea, with its length in characters. */
export type IdeaValidationResult =
  | { readonly isValid: true; readonly length: number }
  | {
      readonly isValid: false;
      readonly length: number;
      readonly error: IdeaValidationError;
    };

/**
 * Checks that an idea is not empty and does not exceed the maximum length.
 * Used by the browser (Generate button) and, from F2, by the server.
 */
export class IdeaValidator {
  constructor(private readonly maxLength: number = MAX_IDEA_LENGTH) {}

  /** Removes leading and trailing whitespace: this is the text sent to generation. */
  normalize(idea: string): string {
    return idea.trim();
  }

  /**
   * Number of characters of the normalized idea, as the author perceives them.
   * Counts Unicode code points, so that an emoji counts as one character.
   */
  countCharacters(idea: string): number {
    return [...this.normalize(idea)].length;
  }

  /** Validates the normalized idea; an empty idea is reported before a too long one. */
  validate(idea: string): IdeaValidationResult {
    const length = this.countCharacters(idea);

    if (length === 0) {
      return { isValid: false, length, error: "EMPTY" };
    }
    if (length > this.maxLength) {
      return { isValid: false, length, error: "TOO_LONG" };
    }
    return { isValid: true, length };
  }
}
