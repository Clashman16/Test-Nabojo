import "server-only";
import OpenAI from "openai";
import { createAdventureValidator } from "@/lib/adventure/createAdventureValidator";
import { AdventureGenerationService } from "@/lib/generation/AdventureGenerationService";
import type { AdventureGenerator } from "@/lib/generation/AdventureGenerator";
import { MissingApiKeyGenerator } from "@/lib/generation/MissingApiKeyGenerator";
import { OpenAiAdventureGenerator } from "@/lib/generation/OpenAiAdventureGenerator";
import { RefinementBaseParser } from "@/lib/generation/RefinementBaseParser";
import { IdeaValidator } from "@/lib/idea/IdeaValidator";

/** Model used when OPENAI_MODEL is not set in .env.local. */
export const DEFAULT_OPENAI_MODEL = "gpt-5.4-mini";

/** Maximum waiting time for the OpenAI answer, in milliseconds. */
const OPENAI_TIMEOUT_MS = 60_000;

function createGenerator(): AdventureGenerator {
  // Read at request time, never at module load: the build and CI run without a key
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    return new MissingApiKeyGenerator();
  }
  const client = new OpenAI({
    apiKey,
    timeout: OPENAI_TIMEOUT_MS,
    // No automatic retry: one click sends one request (F2)
    maxRetries: 0,
  });
  const model = process.env.OPENAI_MODEL?.trim() || DEFAULT_OPENAI_MODEL;
  return new OpenAiAdventureGenerator(client, model);
}

/** Assembles the generation service with its server-side dependencies. */
export function createAdventureGenerationService(): AdventureGenerationService {
  const ideaValidator = new IdeaValidator();
  const adventureValidator = createAdventureValidator();
  return new AdventureGenerationService(
    ideaValidator,
    createGenerator(),
    adventureValidator,
    new RefinementBaseParser(ideaValidator, adventureValidator),
  );
}
