import { z } from "zod";
import { LANGUAGES } from "@/lib/generation/AdventureGenerator";

/**
 * Shape of the JSON the model must return (OpenAI structured outputs).
 * Every field is required; counts and links are checked by the rules, not here.
 */
export const GeneratedAdventureSchema = z.object({
  ideaLanguage: z
    .enum(LANGUAGES)
    .describe("Language the idea of the author is written in"),
  adventureLanguage: z
    .enum(LANGUAGES)
    .describe("Language the adventure is written in"),
  title: z.string().describe("Title of the whole adventure"),
  startSceneId: z.string().describe("Identifier of the first scene"),
  scenes: z.array(
    z.object({
      id: z.string().describe('Unique identifier, e.g. "scene_1", "ending_1"'),
      title: z.string(),
      text: z.string().describe("Narrative text of the scene"),
      isEnding: z.boolean(),
      choices: z.array(
        z.object({
          text: z.string().describe("Text of the choice shown to the player"),
          targetSceneId: z.string().describe("Identifier of the next scene"),
        }),
      ),
    }),
  ),
});

export type GeneratedAdventure = z.infer<typeof GeneratedAdventureSchema>;
