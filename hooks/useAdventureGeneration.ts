"use client";

import { startTransition, useActionState, useRef } from "react";
import { generateAdventure } from "@/app/actions/generate-adventure";
import type { Adventure } from "@/lib/adventure/Adventure";
import type { GenerationErrorCode } from "@/lib/generation/GenerationResult";

/** Last generated adventure, and the error of the last attempt if it failed. */
interface GenerationState {
  readonly adventure: Adventure | null;
  readonly error: GenerationErrorCode | null;
}

const INITIAL_STATE: GenerationState = { adventure: null, error: null };

/**
 * Calls the generateAdventure Server Action and keeps its result.
 * A failure keeps the previous adventure; only one request runs at a time.
 */
export function useAdventureGeneration() {
  const isRequestRunning = useRef(false);

  const [state, dispatch, isGenerating] = useActionState(
    async (
      previous: GenerationState,
      idea: string,
    ): Promise<GenerationState> => {
      try {
        const result = await generateAdventure(idea);
        return result.ok
          ? { adventure: result.adventure, error: null }
          : { adventure: previous.adventure, error: result.error };
      } catch {
        // The server could not be reached (e.g. the dev server was stopped)
        return { adventure: previous.adventure, error: "NETWORK_ERROR" };
      } finally {
        isRequestRunning.current = false;
      }
    },
    INITIAL_STATE,
  );

  const generate = (idea: string) => {
    // Guards against a double click sent before the button is disabled
    if (isRequestRunning.current) {
      return;
    }
    isRequestRunning.current = true;
    startTransition(() => dispatch(idea));
  };

  return {
    adventure: state.adventure,
    error: state.error,
    isGenerating,
    generate,
  };
}
