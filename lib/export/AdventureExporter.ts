import type { Adventure } from "@/lib/adventure/Adventure";
import type { AdventureChecker } from "@/lib/adventure/AdventureChecker";
import type { RuleId } from "@/lib/adventure/ValidationRule";
import {
  ExportFileName,
  type FileNameError,
} from "@/lib/export/ExportFileName";
import type { InkCompiler } from "@/lib/ink/InkCompiler";
import type { InkWriter } from "@/lib/ink/InkWriter";

export type ExportResult =
  | { readonly ok: true; readonly fileName: string; readonly content: string }
  | {
      readonly ok: false;
      readonly reason: "fileName";
      readonly error: FileNameError;
    }
  | {
      readonly ok: false;
      readonly reason: "rules";
      readonly failedRuleIds: readonly RuleId[];
    }
  | {
      readonly ok: false;
      readonly reason: "compilation";
      readonly errors: readonly string[];
    };

/**
 * Prepares the .ink file of an adventure (F7): checks the file name, then the rules,
 * writes the Ink text and compiles it. Nothing is produced if a step fails.
 */
export class AdventureExporter {
  constructor(
    private readonly checker: AdventureChecker,
    private readonly writer: InkWriter,
    private readonly compiler: InkCompiler,
    private readonly fileNames = new ExportFileName(),
  ) {}

  async export(adventure: Adventure, name: string): Promise<ExportResult> {
    const fileName = this.fileNames.resolve(name);
    if (!fileName.ok) {
      return { ok: false, reason: "fileName", error: fileName.error };
    }

    const report = this.checker.check(adventure);
    if (!report.isValid) {
      return {
        ok: false,
        reason: "rules",
        failedRuleIds: report.failedRuleIds,
      };
    }

    const content = this.writer.write(adventure);
    const compilation = await this.compiler.compile(content);
    if (!compilation.ok) {
      return { ok: false, reason: "compilation", errors: compilation.errors };
    }
    return { ok: true, fileName: fileName.fileName, content };
  }
}
