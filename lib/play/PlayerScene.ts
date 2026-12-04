/** What the player sees of the current scene: never its place in the graph. */
export interface PlayerScene {
  readonly title: string;
  /** One paragraph per line of the scene text. */
  readonly paragraphs: readonly string[];
  /** Texts of the choices, in order; empty on an ending. */
  readonly choices: readonly string[];
  readonly isEnding: boolean;
}
