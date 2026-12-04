import dagre, {
  type EdgeLabel,
  type GraphLabel,
  type NodeLabel,
} from "@dagrejs/dagre";
import type { Adventure, Scene } from "@/lib/adventure/Adventure";
import type {
  ChoiceArrow,
  GraphLayout,
  SceneBox,
  SceneKind,
} from "@/lib/graph/GraphLayout";
import {
  CHOICE_LABEL_SIZE,
  LAYER_SPACING,
  NODE_SPACING,
  SCENE_CARD_SIZE,
} from "@/lib/graph/graphDimensions";

/**
 * Computes where each card and arrow of an adventure goes, with dagre:
 * layers from top to bottom, start at the top, endings at the bottom.
 * Each choice text is an edge label, so dagre keeps room for it in the middle of its arrow.
 */
export class AdventureGraphLayout {
  layout(adventure: Adventure): GraphLayout {
    const graph = new dagre.graphlib.Graph<GraphLabel, NodeLabel, EdgeLabel>({
      multigraph: true,
    });
    graph.setGraph({
      rankdir: "TB",
      nodesep: NODE_SPACING,
      ranksep: LAYER_SPACING,
      marginx: NODE_SPACING,
      marginy: NODE_SPACING,
    });

    for (const scene of adventure.scenes) {
      graph.setNode(scene.id, { ...SCENE_CARD_SIZE });
    }
    for (const scene of adventure.scenes) {
      for (const choice of scene.choices) {
        graph.setEdge(
          scene.id,
          choice.targetSceneId,
          { ...CHOICE_LABEL_SIZE, labelpos: "c" },
          choice.id,
        );
      }
    }

    dagre.layout(graph);

    const scenes: SceneBox[] = adventure.scenes.map((scene) => {
      // dagre gives the centre of each node
      const { x, y } = graph.node(scene.id);
      return {
        sceneId: scene.id,
        kind: this.kindOf(adventure, scene),
        position: {
          x: (x ?? 0) - SCENE_CARD_SIZE.width / 2,
          y: (y ?? 0) - SCENE_CARD_SIZE.height / 2,
        },
        size: SCENE_CARD_SIZE,
      };
    });

    const choices: ChoiceArrow[] = adventure.scenes.flatMap((scene) =>
      scene.choices.map((choice) => {
        const edge = graph.edge(scene.id, choice.targetSceneId, choice.id);
        return {
          choiceId: choice.id,
          sourceSceneId: scene.id,
          targetSceneId: choice.targetSceneId,
          points: (edge.points ?? []).map(({ x, y }) => ({ x, y })),
          labelCenter: { x: edge.x ?? 0, y: edge.y ?? 0 },
        };
      }),
    );

    return { scenes, choices };
  }

  private kindOf(adventure: Adventure, scene: Scene): SceneKind {
    if (scene.id === adventure.startSceneId) {
      return "start";
    }
    return scene.isEnding ? "ending" : "scene";
  }
}
