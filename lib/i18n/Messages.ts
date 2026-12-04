import type { RuleId } from "@/lib/adventure/ValidationRule";
import type { GenerationErrorCode } from "@/lib/generation/GenerationResult";

/**
 * Every text of the interface, in one language. Each language implements this
 * interface: a missing text is a type error. Texts with values are functions.
 * The texts of the adventure (generated or typed by the author) are never translated.
 */
export interface Messages {
  readonly page: {
    readonly title: string;
    readonly intro: string;
  };
  readonly language: {
    readonly label: string;
    /** Name of each language, written in that language. */
    readonly names: { readonly fr: string; readonly en: string };
  };
  readonly panel: {
    /** Short words on the toggle button, which also holds the language selector. */
    readonly hide: string;
    readonly show: string;
    /** Full name of the toggle button, for screen readers. */
    readonly hideLabel: string;
    readonly showLabel: string;
    readonly resize: string;
  };
  readonly idea: {
    readonly label: string;
    readonly placeholder: string;
    readonly counter: (length: string, max: string) => string;
    readonly tooLong: (max: string) => string;
    readonly generate: string;
    readonly refine: string;
    readonly newAdventure: string;
    readonly generating: string;
    readonly refineBlocked: string;
    readonly confirmDiscardEdits: string;
  };
  readonly generation: {
    readonly pending: string;
    readonly errors: Readonly<Record<GenerationErrorCode, string>>;
  };
  readonly graph: {
    readonly label: string;
    readonly adventureTitle: string;
    readonly sceneTitle: string;
    readonly sceneText: string;
    readonly choiceText: string;
    readonly start: string;
    readonly ending: string;
    readonly controls: {
      readonly panel: string;
      readonly zoomIn: string;
      readonly zoomOut: string;
      readonly fitView: string;
    };
  };
  readonly textIssues: {
    readonly empty: string;
    readonly forbidden: (
      sequence: string,
      line: number,
      column: number,
    ) => string;
    readonly tooLong: (length: number, max: number) => string;
    readonly oneLine: string;
    readonly tooManyLines: (max: number) => string;
  };
  readonly rules: {
    readonly bannerLabel: string;
    readonly counts: (scenes: number, endings: number) => string;
    readonly allFollowed: string;
    readonly broken: (count: number) => string;
    readonly unchecked: string;
    readonly details: string;
    readonly hideDetails: string;
    readonly status: {
      readonly passed: string;
      readonly failed: string;
      readonly allowed: string;
      readonly skipped: string;
    };
    /** Short sentence of each rule. */
    readonly descriptions: Readonly<Record<RuleId, string>>;
    /** Problem written on a scene card, when more precise than the rule. */
    readonly sceneProblems: Readonly<Partial<Record<RuleId, string>>>;
  };
  readonly actions: {
    readonly heading: string;
    readonly blocked: string;
  };
  readonly play: {
    readonly open: string;
    readonly dialogLabel: (title: string) => string;
    readonly preparing: string;
    readonly failed: string;
    readonly ending: string;
    readonly choices: string;
    readonly controls: string;
    readonly previous: string;
    readonly restart: string;
    readonly quit: string;
  };
  readonly export: {
    readonly open: string;
    readonly title: string;
    readonly fileName: string;
    readonly hint: string;
    readonly emptyName: string;
    readonly forbiddenCharacters: (characters: readonly string[]) => string;
    readonly failed: string;
    readonly download: string;
    readonly preparing: string;
    readonly cancel: string;
  };
}
