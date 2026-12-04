import type { Story } from "inkjs/full";
import { SCENE_TITLE_TAG } from "@/lib/ink/InkWriter";
import type { PlayerScene } from "@/lib/play/PlayerScene";

const SCENE_TITLE_PREFIX = `${SCENE_TITLE_TAG}:`;

/** A step already played: the state of the story before the choice, and the scene shown then. */
interface PlayedStep {
  readonly state: string;
  readonly scene: PlayerScene;
}

/**
 * Plays a compiled Ink story scene by scene (F6): the current scene, a choice,
 * going back one scene, and starting again. Going back restores a state saved
 * before each choice, so nothing has to be played again.
 */
export class StoryPlayer {
  private readonly history: PlayedStep[] = [];
  private scene: PlayerScene;

  constructor(private readonly story: Story) {
    this.scene = this.readScene();
  }

  current(): PlayerScene {
    return this.scene;
  }

  /** False on the start scene: there is nothing to go back to. */
  get canGoBack(): boolean {
    return this.history.length > 0;
  }

  /** Follows a choice of the current scene; an unknown index does nothing. */
  choose(index: number): void {
    if (index < 0 || index >= this.story.currentChoices.length) {
      return;
    }
    this.history.push({ state: this.story.state.ToJson(), scene: this.scene });
    this.story.ChooseChoiceIndex(index);
    this.scene = this.readScene();
  }

  /** Goes back to the scene shown before the last choice; does nothing on the start scene. */
  back(): void {
    const previous = this.history.pop();
    if (previous === undefined) {
      return;
    }
    this.story.state.LoadJson(previous.state);
    this.scene = previous.scene;
  }

  /** Starts again from the start scene. */
  restart(): void {
    this.history.length = 0;
    this.story.ResetState();
    this.scene = this.readScene();
  }

  /** Reads the text of the scene up to its choices, with the title from its tag. */
  private readScene(): PlayerScene {
    const lines: string[] = [];
    const tags: string[] = [];
    while (this.story.canContinue) {
      lines.push(this.story.Continue() ?? "");
      tags.push(...(this.story.currentTags ?? []));
    }
    const titleTag = tags.find((tag) => tag.startsWith(SCENE_TITLE_PREFIX));
    const choices = this.story.currentChoices.map((choice) => choice.text);

    return {
      title: titleTag?.slice(SCENE_TITLE_PREFIX.length).trim() ?? "",
      paragraphs: lines
        .flatMap((line) => line.split("\n"))
        .map((line) => line.trim())
        .filter((line) => line.length > 0),
      choices,
      isEnding: choices.length === 0,
    };
  }
}
