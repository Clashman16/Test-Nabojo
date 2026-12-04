import { afterEach, describe, expect, it, vi } from "vitest";
import { createAdventureValidator } from "@/lib/adventure/createAdventureValidator";
import { AdventureGenerationService } from "@/lib/generation/AdventureGenerationService";
import { RefinementBaseParser } from "@/lib/generation/RefinementBaseParser";
import { IdeaValidator } from "@/lib/idea/IdeaValidator";
import {
  FakeAdventureGenerator,
  successfulOutcome,
} from "@/tests/fakes/FakeAdventureGenerator";
import { SAMPLE_ADVENTURE, withScene } from "@/tests/fixtures/sample-adventure";

const createService = (generator: FakeAdventureGenerator) => {
  const ideaValidator = new IdeaValidator();
  const adventureValidator = createAdventureValidator();
  return new AdventureGenerationService(
    ideaValidator,
    generator,
    adventureValidator,
    new RefinementBaseParser(ideaValidator, adventureValidator),
  );
};

describe("AdventureGenerationService", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns the generated adventure when it follows the rules", async () => {
    const service = createService(new FakeAdventureGenerator());

    const result = await service.generate("A cat looks for a key.");

    expect(result).toEqual({ ok: true, adventure: SAMPLE_ADVENTURE });
  });

  it("rejects an empty idea without calling the generator", async () => {
    const generator = new FakeAdventureGenerator();
    const service = createService(generator);

    const result = await service.generate("   \n");

    expect(result).toEqual({ ok: false, error: "INVALID_IDEA" });
    expect(generator.receivedIdeas).toEqual([]);
  });

  it("rejects a too long idea without calling the generator", async () => {
    const generator = new FakeAdventureGenerator();
    const service = createService(generator);

    const result = await service.generate("a".repeat(1001));

    expect(result).toEqual({ ok: false, error: "INVALID_IDEA" });
    expect(generator.receivedIdeas).toEqual([]);
  });

  it("sends the normalized idea to the generator", async () => {
    const generator = new FakeAdventureGenerator();
    const service = createService(generator);

    await service.generate("  A cat\nlooks for a key.  \n");

    expect(generator.receivedIdeas).toEqual(["A cat\nlooks for a key."]);
  });

  it("passes the generator error on", async () => {
    const service = createService(
      new FakeAdventureGenerator({ ok: false, error: "QUOTA_EXCEEDED" }),
    );

    const result = await service.generate("A cat looks for a key.");

    expect(result).toEqual({ ok: false, error: "QUOTA_EXCEEDED" });
  });

  it("rejects an adventure written in another language than the idea (R13)", async () => {
    const outcome = successfulOutcome(SAMPLE_ADVENTURE, "fr", "en");
    const service = createService(new FakeAdventureGenerator(outcome));

    const result = await service.generate("Un chat cherche une clé.");

    expect(result).toEqual({ ok: false, error: "INVALID_ADVENTURE" });
  });

  it("rejects an adventure breaking a rule", async () => {
    const outcome = successfulOutcome(
      withScene("ending_2", (scene) => ({
        ...scene,
        isEnding: false,
      })),
    );
    const service = createService(new FakeAdventureGenerator(outcome));

    const result = await service.generate("A cat looks for a key.");

    expect(result).toEqual({ ok: false, error: "INVALID_ADVENTURE" });
  });

  it("accepts an adventure containing Ink characters, flagged later (R12)", async () => {
    const adventure = withScene("scene_1", (scene) => ({
      ...scene,
      text: "A door -> somewhere",
    }));
    const service = createService(
      new FakeAdventureGenerator(successfulOutcome(adventure)),
    );

    const result = await service.generate("A cat looks for a key.");

    expect(result).toEqual({ ok: true, adventure });
  });

  it("sends no base for a new adventure", async () => {
    const generator = new FakeAdventureGenerator();
    const service = createService(generator);

    await service.generate("A cat looks for a key.");

    expect(generator.receivedRequests[0]?.base).toBeNull();
  });

  it("sends the checked base to the generator to refine the adventure", async () => {
    const generator = new FakeAdventureGenerator();
    const service = createService(generator);

    await service.generate("A black cat looks for a golden key.", {
      idea: "  A cat looks for a key.  ",
      adventure: SAMPLE_ADVENTURE,
    });

    expect(generator.receivedRequests).toEqual([
      {
        idea: "A black cat looks for a golden key.",
        base: { idea: "A cat looks for a key.", adventure: SAMPLE_ADVENTURE },
      },
    ]);
  });

  it("rejects an invalid base without calling the generator", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const generator = new FakeAdventureGenerator();
    const service = createService(generator);

    const result = await service.generate("A cat looks for a key.", {
      idea: "A cat looks for a key.",
      adventure: { title: "No scenes" },
    });

    expect(result).toEqual({ ok: false, error: "INVALID_IDEA" });
    expect(generator.receivedRequests).toEqual([]);
  });

  it("returns UNKNOWN_ERROR when the generator throws", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const service = createService(
      new FakeAdventureGenerator(new Error("unexpected")),
    );

    const result = await service.generate("A cat looks for a key.");

    expect(result).toEqual({ ok: false, error: "UNKNOWN_ERROR" });
  });
});
