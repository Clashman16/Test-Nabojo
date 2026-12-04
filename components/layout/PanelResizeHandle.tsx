import type { KeyboardEvent, PointerEvent } from "react";
import { MIN_PANEL_WIDTH } from "@/lib/layout/panelWidth";
import styles from "./PanelResizeHandle.module.css";

interface PanelResizeHandleProps {
  /** Identifier of the panel this handle resizes. */
  readonly panelId: string;
  readonly width: number;
  readonly onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  readonly onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}

/** Right edge of the side panel: drag it (or use the arrow keys) to change the panel width. */
export function PanelResizeHandle({
  panelId,
  width,
  onPointerDown,
  onKeyDown,
}: PanelResizeHandleProps) {
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-controls={panelId}
      aria-label="Largeur du panneau"
      aria-valuenow={width}
      aria-valuemin={MIN_PANEL_WIDTH}
      tabIndex={0}
      className={styles.handle}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
    />
  );
}
