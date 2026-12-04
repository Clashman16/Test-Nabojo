"use client";

import type { CSSProperties, ReactNode } from "react";
import { OverlayToggle } from "@/components/layout/OverlayToggle";
import { PanelResizeHandle } from "@/components/layout/PanelResizeHandle";
import { usePanelWidth } from "@/hooks/usePanelWidth";
import styles from "./OverlayPanel.module.css";

interface OverlayPanelProps {
  readonly id: string;
  readonly isOpen: boolean;
  readonly canToggle: boolean;
  readonly onToggle: () => void;
  readonly children: ReactNode;
}

/**
 * Side panel laid over the graph, on the left. Hidden, it slides to the left and only its
 * button stays visible; its content stays mounted (the idea is kept) but inert.
 * Its right edge can be dragged to change its width.
 */
export function OverlayPanel({
  id,
  isOpen,
  canToggle,
  onToggle,
  children,
}: OverlayPanelProps) {
  const { width, isResizing, startResize, resizeWithKeyboard } =
    usePanelWidth();
  const className = [
    styles.panel,
    isOpen ? "" : styles.closed,
    isResizing ? styles.resizing : "",
  ].join(" ");

  return (
    <aside
      className={className}
      style={{ "--panel-width": `${width}px` } as CSSProperties}
    >
      <div id={id} className={styles.content} inert={!isOpen}>
        {children}
      </div>
      <OverlayToggle
        panelId={id}
        isPanelVisible={isOpen}
        isDisabled={!canToggle}
        onToggle={onToggle}
        className={styles.toggle}
      />
      {isOpen && (
        <PanelResizeHandle
          panelId={id}
          width={width}
          onPointerDown={startResize}
          onKeyDown={resizeWithKeyboard}
        />
      )}
    </aside>
  );
}
