import type { KeyboardEvent, PointerEvent } from "react";
import { useI18n } from "@/components/i18n/I18nContext";
import {
  DEFAULT_PANEL_WIDTH,
  FOLDED_PANEL_WIDTH,
} from "@/lib/layout/panelWidth";
import styles from "./PanelResizeHandle.module.css";

interface PanelResizeHandleProps {
  /** Identifier of the panel content this handle resizes. */
  readonly panelId: string;
  readonly width: number;
  /** Folded, the whole strip is the handle. */
  readonly isFolded: boolean;
  readonly onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  readonly onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}

/** Right edge of the side panel: drag it (or use the arrow keys) to fold, unfold or resize the panel. */
export function PanelResizeHandle({
  panelId,
  width,
  isFolded,
  onPointerDown,
  onKeyDown,
}: PanelResizeHandleProps) {
  const { messages } = useI18n();

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-controls={panelId}
      aria-label={messages.panel.resize}
      aria-valuenow={width}
      aria-valuemin={FOLDED_PANEL_WIDTH}
      aria-valuemax={DEFAULT_PANEL_WIDTH}
      tabIndex={0}
      className={`${styles.handle} ${isFolded ? styles.folded : ""}`}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
    >
      <span className={styles.grip} aria-hidden="true" />
    </div>
  );
}
