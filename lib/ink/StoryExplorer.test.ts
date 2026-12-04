import type { Story } from "inkjs/full";
import { describe, expect, it } from "vitest";
import { InkjsCompiler } from "@/lib/ink/InkCompiler";
import { InkWriter } from "@/lib/ink/InkWriter";
import { MAX_PATH_LENGTH, StoryExplorer } from "@/lib/ink/StoryExplorer";
import { SAMPLE_ADVENTURE } from "@/tests/fixtures/sample-adventure";

const compiler = new InkjsCompiler();
const explorer = new StoryExplorer();

async function storyOf(source: string): Promise<Story> {
  const compilation = await compiler.compile(source);
  if (!compilation.ok) {
    throw new Error(compilation.errors.join("\n"));
  }
  return compilation.story;
}

/** A hand-written Ink story, one line per array item. */
const ink = (...lines: string[]) => lines.join("\n") + "\n";

describe("StoryExplorer", () => {
  it("finds the 5 paths of the sample adventure, all ending on an ending", async () => {
    const exploration = explorer.explore(
      await storyOf(new InkWriter().write(SAMPLE_ADVENTURE)),
    );

    expect(exploration.problems).toEqual([]);
    expect(exploration.paths).toEqual([
      ["scene_1", "scene_2", "scene_3", "ending_1"],
      ["scene_1", "scene_2", "scene_3", "ending_2"],
      ["scene_1", "scene_2", "ending_1"],
      ["scene_1", "scene_3", "ending_1"],
      ["scene_1", "scene_3", "ending_2"],
    ]);
    expect([...exploration.knots].sort()).toEqual([
      "ending_1",
      "ending_2",
      "scene_1",
      "scene_2",
      "scene_3",
    ]);
    expect(exploration.visitedKnots).toEqual(new Set(exploration.knots));
  });

  it("leaves the story at its start, ready to be played", async () => {
    const story = await storyOf(new InkWriter().write(SAMPLE_ADVENTURE));
    explorer.explore(story);
    expect(story.Continue()).toContain("old door");
  });

  it("detects a loop", async () => {
    const exploration = explorer.explore(
      await storyOf(
        ink(
          "-> a",
          "=== a ===",
          "A.",
          "* [Go on] -> b",
          "* [Stop] -> END",
          "=== b ===",
          "B.",
          "* [Back] -> a",
        ),
      ),
    );

    expect(exploration.problems).toEqual([
      { kind: "loop", path: ["a", "b", "a"], knot: "a" },
    ]);
    expect(exploration.paths).toEqual([["a"]]);
  });

  it("detects a branch that stops without -> END", async () => {
    const exploration = explorer.explore(
      await storyOf(
        ink(
          "-> a",
          "=== a ===",
          "A.",
          "* [Lost] -> b",
          "* [Stop] -> END",
          "=== b ===",
          "B, then nothing.",
        ),
      ),
    );

    expect(exploration.problems).toEqual([
      { kind: "noEnding", path: ["a", "b"] },
    ]);
    expect(exploration.paths).toEqual([["a"]]);
  });

  it("detects a knot that is never reached", async () => {
    const exploration = explorer.explore(
      await storyOf(
        ink(
          "-> a",
          "=== a ===",
          "A.",
          "-> END",
          "=== unreachable ===",
          "Never read.",
          "-> END",
        ),
      ),
    );

    expect(exploration.problems).toEqual([]);
    expect(exploration.knots).toContain("unreachable");
    expect(exploration.visitedKnots.has("unreachable")).toBe(false);
  });

  it("stops a path longer than the limit", async () => {
    const lines = ["-> k0"];
    for (let index = 0; index <= MAX_PATH_LENGTH; index++) {
      lines.push(
        `=== k${index} ===`,
        `K${index}.`,
        `* [Next] -> k${index + 1}`,
      );
    }
    lines.push(`=== k${MAX_PATH_LENGTH + 1} ===`, "Last.", "-> END");

    const exploration = explorer.explore(await storyOf(ink(...lines)));

    expect(exploration.problems).toHaveLength(1);
    expect(exploration.problems[0].kind).toBe("tooLong");
    expect(exploration.paths).toEqual([]);
  });
});
