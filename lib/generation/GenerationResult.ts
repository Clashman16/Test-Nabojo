import type { Adventure } from "@/lib/adventure/Adventure";

/** Expected reasons why a generation fails; each one has its own message in the browser. */
export type GenerationErrorCode =
  | "INVALID_IDEA"
  | "MISSING_API_KEY"
  | "INVALID_API_KEY"
  | "NETWORK_ERROR"
  | "RATE_LIMITED"
  | "QUOTA_EXCEEDED"
  | "REFUSED"
  | "INVALID_ADVENTURE"
  | "UNKNOWN_ERROR";

/** Outcome of a generation, returned as a value (never thrown) by the server action. */
export type GenerationResult =
  | { readonly ok: true; readonly adventure: Adventure }
  | { readonly ok: false; readonly error: GenerationErrorCode };
