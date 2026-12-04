# Technical specifications

How the application is built. What it does is described in the [functional specifications](functional-specifications.md); how it is developed, in the [development process](development-process.md).

## Contents

1. [Stack](#1-stack)
2. [Principles](#2-principles)
3. [Architecture](#3-architecture)
4. [Project tree](#4-project-tree)
5. [Conventions](#5-conventions)
6. [Data model](#6-data-model)
7. [Rules engine](#7-rules-engine)
8. [Generation](#8-generation)
9. [Graph and side panel](#9-graph-and-side-panel)
10. [Editing and checking](#10-editing-and-checking)
11. [Ink](#11-ink)
12. [Play](#12-play)
13. [Export](#13-export)
14. [Warning before leaving](#14-warning-before-leaving)
15. [Translation and icons](#15-translation-and-icons)
16. [Error handling](#16-error-handling)
17. [API key security](#17-api-key-security)
18. [Tests](#18-tests)
19. [Dependencies](#19-dependencies)
20. [Technical decisions](#20-technical-decisions)

---

## 1. Stack

| Concern | Choice |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Language model | OpenAI, through the `openai` library (structured outputs) |
| Validation of external data | Zod 4 |
| Graph | React Flow (`@xyflow/react`), layout by dagre (`@dagrejs/dagre`) |
| Ink | inkjs (compiler and runtime) |
| Icons | Lucide (`lucide-react`) |
| Styles | CSS Modules |
| Tests | Vitest, Node environment |
| Formatting and lint | Prettier, ESLint (Next.js configuration) |
| Runtime | Node.js 24 |

---

## 2. Principles

### 2.1 Object-oriented design in a React project

React writes the interface with **functions** (components and hooks): class components are deprecated. Object-oriented design is therefore applied to the **business logic**, kept outside the interface.

| Role | Form | C# equivalent |
|---|---|---|
| Data (adventure, scene, choice) | Plain read-only typed objects | `record` / DTO |
| Behaviour (validate, generate, write Ink, compile, play) | Classes and interfaces | Services |
| Interface | React function components | Views |
| Interface state | React hooks | ViewModel |

Data stays plain for two reasons:
- a **Server Action** (server function called from the browser) can only return serialisable data, not class instances;
- React detects a state change by comparing references: an object is replaced, never modified.

### 2.2 SOLID

| Principle | In the project |
|---|---|
| Single responsibility | One class, one task: `InkWriter` writes Ink, `InkjsCompiler` compiles it, `FileDownloader` downloads. One class per rule |
| Open/closed | Adding a rule means adding a `ValidationRule` or `TextRule` class, without changing the validator or the checker |
| Liskov substitution | `OpenAiAdventureGenerator`, `MissingApiKeyGenerator` and `FakeAdventureGenerator` are interchangeable wherever an `AdventureGenerator` is expected |
| Interface segregation | Small interfaces: `AdventureGenerator`, `ValidationRule`, `TextRule`, `InkCompiler` |
| Dependency inversion | Business code depends on interfaces; concrete implementations (OpenAI, inkjs, browser) are injected through constructors. Tests inject fakes |

Injection is done by hand in small factory functions (`lib/server/composition.ts`, `createAdventureValidator`, `createAdventureChecker`). No dependency injection container: it would be out of proportion.

---

## 3. Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│ Interface (browser)                    app/page.tsx, components/ │
│   Idea form, graph, editable texts, rule banner, play, export    │
├──────────────────────────────────────────────────────────────────┤
│ Interface state                                          hooks/  │
│   useAdventureGeneration, useAdventureEditor, useStoryPlayer,    │
│   useSidePanel, useLeaveGuard                                    │
├──────────────────────────────────────────────────────────────────┤
│ Server entry point                                 app/actions/  │
│   generateAdventure (Server Action)                              │
├──────────────────────────────────────────────────────────────────┤
│ Domain (pure logic, tested without browser nor network)    lib/  │
│   adventure, idea, editor, graph, ink, play, export, i18n        │
├──────────────────────────────────────────────────────────────────┤
│ Infrastructure (external dependencies, behind interfaces)        │
│   OpenAI (lib/generation), inkjs (lib/ink), browser APIs         │
└──────────────────────────────────────────────────────────────────┘
```

**Main flow**
1. The browser calls the Server Action `generateAdventure(idea, base?)`.
2. On the server: idea check, call to OpenAI, rule check, then a typed result (success or error code).
3. In the browser: the adventure becomes the editor state. The graph, the rule banner, play and export all read this state.
4. Play and export both use the **same compiled Ink text**: what the author plays is exactly what they export.

One page, one Server Action, no API route.

---

## 4. Project tree

Code lives outside `app/`, which only holds routing and entry points. Unit tests sit **next to the file they test** (`InkWriter.ts` → `InkWriter.test.ts`); `tests/` only holds what several tests share.

```
app/
  layout.tsx, page.tsx, globals.css   Root layout and single page
  actions/generate-adventure.ts       Server Action
components/
  AdventureStudio.tsx                 Root client component: assembles the page
  editor/       EditableText, AdventureEditingContext
  export/       ExportDialog, FileDownloader
  generation/   GenerationStatus
  graph/        AdventureGraphView, SceneNode, ChoiceEdge, toFlowElements
  i18n/         I18nContext (provider), LanguageSelect
  idea/         IdeaForm
  layout/       OverlayPanel, OverlayToggle, PanelResizeHandle
  play/         AdventureActions, PlayDialog
  rules/        RuleBanner
hooks/          useAdventureGeneration, useAdventureEditor, useStoryPlayer,
                useSidePanel, useLeaveGuard
lib/
  adventure/    Model, Zod schema, limits, validator, checker, report
    rules/      One class per structure rule
    text/       Text fields, text rules, text limits, text checker
  browser/      LeaveGuard
  editor/       adventureReducer
  export/       AdventureExporter, ExportFileName
  generation/   Generation service, OpenAI generator, prompt, schemas, error mapping
  graph/        Layout (dagre), dimensions, arrow path
  i18n/         Locales, message interface, French and English translations, store
  idea/         IdeaValidator
  ink/          InkWriter, InkCompiler, StoryExplorer
  layout/       PanelWidthRules
  play/         StoryPlayer, PlayerScene
  server/       composition.ts: assembles the server services
tests/
  export.e2e.test.ts                  Whole export chain on the sample
  fakes/FakeAdventureGenerator.ts
  fixtures/sample-adventure.ts        Frozen sample adventure
docs/           Specifications, development process, credits
```

---

## 5. Conventions

- Identifiers, comments, commits, issues and documentation in **English**. Interface texts in French and English (section 15).
- Files: `PascalCase.ts` for a class or component, `camelCase.ts` for functions and constants, `kebab-case.ts` for the Server Action, `<Component>.module.css` for styles.
- Imports through the `@/` alias (project root).
- Data types are `readonly`; collections are `readonly T[]` or `ReadonlyMap`.
- Expected failures are returned as values (`{ ok: true, ... } | { ok: false, ... }`), never thrown (section 16).
- Formatting by Prettier, lint by ESLint; both run in `npm run verify`.
- Client components start with `"use client"`; server-only modules import `"server-only"`.

---

## 6. Data model

The Zod schema (`lib/adventure/AdventureSchema.ts`) is the single source of truth; the TypeScript types are inferred from it.

```ts
type Choice = { id: string; text: string; targetSceneId: string };
type Scene = {
  id: string;
  title: string;
  text: string;
  isEnding: boolean;
  choices: readonly Choice[]; // empty for an ending
};
type Adventure = { title: string; startSceneId: string; scenes: readonly Scene[] };
```

The schema checks the shape only. Counts, links and texts are checked by the rules (section 7).

**Editable texts** (`lib/adventure/text/TextField.ts`): a `TextFieldRef` designates one text (`adventureTitle`, `sceneTitle`, `sceneText`, `choiceText`) with the ids of its scene and choice; `textFieldKey` gives it a stable string key.

---

## 7. Rules engine

### 7.1 Structure rules

Each rule of the functional specifications is a class implementing `ValidationRule` (`lib/adventure/ValidationRule.ts`):

```ts
interface ValidationRule {
  readonly id: RuleId; // "REFERENCES" | "R1" … "R14"
  check(adventure: Adventure): readonly ValidationIssue[]; // { ruleId, sceneId?, choiceId? }
}
```

| Class | Rule |
|---|---|
| `SceneReferencesRule` | Every choice and the start lead to an existing scene (`REFERENCES`) |
| `SceneCountRule` | R1 |
| `EndingCountRule` | R2 |
| `ChoiceCountRule` | R3 |
| `BothEndingsSceneRule` | R4 |
| `DistinctTargetsRule` | R7 |
| `NoCycleRule` | R8 |
| `ReachabilityRule` | R9 (from `AdventureGraph`) |
| `EndingChoicesRule` | R10 |
| `NonEmptyTextsRule` | R11 |
| `InkSafeTextsRule` | R12 |
| `TextLengthsRule` | R14 |

R5 and R6 are permissions: nothing to check. R13 (language) is checked on the generation answer (section 8). Counts come from `adventureLimits.ts`.

Two classes combine the rules:
- **`AdventureValidator`** (`createAdventureValidator`) returns the list of issues. Used by generation: an adventure with any issue except R12 is refused.
- **`AdventureChecker`** (`createAdventureChecker`) returns an `AdventureReport` for the interface and the export: scene and ending counts, the state of every rule (`passed`, `failed`, `allowed`, `skipped`), the broken structure rules of each scene and `isValid`. `REFERENCES` runs first; if a choice leads to an unknown scene, the other rules are `skipped`.

### 7.2 Text rules

A text rule checks one text (`lib/adventure/text/`):

```ts
interface TextRule {
  check(text: string, kind: TextFieldKind): TextIssue | null;
}
// TextIssue: empty | forbidden { sequence, line, column } | tooLong { length, maxLength } | tooManyLines { maxLines }
```

| Class | Rule |
|---|---|
| `NonEmptyTextRule` | R11 |
| `InkSafeTextRule` | R12: forbidden sequences by position (line start, anywhere, `[` `]` in a choice) |
| `TextLengthRule` | R14: characters and lines from `TEXT_LIMITS` |

- `AdventureTextFields` lists every editable text of an adventure.
- `AdventureTextChecker` runs the text rules on every field and returns the first issue of each field, by field key; the interface shows it under the field.
- `FieldTextsRule` is the abstract base that turns text rules into a `ValidationRule` (`InkSafeTextsRule`, `TextLengthsRule`), so the same checks appear in the report.

**Limits** (`textLimits.ts`, `TEXT_LIMITS`):

| Field | Characters | Lines |
|---|---|---|
| `adventureTitle` | 50 | 1 |
| `sceneTitle` | 28 | 1 |
| `sceneText` | 160 | 5 |
| `choiceText` | 45 | 1 |

The scene card size (section 9) is sized so that these limits always fit.

---

## 8. Generation

### 8.1 Service

`AdventureGenerationService` (`lib/generation/`) runs one generation:
1. `IdeaValidator` checks the idea: not blank, at most 1,000 characters (`MAX_IDEA_LENGTH`).
2. With a refinement base, `RefinementBaseParser` checks it: the base comes from the browser, so it is untrusted (JSON of at most 20,000 characters, valid schema, valid adventure, valid previous idea).
3. The `AdventureGenerator` returns a `GeneratorOutcome`: the adventure and the declared languages, or an error code.
4. R13: the adventure is refused if the declared idea language and adventure language differ.
5. `AdventureValidator`: the adventure is refused if a rule other than R12 is broken.

The result is a `GenerationResult`: `{ ok: true, adventure }` or `{ ok: false, error }`.

**Refinement**: a `GenerationRequest` is `{ idea, base? }`, where `base` holds the current adventure (with the author's edits) and the idea that produced it. The prompt then asks the model to keep the structure, title, ids and texts, and to change only what the new idea asks for.

### 8.2 OpenAI generator

`OpenAiAdventureGenerator`:
- calls `client.responses.parse` with `zodTextFormat(GeneratedAdventureSchema)` (structured outputs): the answer is JSON matching the schema;
- `GeneratedAdventureSchema` includes `ideaLanguage` and `adventureLanguage` (`"fr" | "en"`); every field is required;
- `GeneratedAdventureMapper` turns the answer into an `Adventure`, generating the choice ids;
- `GenerationErrorMapper` turns library errors into codes:

| OpenAI error | Code |
|---|---|
| `AuthenticationError` (401) | `INVALID_API_KEY` |
| `RateLimitError` with code `insufficient_quota` | `QUOTA_EXCEEDED` |
| Other `RateLimitError` | `RATE_LIMITED` |
| `APIConnectionError` (including timeout), `InternalServerError` | `NETWORK_ERROR` |
| `ContentFilterFinishReasonError`, or a refusal in the answer | `REFUSED` |
| `LengthFinishReasonError`, invalid JSON, schema mismatch | `INVALID_ADVENTURE` |
| Anything else | `UNKNOWN_ERROR` |

Without a key, `MissingApiKeyGenerator` returns `MISSING_API_KEY` without any network call.

### 8.3 Prompt

`adventurePrompt.ts` holds the instructions (`ADVENTURE_INSTRUCTIONS`) and builds the input (`buildAdventureInput`). The instructions list the rules and ask for texts within `PROMPT_LIMITS`, 80 % of each `TEXT_LIMITS` value, so that the answer stays under the limits; a scene text is "1 to 3 sentences".

### 8.4 Assembly and entry point

- `lib/server/composition.ts` builds the service. It reads `OPENAI_API_KEY` and `OPENAI_MODEL` at request time. The OpenAI client has a 60 s timeout and `maxRetries: 0` (one click, one request). Default model: `gpt-5.4-mini`.
- `app/actions/generate-adventure.ts` is the Server Action. Like any Server Action it is a public endpoint: it accepts `unknown` inputs and checks them again.
- `useAdventureGeneration` calls it through `useActionState` inside `startTransition`: React gives the pending state, and a second click while pending sends nothing.

---

## 9. Graph and side panel

### 9.1 Layout

- `AdventureGraphLayout` computes card and label positions with dagre, from top (start) to bottom (endings). Each choice text is a dagre edge label centred on its arrow, so dagre keeps room for it and labels never overlap cards.
- Sizes (`graphDimensions.ts`): scene card 280 × 216 px, choice label 180 × 64 px, 48 px between nodes, 64 px between layers.
- `arrowPath` turns the points dagre gives each arrow into an SVG path rounded at each bend.
- The layout depends only on the structure: a refinement that keeps the structure gives the same positions, so the graph does not move.

### 9.2 Display

- `toFlowElements` turns the layout into React Flow nodes (`SceneNode`) and edges (`ChoiceEdge`).
- `AdventureGraphView` sets `nodesDraggable`, `nodesConnectable` and `elementsSelectable` to `false`, disables zoom on double click, frames the graph with `fitView` and allows zoom from 0.25 to 2. The React Flow control labels are translated through `ariaLabelConfig`.
- `SceneNode` shows the start and ending banners (icon and word), the editable title and text, and the broken rules of the scene.

### 9.3 Side panel

- `OverlayPanel` is laid over the graph on the left; its top bar holds the language selector and the `OverlayToggle` button.
- `PanelWidthRules` (`lib/layout/panelWidth.ts`) holds the width logic: default 480 px, at least 320 px when open, 24 px when folded, 16 px per arrow key, and always room left for the graph. Released below the open minimum, the panel folds.
- `PanelResizeHandle` resizes by pointer and keyboard; `useSidePanel` holds the state.

---

## 10. Editing and checking

- `adventureReducer` (`lib/editor/`) is a pure reducer. State: `loaded` (the generated adventure) and `adventure` (the edited one). Actions: `load` and `editText` (one field, by `TextFieldRef`). The structure is never changed. `isEdited` compares both, to ask for confirmation before **New adventure**.
- `useAdventureEditor` holds the reducer and derives the `AdventureReport` (`AdventureChecker`) and the text issues (`AdventureTextChecker`) on every edit.
- `AdventureEditingContext` gives the graph cards the edit function and the text issues without passing them through every component.
- `EditableText` is a `<textarea>`. It sets `maxLength` from `TEXT_LIMITS`, blocks Enter in one-line fields, carries the React Flow classes `nodrag nopan nowheel` (selecting or scrolling in a field never moves the view) and shows its issue under the field.
- `RuleBanner` shows the counts and the overall state, and on **Details** every rule by its description with a status icon and a visually hidden status word.

---

## 11. Ink

### 11.1 Format

`InkWriter` writes one knot per scene. Knot names come from the scene order (`scene_1`, `scene_2`, …, `ending_1`, `ending_2`), never from the texts. Titles are kept in tags.

```ink
# title: The Lost Key
-> scene_1

=== scene_1 ===
# scene_title: The Locked Door
The door will not open.
* [Search the garden] -> scene_2
* [Give up and go home] -> ending_1

=== ending_1 ===
# scene_title: Home Again
You go home without the key.
-> END
```

Line breaks inside a title or a choice become one space; each line of a scene text is written as its own line.

### 11.2 Compilation

`InkCompiler` is an interface; `InkjsCompiler` uses `inkjs/full`. It returns `{ ok: true, story }` or `{ ok: false, errors }` instead of throwing. The compiler is created with `countAllVisits`, so that `StoryExplorer` can tell which knots were visited.

### 11.3 Exploration

`StoryExplorer` plays every choice of a compiled story from the start, depth first, saving and restoring the story state for each choice. It returns every complete path, every knot, the visited knots, and the problems: `loop` (a knot reached twice on a path), `noEnding` (the story stops without `-> END`), `runtimeError`, `tooLong` (more than 50 knots). It is used by the tests (F8).

---

## 12. Play

- `useStoryPlayer` writes the current adventure as Ink, compiles it and creates a `StoryPlayer` when **Play** is clicked.
- `StoryPlayer` wraps the inkjs `Story`: `current()` returns a `PlayerScene` (title, paragraphs, choice texts, `isEnding`), `choose(index)`, `back()` and `restart()`. Before each choice the story state is saved (`state.ToJson()`); **Previous** restores it (`state.LoadJson()`).
- `PlayDialog` is a `<dialog>` opened with `showModal()`, covering the window: the graph cannot be reached and Escape quits.

---

## 13. Export

- `AdventureExporter.export(adventure, name)`: resolves the file name, checks the rules (`AdventureChecker`), writes the Ink, compiles it. Each failure is a typed result (`fileName`, `rules`, `compilation`); nothing is produced if a step fails.
- `ExportFileName`: default name from the adventure title, refuses an empty name or `\ / : * ? " < > |`, adds `.ink` if missing.
- `FileDownloader` creates a `Blob`, a temporary object URL and a link with `download`, clicks it, then releases the URL.
- `ExportDialog` (a modal `<dialog>`) asks for the name and lists the errors.

---

## 14. Warning before leaving

`LeaveGuard` (`lib/browser/`) adds and removes a `beforeunload` listener on an `EventTarget` (the window); the listener calls `preventDefault()` and sets `returnValue`, which makes the browser ask for confirmation. `useLeaveGuard(isActive)` enables it while an adventure is shown.

---

## 15. Translation and icons

### 15.1 Translation

No translation library: the needs are two languages and one page.

- `Locale.ts`: `LOCALES` (`fr`, `en`), `DEFAULT_LOCALE` (`fr`).
- `Messages.ts`: the interface of every interface text. Texts with values are functions (for example `tooLong(length, maxLength)`).
- `translations/fr.ts` and `translations/en.ts` implement it; TypeScript refuses a missing text.
- `LocaleStore` keeps the choice in `localStorage` (key `interface-language`) and notifies subscribers.
- `I18nProvider` reads the store with `useSyncExternalStore`, with French as the server value (no hydration mismatch), sets `<html lang>` and the page title. Components read texts with `useI18n()`.
- `describe.ts` turns domain values (text issues, rule ids, file name errors) into messages. The domain never holds interface texts.
- Generated and typed texts are data, never translated.

### 15.2 Icons

- All icons come from Lucide (`lucide-react`), so they share one style. Licences are in [CREDITS.md](CREDITS.md).
- An icon is decorative (`aria-hidden`): the button text or `aria-label` names the action. A global rule (`button:has(> svg)`) aligns icon and text.

---

## 16. Error handling

- **Expected errors** (invalid idea, missing key, quota, refusal, adventure breaking the rules, invalid file name, Ink compilation error) are returned as **values**, not exceptions. Next.js hides exception messages from Server Actions in production, and typed values force every case to be handled.
- The **message shown** is chosen in the browser from the code, in the current language: no technical server detail reaches the author.
- **Unexpected errors** (bugs) are logged on the server; the author sees a generic message (`UNKNOWN_ERROR`).

---

## 17. API key security

- The key is read only on the server, from `process.env.OPENAI_API_KEY`, without the `NEXT_PUBLIC_` prefix that would send it to the browser.
- `.env.local` is ignored by Git; `.env.example` holds empty values only.
- Modules that touch OpenAI import `"server-only"`: if browser code imported them, the build would fail.
- The key is read at request time, never when a module loads: `npm run build` and the continuous integration run without a key.

---

## 18. Tests

| Kind | Target | Examples |
|---|---|---|
| Unit | Domain classes and pure functions | Each rule; `InkSafeTextRule` refuses `->` and accepts "50/50"; `IdeaValidator` refuses 1,001 characters; `adventureReducer` changes one text; `PanelWidthRules`; `LocaleStore`; translations complete in both languages |
| Integration | Several classes, no network | `AdventureGenerationService` with `FakeAdventureGenerator`; `GenerationErrorMapper` with OpenAI error instances |
| End to end (domain) | `tests/export.e2e.test.ts` | The sample adventure is exported, compiled and fully explored: every path ends on an ending without a loop, every knot is visited, the rules are followed |

- Vitest runs in the `node` environment: no test goes through the browser or the interface (F8).
- **No real OpenAI call**: tests use `FakeAdventureGenerator`; the end-to-end test empties `OPENAI_API_KEY` and replaces `fetch` with a function that fails.
- `vitest.config.mts` resolves the `@/` alias (`resolve.tsconfigPaths`) and replaces `server-only` with an empty module.
- One behaviour per test, Arrange / Act / Assert, names describing the behaviour: `it("rejects a choice text containing brackets")`.

---

## 19. Dependencies

| Package | Role |
|---|---|
| `next`, `react`, `react-dom` | Framework |
| `openai` | Generation (server only) |
| `zod` | Schemas of the adventure and of the model answer |
| `@xyflow/react` | Graph display |
| `@dagrejs/dagre` | Graph layout |
| `inkjs` | Ink compilation and runtime |
| `lucide-react` | Icons |
| `typescript`, `@types/*` | Types (development) |
| `eslint`, `eslint-config-next` | Lint (development) |
| `prettier` | Formatting (development) |
| `vitest` | Tests (development) |

Notes on the installed versions:
- `@xyflow/react` 13: node changes go through `changes.applyTo(nodes)`; translated labels through `ariaLabelConfig`.
- `inkjs`: the compiler is in `inkjs/full`; on error `Compile()` throws and the details are in `compiler.errors`.
- `openai` 7: structured outputs with `client.responses.parse` and `zodTextFormat`, compatible with Zod 4.
- Vitest 5 needs Node.js 24.15 or later.

---

## 20. Technical decisions

| Ref | Subject | Decision | Reason |
|---|---|---|---|
| D1 | Play engine (F6) | Play runs the **compiled Ink** with the inkjs runtime | What is played is exactly what is exported; every game also checks the file |
| D2 | Language check (R13) | The model returns the **language of the idea** and the **language of the adventure**; the adventure is refused if they differ | Simple, no extra dependency. Trade-off: the check relies on what the model declares |
| D3 | OpenAI model | Model name in `OPENAI_MODEL` (`.env.local`), with a default in the code | Change model without changing code; the model must support structured outputs |
| D4 | Formatting | Prettier, checked by `npm run verify` | Same format everywhere; reviews focus on content |
| D5 | Styles | CSS Modules, one file per component, no Tailwind | Plain CSS, already set up by Next.js |
| D6 | Issue and pull request templates | `.github/ISSUE_TEMPLATE/` and `.github/pull_request_template.md` | Same structure for every issue and pull request |
| D7 | Translation | Typed dictionaries and a small store, no library | Two languages, one page; TypeScript guarantees that no text is missing |
