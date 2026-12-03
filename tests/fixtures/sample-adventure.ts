import type { Adventure, Scene } from "@/lib/adventure/Adventure";

/**
 * Frozen sample adventure that follows every rule (R1 to R13):
 * 5 scenes including 2 endings, no loop, every scene reachable.
 *
 *   scene_1 → scene_2, scene_3
 *   scene_2 → scene_3, ending_1   (a single ending and another scene)
 *   scene_3 → ending_1, ending_2  (both endings, nothing else)
 */
export const SAMPLE_ADVENTURE: Adventure = {
  title: "The Lost Key",
  startSceneId: "scene_1",
  scenes: [
    {
      id: "scene_1",
      title: "The Locked Door",
      text: "You stand in front of an old door. The odds look 50/50.",
      isEnding: false,
      choices: [
        {
          id: "scene_1-choice-1",
          text: "Force the lock",
          targetSceneId: "scene_2",
        },
        {
          id: "scene_1-choice-2",
          text: "Climb through the window",
          targetSceneId: "scene_3",
        },
      ],
    },
    {
      id: "scene_2",
      title: "The Dark Hall",
      text: "The door creaks open onto a dark hall.",
      isEnding: false,
      choices: [
        {
          id: "scene_2-choice-1",
          text: "Light a torch",
          targetSceneId: "scene_3",
        },
        {
          id: "scene_2-choice-2",
          text: "Go back home",
          targetSceneId: "ending_1",
        },
      ],
    },
    {
      id: "scene_3",
      title: "The Attic",
      text: "A small chest lies under the dusty roof.",
      isEnding: false,
      choices: [
        {
          id: "scene_3-choice-1",
          text: "Leave it closed",
          targetSceneId: "ending_1",
        },
        {
          id: "scene_3-choice-2",
          text: "Open the chest",
          targetSceneId: "ending_2",
        },
      ],
    },
    {
      id: "ending_1",
      title: "Home Again",
      text: "You go home, the mystery unsolved.",
      isEnding: true,
      choices: [],
    },
    {
      id: "ending_2",
      title: "The Treasure",
      text: "The chest is full of gold coins.",
      isEnding: true,
      choices: [],
    },
  ],
};

/** Returns a copy of the sample adventure where one scene is replaced by the result of `change`. */
export function withScene(
  sceneId: string,
  change: (scene: Scene) => Scene,
  adventure: Adventure = SAMPLE_ADVENTURE,
): Adventure {
  return {
    ...adventure,
    scenes: adventure.scenes.map((scene) =>
      scene.id === sceneId ? change(scene) : scene,
    ),
  };
}
