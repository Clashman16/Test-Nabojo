import { describe, expect, it } from "vitest";
import type { Adventure } from "@/lib/adventure/Adventure";
import { InkjsCompiler } from "@/lib/ink/InkCompiler";
import { InkWriter } from "@/lib/ink/InkWriter";
import { SAMPLE_ADVENTURE, withScene } from "@/tests/fixtures/sample-adventure";

const writer = new InkWriter();
const compiler = new InkjsCompiler();

const EXPECTED_SAMPLE = `# title: The Lost Key
-> scene_1

=== scene_1 ===
# scene_title: The Locked Door
You stand in front of an old door. The odds look 50/50.
* [Force the lock] -> scene_2
* [Climb through the window] -> scene_3

=== scene_2 ===
# scene_title: The Dark Hall
The door creaks open onto a dark hall.
* [Light a torch] -> scene_3
* [Go back home] -> ending_1

=== scene_3 ===
# scene_title: The Attic
A small chest lies under the dusty roof.
* [Leave it closed] -> ending_1
* [Open the chest] -> ending_2

=== ending_1 ===
# scene_title: Home Again
You go home, the mystery unsolved.
-> END

=== ending_2 ===
# scene_title: The Treasure
The chest is full of gold coins.
-> END
`;

/** The sample adventure with ids that do not look like knot names. */
const RENAMED: Adventure = JSON.parse(
  JSON.stringify(SAMPLE_ADVENTURE)
    .replaceAll("scene_", "s-")
    .replaceAll("ending_", "e-"),
);

describe("InkWriter", () => {
  it("writes the sample adventure in the expected Ink format", () => {
    expect(writer.write(SAMPLE_ADVENTURE)).toBe(EXPECTED_SAMPLE);
  });

  it("generates knot names from the order of the scenes, not from their ids", () => {
    expect(writer.write(RENAMED)).toBe(EXPECTED_SAMPLE);
  });

  it("puts titles and choice texts on one line", () => {
    const adventure = withScene(
      "scene_1",
      (scene) => ({
        ...scene,
        title: "The Locked\n  Door",
        choices: [
          { ...scene.choices[0], text: "Force\nthe lock" },
          scene.choices[1],
        ],
      }),
      { ...SAMPLE_ADVENTURE, title: "The Lost\nKey" },
    );
    const ink = writer.write(adventure);

    expect(ink).toContain("# title: The Lost Key\n");
    expect(ink).toContain("# scene_title: The Locked Door\n");
    expect(ink).toContain("* [Force the lock] -> scene_2\n");
  });

  it("keeps the lines of a scene text, without the spaces around them", () => {
    const adventure = withScene("scene_2", (scene) => ({
      ...scene,
      text: "  First line.  \n\nThird line.\n",
    }));

    expect(writer.write(adventure)).toContain(
      "# scene_title: The Dark Hall\nFirst line.\n\nThird line.\n* [Light a torch]",
    );
  });

  it("compiles, and the story gives back every text as it is", async () => {
    const compilation = await compiler.compile(writer.write(SAMPLE_ADVENTURE));
    if (!compilation.ok) {
      throw new Error(compilation.errors.join("\n"));
    }
    const story = compilation.story;
    expect(story.globalTags).toEqual(["title: The Lost Key"]);

    // Path scene_1 → scene_2 → scene_3 → ending_2
    const path = [
      ["scene_1", "Force the lock"],
      ["scene_2", "Light a torch"],
      ["scene_3", "Open the chest"],
      ["ending_2", null],
    ] as const;
    for (const [sceneId, choiceText] of path) {
      const scene = SAMPLE_ADVENTURE.scenes.find(({ id }) => id === sceneId);
      expect(story.Continue()).toBe(`${scene?.text}\n`);
      // The first line also carries the global tags (adventure title)
      expect(story.currentTags).toContain(`scene_title: ${scene?.title}`);
      expect(story.currentChoices.map((choice) => choice.text)).toEqual(
        scene?.choices.map((choice) => choice.text),
      );
      if (choiceText !== null) {
        story.ChooseChoiceIndex(
          story.currentChoices.findIndex(({ text }) => text === choiceText),
        );
      }
    }
    expect(story.canContinue).toBe(false);
  });
});

describe("InkjsCompiler", () => {
  it("returns the errors of an invalid text instead of throwing", async () => {
    const compilation = await compiler.compile("-> nowhere\n");

    expect(compilation.ok).toBe(false);
    if (!compilation.ok) {
      expect(compilation.errors.length).toBeGreaterThan(0);
      expect(compilation.errors.join("\n")).toContain("nowhere");
    }
  });
});
