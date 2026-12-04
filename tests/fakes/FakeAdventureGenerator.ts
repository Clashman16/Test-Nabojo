import type { Adventure } from "@/lib/adventure/Adventure";
import type {
  AdventureGenerator,
  GeneratorOutcome,
  Language,
} from "@/lib/generation/AdventureGenerator";
import type { GenerationRequest } from "@/lib/generation/GenerationRequest";
import { SAMPLE_ADVENTURE } from "@/tests/fixtures/sample-adventure";

/** Successful outcome for an adventure, by default written in the language of the idea. */
export function successfulOutcome(
  adventure: Adventure = SAMPLE_ADVENTURE,
  ideaLanguage: Language = "en",
  adventureLanguage: Language = ideaLanguage,
): GeneratorOutcome {
  return { ok: true, adventure, ideaLanguage, adventureLanguage };
}

/** Test double: returns a chosen outcome (or throws) and records the requests it receives. */
export class FakeAdventureGenerator implements AdventureGenerator {
  readonly receivedRequests: GenerationRequest[] = [];

  /** Ideas of the received requests, in order. */
  get receivedIdeas(): string[] {
    return this.receivedRequests.map((request) => request.idea);
  }

  constructor(
    private readonly outcome: GeneratorOutcome | Error = successfulOutcome(),
  ) {}

  async generate(request: GenerationRequest): Promise<GeneratorOutcome> {
    this.receivedRequests.push(request);
    if (this.outcome instanceof Error) {
      throw this.outcome;
    }
    return this.outcome;
  }
}
