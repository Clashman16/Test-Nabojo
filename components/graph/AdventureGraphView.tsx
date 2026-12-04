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
import { useI18n } from "@/components/i18n/I18nContext";
import { RuleBanner } from "@/components/rules/RuleBanner";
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

/** Framing of the graph: room at the top for the adventure title and at the bottom for the rule banner. */
const FIT_VIEW_OPTIONS: FitViewOptions = {
  padding: { top: "96px", bottom: "96px", x: "24px" },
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
  /** The adventure as generated: its structure gives the layout and the framing. */
  readonly loaded: Adventure;
  /** The author's texts, their problems and the way to change them. */
  readonly editing: AdventureEditing;
}

/**
 * Graph filling the page, with the adventure title on top. The structure cannot be changed:
 * only the texts can be edited, and the view zoomed and moved.
 */
export function AdventureGraphView({
  loaded,
  editing,
}: AdventureGraphViewProps) {
  const { messages } = useI18n();
  const controls = messages.graph.controls;
  const ariaLabels = useMemo(
    () => ({
      "controls.ariaLabel": controls.panel,
      "controls.zoomIn.ariaLabel": controls.zoomIn,
      "controls.zoomOut.ariaLabel": controls.zoomOut,
      "controls.fitView.ariaLabel": controls.fitView,
    }),
    [controls],
  );
  // Computed once per generated adventure: typing never rebuilds the cards and arrows
  // (React Flow would re-create the choice labels and the field would lose the focus)
  const { nodes, edges } = useMemo(
    () => toFlowElements(graphLayout.layout(loaded)),
    [loaded],
  );

  return (
    <AdventureEditingContext value={editing}>
      <section className={styles.view} aria-label={messages.graph.label}>
        <ReactFlow
          key={graphKeyOf(loaded)}
          ariaLabelConfig={ariaLabels}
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
              label={messages.graph.adventureTitle}
              className={styles.titleField}
              wrapperClassName={styles.title}
            />
          </Panel>
          <Panel position="bottom-center">
            <RuleBanner report={editing.report} />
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
