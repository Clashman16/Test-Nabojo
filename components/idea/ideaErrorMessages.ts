import {
  MAX_IDEA_LENGTH,
  type IdeaValidationError,
} from "@/lib/idea/IdeaValidator";

/** Formats a number the French way, e.g. 1000 → "1 000". */
export const formatCount = (value: number): string =>
  value.toLocaleString("fr-FR");

/**
 * Message shown below the idea field for each validation error.
 * `null` means no message: an empty field only disables the Generate button.
 */
export const IDEA_ERROR_MESSAGES: Readonly<
  Record<IdeaValidationError, string | null>
> = {
  EMPTY: null,
  TOO_LONG: `Votre idée dépasse ${formatCount(MAX_IDEA_LENGTH)} caractères. Raccourcissez-la pour pouvoir générer l'aventure.`,
};
