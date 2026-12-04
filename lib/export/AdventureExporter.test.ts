import { describe, expect, it } from "vitest";
import { createAdventureChecker } from "@/lib/adventure/createAdventureChecker";
import { AdventureExporter } from "@/lib/export/AdventureExporter";
import {
  type InkCompilation,
  type InkCompiler,
  InkjsCompiler,
} from "@/lib/ink/InkCompiler";
import { InkWriter } from "@/lib/ink/InkWriter";
import { SAMPLE_ADVENTURE, withScene } from "@/tests/fixtures/sample-adventure";

/** Compiler that records its calls and fails, to test the compilation step. */
class FailingCompiler implements InkCompiler {
  calls = 0;
  async compile(): Promise<InkCompilation> {
    this.calls++;
    return { ok: false, errors: ["ERROR: line 3: unexpected token"] };
  }
}

const exporterWith = (compiler: InkCompiler) =>
  new AdventureExporter(createAdventureChecker(), new InkWriter(), compiler);

describe("AdventureExporter", () => {
  it("returns the file name and the compiled Ink text", async () => {
    const result = await exporterWith(new InkjsCompiler()).export(
      SAMPLE_ADVENTURE,
      "The Lost Key",
    );

    expect(result).toEqual({
      ok: true,
      fileName: "The Lost Key.ink",
      content: new InkWriter().write(SAMPLE_ADVENTURE),
    });
  });

  it("refuses a file name with a forbidden character, before anything else", async () => {
    const compiler = new FailingCompiler();
    const result = await exporterWith(compiler).export(SAMPLE_ADVENTURE, "a:b");

    expect(result).toEqual({
      ok: false,
      reason: "fileName",
      error: { kind: "forbidden", characters: [":"] },
    });
    expect(compiler.calls).toBe(0);
  });

  it("refuses an adventure that breaks a rule, without compiling it", async () => {
    const compiler = new FailingCompiler();
    const adventure = withScene("scene_2", (scene) => ({ ...scene, text: "" }));
    const result = await exporterWith(compiler).export(adventure, "story");

    expect(result).toEqual({
      ok: false,
      reason: "rules",
      failedRuleIds: ["R11"],
    });
    expect(compiler.calls).toBe(0);
  });

  it("returns the compilation errors and no file", async () => {
    const result = await exporterWith(new FailingCompiler()).export(
      SAMPLE_ADVENTURE,
      "story",
    );

    expect(result).toEqual({
      ok: false,
      reason: "compilation",
      errors: ["ERROR: line 3: unexpected token"],
    });
  });
});
