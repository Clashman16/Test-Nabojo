"use client";

import { useCallback, useMemo, useReducer } from "react";
import type { Adventure } from "@/lib/adventure/Adventure";
import {
  AdventureTextChecker,
  type TextIssues,
} from "@/lib/adventure/text/AdventureTextChecker";
import type { TextFieldRef } from "@/lib/adventure/text/TextField";
import {
  adventureReducer,
  INITIAL_EDITOR_STATE,
  isEdited,
} from "@/lib/editor/adventureReducer";

const textChecker = new AdventureTextChecker();
const NO_ISSUES: TextIssues = new Map();

/**
 * Text editing of the generated adventure (F4). Each newly generated adventure
 * replaces the edited one; the author can then change its texts, never its structure.
 */
export function useAdventureEditor(generated: Adventure | null) {
  const [state, dispatch] = useReducer(adventureReducer, INITIAL_EDITOR_STATE);

  // A new adventure was generated: loaded during this render, before anything is shown
  // (React's pattern for state that follows a prop, instead of an effect)
  if (generated !== null && generated !== state.loaded) {
    dispatch({ type: "load", adventure: generated });
  }

  const issues = useMemo(
    () =>
      state.adventure === null ? NO_ISSUES : textChecker.check(state.adventure),
    [state.adventure],
  );

  const editText = useCallback(
    (field: TextFieldRef, text: string) =>
      dispatch({ type: "editText", field, text }),
    [],
  );

  return {
    /** The adventure with the author's texts. */
    adventure: state.adventure,
    /** The adventure as generated: its structure gives the graph layout. */
    loaded: state.loaded,
    /** Problems of the texts, by field key. */
    issues,
    /** While true, Refine (and later Play and Export) is disabled. */
    hasTextErrors: issues.size > 0,
    /** True when a text differs from the generated one. */
    isModified: isEdited(state),
    editText,
  };
}
