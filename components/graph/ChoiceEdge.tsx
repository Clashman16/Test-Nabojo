import { BaseEdge, EdgeLabelRenderer, type EdgeProps } from "@xyflow/react";
import type { ChoiceFlowEdge } from "@/components/graph/toFlowElements";
import { CHOICE_LABEL_SIZE } from "@/lib/graph/graphDimensions";
import { arrowPath } from "@/lib/graph/arrowPath";
import styles from "./ChoiceEdge.module.css";

/** Arrow of a choice, along the path computed by the layout, with its text at mid-length. */
export function ChoiceEdge({ id, data, markerEnd }: EdgeProps<ChoiceFlowEdge>) {
  if (data === undefined) {
    return null;
  }
  const { x, y } = data.labelCenter;

  return (
    <>
      <BaseEdge
        id={id}
        path={arrowPath(data.points)}
        markerEnd={markerEnd}
        className={styles.path}
      />
      {/* HTML label (not SVG) so that F4 can turn it into an editable field */}
      <EdgeLabelRenderer>
        <p
          className={`${styles.label} nowheel`}
          style={{
            width: CHOICE_LABEL_SIZE.width,
            height: CHOICE_LABEL_SIZE.height,
            transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`,
          }}
        >
          {data.text}
        </p>
      </EdgeLabelRenderer>
    </>
  );
}
