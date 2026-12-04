import type { ReactNode } from "react";
import styles from "./OverlayPanel.module.css";

interface OverlayPanelProps {
  readonly id: string;
  readonly isVisible: boolean;
  readonly children: ReactNode;
}

/**
 * Panel laid over the graph. When hidden it stays mounted (`hidden` attribute),
 * so the idea typed in its form is kept.
 */
export function OverlayPanel({ id, isVisible, children }: OverlayPanelProps) {
  return (
    <aside id={id} className={styles.panel} hidden={!isVisible}>
      {children}
    </aside>
  );
}
