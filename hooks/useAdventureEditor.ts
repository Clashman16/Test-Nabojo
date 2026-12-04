"use client";

import { useCallback, useMemo, useReducer } from "react";
import type { Adventure } from "@/lib/adventure/Adventure";
import { createAdventureChecker } from "@/lib/adventure/createAdventureChecker";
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
const ruleChecker = createAdventureChecker();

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

  // State of every rule, recomputed on each change (F5)
  const report = useMemo(
    () =>
      state.adventure === null ? null : ruleChecker.check(state.adventure),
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
    /** While true, Refine is disabled: the server needs texts without errors. */
    hasTextErrors: issues.size > 0,
    /** State of every rule, for the banner and the cards; null without an adventure. */
    report,
    /** While false, Play and Export (F6, F7) are disabled. */
    isValid: report?.isValid ?? false,
    /** True when a text differs from the generated one. */
    isModified: isEdited(state),
    editText,
  };
}
