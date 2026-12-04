import { Handle, type NodeProps, Position } from "@xyflow/react";
import { EditableText } from "@/components/editor/EditableText";
import type { SceneFlowNode } from "@/components/graph/toFlowElements";
import type { SceneKind } from "@/lib/graph/GraphLayout";
import styles from "./SceneNode.module.css";

/** Banner shown on top of the start and ending cards: a symbol and a word, not only a colour. */
const BANNERS: Readonly<Record<SceneKind, string | null>> = {
  start: "▶ Départ",
  scene: null,
  ending: "⚑ Fin",
};

/** Card of a scene in the graph: its title and text, both editable (F4). */
export function SceneNode({ id, data }: NodeProps<SceneFlowNode>) {
  const banner = BANNERS[data.kind];

  return (
    <article className={`${styles.card} ${styles[data.kind]}`}>
      {/* Invisible anchors that React Flow needs to attach the arrows */}
      <Handle
        type="target"
        position={Position.Top}
        isConnectable={false}
        className={styles.handle}
      />
      {banner !== null && <p className={styles.banner}>{banner}</p>}
      <EditableText
        field={{ kind: "sceneTitle", sceneId: id }}
        value={data.title}
        label="Titre de la scène"
        className={styles.title}
        wrapperClassName={styles.titleWrapper}
      />
      <EditableText
        field={{ kind: "sceneText", sceneId: id }}
        value={data.text}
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
