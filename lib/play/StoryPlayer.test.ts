import { beforeEach, describe, expect, it } from "vitest";
import type { Adventure } from "@/lib/adventure/Adventure";
import { InkjsCompiler } from "@/lib/ink/InkCompiler";
import { InkWriter } from "@/lib/ink/InkWriter";
import { StoryPlayer } from "@/lib/play/StoryPlayer";
import { SAMPLE_ADVENTURE, withScene } from "@/tests/fixtures/sample-adventure";

const compiler = new InkjsCompiler();
const writer = new InkWriter();

async function playerFor(adventure: Adventure): Promise<StoryPlayer> {
  const compilation = await compiler.compile(writer.write(adventure));
  if (!compilation.ok) {
    throw new Error(compilation.errors.join("\n"));
  }
  return new StoryPlayer(compilation.story);
}

/** The scene as the player should show it. */
const sceneOf = (sceneId: string) => {
  const scene = SAMPLE_ADVENTURE.scenes.find(({ id }) => id === sceneId);
  if (scene === undefined) {
    throw new Error(`unknown scene ${sceneId}`);
  }
  return {
    title: scene.title,
    paragraphs: [scene.text],
    choices: scene.choices.map(({ text }) => text),
    isEnding: scene.isEnding,
  };
};

const choiceIndex = (player: StoryPlayer, text: string) =>
  player.current().choices.indexOf(text);

describe("StoryPlayer", () => {
  let player: StoryPlayer;

  beforeEach(async () => {
    player = await playerFor(SAMPLE_ADVENTURE);
  });

  it("starts on the start scene, with nothing to go back to", () => {
    expect(player.current()).toEqual(sceneOf("scene_1"));
    expect(player.canGoBack).toBe(false);
  });

  it("leads each choice to its target scene", () => {
    for (const choice of SAMPLE_ADVENTURE.scenes[0].choices) {
      player.restart();
      player.choose(choiceIndex(player, choice.text));
      expect(player.current()).toEqual(sceneOf(choice.targetSceneId));
    }
  });

  it("reaches both endings, without choices", () => {
    player.choose(choiceIndex(player, "Force the lock"));
    player.choose(choiceIndex(player, "Go back home"));
    expect(player.current()).toEqual(sceneOf("ending_1"));
    expect(player.current().isEnding).toBe(true);

    player.restart();
    player.choose(choiceIndex(player, "Climb through the window"));
    player.choose(choiceIndex(player, "Open the chest"));
    expect(player.current()).toEqual(sceneOf("ending_2"));
    expect(player.current().choices).toEqual([]);
  });

  it("goes back scene by scene to the start, then does nothing", () => {
    player.choose(choiceIndex(player, "Force the lock"));
    player.choose(choiceIndex(player, "Light a torch"));
    player.choose(choiceIndex(player, "Leave it closed"));
    expect(player.current()).toEqual(sceneOf("ending_1"));

    player.back();
    expect(player.current()).toEqual(sceneOf("scene_3"));
    player.back();
    expect(player.current()).toEqual(sceneOf("scene_2"));
    player.back();
    expect(player.current()).toEqual(sceneOf("scene_1"));
    expect(player.canGoBack).toBe(false);

    player.back();
    expect(player.current()).toEqual(sceneOf("scene_1"));
  });

  it("plays on correctly after going back", () => {
    player.choose(choiceIndex(player, "Force the lock"));
    player.back();
    player.choose(choiceIndex(player, "Climb through the window"));
    expect(player.current()).toEqual(sceneOf("scene_3"));
  });

  it("restarts from an ending", () => {
    player.choose(choiceIndex(player, "Climb through the window"));
    player.choose(choiceIndex(player, "Open the chest"));

    player.restart();
    expect(player.current()).toEqual(sceneOf("scene_1"));
    expect(player.canGoBack).toBe(false);
  });

  it("ignores an unknown choice", () => {
    player.choose(5);
    player.choose(-1);
    expect(player.current()).toEqual(sceneOf("scene_1"));
    expect(player.canGoBack).toBe(false);
  });

  it("shows each line of a scene text as a paragraph", async () => {
    const multiline = await playerFor(
      withScene("scene_1", (scene) => ({
        ...scene,
        text: "First line.\n\nSecond line.",
      })),
    );
    expect(multiline.current().paragraphs).toEqual([
      "First line.",
      "Second line.",
    ]);
  });
});
