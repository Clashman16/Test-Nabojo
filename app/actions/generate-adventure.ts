"use server";

import type { GenerationResult } from "@/lib/generation/GenerationResult";
import { createAdventureGenerationService } from "@/lib/server/composition";

/**
 * Server Action called by the browser to generate an adventure from an idea.
 * With a base (current adventure and the idea that produced it), the adventure is refined.
 * Like any Server Action it is a public endpoint: the inputs are checked again here.
 */
export async function generateAdventure(
  idea: unknown,
  base?: unknown,
): Promise<GenerationResult> {
  if (typeof idea !== "string") {
    return { ok: false, error: "INVALID_IDEA" };
  }
  return createAdventureGenerationService().generate(idea, base);
}
