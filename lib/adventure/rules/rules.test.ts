import { describe, expect, it } from "vitest";
import type { Adventure, Scene } from "@/lib/adventure/Adventure";
import type { ValidationRule } from "@/lib/adventure/ValidationRule";
import { BothEndingsSceneRule } from "@/lib/adventure/rules/BothEndingsSceneRule";
import { ChoiceCountRule } from "@/lib/adventure/rules/ChoiceCountRule";
import { DistinctTargetsRule } from "@/lib/adventure/rules/DistinctTargetsRule";
import { EndingChoicesRule } from "@/lib/adventure/rules/EndingChoicesRule";
import { EndingCountRule } from "@/lib/adventure/rules/EndingCountRule";
import { NoCycleRule } from "@/lib/adventure/rules/NoCycleRule";
import { InkSafeTextsRule } from "@/lib/adventure/rules/InkSafeTextsRule";
import { NonEmptyTextsRule } from "@/lib/adventure/rules/NonEmptyTextsRule";
import { ReachabilityRule } from "@/lib/adventure/rules/ReachabilityRule";
import { SceneCountRule } from "@/lib/adventure/rules/SceneCountRule";
import { SceneReferencesRule } from "@/lib/adventure/rules/SceneReferencesRule";
import { TextLengthsRule } from "@/lib/adventure/rules/TextLengthsRule";
import { SAMPLE_ADVENTURE, withScene } from "@/tests/fixtures/sample-adventure";

const extraScene = (id: string): Scene => ({
  id,
  title: `Scene ${id}`,
  text: "Some text.",
  isEnding: false,
  choices: [
    { id: `${id}-choice-1`, text: "Left", targetSceneId: "ending_1" },
    { id: `${id}-choice-2`, text: "Right", targetSceneId: "scene_3" },
  ],
});

const withExtraScenes = (count: number): Adventure => ({
  ...SAMPLE_ADVENTURE,
  scenes: [
    ...SAMPLE_ADVENTURE.scenes,
    ...Array.from({ length: count }, (_, index) =>
      extraScene(`extra_${index}`),
    ),
  ],
});

const ALL_RULES: readonly ValidationRule[] = [
  new SceneReferencesRule(),
  new SceneCountRule(),
  new EndingCountRule(),
  new ChoiceCountRule(),
  new BothEndingsSceneRule(),
  new DistinctTargetsRule(),
  new NoCycleRule(),
  new ReachabilityRule(),
  new EndingChoicesRule(),
  new NonEmptyTextsRule(),
  new InkSafeTextsRule(),
  new TextLengthsRule(),
];

describe("adventure rules", () => {
  it.each(ALL_RULES.map((rule) => [rule.id, rule] as const))(
    "%s accepts the sample adventure",
    (_id, rule) => {
      expect(rule.check(SAMPLE_ADVENTURE)).toEqual([]);
    },
  );

  describe("SceneReferencesRule", () => {
    const rule = new SceneReferencesRule();

    it("reports a choice targeting an unknown scene", () => {
      const adventure = withScene("scene_2", (scene) => ({
        ...scene,
        choices: [
          scene.choices[0],
          { id: "lost", text: "Get lost", targetSceneId: "nowhere" },
        ],
      }));

      expect(rule.check(adventure)).toEqual([
        { ruleId: "REFERENCES", sceneId: "scene_2", choiceId: "lost" },
      ]);
    });

    it("reports an unknown start scene", () => {
      const adventure = { ...SAMPLE_ADVENTURE, startSceneId: "nowhere" };

      expect(rule.check(adventure)).toEqual([{ ruleId: "REFERENCES" }]);
    });

    it("reports a duplicated scene identifier", () => {
      const adventure = {
        ...SAMPLE_ADVENTURE,
        scenes: [...SAMPLE_ADVENTURE.scenes, SAMPLE_ADVENTURE.scenes[4]],
      };

      expect(rule.check(adventure)).toEqual([
        { ruleId: "REFERENCES", sceneId: "ending_2" },
      ]);
    });
  });

  describe("SceneCountRule (R1)", () => {
    const rule = new SceneCountRule();

    it("accepts 6 scenes", () => {
      expect(rule.check(withExtraScenes(1))).toEqual([]);
    });

    it("rejects 7 scenes", () => {
      expect(rule.check(withExtraScenes(2))).toEqual([{ ruleId: "R1" }]);
    });

    it("rejects 3 scenes", () => {
      const adventure = {
        ...SAMPLE_ADVENTURE,
        scenes: SAMPLE_ADVENTURE.scenes.slice(2),
      };

      expect(rule.check(adventure)).toEqual([{ ruleId: "R1" }]);
    });
  });

  describe("EndingCountRule (R2)", () => {
    const rule = new EndingCountRule();

    it("rejects a single ending", () => {
      const adventure = withScene("ending_2", (scene) => ({
        ...scene,
        isEnding: false,
      }));

      expect(rule.check(adventure)).toEqual([{ ruleId: "R2" }]);
    });

    it("rejects 3 endings", () => {
      const adventure = withScene("scene_3", (scene) => ({
        ...scene,
        isEnding: true,
      }));

      expect(rule.check(adventure)).toEqual([{ ruleId: "R2" }]);
    });
  });

  describe("ChoiceCountRule (R3)", () => {
    const rule = new ChoiceCountRule();

    it("rejects a scene with a single choice", () => {
      const adventure = withScene("scene_2", (scene) => ({
        ...scene,
        choices: scene.choices.slice(0, 1),
      }));

      expect(rule.check(adventure)).toEqual([
        { ruleId: "R3", sceneId: "scene_2" },
      ]);
    });

    it("rejects a scene with 4 choices", () => {
      const adventure = withScene("scene_1", (scene) => ({
        ...scene,
        choices: [
          ...scene.choices,
          { id: "c3", text: "Third", targetSceneId: "ending_1" },
          { id: "c4", text: "Fourth", targetSceneId: "ending_2" },
        ],
      }));

      expect(rule.check(adventure)).toEqual([
        { ruleId: "R3", sceneId: "scene_1" },
      ]);
    });

    it("accepts 3 choices", () => {
      const adventure = withScene("scene_1", (scene) => ({
        ...scene,
        choices: [
          ...scene.choices,
          { id: "c3", text: "Third", targetSceneId: "ending_1" },
        ],
      }));

      expect(rule.check(adventure)).toEqual([]);
    });
  });

  describe("BothEndingsSceneRule (R4)", () => {
    const rule = new BothEndingsSceneRule();

    it("rejects a third choice in a scene leading to both endings", () => {
      const adventure = withScene("scene_2", (scene) => ({
        ...scene,
        choices: [
          ...scene.choices,
          { id: "c3", text: "Dig", targetSceneId: "ending_2" },
        ],
      }));

      expect(rule.check(adventure)).toEqual([
        { ruleId: "R4", sceneId: "scene_2" },
      ]);
    });

    it("accepts a single ending with 2 other choices (R5)", () => {
      const adventure = withScene("scene_1", (scene) => ({
        ...scene,
        choices: [
          ...scene.choices,
          { id: "c3", text: "Give up", targetSceneId: "ending_1" },
        ],
      }));

      expect(rule.check(adventure)).toEqual([]);
    });
  });

  describe("DistinctTargetsRule (R7)", () => {
    it("rejects two choices leading to the same scene", () => {
      const adventure = withScene("scene_1", (scene) => ({
        ...scene,
        choices: scene.choices.map((choice) => ({
          ...choice,
          targetSceneId: "scene_2",
        })),
      }));

      expect(new DistinctTargetsRule().check(adventure)).toEqual([
        { ruleId: "R7", sceneId: "scene_1" },
      ]);
    });
  });

  describe("NoCycleRule (R8)", () => {
    it("rejects a loop", () => {
      const adventure = withScene("scene_3", (scene) => ({
        ...scene,
        choices: [
          scene.choices[0],
          { id: "back", text: "Go back", targetSceneId: "scene_2" },
        ],
      }));

      expect(new NoCycleRule().check(adventure)).toEqual([{ ruleId: "R8" }]);
    });
  });

  describe("ReachabilityRule (R9)", () => {
    const rule = new ReachabilityRule();

    it("reports a scene that cannot be reached from the start", () => {
      const adventure = withScene("scene_1", (scene) => ({
        ...scene,
        choices: [
          scene.choices[1],
          { id: "c2", text: "Leave", targetSceneId: "ending_1" },
        ],
      }));

      expect(rule.check(adventure)).toEqual([
        { ruleId: "R9", sceneId: "scene_2" },
      ]);
    });

    it("rejects an ending as start scene", () => {
      const adventure = { ...SAMPLE_ADVENTURE, startSceneId: "ending_1" };

      expect(rule.check(adventure)).toContainEqual({
        ruleId: "R9",
        sceneId: "ending_1",
      });
    });
  });

  describe("EndingChoicesRule (R10)", () => {
    it("rejects an ending with a choice", () => {
      const adventure = withScene("ending_1", (scene) => ({
        ...scene,
        choices: [{ id: "c1", text: "Again", targetSceneId: "ending_2" }],
      }));

      expect(new EndingChoicesRule().check(adventure)).toEqual([
        { ruleId: "R10", sceneId: "ending_1" },
      ]);
    });
  });

  describe("NonEmptyTextsRule (R11)", () => {
    const rule = new NonEmptyTextsRule();

    it("rejects a blank adventure title", () => {
      const adventure = { ...SAMPLE_ADVENTURE, title: "   " };

      expect(rule.check(adventure)).toEqual([{ ruleId: "R11" }]);
    });

    it("rejects an empty scene text", () => {
      const adventure = withScene("scene_2", (scene) => ({
        ...scene,
        text: "",
      }));

      expect(rule.check(adventure)).toEqual([
        { ruleId: "R11", sceneId: "scene_2" },
      ]);
    });

    it("rejects an empty choice text", () => {
      const adventure = withScene("scene_3", (scene) => ({
        ...scene,
        choices: [{ ...scene.choices[0], text: "\n" }, scene.choices[1]],
      }));

      expect(rule.check(adventure)).toEqual([
        { ruleId: "R11", sceneId: "scene_3", choiceId: "scene_3-choice-1" },
      ]);
    });
  });

  describe("InkSafeTextsRule", () => {
    const rule = new InkSafeTextsRule();

    it("reports a forbidden character in the adventure title", () => {
      expect(rule.check({ ...SAMPLE_ADVENTURE, title: "{Key}" })).toEqual([
        { ruleId: "R12" },
      ]);
    });

    it("reports a forbidden character in a scene text, on its scene", () => {
      const adventure = withScene("scene_2", (scene) => ({
        ...scene,
        text: "Dark\n* hall",
      }));
      expect(rule.check(adventure)).toEqual([
        { ruleId: "R12", sceneId: "scene_2" },
      ]);
    });

    it("reports a bracket in a choice text, on its choice", () => {
      const adventure = withScene("scene_3", (scene) => ({
        ...scene,
        choices: [{ ...scene.choices[0], text: "[Leave]" }, scene.choices[1]],
      }));
      expect(rule.check(adventure)).toEqual([
        { ruleId: "R12", sceneId: "scene_3", choiceId: "scene_3-choice-1" },
      ]);
    });
  });

  describe("TextLengthsRule (R14)", () => {
    const rule = new TextLengthsRule();

    it("reports a too long adventure title", () => {
      expect(
        rule.check({ ...SAMPLE_ADVENTURE, title: "a".repeat(51) }),
      ).toEqual([{ ruleId: "R14" }]);
    });

    it("reports a scene title on two lines, on its scene", () => {
      const adventure = withScene("scene_2", (scene) => ({
        ...scene,
        title: "Dark\nhall",
      }));
      expect(rule.check(adventure)).toEqual([
        { ruleId: "R14", sceneId: "scene_2" },
      ]);
    });

    it("reports a too long choice text, on its choice", () => {
      const adventure = withScene("scene_3", (scene) => ({
        ...scene,
        choices: [
          { ...scene.choices[0], text: "a".repeat(46) },
          scene.choices[1],
        ],
      }));
      expect(rule.check(adventure)).toEqual([
        { ruleId: "R14", sceneId: "scene_3", choiceId: "scene_3-choice-1" },
      ]);
    });
  });
});
