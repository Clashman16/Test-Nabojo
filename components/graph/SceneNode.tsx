import { Handle, type NodeProps, Position } from "@xyflow/react";
import { use } from "react";
import { AdventureEditingContext } from "@/components/editor/AdventureEditingContext";
import { EditableText } from "@/components/editor/EditableText";
import { ruleLabel, sceneProblem } from "@/components/rules/ruleDescriptions";
import type { SceneFlowNode } from "@/components/graph/toFlowElements";
import type { SceneKind } from "@/lib/graph/GraphLayout";
import styles from "./SceneNode.module.css";

/** Banner shown on top of the start and ending cards: a symbol and a word, not only a colour. */
const BANNERS: Readonly<Record<SceneKind, string | null>> = {
  start: "▶ Départ",
  scene: null,
  ending: "⚑ Fin",
};

/**
 * Card of a scene in the graph: its title and text, both editable (F4).
 * A broken structure rule concerning the scene outlines the card and is written on it (F5).
 */
export function SceneNode({ id, data }: NodeProps<SceneFlowNode>) {
  const banner = BANNERS[data.kind];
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
      {banner !== null && <p className={styles.banner}>{banner}</p>}
      {problems.map((ruleId) => (
        <p key={ruleId} className={styles.problem}>
          ⚠ {ruleLabel(ruleId)} : {sceneProblem(ruleId)}
        </p>
      ))}
      <EditableText
        field={{ kind: "sceneTitle", sceneId: id }}
        label="Titre de la scène"
        className={styles.title}
        wrapperClassName={styles.titleWrapper}
      />
      <EditableText
        field={{ kind: "sceneText", sceneId: id }}
        label="Texte de la scène"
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
