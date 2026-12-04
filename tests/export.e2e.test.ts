import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Adventure } from "@/lib/adventure/Adventure";
import { createAdventureChecker } from "@/lib/adventure/createAdventureChecker";
import { createAdventureValidator } from "@/lib/adventure/createAdventureValidator";
import { AdventureExporter } from "@/lib/export/AdventureExporter";
import { AdventureGenerationService } from "@/lib/generation/AdventureGenerationService";
import { RefinementBaseParser } from "@/lib/generation/RefinementBaseParser";
import { IdeaValidator } from "@/lib/idea/IdeaValidator";
import {
  type InkCompilation,
  type InkCompiler,
  InkjsCompiler,
} from "@/lib/ink/InkCompiler";
import { InkWriter } from "@/lib/ink/InkWriter";
import { StoryExplorer } from "@/lib/ink/StoryExplorer";
import { FakeAdventureGenerator } from "@/tests/fakes/FakeAdventureGenerator";
import { SAMPLE_ADVENTURE, withScene } from "@/tests/fixtures/sample-adventure";

/**
 * End-to-end test of F8: idea → generation (fake LLM) → export → compilation
 * → exploration of every branch → rules. No API key and no network.
 */

const writer = new InkWriter();
const compiler = new InkjsCompiler();
const exporter = new AdventureExporter(
  createAdventureChecker(),
  writer,
  compiler,
);

/** Generates the sample adventure exactly as the server does, with the fake LLM. */
async function generateAdventure(): Promise<Adventure> {
  const ideaValidator = new IdeaValidator();
  const adventureValidator = createAdventureValidator();
  const service = new AdventureGenerationService(
    ideaValidator,
    new FakeAdventureGenerator(),
    adventureValidator,
    new RefinementBaseParser(ideaValidator, adventureValidator),
  );
  const result = await service.generate("A cat looks for a lost key.");
  if (!result.ok) {
    throw new Error(`generation failed: ${result.error}`);
  }
  return result.adventure;
}

/** Compiler that adds a divert to an unknown knot: the text no longer compiles. */
class BreakingCompiler implements InkCompiler {
  compile(source: string): Promise<InkCompilation> {
    return compiler.compile(`${source}-> unknown_knot\n`);
  }
}

describe("export end to end", () => {
  const network = vi.fn(() => Promise.reject(new Error("no network in tests")));

  beforeEach(() => {
    vi.stubEnv("OPENAI_API_KEY", "");
    vi.stubGlobal("fetch", network);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    network.mockClear();
  });

  it("exports a file that compiles, whose every branch ends on an ending", async () => {
    const adventure = await generateAdventure();

    // Same steps as the Export button
    const exported = await exporter.export(adventure, adventure.title);
    if (!exported.ok) {
      throw new Error(`export failed: ${JSON.stringify(exported)}`);
    }
    expect(exported.fileName).toBe("The Lost Key.ink");

    // The exported file compiles on its own
    const compilation = await compiler.compile(exported.content);
    if (!compilation.ok) {
      throw new Error(compilation.errors.join("\n"));
    }

    // Every choice from the start
    const exploration = new StoryExplorer().explore(compilation.story);
    expect(exploration.problems).toEqual([]);

    const knotOf = writer.knotNames(adventure.scenes);
    const endingKnots = adventure.scenes
      .filter((scene) => scene.isEnding)
      .map((scene) => knotOf.get(scene.id));
    expect(endingKnots).toHaveLength(2);
    expect(exploration.paths.length).toBeGreaterThan(0);
    for (const path of exploration.paths) {
      expect(path[0]).toBe(knotOf.get(adventure.startSceneId));
      expect(endingKnots).toContain(path.at(-1));
      expect(new Set(path).size).toBe(path.length);
    }

    // Every scene and every ending is reached, and the story has no other knot
    const sceneKnots = adventure.scenes.map((scene) => knotOf.get(scene.id));
    expect([...exploration.visitedKnots].sort()).toEqual(
      [...sceneKnots].sort(),
    );
    expect([...exploration.knots].sort()).toEqual([...sceneKnots].sort());

    // Rules R1 to R12
    const report = createAdventureChecker().check(adventure);
    expect(report.isValid).toBe(true);
    expect(report.rules.map((rule) => rule.ruleId)).toEqual(
      expect.arrayContaining(
        Array.from({ length: 12 }, (_, index) => `R${index + 1}`),
      ),
    );
    for (const rule of report.rules) {
      expect(["passed", "allowed"]).toContain(rule.status);
    }

    expect(network).not.toHaveBeenCalled();
  });

  it("refuses to export an adventure that breaks a rule", async () => {
    const broken = withScene("ending_2", (scene) => ({ ...scene, text: "  " }));

    const result = await exporter.export(broken, "The Lost Key");

    expect(result).toEqual({
      ok: false,
      reason: "rules",
      failedRuleIds: ["R11"],
    });
  });

  it("reports a file that does not compile", async () => {
    const breaking = new AdventureExporter(
      createAdventureChecker(),
      writer,
      new BreakingCompiler(),
    );

    const result = await breaking.export(SAMPLE_ADVENTURE, "The Lost Key");

    expect(result.ok).toBe(false);
    expect(result.ok === false && result.reason).toBe("compilation");
  });
});
