"use client";

import { createContext } from "react";
import type { TextIssues } from "@/lib/adventure/text/AdventureTextChecker";
import type { TextFieldRef } from "@/lib/adventure/text/TextField";

export interface AdventureEditing {
  /** Problems of the texts, by field key. */
  readonly issues: TextIssues;
  /** Replaces one text of the adventure. */
  readonly editText: (field: TextFieldRef, text: string) => void;
}

/**
 * Gives the cards and labels drawn by React Flow access to the editor,
 * without passing it through every node and edge.
 */
export const AdventureEditingContext = createContext<AdventureEditing>({
  issues: new Map(),
  editText: () => {},
});
