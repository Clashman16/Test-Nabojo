import type { z } from "zod";
import type {
  AdventureSchema,
  ChoiceSchema,
  SceneSchema,
} from "@/lib/adventure/AdventureSchema";

/** Read-only data types, inferred from the Zod schema (single source of truth). */
export type Choice = z.infer<typeof ChoiceSchema>;
export type Scene = z.infer<typeof SceneSchema>;
export type Adventure = z.infer<typeof AdventureSchema>;
