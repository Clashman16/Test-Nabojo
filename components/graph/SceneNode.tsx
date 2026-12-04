import { Handle, type NodeProps, Position } from "@xyflow/react";
import { Flag, Play, TriangleExclamationPoint } from "lucide-react";
import { use } from "react";
import { AdventureEditingContext } from "@/components/editor/AdventureEditingContext";
import { EditableText } from "@/components/editor/EditableText";
import { useI18n } from "@/components/i18n/I18nContext";
import type { SceneFlowNode } from "@/components/graph/toFlowElements";
import { sceneProblem } from "@/lib/i18n/describe";
import styles from "./SceneNode.module.css";

/**
 * Card of a scene in the graph: its title and text, both editable (F4).
 * A broken structure rule concerning the scene outlines the card and is written on it (F5).
 * The start and the endings carry a banner: an icon and a word, not only a colour.
 */
export function SceneNode({ id, data }: NodeProps<SceneFlowNode>) {
  const { messages } = useI18n();
  const problems =
    use(AdventureEditingContext)?.report.issuesByScene.get(id) ?? [];

  return (
    <article
      className={`${styles.card} ${styles[data.kind]} ${problems.length > 0 ? styles.flagged : ""}`}
    >
      {/* Invisible anchors that React Flow needs to attach the arrows */}
      <Handle
        type="target"
        position={Position.Top}
        isConnectable={false}
        className={styles.handle}
      />
      {data.kind === "start" && (
        <p className={styles.banner}>
          <Play aria-hidden="true" size={14} />
          {messages.graph.start}
        </p>
      )}
      {data.kind === "ending" && (
        <p className={styles.banner}>
          <Flag aria-hidden="true" size={14} />
          {messages.graph.ending}
        </p>
      )}
      {problems.map((ruleId) => (
        <p key={ruleId} className={styles.problem}>
          <TriangleExclamationPoint aria-hidden="true" size={14} />
          {sceneProblem(ruleId, messages)}
        </p>
      ))}
      <EditableText
        field={{ kind: "sceneTitle", sceneId: id }}
        label={messages.graph.sceneTitle}
        className={styles.title}
        wrapperClassName={styles.titleWrapper}
      />
      <EditableText
        field={{ kind: "sceneText", sceneId: id }}
        label={messages.graph.sceneText}
        className={styles.text}
        wrapperClassName={styles.textWrapper}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        isConnectable={false}
        className={styles.handle}
      />
    </article>
  );
}
