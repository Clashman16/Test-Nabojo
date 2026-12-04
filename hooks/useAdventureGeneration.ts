"use client";

import { startTransition, useActionState, useRef } from "react";
import { generateAdventure } from "@/app/actions/generate-adventure";
import type { Adventure } from "@/lib/adventure/Adventure";
import type { RefinementBase } from "@/lib/generation/GenerationRequest";
import type { GenerationErrorCode } from "@/lib/generation/GenerationResult";

/** Last generated adventure with the idea that produced it, and the error of the last attempt. */
interface GenerationState {
  readonly base: RefinementBase | null;
  readonly error: GenerationErrorCode | null;
}

/** "refine" reworks the current adventure; "new" starts a completely new one. */
type GenerationMode = "refine" | "new";

interface GenerationCall {
  readonly idea: string;
  readonly mode: GenerationMode;
  /** When refining: the adventure with the author's texts, sent instead of the generated one. */
  readonly edited?: Adventure;
}

const INITIAL_STATE: GenerationState = { base: null, error: null };

/**
 * Calls the generateAdventure Server Action and keeps its result.
 * A failure keeps the previous adventure; only one request runs at a time.
 */
export function useAdventureGeneration() {
  const isRequestRunning = useRef(false);

  const [state, dispatch, isGenerating] = useActionState(
    async (
      previous: GenerationState,
      { idea, mode, edited }: GenerationCall,
    ): Promise<GenerationState> => {
      try {
        const base =
          mode === "refine" && previous.base !== null
            ? {
                idea: previous.base.idea,
                adventure: edited ?? previous.base.adventure,
              }
            : null;
        const result = await generateAdventure(idea, base ?? undefined);
        return result.ok
          ? { base: { idea, adventure: result.adventure }, error: null }
          : { base: previous.base, error: result.error };
      } catch {
        // The server could not be reached (e.g. the dev server was stopped)
        return { base: previous.base, error: "NETWORK_ERROR" };
      } finally {
        isRequestRunning.current = false;
      }
    },
    INITIAL_STATE,
  );

  const run = (call: GenerationCall) => {
    // Guards against a double click sent before the buttons are disabled
    if (isRequestRunning.current) {
      return;
    }
    isRequestRunning.current = true;
    startTransition(() => dispatch(call));
  };

  return {
    adventure: state.base?.adventure ?? null,
    error: state.error,
    isGenerating,
    /**
     * Reworks the current adventure from the idea (or generates one if there is none yet).
     * `edited` carries the author's texts, so that the model keeps them.
     */
    refine: (idea: string, edited?: Adventure) =>
      run({ idea, mode: "refine", edited }),
    /** Generates a completely new adventure, ignoring the current one. */
    generateNew: (idea: string) => run({ idea, mode: "new" }),
  };
}
