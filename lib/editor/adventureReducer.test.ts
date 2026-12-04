import { describe, expect, it } from "vitest";
import type { Adventure } from "@/lib/adventure/Adventure";
import type { TextFieldRef } from "@/lib/adventure/text/TextField";
import {
  adventureReducer,
  type EditorState,
  INITIAL_EDITOR_STATE,
  isEdited,
} from "@/lib/editor/adventureReducer";
import { SAMPLE_ADVENTURE } from "@/tests/fixtures/sample-adventure";

const loaded: EditorState = adventureReducer(INITIAL_EDITOR_STATE, {
  type: "load",
  adventure: SAMPLE_ADVENTURE,
});

const edit = (state: EditorState, field: TextFieldRef, text: string) =>
  adventureReducer(state, { type: "editText", field, text });

/** Scenes, choices and targets, without any text. */
const structureOf = (adventure: Adventure | null) => ({
  startSceneId: adventure?.startSceneId,
  scenes: adventure?.scenes.map((scene) => ({
    id: scene.id,
    isEnding: scene.isEnding,
    choices: scene.choices.map(({ id, targetSceneId }) => ({
      id,
      targetSceneId,
    })),
  })),
});

describe("adventureReducer", () => {
  it("loads a generated adventure", () => {
    expect(loaded).toEqual({
      loaded: SAMPLE_ADVENTURE,
      adventure: SAMPLE_ADVENTURE,
    });
    expect(isEdited(loaded)).toBe(false);
  });

  it("edits the adventure title", () => {
    const state = edit(loaded, { kind: "adventureTitle" }, "New\ntitle");
    expect(state.adventure?.title).toBe("New\ntitle");
  });

  it("edits a scene title and a scene text", () => {
    let state = edit(
      loaded,
      { kind: "sceneTitle", sceneId: "scene_2" },
      "Hall",
    );
    state = edit(state, { kind: "sceneText", sceneId: "scene_2" }, "Dark.");
    const scene = state.adventure?.scenes.find(({ id }) => id === "scene_2");
    expect(scene?.title).toBe("Hall");
    expect(scene?.text).toBe("Dark.");
  });

  it("edits a choice text", () => {
    const state = edit(
      loaded,
      { kind: "choiceText", sceneId: "scene_1", choiceId: "scene_1-choice-2" },
      "Use the window",
    );
    const choices = state.adventure?.scenes[0].choices;
    expect(choices?.map(({ text }) => text)).toEqual([
      "Force the lock",
      "Use the window",
    ]);
  });

  it("changes only the targeted text and never the structure", () => {
    const state = edit(
      loaded,
      { kind: "sceneText", sceneId: "scene_3" },
      "Another text",
    );
    expect(structureOf(state.adventure)).toEqual(structureOf(SAMPLE_ADVENTURE));
    expect(
      state.adventure?.scenes.filter(
        (scene, index) => scene !== SAMPLE_ADVENTURE.scenes[index],
      ),
    ).toHaveLength(1);
    expect(state.adventure?.title).toBe(SAMPLE_ADVENTURE.title);
  });

  it("keeps the generated adventure as loaded", () => {
    const state = edit(loaded, { kind: "adventureTitle" }, "Other");
    expect(state.loaded).toBe(SAMPLE_ADVENTURE);
    expect(isEdited(state)).toBe(true);
  });

  it("leaves the state unchanged for the same text or an unknown field", () => {
    expect(
      edit(loaded, { kind: "adventureTitle" }, SAMPLE_ADVENTURE.title),
    ).toBe(loaded);
    expect(edit(loaded, { kind: "sceneText", sceneId: "unknown" }, "x")).toBe(
      loaded,
    );
    expect(
      edit(
        loaded,
        { kind: "choiceText", sceneId: "scene_1", choiceId: "unknown" },
        "x",
      ),
    ).toBe(loaded);
  });

  it("ignores an edit before any adventure is loaded", () => {
    expect(edit(INITIAL_EDITOR_STATE, { kind: "adventureTitle" }, "x")).toBe(
      INITIAL_EDITOR_STATE,
    );
  });

  it("is no longer edited once the original text is typed back", () => {
    const changed = edit(loaded, { kind: "adventureTitle" }, "Other");
    const reverted = edit(
      changed,
      { kind: "adventureTitle" },
      SAMPLE_ADVENTURE.title,
    );
    expect(isEdited(reverted)).toBe(false);
  });

  it("replaces the edited adventure when a new one is loaded", () => {
    const changed = edit(loaded, { kind: "adventureTitle" }, "Other");
    const next: Adventure = { ...SAMPLE_ADVENTURE, title: "Next" };
    const state = adventureReducer(changed, { type: "load", adventure: next });
    expect(state).toEqual({ loaded: next, adventure: next });
    expect(isEdited(state)).toBe(false);
  });
});
