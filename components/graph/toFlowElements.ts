import { type Edge, MarkerType, type Node } from "@xyflow/react";
import type { Adventure } from "@/lib/adventure/Adventure";
import type { GraphLayout, Point, SceneKind } from "@/lib/graph/GraphLayout";

export type SceneNodeData = {
  readonly title: string;
  readonly text: string;
  readonly kind: SceneKind;
};

export type ChoiceEdgeData = {
  readonly text: string;
  readonly points: readonly Point[];
  readonly labelCenter: Point;
};

/** Arrow head of a choice, the same colour as its line (see ChoiceEdge.module.css). */
export const ARROW_HEAD = {
  type: MarkerType.ArrowClosed,
  color: "#4b5563",
  width: 18,
  height: 18,
} as const;

export type SceneFlowNode = Node<SceneNodeData, "scene">;
export type ChoiceFlowEdge = Edge<ChoiceEdgeData, "choice">;

export interface FlowElements {
  readonly nodes: SceneFlowNode[];
  readonly edges: ChoiceFlowEdge[];
}

/** Turns the computed layout into React Flow nodes and edges; texts come from the adventure. */
export function toFlowElements(
  layout: GraphLayout,
  adventure: Adventure,
): FlowElements {
  const scenesById = new Map(
    adventure.scenes.map((scene) => [scene.id, scene]),
  );
  const choiceTextsById = new Map(
    adventure.scenes.flatMap((scene) =>
      scene.choices.map((choice) => [choice.id, choice.text] as const),
    ),
  );

  const nodes = layout.scenes.map((box): SceneFlowNode => {
    const scene = scenesById.get(box.sceneId);
    return {
      id: box.sceneId,
      type: "scene",
      position: box.position,
      width: box.size.width,
      height: box.size.height,
      data: {
        title: scene?.title ?? "",
        text: scene?.text ?? "",
        kind: box.kind,
      },
    };
  });

  const edges = layout.choices.map((arrow): ChoiceFlowEdge => ({
    id: arrow.choiceId,
    type: "choice",
    source: arrow.sourceSceneId,
    target: arrow.targetSceneId,
    markerEnd: ARROW_HEAD,
    data: {
      text: choiceTextsById.get(arrow.choiceId) ?? "",
      points: arrow.points,
      labelCenter: arrow.labelCenter,
    },
  }));

  return { nodes, edges };
}
