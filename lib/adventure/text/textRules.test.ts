import { describe, expect, it } from "vitest";
import type { Adventure } from "@/lib/adventure/Adventure";
import { AdventureTextChecker } from "@/lib/adventure/text/AdventureTextChecker";
import {
  adventureTextFields,
  textOf,
} from "@/lib/adventure/text/AdventureTextFields";
import { InkSafeTextRule } from "@/lib/adventure/text/InkSafeTextRule";
import { NonEmptyTextRule } from "@/lib/adventure/text/NonEmptyTextRule";
import {
  type TextFieldKind,
  textFieldKey,
} from "@/lib/adventure/text/TextField";
import { TextLengthRule } from "@/lib/adventure/text/TextLengthRule";
import { TEXT_LIMITS } from "@/lib/adventure/text/textLimits";
import { SAMPLE_ADVENTURE } from "@/tests/fixtures/sample-adventure";

describe("NonEmptyTextRule", () => {
  const rule = new NonEmptyTextRule();

  it.each(["", "   ", "\n\n", " \n \t "])("reports %j as empty", (text) => {
    expect(rule.check(text)).toEqual({ kind: "empty" });
  });

  it("accepts a text with content", () => {
    expect(rule.check("  A door.  ")).toBeNull();
  });
});

describe("TextLengthRule", () => {
  const rule = new TextLengthRule();
  const limits = Object.entries(TEXT_LIMITS) as [
    TextFieldKind,
    (typeof TEXT_LIMITS)[TextFieldKind],
  ][];

  it.each(limits)(
    "accepts a %s at its limit, and refuses one character more",
    (kind, { maxLength }) => {
      expect(rule.check("a".repeat(maxLength), kind)).toBeNull();
      expect(rule.check("a".repeat(maxLength + 1), kind)).toEqual({
        kind: "tooLong",
        length: maxLength + 1,
        maxLength,
      });
    },
  );

  it.each(["adventureTitle", "sceneTitle", "choiceText"] as const)(
    "refuses a line break in a %s",
    (kind) => {
      expect(rule.check("Dark\nhall", kind)).toEqual({
        kind: "tooManyLines",
        maxLines: 1,
      });
    },
  );

  it("accepts 5 lines of scene text, and refuses a sixth", () => {
    expect(rule.check("a\nb\nc\nd\ne", "sceneText")).toBeNull();
    expect(rule.check("a\nb\nc\nd\ne\nf", "sceneText")).toEqual({
      kind: "tooManyLines",
      maxLines: 5,
    });
  });
});

describe("InkSafeTextRule", () => {
  const rule = new InkSafeTextRule();
  const forbidden = (sequence: string, line: number, column: number) => ({
    kind: "forbidden",
    sequence,
    line,
    column,
  });

  it.each(["->", "<-", "<>", "//", "/*", "#", "{", "}", "\\"])(
    "reports %s anywhere in a text",
    (sequence) => {
      expect(rule.check(`Open ${sequence} it`, "sceneText")).toEqual(
        forbidden(sequence, 1, 6),
      );
    },
  );

  it.each(["-", "*", "+", "=", "~"])(
    "reports %s at the start of a line",
    (sequence) => {
      expect(rule.check(`${sequence} item`, "sceneText")).toEqual(
        forbidden(sequence, 1, 1),
      );
    },
  );

  it("reports a line start character after spaces, on any line", () => {
    expect(rule.check("First line\n   * second", "sceneText")).toEqual(
      forbidden("*", 2, 4),
    );
  });

  it("accepts line start characters in the middle of a line", () => {
    expect(
      rule.check("a dash - in the middle, 1+1=2 ~ ok", "sceneText"),
    ).toBeNull();
  });

  it("accepts a single slash", () => {
    expect(rule.check("The odds look 50/50.", "sceneText")).toBeNull();
  });

  it("forbids brackets in a choice text only", () => {
    expect(rule.check("Take [the] key", "choiceText")).toEqual(
      forbidden("[", 1, 6),
    );
    expect(rule.check("Take [the] key", "sceneText")).toBeNull();
    expect(rule.check("Take [the] key", "sceneTitle")).toBeNull();
  });

  it("reports the first forbidden sequence", () => {
    expect(rule.check("a { b # c", "sceneText")).toEqual(forbidden("{", 1, 3));
  });

  it("reports the longest sequence at the same position", () => {
    expect(rule.check("-> go", "sceneText")).toEqual(forbidden("->", 1, 1));
  });

  it("accepts a text without forbidden sequence", () => {
    expect(rule.check("A plain text.\nOn two lines!", "choiceText")).toBeNull();
  });
});

describe("adventureTextFields", () => {
  it("lists the title, then each scene title, text and choice texts", () => {
    const fields = adventureTextFields(SAMPLE_ADVENTURE);
    const choiceCount = SAMPLE_ADVENTURE.scenes.reduce(
      (count, scene) => count + scene.choices.length,
      0,
    );

    expect(fields).toHaveLength(
      1 + 2 * SAMPLE_ADVENTURE.scenes.length + choiceCount,
    );
    expect(fields.slice(0, 4)).toEqual([
      { ref: { kind: "adventureTitle" }, text: "The Lost Key" },
      {
        ref: { kind: "sceneTitle", sceneId: "scene_1" },
        text: "The Locked Door",
      },
      {
        ref: { kind: "sceneText", sceneId: "scene_1" },
        text: "You stand in front of an old door. The odds look 50/50.",
      },
      {
        ref: {
          kind: "choiceText",
          sceneId: "scene_1",
          choiceId: "scene_1-choice-1",
        },
        text: "Force the lock",
      },
    ]);
  });

  it("reads the current text of each field, empty for an unknown field", () => {
    for (const field of adventureTextFields(SAMPLE_ADVENTURE)) {
      expect(textOf(SAMPLE_ADVENTURE, field.ref)).toBe(field.text);
    }
    expect(
      textOf(SAMPLE_ADVENTURE, { kind: "sceneText", sceneId: "unknown" }),
    ).toBe("");
  });

  it("gives each field a distinct key", () => {
    const keys = adventureTextFields(SAMPLE_ADVENTURE).map((field) =>
      textFieldKey(field.ref),
    );
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe("AdventureTextChecker", () => {
  const checker = new AdventureTextChecker();

  const withSceneText = (sceneId: string, text: string): Adventure => ({
    ...SAMPLE_ADVENTURE,
    scenes: SAMPLE_ADVENTURE.scenes.map((scene) =>
      scene.id === sceneId ? { ...scene, text } : scene,
    ),
  });

  it("finds no problem in the sample adventure", () => {
    expect(checker.check(SAMPLE_ADVENTURE).size).toBe(0);
  });

  it("reports an empty text on its field", () => {
    const issues = checker.check({ ...SAMPLE_ADVENTURE, title: " " });
    expect([...issues]).toEqual([["adventureTitle", { kind: "empty" }]]);
  });

  it("reports a forbidden character on its field", () => {
    const issues = checker.check(withSceneText("scene_2", "Go # now"));
    expect([...issues]).toEqual([
      [
        "sceneText:scene_2",
        { kind: "forbidden", sequence: "#", line: 1, column: 4 },
      ],
    ]);
  });

  it("reports a bracket in a choice text", () => {
    const adventure: Adventure = {
      ...SAMPLE_ADVENTURE,
      scenes: SAMPLE_ADVENTURE.scenes.map((scene) =>
        scene.id === "scene_1"
          ? {
              ...scene,
              choices: scene.choices.map((choice, index) =>
                index === 1 ? { ...choice, text: "[Climb]" } : choice,
              ),
            }
          : scene,
      ),
    };
    expect(
      checker.check(adventure).get("choiceText:scene_1:scene_1-choice-2"),
    ).toEqual({ kind: "forbidden", sequence: "[", line: 1, column: 1 });
  });

  it("keeps the first problem of a field: empty before forbidden", () => {
    const issues = checker.check(withSceneText("scene_1", "   "));
    expect(issues.get("sceneText:scene_1")).toEqual({ kind: "empty" });
  });
});
