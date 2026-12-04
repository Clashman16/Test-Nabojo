import { AdventureSchema } from "@/lib/adventure/AdventureSchema";
import type { AdventureValidator } from "@/lib/adventure/AdventureValidator";
import type { RefinementBase } from "@/lib/generation/GenerationRequest";
import type { IdeaValidator } from "@/lib/idea/IdeaValidator";

/** Maximum size of the current adventure sent back by the browser, as JSON characters. */
export const MAX_BASE_ADVENTURE_JSON_LENGTH = 20_000;

/** No base (new adventure), a checked base, or a base to refuse. */
export type RefinementBaseParseResult =
  | { readonly ok: true; readonly base: RefinementBase | null }
  | { readonly ok: false };

/**
 * Checks the refinement base received from the browser. The Server Action is a public
 * endpoint: the base is only trusted if its idea is valid and its adventure has the
 * right shape, follows the rules R1 to R11 and stays within a reasonable size.
 */
export class RefinementBaseParser {
  constructor(
    private readonly ideaValidator: IdeaValidator,
    private readonly adventureValidator: AdventureValidator,
    private readonly maxAdventureJsonLength = MAX_BASE_ADVENTURE_JSON_LENGTH,
  ) {}

  parse(raw: unknown): RefinementBaseParseResult {
    if (raw === undefined || raw === null) {
      return { ok: true, base: null };
    }
    if (typeof raw !== "object" || !("idea" in raw) || !("adventure" in raw)) {
      return { ok: false };
    }

    const { idea, adventure } = raw;
    if (
      typeof idea !== "string" ||
      !this.ideaValidator.validate(idea).isValid
    ) {
      return { ok: false };
    }

    const parsed = AdventureSchema.safeParse(adventure);
    if (
      !parsed.success ||
      JSON.stringify(parsed.data).length > this.maxAdventureJsonLength ||
      this.adventureValidator.validate(parsed.data).length > 0
    ) {
      return { ok: false };
    }

    return {
      ok: true,
      base: {
        idea: this.ideaValidator.normalize(idea),
        adventure: parsed.data,
      },
    };
  }
}
