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
- The adventure has a title. Every scene has a short title and a narrative text of 2 to 4 sentences. Every choice has a short text.
- No text may be empty.
- Never use these characters or sequences, they have a meaning in the Ink language: -> <- <> // /* # { } \\ [ ]
- Never start a line with - * + = or ~.

Language
- Write the whole adventure in the language of the idea (French or English).
- Set "ideaLanguage" to the language of the idea and "adventureLanguage" to the language you wrote the adventure in ("fr" or "en").`;
