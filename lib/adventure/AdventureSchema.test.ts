import { describe, expect, it } from "vitest";
import { AdventureSchema } from "@/lib/adventure/AdventureSchema";
import { SAMPLE_ADVENTURE } from "@/tests/fixtures/sample-adventure";

describe("AdventureSchema", () => {
  it("accepts the sample adventure", () => {
    const result = AdventureSchema.safeParse(SAMPLE_ADVENTURE);

    expect(result.success).toBe(true);
  });

  it("rejects an adventure without a start scene", () => {
    const withoutStart = { ...SAMPLE_ADVENTURE, startSceneId: undefined };

    const result = AdventureSchema.safeParse(withoutStart);

    expect(result.success).toBe(false);
  });

  it("rejects a choice without a target scene", () => {
    const adventure = {
      ...SAMPLE_ADVENTURE,
      scenes: [
        {
          ...SAMPLE_ADVENTURE.scenes[0],
          choices: [{ id: "c1", text: "Go" }],
        },
      ],
    };

    const result = AdventureSchema.safeParse(adventure);

    expect(result.success).toBe(false);
  });
});
