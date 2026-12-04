import { type Edge, MarkerType, type Node } from "@xyflow/react";
import type { GraphLayout, Point, SceneKind } from "@/lib/graph/GraphLayout";

/** Texts are not part of the data: the fields read them from the editor, so typing never rebuilds the graph. */
export type SceneNodeData = {
  readonly kind: SceneKind;
};

export type ChoiceEdgeData = {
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

/** Turns the computed layout into React Flow nodes and edges (structure only, no text). */
export function toFlowElements(layout: GraphLayout): FlowElements {
  const nodes = layout.scenes.map((box): SceneFlowNode => ({
    id: box.sceneId,
    type: "scene",
    position: box.position,
    width: box.size.width,
    height: box.size.height,
    data: { kind: box.kind },
  }));

  const edges = layout.choices.map((arrow): ChoiceFlowEdge => ({
    id: arrow.choiceId,
    type: "choice",
    source: arrow.sourceSceneId,
    target: arrow.targetSceneId,
    markerEnd: ARROW_HEAD,
    data: {
      points: arrow.points,
      labelCenter: arrow.labelCenter,
    },
  }));

  return { nodes, edges };
}
