/** Role of a scene in the graph: it changes how its card looks. */
export type SceneKind = "start" | "scene" | "ending";

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Size {
  readonly width: number;
  readonly height: number;
}

/** Card of a scene: `position` is its top-left corner. */
export interface SceneBox {
  readonly sceneId: string;
  readonly kind: SceneKind;
  readonly position: Point;
  readonly size: Size;
}

/** Arrow of a choice: its path and the centre of its text label. */
export interface ChoiceArrow {
  readonly choiceId: string;
  readonly sourceSceneId: string;
  readonly targetSceneId: string;
  readonly points: readonly Point[];
  readonly labelCenter: Point;
}

/** Positions of every card and arrow, computed once for an adventure. */
export interface GraphLayout {
  readonly scenes: readonly SceneBox[];
  readonly choices: readonly ChoiceArrow[];
}
