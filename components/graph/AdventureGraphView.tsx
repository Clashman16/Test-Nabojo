import "@xyflow/react/dist/style.css";
import {
  Background,
  Controls,
  type EdgeTypes,
  type FitViewOptions,
  type NodeTypes,
  Panel,
  ReactFlow,
} from "@xyflow/react";
import { useMemo } from "react";
import {
  type AdventureEditing,
  AdventureEditingContext,
} from "@/components/editor/AdventureEditingContext";
import { EditableText } from "@/components/editor/EditableText";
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

/** Framing of the graph: room at the top for the adventure title, which sits over the graph. */
const FIT_VIEW_OPTIONS: FitViewOptions = {
  padding: { top: "96px", bottom: "24px", x: "24px" },
};

/**
 * A distinct number for each generated adventure (not for each edit). Used as the React key of the graph:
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
  /** The adventure with the author's texts. */
  readonly adventure: Adventure;
  /** The adventure as generated: its structure gives the layout and the framing. */
  readonly loaded: Adventure;
  /** Problems of the texts and the way to change them. */
  readonly editing: AdventureEditing;
}

/**
 * Graph filling the page, with the adventure title on top. The structure cannot be changed:
 * only the texts can be edited, and the view zoomed and moved.
 */
export function AdventureGraphView({
  adventure,
  loaded,
  editing,
}: AdventureGraphViewProps) {
  // Computed once per generated adventure: typing never moves the cards
  const layout = useMemo(() => graphLayout.layout(loaded), [loaded]);
  const { nodes, edges } = useMemo(
    () => toFlowElements(layout, adventure),
    [layout, adventure],
  );

  return (
    <AdventureEditingContext value={editing}>
      <section className={styles.view} aria-label="Graphe de l'aventure">
        <ReactFlow
          key={graphKeyOf(loaded)}
          nodes={nodes}
          edges={edges}
          nodeTypes={NODE_TYPES}
          edgeTypes={EDGE_TYPES}
          nodesDraggable={false}
          nodesConnectable={false}
          edgesReconnectable={false}
          elementsSelectable={false}
          deleteKeyCode={null}
          // The view stays still while the author edits: no zoom on a double click
          // (it selects a word), no centring when a card gets the focus
          zoomOnDoubleClick={false}
          nodesFocusable={false}
          edgesFocusable={false}
          autoPanOnNodeFocus={false}
          fitView
          fitViewOptions={FIT_VIEW_OPTIONS}
          minZoom={0.25}
          maxZoom={2}
        >
          <Panel position="top-center">
            <EditableText
              field={{ kind: "adventureTitle" }}
              value={adventure.title}
              label="Titre de l'aventure"
              className={styles.titleField}
              wrapperClassName={styles.title}
            />
          </Panel>
          <Background />
          <Controls
            position="top-right"
            showInteractive={false}
            fitViewOptions={FIT_VIEW_OPTIONS}
          />
        </ReactFlow>
      </section>
    </AdventureEditingContext>
  );
}
