import type { AdventureValidator } from "@/lib/adventure/AdventureValidator";
import type { AdventureGenerator } from "@/lib/generation/AdventureGenerator";
import type { GenerationResult } from "@/lib/generation/GenerationResult";
import type { IdeaValidator } from "@/lib/idea/IdeaValidator";

/**
 * Generation use case: validates the idea, generates the adventure,
 * then checks its language (R13) and its rules (R1 to R11).
 */
export class AdventureGenerationService {
  constructor(
    private readonly ideaValidator: IdeaValidator,
    private readonly generator: AdventureGenerator,
    private readonly adventureValidator: AdventureValidator,
  ) {}

  async generate(idea: string): Promise<GenerationResult> {
    if (!this.ideaValidator.validate(idea).isValid) {
      return { ok: false, error: "INVALID_IDEA" };
    }

    try {
      const outcome = await this.generator.generate(
        this.ideaValidator.normalize(idea),
      );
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
