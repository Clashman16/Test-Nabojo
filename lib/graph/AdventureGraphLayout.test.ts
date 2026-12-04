import { describe, expect, it } from "vitest";
import { AdventureGraphLayout } from "@/lib/graph/AdventureGraphLayout";
import type { SceneBox } from "@/lib/graph/GraphLayout";
import { SAMPLE_ADVENTURE } from "@/tests/fixtures/sample-adventure";

const layout = new AdventureGraphLayout().layout(SAMPLE_ADVENTURE);

function boxOf(sceneId: string): SceneBox {
  const box = layout.scenes.find((scene) => scene.sceneId === sceneId);
  if (box === undefined) {
    throw new Error(`No card for ${sceneId}`);
  }
  return box;
}

function overlaps(first: SceneBox, second: SceneBox): boolean {
  return (
    first.position.x < second.position.x + second.size.width &&
    second.position.x < first.position.x + first.size.width &&
    first.position.y < second.position.y + second.size.height &&
    second.position.y < first.position.y + first.size.height
  );
}

describe("AdventureGraphLayout", () => {
  it("creates one card per scene", () => {
    expect(layout.scenes.map((scene) => scene.sceneId)).toEqual(
      SAMPLE_ADVENTURE.scenes.map((scene) => scene.id),
    );
  });

  it("creates one arrow per choice, from its scene to its target", () => {
    const expected = SAMPLE_ADVENTURE.scenes.flatMap((scene) =>
      scene.choices.map((choice) => ({
        choiceId: choice.id,
        sourceSceneId: scene.id,
        targetSceneId: choice.targetSceneId,
      })),
    );

    expect(
      layout.choices.map(({ choiceId, sourceSceneId, targetSceneId }) => ({
        choiceId,
        sourceSceneId,
        targetSceneId,
      })),
    ).toEqual(expected);
  });

  it("marks the start scene, the endings and the other scenes", () => {
    expect(boxOf("scene_1").kind).toBe("start");
    expect(boxOf("scene_2").kind).toBe("scene");
    expect(boxOf("scene_3").kind).toBe("scene");
    expect(boxOf("ending_1").kind).toBe("ending");
    expect(boxOf("ending_2").kind).toBe("ending");
  });

  it("places the start scene above every other card", () => {
    const start = boxOf("scene_1");
    const others = layout.scenes.filter((scene) => scene !== start);

    for (const other of others) {
      expect(start.position.y).toBeLessThan(other.position.y);
    }
  });

  it("makes every arrow go down from its scene to its target", () => {
    for (const choice of layout.choices) {
      expect(boxOf(choice.sourceSceneId).position.y).toBeLessThan(
        boxOf(choice.targetSceneId).position.y,
      );
      expect(choice.points.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("never overlaps two cards", () => {
    for (const first of layout.scenes) {
      for (const second of layout.scenes) {
        if (first !== second) {
          expect(overlaps(first, second)).toBe(false);
        }
      }
    }
  });

  it("places each choice text between its scene and its target", () => {
    for (const choice of layout.choices) {
      const source = boxOf(choice.sourceSceneId);
      const target = boxOf(choice.targetSceneId);

      expect(choice.labelCenter.y).toBeGreaterThan(
        source.position.y + source.size.height,
      );
      expect(choice.labelCenter.y).toBeLessThan(target.position.y);
    }
  });

  it("gives the same layout for the same adventure", () => {
    expect(new AdventureGraphLayout().layout(SAMPLE_ADVENTURE)).toEqual(layout);
  });
});
