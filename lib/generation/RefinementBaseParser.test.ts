import { describe, expect, it } from "vitest";
import { createAdventureValidator } from "@/lib/adventure/createAdventureValidator";
import { RefinementBaseParser } from "@/lib/generation/RefinementBaseParser";
import { IdeaValidator } from "@/lib/idea/IdeaValidator";
import { SAMPLE_ADVENTURE, withScene } from "@/tests/fixtures/sample-adventure";

const createParser = (maxAdventureJsonLength?: number) =>
  new RefinementBaseParser(
    new IdeaValidator(),
    createAdventureValidator(),
    maxAdventureJsonLength,
  );

const IDEA = "A cat looks for a key.";

describe("RefinementBaseParser", () => {
  it("returns no base when none is sent (new adventure)", () => {
    expect(createParser().parse(undefined)).toEqual({ ok: true, base: null });
    expect(createParser().parse(null)).toEqual({ ok: true, base: null });
  });

  it("accepts a valid base and normalizes its idea", () => {
    const result = createParser().parse({
      idea: `  ${IDEA}\n`,
      adventure: SAMPLE_ADVENTURE,
    });

    expect(result).toEqual({
      ok: true,
      base: { idea: IDEA, adventure: SAMPLE_ADVENTURE },
    });
  });

  it("removes unknown fields from the adventure", () => {
    const result = createParser().parse({
      idea: IDEA,
      adventure: { ...SAMPLE_ADVENTURE, injected: "ignored" },
    });

    expect(result).toEqual({
      ok: true,
      base: { idea: IDEA, adventure: SAMPLE_ADVENTURE },
    });
  });

  it("refuses a value that is not a base", () => {
    expect(createParser().parse("a text")).toEqual({ ok: false });
    expect(createParser().parse({ idea: IDEA })).toEqual({ ok: false });
  });

  it("refuses an empty previous idea", () => {
    const result = createParser().parse({
      idea: "  ",
      adventure: SAMPLE_ADVENTURE,
    });

    expect(result).toEqual({ ok: false });
  });

  it("refuses an adventure with the wrong shape", () => {
    const result = createParser().parse({
      idea: IDEA,
      adventure: { title: "No scenes" },
    });

    expect(result).toEqual({ ok: false });
  });

  it("refuses an adventure breaking a rule", () => {
    const result = createParser().parse({
      idea: IDEA,
      adventure: withScene("ending_2", (scene) => ({
        ...scene,
        isEnding: false,
      })),
    });

    expect(result).toEqual({ ok: false });
  });

  it("refuses an adventure too long once written as JSON", () => {
    const result = createParser(100).parse({
      idea: IDEA,
      adventure: SAMPLE_ADVENTURE,
    });

    expect(result).toEqual({ ok: false });
  });
});
