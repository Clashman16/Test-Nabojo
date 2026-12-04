import { MarkerType } from "@xyflow/react";
import { describe, expect, it } from "vitest";
import { ARROW_HEAD, toFlowElements } from "@/components/graph/toFlowElements";
import { AdventureGraphLayout } from "@/lib/graph/AdventureGraphLayout";
import { SAMPLE_ADVENTURE } from "@/tests/fixtures/sample-adventure";

const layout = new AdventureGraphLayout().layout(SAMPLE_ADVENTURE);
const { nodes, edges } = toFlowElements(layout, SAMPLE_ADVENTURE);

describe("toFlowElements", () => {
  it("creates one scene node per card, at its computed position", () => {
    expect(nodes).toHaveLength(layout.scenes.length);

    for (const box of layout.scenes) {
      const node = nodes.find((candidate) => candidate.id === box.sceneId);
      expect(node?.type).toBe("scene");
      expect(node?.position).toEqual(box.position);
      expect(node?.data.kind).toBe(box.kind);
    }
  });

  it("gives each node the title and text of its scene", () => {
    for (const scene of SAMPLE_ADVENTURE.scenes) {
      const node = nodes.find((candidate) => candidate.id === scene.id);
      expect(node?.data.title).toBe(scene.title);
      expect(node?.data.text).toBe(scene.text);
    }
  });

  it("creates one choice edge per arrow, with its text and an arrow head", () => {
    expect(edges).toHaveLength(layout.choices.length);

    for (const scene of SAMPLE_ADVENTURE.scenes) {
      for (const choice of scene.choices) {
        const edge = edges.find((candidate) => candidate.id === choice.id);
        expect(edge?.type).toBe("choice");
        expect(edge?.source).toBe(scene.id);
        expect(edge?.target).toBe(choice.targetSceneId);
        expect(edge?.data?.text).toBe(choice.text);
        expect(edge?.markerEnd).toEqual(ARROW_HEAD);
        expect(ARROW_HEAD.type).toBe(MarkerType.ArrowClosed);
      }
    }
  });
});
