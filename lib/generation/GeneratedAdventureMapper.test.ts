import { describe, expect, it } from "vitest";
import { GeneratedAdventureMapper } from "@/lib/generation/GeneratedAdventureMapper";
import type { GeneratedAdventure } from "@/lib/generation/GeneratedAdventureSchema";

const GENERATED: GeneratedAdventure = {
  ideaLanguage: "fr",
  adventureLanguage: "fr",
  title: "La clé perdue",
  startSceneId: "scene_1",
  scenes: [
    {
      id: "scene_1",
      title: "La porte",
      text: "Une vieille porte.",
      isEnding: false,
      choices: [
        { text: "Entrer", targetSceneId: "ending_1" },
        { text: "Partir", targetSceneId: "ending_2" },
      ],
    },
    {
      id: "ending_1",
      title: "Le trésor",
      text: "Un coffre plein d'or.",
      isEnding: true,
      choices: [],
    },
  ],
};

describe("GeneratedAdventureMapper", () => {
  const mapper = new GeneratedAdventureMapper();

  it("adds an identifier to every choice", () => {
    const adventure = mapper.toAdventure(GENERATED);

    expect(adventure.scenes[0].choices).toEqual([
      { id: "scene_1-choice-1", text: "Entrer", targetSceneId: "ending_1" },
      { id: "scene_1-choice-2", text: "Partir", targetSceneId: "ending_2" },
    ]);
  });

  it("keeps the title, start scene and scenes, without the language fields", () => {
    const adventure = mapper.toAdventure(GENERATED);

    expect(adventure).not.toHaveProperty("ideaLanguage");
    expect(adventure).not.toHaveProperty("adventureLanguage");
    expect(adventure.title).toBe("La clé perdue");
    expect(adventure.startSceneId).toBe("scene_1");
    expect(adventure.scenes[1]).toEqual({
      id: "ending_1",
      title: "Le trésor",
      text: "Un coffre plein d'or.",
      isEnding: true,
      choices: [],
    });
  });
});
