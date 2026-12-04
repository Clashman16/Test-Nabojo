import "@xyflow/react/dist/style.css";
import {
  Background,
  Controls,
  type EdgeTypes,
  type NodeTypes,
  ReactFlow,
} from "@xyflow/react";
import { useMemo } from "react";
import { ChoiceEdge } from "@/components/graph/ChoiceEdge";
import { SceneNode } from "@/components/graph/SceneNode";
import { toFlowElements } from "@/components/graph/toFlowElements";
import type { Adventure } from "@/lib/adventure/Adventure";
import { AdventureGraphLayout } from "@/lib/graph/AdventureGraphLayout";
import styles from "./AdventureGraphView.module.css";

// Declared once, outside the component: React Flow warns if these objects change on each render
const NODE_TYPES: NodeTypes = { scene: SceneNode };
const EDGE_TYPES: EdgeTypes = { choice: ChoiceEdge };
const graphLayout = new AdventureGraphLayout();

/**
 * A distinct number for each generated adventure. Used as the React key of the graph:
 * a new adventure rebuilds the graph, which then frames itself (`fitView`) once its cards are measured.
 */
const graphKeys = new WeakMap<Adventure, number>();
let nextGraphKey = 1;
function graphKeyOf(adventure: Adventure): number {
  let key = graphKeys.get(adventure);
  if (key === undefined) {
    key = nextGraphKey++;
    graphKeys.set(adventure, key);
  }
  return key;
}

interface AdventureGraphViewProps {
  readonly adventure: Adventure;
}

/** Title of the adventure and its read-only graph: only the view can be zoomed and moved. */
export function AdventureGraphView({ adventure }: AdventureGraphViewProps) {
  const { nodes, edges } = useMemo(
    () => toFlowElements(graphLayout.layout(adventure), adventure),
    [adventure],
  );

  return (
    <section className={styles.view} aria-labelledby="adventure-title">
      <h2 id="adventure-title" className={styles.title}>
        {adventure.title}
      </h2>
      <div className={styles.graph}>
        <ReactFlow
          key={graphKeyOf(adventure)}
          nodes={nodes}
          edges={edges}
          nodeTypes={NODE_TYPES}
          edgeTypes={EDGE_TYPES}
          nodesDraggable={false}
          nodesConnectable={false}
          edgesReconnectable={false}
          elementsSelectable={false}
          deleteKeyCode={null}
          fitView
          minZoom={0.25}
          maxZoom={2}
        >
          <Background />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </section>
  );
}
