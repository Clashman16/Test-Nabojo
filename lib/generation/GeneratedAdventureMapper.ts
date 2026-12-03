import type { Adventure } from "@/lib/adventure/Adventure";
import type { GeneratedAdventure } from "@/lib/generation/GeneratedAdventureSchema";

/** Converts the model response into the domain model, adding choice identifiers. */
export class GeneratedAdventureMapper {
  toAdventure(generated: GeneratedAdventure): Adventure {
    return {
      title: generated.title,
      startSceneId: generated.startSceneId,
      scenes: generated.scenes.map((scene) => ({
        id: scene.id,
        title: scene.title,
        text: scene.text,
        isEnding: scene.isEnding,
        choices: scene.choices.map((choice, index) => ({
          id: `${scene.id}-choice-${index + 1}`,
          text: choice.text,
          targetSceneId: choice.targetSceneId,
        })),
      })),
    };
  }
}
