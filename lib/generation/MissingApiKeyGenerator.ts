import type {
  AdventureGenerator,
  GeneratorOutcome,
} from "@/lib/generation/AdventureGenerator";

/** Generator used when no API key is configured: always reports it, without any network call. */
export class MissingApiKeyGenerator implements AdventureGenerator {
  async generate(): Promise<GeneratorOutcome> {
    return { ok: false, error: "MISSING_API_KEY" };
  }
}
