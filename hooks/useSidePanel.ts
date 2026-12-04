"use client";

import {
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useMemo,
  useState,
} from "react";
import { DEFAULT_PANEL_WIDTH, PanelWidthRules } from "@/lib/layout/panelWidth";

/** Window width before the first measure (server rendering): the default panel fits. */
const INITIAL_VIEWPORT_WIDTH = 1280;

/**
 * State of the side panel: its width, folded against the left edge or open.
 * The author folds or opens it with its button, or drags its right edge
 * (mouse, touch, or the arrow keys on the handle).
 */
export function useSidePanel(hasAdventure: boolean) {
  const rules = useMemo(
    () => new PanelWidthRules(hasAdventure),
    [hasAdventure],
  );
  const [width, setWidth] = useState(DEFAULT_PANEL_WIDTH);
  const [viewportWidth, setViewportWidth] = useState(INITIAL_VIEWPORT_WIDTH);
  const [isResizing, setIsResizing] = useState(false);

  // Tracks the window width: the panel never takes the whole window
  useEffect(() => {
    const measure = () => setViewportWidth(window.innerWidth);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // The panel starts at the left edge of the window: its width is the pointer position
  useEffect(() => {
    if (!isResizing) {
      return;
    }
    const follow = (event: globalThis.PointerEvent) =>
      setWidth(rules.whileDragging(event.clientX, window.innerWidth));
    const stop = () => {
      setWidth((current) => rules.afterDragging(current, window.innerWidth));
      setIsResizing(false);
    };
    // No text selection while dragging
    document.body.style.userSelect = "none";
    window.addEventListener("pointermove", follow);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      document.body.style.userSelect = "";
      window.removeEventListener("pointermove", follow);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, [isResizing, rules]);

  const shownWidth = rules.shown(width, viewportWidth);

  const startResize = (event: PointerEvent<HTMLElement>) => {
    event.preventDefault();
    // Dragging starts from the width shown, even if it was limited by the window
    setWidth(shownWidth);
    setIsResizing(true);
  };

  const resizeWithKeyboard = (event: KeyboardEvent<HTMLElement>) => {
    const direction =
      event.key === "ArrowRight"
        ? "wider"
        : event.key === "ArrowLeft"
          ? "narrower"
          : null;
    if (direction !== null) {
      event.preventDefault();
      setWidth(rules.withKeyboard(shownWidth, direction, window.innerWidth));
    }
  };

  const toggle = () => setWidth(rules.toggled(shownWidth, window.innerWidth));

  return {
    width: shownWidth,
    isFolded: rules.isFolded(shownWidth),
    canFold: hasAdventure,
    isResizing,
    toggle,
    startResize,
    resizeWithKeyboard,
  };
}
