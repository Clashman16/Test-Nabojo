import {
  APIConnectionError,
  APIConnectionTimeoutError,
  APIError,
} from "openai";
import {
  ContentFilterFinishReasonError,
  LengthFinishReasonError,
} from "openai/core/error";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { GenerationErrorMapper } from "@/lib/generation/GenerationErrorMapper";

/** Builds the error the library throws for an HTTP error body `{ error: { code } }`. */
const apiError = (status: number, code?: string) =>
  APIError.generate(status, { error: { code } }, "API error", new Headers());

describe("GenerationErrorMapper", () => {
  const mapper = new GenerationErrorMapper();

  it.each([
    ["an invalid API key (401)", apiError(401), "INVALID_API_KEY"],
    [
      "an exhausted quota (429)",
      apiError(429, "insufficient_quota"),
      "QUOTA_EXCEEDED",
    ],
    [
      "a rate limit (429)",
      apiError(429, "rate_limit_exceeded"),
      "RATE_LIMITED",
    ],
    ["a server error (500)", apiError(500), "NETWORK_ERROR"],
    ["an unavailable service (503)", apiError(503), "NETWORK_ERROR"],
    ["a connection error", new APIConnectionError({}), "NETWORK_ERROR"],
    ["a timeout", new APIConnectionTimeoutError(), "NETWORK_ERROR"],
    ["a content filter", new ContentFilterFinishReasonError(), "REFUSED"],
    ["a truncated answer", new LengthFinishReasonError(), "INVALID_ADVENTURE"],
    ["invalid JSON", new SyntaxError("Unexpected token"), "INVALID_ADVENTURE"],
    [
      "JSON not matching the schema",
      z.object({ title: z.string() }).safeParse({}).error,
      "INVALID_ADVENTURE",
    ],
    ["an unknown model (404)", apiError(404), "UNKNOWN_ERROR"],
    ["any other error", new Error("boom"), "UNKNOWN_ERROR"],
  ])("maps %s", (_case, error, expected) => {
    expect(mapper.toErrorCode(error)).toBe(expected);
  });
});
