import type { TextIssue } from "@/lib/adventure/text/TextIssue";
import type { RuleId } from "@/lib/adventure/ValidationRule";
import type { FileNameError } from "@/lib/export/ExportFileName";
import type { Messages } from "@/lib/i18n/Messages";

/** Message shown under a field whose text breaks a rule (R11, R12, R14). */
export function textIssueMessage(issue: TextIssue, messages: Messages): string {
  const texts = messages.textIssues;
  switch (issue.kind) {
    case "empty":
      return texts.empty;
    case "forbidden":
      return texts.forbidden(issue.sequence, issue.line, issue.column);
    case "tooLong":
      return texts.tooLong(issue.length, issue.maxLength);
    case "tooManyLines":
      return issue.maxLines === 1
        ? texts.oneLine
        : texts.tooManyLines(issue.maxLines);
  }
}

/** Problem of a scene for a rule, or the rule itself when no precise sentence exists. */
export function sceneProblem(ruleId: RuleId, messages: Messages): string {
  return (
    messages.rules.sceneProblems[ruleId] ?? messages.rules.descriptions[ruleId]
  );
}

/** Message shown under the file name field when the name is refused. */
export function fileNameErrorMessage(
  error: FileNameError,
  messages: Messages,
): string {
  switch (error.kind) {
    case "empty":
      return messages.export.emptyName;
    case "forbidden":
      return messages.export.forbiddenCharacters(error.characters);
  }
}
