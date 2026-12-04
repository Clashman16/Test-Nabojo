"use client";

import { useRef, useState } from "react";
import type { Adventure } from "@/lib/adventure/Adventure";
import { InkjsCompiler } from "@/lib/ink/InkCompiler";
import { InkWriter } from "@/lib/ink/InkWriter";
import type { PlayerScene } from "@/lib/play/PlayerScene";
import { StoryPlayer } from "@/lib/play/StoryPlayer";

const writer = new InkWriter();
const compiler = new InkjsCompiler();

/** What the play screen shows: preparing, a scene, or the errors of a failed start. */
export type PlayState =
  | { readonly kind: "idle" }
  | { readonly kind: "preparing" }
  | {
      readonly kind: "playing";
      readonly scene: PlayerScene;
      readonly canGoBack: boolean;
    }
  | { readonly kind: "failed"; readonly errors: readonly string[] };

const IDLE: PlayState = { kind: "idle" };

/**
 * A game of the adventure (F6): writes it in Ink, compiles it (the same file as the export),
 * then plays it scene by scene. Each game starts from the start scene and is forgotten on stop.
 */
export function useStoryPlayer() {
  const [state, setState] = useState<PlayState>(IDLE);
  const player = useRef<StoryPlayer | null>(null);
  // Number of the current game: a compilation that ends after a stop is ignored
  const game = useRef(0);

  const show = (current: StoryPlayer) =>
    setState({
      kind: "playing",
      scene: current.current(),
      canGoBack: current.canGoBack,
    });

  const start = async (adventure: Adventure) => {
    const number = ++game.current;
    player.current = null;
    setState({ kind: "preparing" });
    const compilation = await compiler.compile(writer.write(adventure));
    if (number !== game.current) {
      return;
    }
    if (!compilation.ok) {
      setState({ kind: "failed", errors: compilation.errors });
      return;
    }
    player.current = new StoryPlayer(compilation.story);
    show(player.current);
  };

  /** Runs an action on the player, then shows the new scene. */
  const act = (action: (current: StoryPlayer) => void) => {
    if (player.current !== null) {
      action(player.current);
      show(player.current);
    }
  };

  return {
    state,
    start,
    choose: (index: number) => act((current) => current.choose(index)),
    back: () => act((current) => current.back()),
    restart: () => act((current) => current.restart()),
    stop: () => {
      game.current++;
      player.current = null;
      setState(IDLE);
    },
  };
}
