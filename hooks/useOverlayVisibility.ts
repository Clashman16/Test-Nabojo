"use client";

import { useState } from "react";
import { overlayVisibility } from "@/lib/layout/overlayVisibility";

/** State of the overlay panel: shown or hidden by the author, once an adventure exists. */
export function useOverlayVisibility(hasAdventure: boolean) {
  const [isHiddenByAuthor, setIsHiddenByAuthor] = useState(false);
  const { isVisible, canToggle } = overlayVisibility(
    hasAdventure,
    isHiddenByAuthor,
  );

  const toggle = () => {
    if (canToggle) {
      setIsHiddenByAuthor(isVisible);
    }
  };

  return { isVisible, canToggle, toggle };
}
