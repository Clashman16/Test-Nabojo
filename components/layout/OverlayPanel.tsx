"use client";

import type { CSSProperties, ReactNode } from "react";
import { OverlayToggle } from "@/components/layout/OverlayToggle";
import { PanelResizeHandle } from "@/components/layout/PanelResizeHandle";
import { useSidePanel } from "@/hooks/useSidePanel";
import { MIN_OPEN_PANEL_WIDTH } from "@/lib/layout/panelWidth";
import styles from "./OverlayPanel.module.css";

interface OverlayPanelProps {
  readonly id: string;
  /** Without an adventure the panel cannot be folded: there is nothing behind it. */
  readonly hasAdventure: boolean;
  /** Shown next to the toggle button while the panel is open (the language selector). */
  readonly toolbar?: ReactNode;
  readonly children: ReactNode;
}

/**
 * Side panel laid over the graph, on the left. Folded, it becomes a strip against the
 * left edge that the author can grab and pull; its content stays mounted (the idea is
 * kept) but inert. Its width never goes beyond its default width.
 */
export function OverlayPanel({
  id,
  hasAdventure,
  toolbar,
  children,
}: OverlayPanelProps) {
  const panel = useSidePanel(hasAdventure);
  const className = [
    styles.panel,
    panel.isFolded ? styles.folded : "",
    panel.isResizing ? styles.resizing : "",
  ].join(" ");

  return (
    <aside
      className={className}
      style={
        {
          "--panel-width": `${panel.width}px`,
          "--content-width": `${MIN_OPEN_PANEL_WIDTH}px`,
        } as CSSProperties
      }
    >
      <div className={styles.clip}>
        <div id={id} className={styles.content} inert={panel.isFolded}>
          {children}
        </div>
      </div>
      <PanelResizeHandle
        panelId={id}
        width={panel.width}
        isFolded={panel.isFolded}
        onPointerDown={panel.startResize}
        onKeyDown={panel.resizeWithKeyboard}
      />
      <div className={styles.topBar}>
        {!panel.isFolded && toolbar}
        <OverlayToggle
          panelId={id}
          isPanelVisible={!panel.isFolded}
          isDisabled={!panel.canFold}
          onToggle={panel.toggle}
        />
      </div>
    </aside>
  );
}
