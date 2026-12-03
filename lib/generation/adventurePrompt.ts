/** Instructions sent to the model with every idea (functional specifications, section 3). */
export const ADVENTURE_INSTRUCTIONS = `You write short interactive "choose your own adventure" stories.
The user message is the idea of the author. Turn it into one adventure that follows ALL these rules:

Structure
- 4 to 6 scenes in total, including exactly 2 ending scenes (so 2 to 4 non-ending scenes).
- One start scene, which is not an ending. Every scene and both endings can be reached from the start scene.
- Every non-ending scene has 2 or 3 choices. An ending scene has no choices.
- The choices of a scene lead to different scenes.
- A scene that offers both endings has exactly these 2 choices and nothing else.
- A scene that offers a single ending may have 1 or 2 other choices leading to non-ending scenes.
- No loop: a choice never leads back to a scene already visited on the path.
- Use the identifiers "scene_1", "scene_2"... for non-ending scenes and "ending_1", "ending_2" for endings.

Texts
- The adventure has a title. Every scene has a short title and a narrative text of 2 to 4 sentences. Every choice has a short text.
- No text may be empty.
- Never use these characters or sequences, they have a meaning in the Ink language: -> <- <> // /* # { } \\ [ ]
- Never start a line with - * + = or ~.

Language
- Write the whole adventure in the language of the idea (French or English).
- Set "ideaLanguage" to the language of the idea and "adventureLanguage" to the language you wrote the adventure in ("fr" or "en").`;
