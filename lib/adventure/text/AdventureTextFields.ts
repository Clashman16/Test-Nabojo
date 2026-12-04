import type { Adventure } from "@/lib/adventure/Adventure";
import type { TextField } from "@/lib/adventure/text/TextField";

/** Lists every editable text of an adventure: its title, then each scene and its choices. */
export function adventureTextFields(
  adventure: Adventure,
): readonly TextField[] {
  return [
    { ref: { kind: "adventureTitle" }, text: adventure.title },
    ...adventure.scenes.flatMap((scene): TextField[] => [
      { ref: { kind: "sceneTitle", sceneId: scene.id }, text: scene.title },
      { ref: { kind: "sceneText", sceneId: scene.id }, text: scene.text },
      ...scene.choices.map((choice): TextField => ({
        ref: { kind: "choiceText", sceneId: scene.id, choiceId: choice.id },
        text: choice.text,
      })),
    ]),
  ];
}
