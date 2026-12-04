import type { Adventure } from "@/lib/adventure/Adventure";
import type { GenerationRequest } from "@/lib/generation/GenerationRequest";
import type { GenerationErrorCode } from "@/lib/generation/GenerationResult";

/** Languages an idea and an adventure can be written in (functional specifications, F1). */
export const LANGUAGES = ["fr", "en"] as const;
export type Language = (typeof LANGUAGES)[number];

/** What a generator returns: the adventure with the languages declared by the model, or an error. */
export type GeneratorOutcome =
  | {
      readonly ok: true;
      readonly adventure: Adventure;
      readonly ideaLanguage: Language;
      readonly adventureLanguage: Language;
    }
  | { readonly ok: false; readonly error: GenerationErrorCode };

/** Turns an idea (and, to refine, the current adventure) into an adventure. Implemented with OpenAI, or with a fake in tests. */
export interface AdventureGenerator {
  generate(request: GenerationRequest): Promise<GeneratorOutcome>;
}
