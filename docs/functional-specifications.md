# Functional specifications

What the application does, feature by feature. How it is built is described in the [technical specifications](technical-specifications.md).

## Contents

1. [Assignment](#1-assignment)
2. [User and journey](#2-user-and-journey)
3. [Adventure rules](#3-adventure-rules)
4. [Features](#4-features): [F1](#f1-idea-input) · [F2](#f2-generation) · [F3](#f3-graph) · [F4](#f4-text-editing) · [F5](#f5-rule-and-reachability-check) · [F6](#f6-play) · [F7](#f7-ink-export) · [F8](#f8-automated-tests) · [F9](#f9-warning-before-leaving)
5. [Interface](#5-interface)
6. [Out of scope](#6-out-of-scope)

---

## 1. Assignment

> Create a mini choice adventure. An author types an idea; the system (through an LLM) generates an adventure of 4 to 6 scenes, with choices and two possible endings. The author can play it in a simple interface, edit the texts and the choices, then export it. Check that the choices and the endings can be reached.
>
> Stories use the Ink format (.ink), as input and output where relevant. Provide a sample to test the whole journey. A web interface is preferred where relevant. Running locally is enough.

| Requirement | Feature |
|---|---|
| The author types an idea | F1 |
| An LLM generates 4 to 6 scenes, choices, two endings | F2, [rules](#3-adventure-rules) |
| The author plays the adventure | F6 |
| The author edits the texts and the choices | F4 |
| The author exports | F7 |
| Choices and endings can be reached | F5, F8 |
| Ink as input and output "where relevant" | Output: F7. Input: not done (see F7) |
| A sample to test the whole journey | F8 |
| Web interface, local | The whole application |

The graph (F3) is not required by the assignment: it makes the structure of the adventure visible.

---

## 2. User and journey

**A single user: the author.** They write an idea in French or English, get an adventure, see its structure, play it, fix its texts and export it as `.ink`. There is no separate player: the author plays their own adventure.

1. The author opens the application locally.
2. They type an idea (F1) and click **Generate** (F2).
3. The adventure title and its graph appear (F3), with a rule banner (F5).
4. They edit the texts (F4), or refine the adventure with a new idea (F2).
5. They click **Play** (F6), go through the adventure, then quit.
6. They fix and play again as often as needed.
7. They click **Export as .ink** and get the file (F7).

---

## 3. Adventure rules

These rules are given to the model (F2), checked continuously (F5) and by the tests (F8).

| Ref | Rule |
|---|---|
| R1 | 4 to 6 scenes in total, **including the 2 endings** (so 2 to 4 non-ending scenes) |
| R2 | Exactly 2 endings |
| R3 | Every non-ending scene offers 2 or 3 choices |
| R4 | A scene that offers **both endings** has only these 2 choices, one to each ending |
| R5 | A scene that offers **a single ending** may have 1 or 2 other choices to non-ending scenes |
| R6 | Several scenes may lead to the endings |
| R7 | The choices of a scene lead to different scenes |
| R8 | No loop: a choice never leads to a scene already met on the path |
| R9 | A start scene is set; every scene and both endings can be reached from it |
| R10 | An ending has no choices; a non-ending scene always has some |
| R11 | The adventure has a title; every scene has a title and a text; every choice has a text; none is empty |
| R12 | No text contains a special Ink character (table below) |
| R13 | The adventure is written in the language of the idea (French or English) |
| R14 | Every text fits its field (table below) |

**Forbidden characters (R12)**: only those that mean something in Ink at their position. A text such as "50/50" or "a dash - in the middle" is allowed.

| Position | Forbidden |
|---|---|
| At the start of a line (after spaces) | `-` `*` `+` `=` `~` |
| Anywhere | `->` `<-` `<>` `//` `/*` `#` `{` `}` `\` |
| In a choice text | `[` `]` |

**Text limits (R14)**

| Text | Characters | Lines |
|---|---|---|
| Adventure title | 50 | 1 |
| Scene title | 28 | 1 |
| Scene text | 160 | 5 |
| Choice text | 45 | 1 |

---

## 4. Features

### F1 Idea input

Issue [#5](https://github.com/Clashman16/Test-Nabojo/issues/5). The author describes in a few lines the story they want.

- Multi-line field, idea in French or English, not empty and at most 1,000 characters; a counter shows the length.
- Empty or blank idea: **Generate** is disabled. Over 1,000 characters: a message under the field, **Generate** disabled.
- No file import and no extra settings (tone, genre, number of scenes): everything comes from the idea and the rules.

### F2 Generation

Issue [#7](https://github.com/Clashman16/Test-Nabojo/issues/7); refinement: issue [#13](https://github.com/Clashman16/Test-Nabojo/issues/13). An LLM turns the idea into an adventure that follows the rules.

- One request per click; while waiting, an indicator is shown and the buttons are disabled (a double click sends one request).
- The adventure has a title, scenes (title, text), choices (text, target scene), a start scene and 2 endings, in the language of the idea.
- It is shown only if it follows R1 to R11, R13 and R14. Otherwise a message asks to rephrase the idea, which stays in the field; no new attempt is made automatically.
- A forbidden Ink character (R12) does not prevent showing it: the field is flagged and Play and Export stay disabled until it is fixed.
- **Refine**: once an adventure is shown, the main button becomes **Refine the adventure**. The current adventure, with the author's edits, is reworked instead of replaced: structure, title and texts are kept, only what the new idea asks for changes. The structure changes only if the new idea explicitly asks for it. The same idea gives back an almost identical adventure, and the graph keeps its layout.
- **New adventure**: a second button generates a completely new adventure. If texts were edited, the author confirms first; refusing changes nothing.
- A failed generation keeps the current adventure.

| Error | Message |
|---|---|
| Missing or refused API key | Asks to set `OPENAI_API_KEY` in `.env.local` |
| Network, timeout, service down | Try again later; the idea is kept |
| Rate limit / no credit left | One distinct message each |
| Model refusal | Asks to rephrase |
| Adventure breaking the rules | Asks to rephrase or detail the idea |

### F3 Graph

Issue [#9](https://github.com/Clashman16/Test-Nabojo/issues/9); full page and side panel: issue [#14](https://github.com/Clashman16/Test-Nabojo/issues/14). The graph shows the structure of the adventure.

- One card per scene (title and text), one arrow per choice from its scene to its target, with the choice text on the arrow at mid-length.
- The start and the 2 endings are recognisable without reading: border, colour, and a banner with an icon and a word.
- Layout computed automatically, from top (start) to bottom (endings). Cards and arrows cannot be moved, added or removed; the view can be zoomed and moved.
- The graph fills the whole page. The application title, the instructions, the idea form, the messages and the adventure actions are in a **side panel** laid over the graph on the left.
- The **Hide** / **Show** button folds the panel into a narrow strip against the left edge, or opens it at its default width. Dragging the right edge (or the strip) resizes it, never beyond its default width; released too narrow to be read, it folds. Without an adventure the panel cannot be folded.
- The adventure title is shown at the top of the graph, the rule banner (F5) at the bottom.

### F4 Text editing

Issue [#17](https://github.com/Clashman16/Test-Nabojo/issues/17). The author fixes the content of the adventure without touching its structure.

- The adventure title, each scene title and text, and each choice text are edited in place, on the graph, each in its own field.
- Typing or selecting text never moves the view.
- A text that is empty, contains a forbidden character (with its line and column) or exceeds its limit is flagged under its field. Fields stop typing at their limit; Enter adds no line break in a one-line field.
- While a text is flagged, **Play**, **Export** and **Refine** are disabled; fixing it enables them again.
- Every edit is used by Play (F6), Export (F7) and Refine (F2).
- No structure change, no undo, no saving (see F9).

### F5 Rule and reachability check

Issue [#19](https://github.com/Clashman16/Test-Nabojo/issues/19). The author always sees whether the adventure follows the rules and whether every choice and ending can be reached.

- A banner, updated on every edit, shows the number of scenes and endings and whether every rule is followed. **Details** lists every rule by its description, with its state: followed, not followed, permission (R5, R6) or not checked.
- A broken structure rule is outlined and written on its scene card; a text problem is written under its field.
- The same check is run by the automated tests (F8). Nothing is fixed automatically.

### F6 Play

Issue [#23](https://github.com/Clashman16/Test-Nabojo/issues/23). The author plays the adventure as a player, without seeing its structure.

- **Play** opens a screen that covers the whole window: only the title, text and choices of the current scene are shown.
- Play always starts on the start scene, with the current texts.
- A choice shows its target scene; an ending shows its text and no choices.
- **Previous** goes back one scene per click; **Restart** goes back to the start; both are disabled on the start scene.
- **Quit** (or Escape) goes back to editing; nothing is remembered between two games.
- Disabled while a rule is broken.

### F7 Ink export

Issue [#21](https://github.com/Clashman16/Test-Nabojo/issues/21). The author gets the adventure as an `.ink` file.

- **Export as .ink** asks for a file name, the adventure title by default; `.ink` is added if missing.
- The file is checked (rules) and compiled before the download; on failure, no file is produced and the errors are listed.
- The file is downloaded to the download folder of the browser; it compiles and opens in Inky.
- Each scene is a knot, each choice diverts to its target, each ending ends with `-> END`; titles and texts are kept exactly.
- An empty file name, or one with `\ / : * ? " < > |`, shows a message and downloads nothing.
- No "Save as" dialog, no other format, no preview, no `.ink` import: reading any Ink file (variables, conditions, nested sections) into an editable graph is beyond the scope of this project, which starts from a free-text idea.
- Disabled while a rule is broken.

### F8 Automated tests

Issue [#25](https://github.com/Clashman16/Test-Nabojo/issues/25). The tests guarantee that the export stays correct, and are the sample that tests the whole journey.

- A frozen sample adventure, following every rule, is the test data.
- On the exported `.ink`, the tests check that: it compiles; playing every possible choice from the start, every path ends on one of the 2 endings without going through a scene twice; every scene and ending is visited; R1 to R12 and R14 are followed.
- They run with `npm test`, locally and in continuous integration, without API key nor network, and never call the LLM.
- No automated interface tests: the interface is tested by hand.

### F9 Warning before leaving

Issue [#27](https://github.com/Clashman16/Test-Nabojo/issues/27). The adventure is saved nowhere: the author is warned before losing it.

- While an adventure is shown, the browser asks for confirmation before reloading or closing the page. Without an adventure, no confirmation.

---

## 5. Interface

Issue [#29](https://github.com/Clashman16/Test-Nabojo/issues/29).

- **Language**: a selector next to the **Hide** button switches the whole interface between French and English. The choice is kept in the browser. Texts generated by the model or typed by the author are never translated.
- **Icons**: every button shows an icon that matches its action, next to its text. All icons come from one free icon set ([credits](CREDITS.md)).
- **Rules** are named by their description only: their number (R1, R2…) means nothing to the author.
- **Accessibility**: states are never shown by colour alone (icon and word); messages and the banner are announced by screen readers; every control can be used with the keyboard.

---

## 6. Out of scope

- User accounts, several adventures, database, saving the adventure.
- Online deployment: the application runs locally.
- A player other than the author.
