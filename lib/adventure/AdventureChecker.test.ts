import { describe, expect, it } from "vitest";
import type { Adventure } from "@/lib/adventure/Adventure";
import type { RuleStatus } from "@/lib/adventure/AdventureReport";
import { createAdventureChecker } from "@/lib/adventure/createAdventureChecker";
import type { RuleId } from "@/lib/adventure/ValidationRule";
import { SAMPLE_ADVENTURE, withScene } from "@/tests/fixtures/sample-adventure";

const checker = createAdventureChecker();

const statusOf = (
  adventure: Adventure,
  ruleId: RuleId,
): RuleStatus | undefined =>
  checker.check(adventure).rules.find((rule) => rule.ruleId === ruleId)?.status;

describe("AdventureChecker", () => {
  it("reports the counts and every rule followed for the sample adventure", () => {
    const report = checker.check(SAMPLE_ADVENTURE);

    expect(report.sceneCount).toBe(5);
    expect(report.endingCount).toBe(2);
    expect(report.isValid).toBe(true);
    expect(report.failedRuleIds).toEqual([]);
    expect(report.issuesByScene.size).toBe(0);
    expect(report.rules.map(({ ruleId, status }) => [ruleId, status])).toEqual([
      ["REFERENCES", "passed"],
      ["R1", "passed"],
      ["R2", "passed"],
      ["R3", "passed"],
      ["R4", "passed"],
      ["R5", "allowed"],
      ["R6", "allowed"],
      ["R7", "passed"],
      ["R8", "passed"],
      ["R9", "passed"],
      ["R10", "passed"],
      ["R11", "passed"],
      ["R12", "passed"],
      ["R14", "passed"],
    ]);
  });

  it("fails R11 for an empty text, without flagging the card", () => {
    const adventure = withScene("scene_2", (scene) => ({
      ...scene,
      text: " ",
    }));
    const report = checker.check(adventure);

    expect(report.isValid).toBe(false);
    expect(report.failedRuleIds).toEqual(["R11"]);
    expect(report.issuesByScene.size).toBe(0);
  });

  it("fails R12 for a forbidden character, and passes again once removed", () => {
    const broken = withScene("scene_3", (scene) => ({
      ...scene,
      title: "The # Attic",
    }));
    expect(checker.check(broken).failedRuleIds).toEqual(["R12"]);
    expect(statusOf(SAMPLE_ADVENTURE, "R12")).toBe("passed");
  });

  it("flags the card of a scene that cannot be reached", () => {
    const adventure = withScene("scene_1", (scene) => ({
      ...scene,
      choices: [
        { ...scene.choices[0], targetSceneId: "ending_1" },
        scene.choices[1],
      ],
    }));
    const report = checker.check(adventure);

    expect(report.failedRuleIds).toEqual(["R9"]);
    expect(report.issuesByScene.get("scene_2")).toEqual(["R9"]);
  });

  it("skips the other rules when a choice leads to an unknown scene", () => {
    const adventure = withScene("scene_2", (scene) => ({
      ...scene,
      choices: [
        scene.choices[0],
        { id: "lost", text: "Get lost", targetSceneId: "nowhere" },
      ],
    }));
    const report = checker.check(adventure);

    expect(report.isValid).toBe(false);
    expect(report.failedRuleIds).toEqual(["REFERENCES"]);
    expect(report.issuesByScene.get("scene_2")).toEqual(["REFERENCES"]);
    expect(statusOf(adventure, "R1")).toBe("skipped");
    expect(statusOf(adventure, "R5")).toBe("allowed");
  });
});
