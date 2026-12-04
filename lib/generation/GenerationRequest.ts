import type { Adventure } from "@/lib/adventure/Adventure";

/** Starting point of a refinement: the current adventure and the idea that produced it. */
export interface RefinementBase {
  readonly idea: string;
  readonly adventure: Adventure;
}

/**
 * What the generator receives: the idea alone for a new adventure,
 * or the idea with a base to refine the current adventure.
 */
export interface GenerationRequest {
  readonly idea: string;
  readonly base: RefinementBase | null;
}
