import { describe, expect, it } from "vitest";
import { AdventureGraph } from "@/lib/adventure/AdventureGraph";
import { SAMPLE_ADVENTURE, withScene } from "@/tests/fixtures/sample-adventure";

describe("AdventureGraph", () => {
  describe("reachableFrom", () => {
    it("reaches every scene of the sample adventure from the start", () => {
      const graph = new AdventureGraph(SAMPLE_ADVENTURE);

      const reachable = graph.reachableFrom("scene_1");

      expect([...reachable].sort()).toEqual([
        "ending_1",
        "ending_2",
        "scene_1",
        "scene_2",
        "scene_3",
      ]);
    });

    it("only reaches the scenes after a given scene", () => {
      const graph = new AdventureGraph(SAMPLE_ADVENTURE);

      const reachable = graph.reachableFrom("scene_3");

      expect([...reachable].sort()).toEqual([
        "ending_1",
        "ending_2",
        "scene_3",
      ]);
    });

    it("ignores choices targeting unknown scenes", () => {
      const adventure = withScene("scene_3", (scene) => ({
        ...scene,
        choices: [
          { id: "c1", text: "Nowhere", targetSceneId: "unknown" },
          ...scene.choices,
        ],
      }));

      const reachable = new AdventureGraph(adventure).reachableFrom("scene_3");

      expect(reachable.has("unknown")).toBe(false);
    });
  });

  describe("hasCycle", () => {
    it("finds no loop in the sample adventure", () => {
      expect(new AdventureGraph(SAMPLE_ADVENTURE).hasCycle()).toBe(false);
    });

    it("detects a choice leading back to an earlier scene", () => {
      const adventure = withScene("scene_3", (scene) => ({
        ...scene,
        choices: [
          ...scene.choices,
          { id: "back", text: "Go back", targetSceneId: "scene_1" },
        ],
      }));

      expect(new AdventureGraph(adventure).hasCycle()).toBe(true);
    });

    it("detects a scene leading to itself", () => {
      const adventure = withScene("scene_2", (scene) => ({
        ...scene,
        choices: [
          ...scene.choices,
          { id: "self", text: "Wait", targetSceneId: "scene_2" },
        ],
      }));

      expect(new AdventureGraph(adventure).hasCycle()).toBe(true);
    });
  });
});
