import type { Adventure, Scene } from "@/lib/adventure/Adventure";
import { adventureTextFields } from "@/lib/adventure/text/AdventureTextFields";
import type { TextFieldRef } from "@/lib/adventure/text/TextField";

/** The adventure as generated (`loaded`) and as edited by the author (`adventure`). */
export interface EditorState {
  readonly loaded: Adventure | null;
  readonly adventure: Adventure | null;
}

export type EditorAction =
  /** A new adventure was generated: it replaces the edited one. */
  | { readonly type: "load"; readonly adventure: Adventure }
  /** The author changed one text. The structure is never changed. */
  | {
      readonly type: "editText";
      readonly field: TextFieldRef;
      readonly text: string;
    };

export const INITIAL_EDITOR_STATE: EditorState = {
  loaded: null,
  adventure: null,
};

/** Pure state transition of the text editor (F4). */
export function adventureReducer(
  state: EditorState,
  action: EditorAction,
): EditorState {
  switch (action.type) {
    case "load":
      return { loaded: action.adventure, adventure: action.adventure };
    case "editText": {
      if (state.adventure === null) {
        return state;
      }
      const edited = withText(state.adventure, action.field, action.text);
      return edited === state.adventure
        ? state
        : { ...state, adventure: edited };
    }
  }
}

/** Copy of the adventure with one text replaced; the same object if nothing changes. */
function withText(
  adventure: Adventure,
  field: TextFieldRef,
  text: string,
): Adventure {
  if (field.kind === "adventureTitle") {
    return adventure.title === text ? adventure : { ...adventure, title: text };
  }
  let changed = false;
  const scenes = adventure.scenes.map((scene) => {
    if (scene.id !== field.sceneId) {
      return scene;
    }
    const edited = sceneWithText(scene, field, text);
    changed ||= edited !== scene;
    return edited;
  });
  return changed ? { ...adventure, scenes } : adventure;
}

function sceneWithText(
  scene: Scene,
  field: Exclude<TextFieldRef, { kind: "adventureTitle" }>,
  text: string,
): Scene {
  switch (field.kind) {
    case "sceneTitle":
      return scene.title === text ? scene : { ...scene, title: text };
    case "sceneText":
      return scene.text === text ? scene : { ...scene, text };
    case "choiceText": {
      let changed = false;
      const choices = scene.choices.map((choice) => {
        if (choice.id !== field.choiceId || choice.text === text) {
          return choice;
        }
        changed = true;
        return { ...choice, text };
      });
      return changed ? { ...scene, choices } : scene;
    }
  }
}

/** True when at least one text differs from the adventure as generated (a text typed back counts as unchanged). */
export function isEdited(state: EditorState): boolean {
  if (state.adventure === state.loaded) {
    return false;
  }
  if (state.adventure === null || state.loaded === null) {
    return true;
  }
  const loadedTexts = adventureTextFields(state.loaded);
  return adventureTextFields(state.adventure).some(
    (field, index) => field.text !== loadedTexts[index]?.text,
  );
}
