/** Width of the side panel when the page opens, in pixels. */
export const DEFAULT_PANEL_WIDTH = 480;

/** Narrowest width: the idea field and its buttons stay usable. */
export const MIN_PANEL_WIDTH = 320;

/** Widest width, as a share of the window: part of the graph always stays visible. */
export const MAX_PANEL_WIDTH_RATIO = 0.7;

/** Step of the arrow keys on the resize handle, in pixels. */
export const PANEL_WIDTH_KEYBOARD_STEP = 16;

/** Keeps a panel width between the minimum and 70 % of the window (never below the minimum). */
export function clampPanelWidth(width: number, viewportWidth: number): number {
  const maxWidth = Math.max(
    MIN_PANEL_WIDTH,
    Math.floor(viewportWidth * MAX_PANEL_WIDTH_RATIO),
  );
  return Math.min(Math.max(Math.round(width), MIN_PANEL_WIDTH), maxWidth);
}
