import { describe, expect, it } from "vitest";
import {
  ExportFileName,
  FORBIDDEN_FILE_NAME_CHARACTERS,
} from "@/lib/export/ExportFileName";

const fileNames = new ExportFileName();

describe("ExportFileName.defaultFor", () => {
  it("proposes the adventure title", () => {
    expect(fileNames.defaultFor("The Lost Key")).toBe("The Lost Key");
  });

  it("removes forbidden characters and puts the title on one line", () => {
    expect(fileNames.defaultFor("Le chat : la clé ?\n  Le grenier")).toBe(
      "Le chat la clé Le grenier",
    );
  });

  it("falls back to a generic name when nothing is left", () => {
    expect(fileNames.defaultFor(" ?? ")).toBe("aventure");
  });
});

describe("ExportFileName.resolve", () => {
  it("adds the .ink extension when it is missing", () => {
    expect(fileNames.resolve(" The Lost Key ")).toEqual({
      ok: true,
      fileName: "The Lost Key.ink",
    });
  });

  it.each(["story.ink", "story.INK", "story.Ink"])(
    "keeps the extension of %s",
    (name) => {
      expect(fileNames.resolve(name)).toEqual({ ok: true, fileName: name });
    },
  );

  it.each(["", "   "])("refuses the empty name %j", (name) => {
    expect(fileNames.resolve(name)).toEqual({
      ok: false,
      error: { kind: "empty" },
    });
  });

  it.each([...FORBIDDEN_FILE_NAME_CHARACTERS])(
    "refuses the character %s",
    (character) => {
      expect(fileNames.resolve(`my${character}story`)).toEqual({
        ok: false,
        error: { kind: "forbidden", characters: [character] },
      });
    },
  );

  it("lists each forbidden character once", () => {
    expect(fileNames.resolve("a:b?c:d")).toEqual({
      ok: false,
      error: { kind: "forbidden", characters: [":", "?"] },
    });
  });
});
