import type { Size } from "@/lib/graph/GraphLayout";

/**
 * Fixed sizes, in pixels: the layout needs no screen measurement,
 * and editing a text never moves the cards.
 */
export const SCENE_CARD_SIZE: Size = { width: 280, height: 200 };
export const CHOICE_LABEL_SIZE: Size = { width: 180, height: 64 };

/** Space between two cards of the same layer, and between two layers. */
export const NODE_SPACING = 48;
export const LAYER_SPACING = 64;
