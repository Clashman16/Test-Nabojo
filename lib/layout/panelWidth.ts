/** Width of the side panel when the page opens, in pixels: also its widest width. */
export const DEFAULT_PANEL_WIDTH = 480;

/** Narrowest width at which the panel content stays readable. */
export const MIN_OPEN_PANEL_WIDTH = 320;

/** Width of the folded panel: a strip at the left edge that the author can grab. */
export const FOLDED_PANEL_WIDTH = 24;

/** Step of the arrow keys on the resize handle, in pixels. */
export const PANEL_WIDTH_KEYBOARD_STEP = 16;

/** Room always left for the graph when the window is narrow. */
const MIN_GRAPH_ROOM = 48;

/**
 * Rules of the side panel width. The panel is either folded (a strip at the left edge)
 * or open between a readable width and its default width, never wider.
 * Without an adventure there is nothing to see behind it: it cannot be folded.
 */
export class PanelWidthRules {
  constructor(private readonly canFold: boolean) {}

  /** Widest width: the default one, reduced if the window is too narrow. */
  maxWidth(viewportWidth: number): number {
    return Math.max(
      MIN_OPEN_PANEL_WIDTH,
      Math.min(DEFAULT_PANEL_WIDTH, viewportWidth - MIN_GRAPH_ROOM),
    );
  }

  /** Narrowest width while dragging: down to the folded strip when folding is allowed. */
  minWidth(): number {
    return this.canFold ? FOLDED_PANEL_WIDTH : MIN_OPEN_PANEL_WIDTH;
  }

  isFolded(width: number): boolean {
    return width <= FOLDED_PANEL_WIDTH;
  }

  /** Width that follows the pointer while dragging the right edge. */
  whileDragging(pointerX: number, viewportWidth: number): number {
    return Math.round(
      Math.min(
        Math.max(pointerX, this.minWidth()),
        this.maxWidth(viewportWidth),
      ),
    );
  }

  /** Width kept when the drag ends: too narrow to be read, the panel folds. */
  afterDragging(width: number, viewportWidth: number): number {
    if (width >= MIN_OPEN_PANEL_WIDTH) {
      return Math.min(width, this.maxWidth(viewportWidth));
    }
    return this.canFold ? FOLDED_PANEL_WIDTH : MIN_OPEN_PANEL_WIDTH;
  }

  /** Width after the Hide / Show button: folds, or reopens at the default width. */
  toggled(width: number, viewportWidth: number): number {
    if (this.isFolded(width)) {
      return this.maxWidth(viewportWidth);
    }
    return this.canFold ? FOLDED_PANEL_WIDTH : width;
  }

  /** Width after an arrow key on the handle: one step, and the same folding rule as a drag. */
  withKeyboard(
    width: number,
    direction: "wider" | "narrower",
    viewportWidth: number,
  ): number {
    if (direction === "wider" && this.isFolded(width)) {
      return MIN_OPEN_PANEL_WIDTH;
    }
    const step =
      direction === "wider"
        ? PANEL_WIDTH_KEYBOARD_STEP
        : -PANEL_WIDTH_KEYBOARD_STEP;
    return this.afterDragging(
      this.whileDragging(width + step, viewportWidth),
      viewportWidth,
    );
  }

  /** Width actually shown: without an adventure, a folded panel is shown open. */
  shown(width: number, viewportWidth: number): number {
    const shown =
      this.isFolded(width) && !this.canFold ? DEFAULT_PANEL_WIDTH : width;
    return this.isFolded(shown)
      ? shown
      : Math.min(shown, this.maxWidth(viewportWidth));
  }
}
