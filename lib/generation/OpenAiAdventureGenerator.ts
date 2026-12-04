import "server-only";
import type OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import type {
  AdventureGenerator,
  GeneratorOutcome,
} from "@/lib/generation/AdventureGenerator";
import {
  ADVENTURE_INSTRUCTIONS,
  buildAdventureInput,
} from "@/lib/generation/adventurePrompt";
import type { GenerationRequest } from "@/lib/generation/GenerationRequest";
import { GeneratedAdventureMapper } from "@/lib/generation/GeneratedAdventureMapper";
import { GeneratedAdventureSchema } from "@/lib/generation/GeneratedAdventureSchema";
import { GenerationErrorMapper } from "@/lib/generation/GenerationErrorMapper";

/** Name given to the structured output format sent to OpenAI. */
const RESPONSE_FORMAT_NAME = "adventure";

/** Generates (or refines) an adventure with a single call to the OpenAI Responses API. */
export class OpenAiAdventureGenerator implements AdventureGenerator {
  constructor(
    private readonly client: OpenAI,
    private readonly model: string,
    private readonly mapper = new GeneratedAdventureMapper(),
    private readonly errorMapper = new GenerationErrorMapper(),
  ) {}

  async generate(request: GenerationRequest): Promise<GeneratorOutcome> {
    try {
      const response = await this.client.responses.parse({
        model: this.model,
        instructions: ADVENTURE_INSTRUCTIONS,
        input: buildAdventureInput(request),
        text: {
          format: zodTextFormat(GeneratedAdventureSchema, RESPONSE_FORMAT_NAME),
        },
      });

      const isRefused = response.output.some(
        (item) =>
          item.type === "message" &&
          item.content.some((part) => part.type === "refusal"),
      );
      if (isRefused) {
        return { ok: false, error: "REFUSED" };
      }

      const generated = response.output_parsed;
      if (generated === null) {
        console.warn("OpenAI returned no parsable adventure");
        return { ok: false, error: "INVALID_ADVENTURE" };
      }
      return {
        ok: true,
        adventure: this.mapper.toAdventure(generated),
        ideaLanguage: generated.ideaLanguage,
        adventureLanguage: generated.adventureLanguage,
      };
    } catch (error) {
      const code = this.errorMapper.toErrorCode(error);
      if (code === "UNKNOWN_ERROR" || code === "INVALID_ADVENTURE") {
        console.error(`OpenAI generation failed (${code})`, error);
      }
      return { ok: false, error: code };
    }
  }
}
