import type { Adventure } from "@/lib/adventure/Adventure";
import type { TextField, TextFieldRef } from "@/lib/adventure/text/TextField";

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

/** Current text of one field of an adventure; empty if the field does not exist. */
export function textOf(adventure: Adventure, ref: TextFieldRef): string {
  if (ref.kind === "adventureTitle") {
    return adventure.title;
  }
  const scene = adventure.scenes.find(({ id }) => id === ref.sceneId);
  switch (ref.kind) {
    case "sceneTitle":
      return scene?.title ?? "";
    case "sceneText":
      return scene?.text ?? "";
    case "choiceText":
      return scene?.choices.find(({ id }) => id === ref.choiceId)?.text ?? "";
  }
}
