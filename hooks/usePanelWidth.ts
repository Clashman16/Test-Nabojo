"use client";

import {
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useState,
} from "react";
import {
  clampPanelWidth,
  DEFAULT_PANEL_WIDTH,
  PANEL_WIDTH_KEYBOARD_STEP,
} from "@/lib/layout/panelWidth";

/**
 * Width of the side panel, changed by dragging its right edge (mouse or touch)
 * or with the arrow keys on the handle.
 */
export function usePanelWidth() {
  const [width, setWidth] = useState(DEFAULT_PANEL_WIDTH);
  const [isResizing, setIsResizing] = useState(false);

  // The panel starts at the left edge of the window: its width is the pointer position
  useEffect(() => {
    if (!isResizing) {
      return;
    }
    const follow = (event: globalThis.PointerEvent) =>
      setWidth(clampPanelWidth(event.clientX, window.innerWidth));
    const stop = () => setIsResizing(false);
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
  }, [isResizing]);

  // Keeps the panel within the bounds when the window gets narrower
  useEffect(() => {
    const fit = () =>
      setWidth((current) => clampPanelWidth(current, window.innerWidth));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  const startResize = (event: PointerEvent<HTMLElement>) => {
    event.preventDefault();
    setIsResizing(true);
  };

  const resizeWithKeyboard = (event: KeyboardEvent<HTMLElement>) => {
    const step =
      event.key === "ArrowRight"
        ? PANEL_WIDTH_KEYBOARD_STEP
        : event.key === "ArrowLeft"
          ? -PANEL_WIDTH_KEYBOARD_STEP
          : 0;
    if (step !== 0) {
      event.preventDefault();
      setWidth((current) => clampPanelWidth(current + step, window.innerWidth));
    }
  };

  return { width, isResizing, startResize, resizeWithKeyboard };
}
