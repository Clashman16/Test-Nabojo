/** Characters refused in a file name by Windows, macOS or Linux. */
export const FORBIDDEN_FILE_NAME_CHARACTERS = [
  "\\",
  "/",
  ":",
  "*",
  "?",
  '"',
  "<",
  ">",
  "|",
] as const;

export const INK_EXTENSION = ".ink";

/** Name used when the adventure title gives nothing usable. */
const FALLBACK_NAME = "aventure";

export type FileNameError =
  | { readonly kind: "empty" }
  | { readonly kind: "forbidden"; readonly characters: readonly string[] };

export type FileNameResult =
  | { readonly ok: true; readonly fileName: string }
  | { readonly ok: false; readonly error: FileNameError };

const isForbidden = (character: string): boolean =>
  (FORBIDDEN_FILE_NAME_CHARACTERS as readonly string[]).includes(character);

/** Rules of the name of the exported file (F7). */
export class ExportFileName {
  /** Name proposed by default: the adventure title on one line, without forbidden characters. */
  defaultFor(title: string): string {
    const name = [...title]
      .filter((character) => !isForbidden(character))
      .join("")
      .replace(/\s+/g, " ")
      .trim();
    return name.length > 0 ? name : FALLBACK_NAME;
  }

  /** Checks the name typed by the author and adds the .ink extension if it is missing. */
  resolve(name: string): FileNameResult {
    const trimmed = name.trim();
    if (trimmed.length === 0) {
      return { ok: false, error: { kind: "empty" } };
    }
    const forbidden = [...new Set([...trimmed].filter(isForbidden))];
    if (forbidden.length > 0) {
      return { ok: false, error: { kind: "forbidden", characters: forbidden } };
    }
    const hasExtension = trimmed.toLowerCase().endsWith(INK_EXTENSION);
    return {
      ok: true,
      fileName: hasExtension ? trimmed : `${trimmed}${INK_EXTENSION}`,
    };
  }
}
