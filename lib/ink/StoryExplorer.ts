import type { Story } from "inkjs/full";

/** Longest path explored, in knots: a guard against a story that never stops. */
export const MAX_PATH_LENGTH = 50;

/** Ink reports a branch that stops without `-> END` with this message. */
const RAN_OUT_OF_CONTENT = "ran out of content";

export type ExplorationProblem =
  /** `knot` is reached a second time on `path`. */
  | {
      readonly kind: "loop";
      readonly path: readonly string[];
      readonly knot: string;
    }
  /** The story stops at the end of `path` without `-> END`. */
  | { readonly kind: "noEnding"; readonly path: readonly string[] }
  /** Any other error of Ink while playing `path`. */
  | {
      readonly kind: "runtimeError";
      readonly path: readonly string[];
      readonly message: string;
    }
  /** `path` is longer than MAX_PATH_LENGTH knots. */
  | { readonly kind: "tooLong"; readonly path: readonly string[] };

export interface StoryExploration {
  /** Every complete path, as the knots reached in order; the last one is where the story stops. */
  readonly paths: readonly (readonly string[])[];
  /** Every knot of the story. */
  readonly knots: readonly string[];
  /** The knots reached at least once. */
  readonly visitedKnots: ReadonlySet<string>;
  readonly problems: readonly ExplorationProblem[];
}

/**
 * Plays every choice of a compiled Ink story from the start (F8), depth first:
 * the state is saved before the choices of a scene and restored for each one.
 *
 * Ink does not tell which knot it is in once `-> END` is reached, so the knot reached
 * is the one whose visit count went up. The counts are complete only if the story
 * was compiled with `countAllVisits` (as InkjsCompiler does). They are part of the
 * saved state, so each branch has its own: a knot counted twice is a loop.
 */
export class StoryExplorer {
  explore(story: Story): StoryExploration {
    const knots = [...story.mainContentContainer.namedContent.keys()];
    const paths: string[][] = [];
    const visitedKnots = new Set<string>();
    const problems: ExplorationProblem[] = [];

    const visitCount = (knot: string) =>
      story.state.VisitCountAtPathString(knot) ?? 0;

    const explorePath = (pathSoFar: readonly string[]): void => {
      const countsBefore = knots.map(visitCount);
      let error: string | undefined;
      try {
        while (story.canContinue) {
          story.Continue();
        }
      } catch (caught) {
        error = caught instanceof Error ? caught.message : String(caught);
      }

      const reached = knots.filter(
        (knot, index) => visitCount(knot) > countsBefore[index],
      );
      const path = [...pathSoFar, ...reached];
      reached.forEach((knot) => visitedKnots.add(knot));

      const repeated = reached.find((knot) => visitCount(knot) > 1);
      if (repeated !== undefined) {
        problems.push({ kind: "loop", path, knot: repeated });
        return;
      }
      if (error !== undefined) {
        problems.push(
          error.includes(RAN_OUT_OF_CONTENT)
            ? { kind: "noEnding", path }
            : { kind: "runtimeError", path, message: error },
        );
        return;
      }
      if (path.length > MAX_PATH_LENGTH) {
        problems.push({ kind: "tooLong", path });
        return;
      }

      const choiceCount = story.currentChoices.length;
      if (choiceCount === 0) {
        paths.push(path);
        return;
      }
      const saved = story.state.ToJson();
      for (let index = 0; index < choiceCount; index++) {
        story.state.LoadJson(saved);
        story.ChooseChoiceIndex(index);
        explorePath(path);
      }
    };

    story.ResetState();
    explorePath([]);
    story.ResetState();

    return { paths, knots, visitedKnots, problems };
  }
}
