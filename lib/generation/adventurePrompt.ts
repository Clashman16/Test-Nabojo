import type { TextFieldKind } from "@/lib/adventure/text/TextField";
import { TEXT_LIMITS } from "@/lib/adventure/text/textLimits";
import type { GenerationRequest } from "@/lib/generation/GenerationRequest";

/** Share of each limit (R14) given to the model: it often writes a little more than asked. */
const PROMPT_LIMIT_SHARE = 0.8;

/** Length limits stated in the prompt, below the real ones (R14). */
export const PROMPT_LIMITS: Readonly<Record<TextFieldKind, number>> = {
  adventureTitle: promptLimit("adventureTitle"),
  sceneTitle: promptLimit("sceneTitle"),
  sceneText: promptLimit("sceneText"),
  choiceText: promptLimit("choiceText"),
};

function promptLimit(kind: TextFieldKind): number {
  return Math.floor(TEXT_LIMITS[kind].maxLength * PROMPT_LIMIT_SHARE);
}

/** Instructions sent to the model with every idea (functional specifications, section 3). */
export const ADVENTURE_INSTRUCTIONS = `You write short interactive "choose your own adventure" stories.
The user message is the idea of the author. Turn it into one adventure that follows ALL the rules below.

Method (follow it in this order)
1. Choose N, the number of non-ending scenes: 2, 3 or 4. The adventure then has exactly N + 2 scenes.
2. The scene identifiers are exactly "scene_1" ... "scene_N", then "ending_1" and "ending_2". Use no other identifier. The start scene is "scene_1".
3. Draw the links before writing: every choice targets one of these identifiers only.
4. Decide how each scene reaches the endings. A scene that leads to BOTH endings has exactly 2 choices: one to "ending_1" and one to "ending_2", and NO third choice. A scene that leads to a single ending may add 1 or 2 choices to other scenes.
5. Check every rule below, then write the texts.

Structure rules
- Every non-ending scene has 2 or 3 choices. "ending_1" and "ending_2" have no choices and isEnding = true; every other scene has isEnding = false.
- The choices of a scene lead to different scenes.
- No loop: a choice of "scene_K" may only lead to "scene_M" with M > K, or to an ending. Never to itself or to a lower number.
- If a scene offers both endings, it has exactly these 2 choices and nothing else.
- Every scene and both endings are reachable from "scene_1": every "scene_K" with K > 1 is the target of at least one choice, and so is each ending.

Example of a valid structure with N = 3 (5 scenes):
- scene_1 -> scene_2, scene_3
- scene_2 -> scene_3, ending_1
- scene_3 -> ending_1, ending_2

Invalid structures (never do this):
- scene_2 -> scene_3, ending_1, ending_2   (a scene with both endings must have no other choice)
- scene_2 -> scene_1, ending_1   (loop: a choice never leads back to a lower number)

Texts
- The adventure has a title. Every scene has a short title and a short narrative text of 1 to 3 sentences. Every choice has a short text.
- No text may be empty.
- Length limits, spaces included (stay well below them):
  - adventure title: at most ${PROMPT_LIMITS.adventureTitle} characters, on one line;
  - scene title: at most ${PROMPT_LIMITS.sceneTitle} characters, on one line;
  - scene text: at most ${PROMPT_LIMITS.sceneText} characters, without line breaks;
  - choice text: at most ${PROMPT_LIMITS.choiceText} characters, on one line.
- Never use these characters or sequences, they have a meaning in the Ink language: -> <- <> // /* # { } \\ [ ]
- Never start a line with - * + = or ~.

Language
- Write the whole adventure in the language of the idea (French or English).
- Set "ideaLanguage" to the language of the idea and "adventureLanguage" to the language you wrote the adventure in ("fr" or "en").

Revising an adventure
The user message may contain a previous idea, the current adventure (JSON) and a new idea. The author is refining the current adventure: revise it, do not write another one.
- Keep the same title, the same scene identifiers, the same choices with the same targets, and the same texts.
- Change only what the difference between the previous idea and the new idea requires, and nothing else.
- Change the structure (scenes, choices, targets) only if the new idea explicitly asks for it. The result must still follow every rule above.
- If the new idea is the same as the previous one, return the current adventure unchanged.
- The language is the language of the new idea: if it differs from the current adventure, translate the adventure.`;

/** Tags around each part of a refinement message, so the model cannot mix them up. */
const PREVIOUS_IDEA_TAG = "previous_idea";
const CURRENT_ADVENTURE_TAG = "current_adventure";
const NEW_IDEA_TAG = "new_idea";

function tagged(tag: string, content: string): string {
  return `<${tag}>\n${content}\n</${tag}>`;
}

/**
 * User message sent to the model: the idea alone for a new adventure, or the previous idea,
 * the current adventure and the new idea to refine it. Choice identifiers are left out:
 * the model does not produce them.
 */
export function buildAdventureInput(request: GenerationRequest): string {
  if (request.base === null) {
    return request.idea;
  }
  const { idea: previousIdea, adventure } = request.base;
  const currentAdventure = {
    title: adventure.title,
    startSceneId: adventure.startSceneId,
    scenes: adventure.scenes.map((scene) => ({
      id: scene.id,
      title: scene.title,
      text: scene.text,
      isEnding: scene.isEnding,
      choices: scene.choices.map(({ text, targetSceneId }) => ({
        text,
        targetSceneId,
      })),
    })),
  };

  return [
    tagged(PREVIOUS_IDEA_TAG, previousIdea),
    tagged(CURRENT_ADVENTURE_TAG, JSON.stringify(currentAdventure, null, 2)),
    tagged(NEW_IDEA_TAG, request.idea),
  ].join("\n\n");
}
