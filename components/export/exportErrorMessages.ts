import type { FileNameError } from "@/lib/export/ExportFileName";

/** Message shown under the file name field when the name is refused. */
export function fileNameErrorMessage(error: FileNameError): string {
  switch (error.kind) {
    case "empty":
      return "Saisissez un nom de fichier.";
    case "forbidden":
      return `Caractères interdits dans un nom de fichier : ${error.characters.map((character) => `« ${character} »`).join(" ")}`;
  }
}

/** Introduction of the list of errors when the file could not be created. */
export const EXPORT_FAILED_MESSAGE = "Le fichier n'a pas été créé :";

/** Shown under the Export button while a rule is broken. */
export const EXPORT_BLOCKED_MESSAGE =
  "Corrigez les erreurs signalées pour exporter.";
