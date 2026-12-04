"use client";

import { createContext } from "react";
import type { Adventure } from "@/lib/adventure/Adventure";
import type { AdventureReport } from "@/lib/adventure/AdventureReport";
import type { TextIssues } from "@/lib/adventure/text/AdventureTextChecker";
import type { TextFieldRef } from "@/lib/adventure/text/TextField";

export interface AdventureEditing {
  /** The adventure with the author's texts. */
  readonly adventure: Adventure;
  /** Problems of the texts, by field key. */
  readonly issues: TextIssues;
  /** State of every rule, and the problems of each scene (F5). */
  readonly report: AdventureReport;
  /** Replaces one text of the adventure. */
  readonly editText: (field: TextFieldRef, text: string) => void;
}

/**
 * Gives the cards and labels drawn by React Flow access to the editor,
 * without passing it through every node and edge.
 */
export const AdventureEditingContext = createContext<AdventureEditing | null>(
  null,
);
