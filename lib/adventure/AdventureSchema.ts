import { z } from "zod";

/** A choice offered at the end of a scene, leading to another scene. */
export const ChoiceSchema = z
  .object({
    id: z.string(),
    text: z.string(),
    targetSceneId: z.string(),
  })
  .readonly();

/** A scene of the adventure; an ending has no choices. */
export const SceneSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    text: z.string(),
    isEnding: z.boolean(),
    choices: z.array(ChoiceSchema).readonly(),
  })
  .readonly();

/**
 * Shape of an adventure. Business rules (R1 to R13) are checked separately
 * by AdventureValidator: a schema cannot express "exactly 2 endings".
 */
export const AdventureSchema = z
  .object({
    title: z.string(),
    startSceneId: z.string(),
    scenes: z.array(SceneSchema).readonly(),
  })
  .readonly();
