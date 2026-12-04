import { BaseEdge, EdgeLabelRenderer, type EdgeProps } from "@xyflow/react";
import { EditableText } from "@/components/editor/EditableText";
import { useI18n } from "@/components/i18n/I18nContext";
import type { ChoiceFlowEdge } from "@/components/graph/toFlowElements";
import { CHOICE_LABEL_SIZE } from "@/lib/graph/graphDimensions";
import { arrowPath } from "@/lib/graph/arrowPath";
import styles from "./ChoiceEdge.module.css";

/** Arrow of a choice, along the path computed by the layout, with its editable text at mid-length. */
export function ChoiceEdge({
  id,
  source,
  data,
  markerEnd,
}: EdgeProps<ChoiceFlowEdge>) {
  const { messages } = useI18n();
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
      {/* HTML label (not SVG): it holds an editable field */}
      <EdgeLabelRenderer>
        <div
          className={styles.label}
          style={{
            width: CHOICE_LABEL_SIZE.width,
            height: CHOICE_LABEL_SIZE.height,
            transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`,
          }}
        >
          <EditableText
            field={{ kind: "choiceText", sceneId: source, choiceId: id }}
            label={messages.graph.choiceText}
            className={styles.text}
            wrapperClassName={styles.textWrapper}
            messagePlacement="bubble"
          />
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
