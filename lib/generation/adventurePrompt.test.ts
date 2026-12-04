import { describe, expect, it } from "vitest";
import type { TextFieldKind } from "@/lib/adventure/text/TextField";
import { TEXT_LIMITS } from "@/lib/adventure/text/textLimits";
import {
  ADVENTURE_INSTRUCTIONS,
  buildAdventureInput,
  PROMPT_LIMITS,
} from "@/lib/generation/adventurePrompt";

describe("ADVENTURE_INSTRUCTIONS", () => {
  it("states every length limit, below the real one", () => {
    for (const [kind, limit] of Object.entries(PROMPT_LIMITS)) {
      expect(ADVENTURE_INSTRUCTIONS).toContain(`at most ${limit} characters`);
      expect(limit).toBeLessThan(TEXT_LIMITS[kind as TextFieldKind].maxLength);
    }
  });
});
import { SAMPLE_ADVENTURE } from "@/tests/fixtures/sample-adventure";

describe("buildAdventureInput", () => {
  it("sends the idea alone for a new adventure", () => {
    expect(buildAdventureInput({ idea: "A cat.", base: null })).toBe("A cat.");
  });

  it("sends the previous idea, the current adventure and the new idea, in this order", () => {
    const input = buildAdventureInput({
      idea: "A black cat.",
      base: { idea: "A cat.", adventure: SAMPLE_ADVENTURE },
    });

    const previous = input.indexOf("<previous_idea>\nA cat.\n</previous_idea>");
    const adventure = input.indexOf("<current_adventure>");
    const next = input.indexOf("<new_idea>\nA black cat.\n</new_idea>");
    expect(previous).toBe(0);
    expect(adventure).toBeGreaterThan(previous);
    expect(next).toBeGreaterThan(adventure);
  });

  it("sends the current adventure without choice identifiers", () => {
    const input = buildAdventureInput({
      idea: "A black cat.",
      base: { idea: "A cat.", adventure: SAMPLE_ADVENTURE },
    });
    const json = input.slice(
      input.indexOf("<current_adventure>") + "<current_adventure>".length,
      input.indexOf("</current_adventure>"),
    );
    const sent = JSON.parse(json);

    expect(sent.title).toBe(SAMPLE_ADVENTURE.title);
    expect(sent.scenes).toHaveLength(SAMPLE_ADVENTURE.scenes.length);
    expect(sent.scenes[0].choices[0]).toEqual({
      text: SAMPLE_ADVENTURE.scenes[0]?.choices[0]?.text,
      targetSceneId: SAMPLE_ADVENTURE.scenes[0]?.choices[0]?.targetSceneId,
    });
  });
});
