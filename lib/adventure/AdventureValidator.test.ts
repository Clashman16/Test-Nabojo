import { describe, expect, it } from "vitest";
import { createAdventureValidator } from "@/lib/adventure/createAdventureValidator";
import { SAMPLE_ADVENTURE, withScene } from "@/tests/fixtures/sample-adventure";

describe("AdventureValidator", () => {
  const validator = createAdventureValidator();

  it("finds no issue in the sample adventure", () => {
    expect(validator.validate(SAMPLE_ADVENTURE)).toEqual([]);
  });

  it("gathers the issues of several rules", () => {
    const adventure = withScene("ending_1", (scene) => ({
      ...scene,
      text: "",
      choices: [{ id: "c1", text: "Again", targetSceneId: "ending_2" }],
    }));

    const ruleIds = validator.validate(adventure).map((issue) => issue.ruleId);

    expect(ruleIds).toEqual(["R10", "R11"]);
  });

  it("stops after a reference to an unknown scene", () => {
    const adventure = withScene("scene_1", (scene) => ({
      ...scene,
      text: "",
      choices: [{ id: "c1", text: "Go", targetSceneId: "nowhere" }],
    }));

    const ruleIds = validator.validate(adventure).map((issue) => issue.ruleId);

    expect(ruleIds).toEqual(["REFERENCES"]);
  });

  it("accepts Ink special characters, checked from F4/F5 (R12)", () => {
    const adventure = withScene("scene_2", (scene) => ({
      ...scene,
      text: "A {strange} door -> somewhere",
    }));

    expect(validator.validate(adventure)).toEqual([]);
  });
});
