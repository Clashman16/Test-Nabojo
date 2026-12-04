import type { AdventureValidator } from "@/lib/adventure/AdventureValidator";
import type { AdventureGenerator } from "@/lib/generation/AdventureGenerator";
import type { GenerationResult } from "@/lib/generation/GenerationResult";
import type { RefinementBaseParser } from "@/lib/generation/RefinementBaseParser";
import type { IdeaValidator } from "@/lib/idea/IdeaValidator";

/**
 * Generation use case: validates the idea and the optional refinement base,
 * generates the adventure, then checks its language (R13) and its rules (R1 to R11).
 */
export class AdventureGenerationService {
  constructor(
    private readonly ideaValidator: IdeaValidator,
    private readonly generator: AdventureGenerator,
    private readonly adventureValidator: AdventureValidator,
    private readonly baseParser: RefinementBaseParser,
  ) {}

  /**
   * @param idea the idea written by the author
   * @param rawBase to refine: the current adventure and the idea that produced it,
   *   as received from the browser (checked here); omitted for a new adventure
   */
  async generate(idea: string, rawBase?: unknown): Promise<GenerationResult> {
    if (!this.ideaValidator.validate(idea).isValid) {
      return { ok: false, error: "INVALID_IDEA" };
    }
    const parsedBase = this.baseParser.parse(rawBase);
    if (!parsedBase.ok) {
      console.warn("Generation refused: invalid refinement base");
      return { ok: false, error: "INVALID_IDEA" };
    }

    try {
      const outcome = await this.generator.generate({
        idea: this.ideaValidator.normalize(idea),
        base: parsedBase.base,
      });
      if (!outcome.ok) {
        return outcome;
      }
      if (outcome.ideaLanguage !== outcome.adventureLanguage) {
        console.warn("Generated adventure rejected: language mismatch (R13)", {
          ideaLanguage: outcome.ideaLanguage,
          adventureLanguage: outcome.adventureLanguage,
        });
        return { ok: false, error: "INVALID_ADVENTURE" };
      }
      const issues = this.adventureValidator.validate(outcome.adventure);
      if (issues.length > 0) {
        console.warn(
          `Generated adventure rejected: broken rules ${JSON.stringify(issues)}`,
        );
        return { ok: false, error: "INVALID_ADVENTURE" };
      }
      return { ok: true, adventure: outcome.adventure };
    } catch (error) {
      console.error("Unexpected error during adventure generation", error);
      return { ok: false, error: "UNKNOWN_ERROR" };
    }
  }
}
