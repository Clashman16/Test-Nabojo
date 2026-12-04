/** Nature of an editable text: the rules differ for choice texts (R12). */
export type TextFieldKind =
  "adventureTitle" | "sceneTitle" | "sceneText" | "choiceText";

/** Designates one editable text of an adventure. */
export type TextFieldRef =
  | { readonly kind: "adventureTitle" }
  | { readonly kind: "sceneTitle"; readonly sceneId: string }
  | { readonly kind: "sceneText"; readonly sceneId: string }
  | {
      readonly kind: "choiceText";
      readonly sceneId: string;
      readonly choiceId: string;
    };

/** An editable text with the field it comes from. */
export interface TextField {
  readonly ref: TextFieldRef;
  readonly text: string;
}

/** Stable text key of a field, e.g. "choiceText:scene_1:scene_1-choice-2". */
export function textFieldKey(ref: TextFieldRef): string {
  switch (ref.kind) {
    case "adventureTitle":
      return ref.kind;
    case "sceneTitle":
    case "sceneText":
      return `${ref.kind}:${ref.sceneId}`;
    case "choiceText":
      return `${ref.kind}:${ref.sceneId}:${ref.choiceId}`;
  }
}
