"use server";

import type { GenerationResult } from "@/lib/generation/GenerationResult";
import { createAdventureGenerationService } from "@/lib/server/composition";

/**
 * Server Action called by the browser to generate an adventure from an idea.
 * Like any Server Action it is a public endpoint: the input is checked again here.
 */
export async function generateAdventure(
  idea: unknown,
): Promise<GenerationResult> {
  if (typeof idea !== "string") {
    return { ok: false, error: "INVALID_IDEA" };
  }
  return createAdventureGenerationService().generate(idea);
}
