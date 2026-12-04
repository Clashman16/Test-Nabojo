import { Handle, type NodeProps, Position } from "@xyflow/react";
import type { SceneFlowNode } from "@/components/graph/toFlowElements";
import type { SceneKind } from "@/lib/graph/GraphLayout";
import styles from "./SceneNode.module.css";

/** Banner shown on top of the start and ending cards: a symbol and a word, not only a colour. */
const BANNERS: Readonly<Record<SceneKind, string | null>> = {
  start: "▶ Départ",
  scene: null,
  ending: "⚑ Fin",
};

/** Card of a scene in the graph: its title and text. Read-only in F3. */
export function SceneNode({ data }: NodeProps<SceneFlowNode>) {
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
      <h3 className={styles.title}>{data.title}</h3>
      {/* "nowheel": the mouse wheel scrolls the text instead of zooming the view */}
      <p className={`${styles.text} nowheel`}>{data.text}</p>
      <Handle
        type="source"
        position={Position.Bottom}
        isConnectable={false}
        className={styles.handle}
      />
    </article>
  );
}
