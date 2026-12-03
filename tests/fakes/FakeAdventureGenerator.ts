import type { Adventure } from "@/lib/adventure/Adventure";
import type {
  AdventureGenerator,
  GeneratorOutcome,
  Language,
} from "@/lib/generation/AdventureGenerator";
import { SAMPLE_ADVENTURE } from "@/tests/fixtures/sample-adventure";

/** Successful outcome for an adventure, by default written in the language of the idea. */
export function successfulOutcome(
  adventure: Adventure = SAMPLE_ADVENTURE,
  ideaLanguage: Language = "en",
  adventureLanguage: Language = ideaLanguage,
): GeneratorOutcome {
  return { ok: true, adventure, ideaLanguage, adventureLanguage };
}

/** Test double: returns a chosen outcome (or throws) and records the ideas it receives. */
export class FakeAdventureGenerator implements AdventureGenerator {
  readonly receivedIdeas: string[] = [];

  constructor(
    private readonly outcome: GeneratorOutcome | Error = successfulOutcome(),
  ) {}

  async generate(idea: string): Promise<GeneratorOutcome> {
    this.receivedIdeas.push(idea);
    if (this.outcome instanceof Error) {
      throw this.outcome;
    }
    return this.outcome;
  }
}
