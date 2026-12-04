import type { TextIssue } from "@/lib/adventure/text/TextIssue";

/** Message shown under a field whose text breaks a rule (R11, R12). */
export function textIssueMessage(issue: TextIssue): string {
  switch (issue.kind) {
    case "empty":
      return "Ce texte est vide.";
    case "forbidden":
      return `Caractère interdit « ${issue.sequence} » (ligne ${issue.line}, colonne ${issue.column}).`;
    case "tooLong":
      return `Texte trop long : ${issue.length} / ${issue.maxLength} caractères.`;
    case "tooManyLines":
      return issue.maxLines === 1
        ? "Ce texte doit tenir sur une seule ligne."
        : `Ce texte ne doit pas dépasser ${issue.maxLines} lignes.`;
  }
}
