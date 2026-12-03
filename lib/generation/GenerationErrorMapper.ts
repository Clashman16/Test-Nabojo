import "server-only";
import {
  APIConnectionError,
  AuthenticationError,
  InternalServerError,
  RateLimitError,
} from "openai";
import {
  ContentFilterFinishReasonError,
  LengthFinishReasonError,
} from "openai/core/error";
import { ZodError } from "zod";
import type { GenerationErrorCode } from "@/lib/generation/GenerationResult";

/** OpenAI error code sent when the account has no credit left. */
const INSUFFICIENT_QUOTA_CODE = "insufficient_quota";

/** Translates an error thrown by the OpenAI library into a business error code. */
export class GenerationErrorMapper {
  toErrorCode(error: unknown): GenerationErrorCode {
    if (error instanceof AuthenticationError) {
      return "INVALID_API_KEY";
    }
    if (error instanceof RateLimitError) {
      return error.code === INSUFFICIENT_QUOTA_CODE
        ? "QUOTA_EXCEEDED"
        : "RATE_LIMITED";
    }
    // APIConnectionTimeoutError extends APIConnectionError
    if (
      error instanceof APIConnectionError ||
      error instanceof InternalServerError
    ) {
      return "NETWORK_ERROR";
    }
    if (error instanceof ContentFilterFinishReasonError) {
      return "REFUSED";
    }
    // Truncated answer, invalid JSON, or JSON not matching the expected schema
    if (
      error instanceof LengthFinishReasonError ||
      error instanceof SyntaxError ||
      error instanceof ZodError
    ) {
      return "INVALID_ADVENTURE";
    }
    return "UNKNOWN_ERROR";
  }
}
