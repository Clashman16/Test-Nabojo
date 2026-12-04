/** Whether the overlay panel is shown, and whether its Hide / Show button can be used. */
export interface OverlayVisibility {
  readonly isVisible: boolean;
  readonly canToggle: boolean;
}

/**
 * Without an adventure there is nothing to look at behind the panel: it stays visible
 * and its button is disabled, whatever the author chose before.
 */
export function overlayVisibility(
  hasAdventure: boolean,
  isHiddenByAuthor: boolean,
): OverlayVisibility {
  if (!hasAdventure) {
    return { isVisible: true, canToggle: false };
  }
  return { isVisible: !isHiddenByAuthor, canToggle: true };
}
