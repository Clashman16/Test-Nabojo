import { describe, expect, it } from "vitest";
import { IdeaValidator, MAX_IDEA_LENGTH } from "@/lib/idea/IdeaValidator";

describe("IdeaValidator", () => {
  const validator = new IdeaValidator();

  describe("validate", () => {
    it("rejects an empty idea", () => {
      const result = validator.validate("");

      expect(result).toEqual({ isValid: false, length: 0, error: "EMPTY" });
    });

    it("rejects an idea made of spaces only", () => {
      const result = validator.validate("     ");

      expect(result).toEqual({ isValid: false, length: 0, error: "EMPTY" });
    });

    it("rejects an idea made of line breaks and tabs only", () => {
      const result = validator.validate("\n\t\r\n  \n");

      expect(result).toEqual({ isValid: false, length: 0, error: "EMPTY" });
    });

    it("accepts a short idea", () => {
      const result = validator.validate("A cat looks for a lost key.");

      expect(result).toEqual({ isValid: true, length: 27 });
    });

    it("accepts an idea written on several lines", () => {
      const result = validator.validate("Un chat\ncherche une clé.");

      expect(result.isValid).toBe(true);
    });

    it("accepts an idea of exactly the maximum length", () => {
      const idea = "a".repeat(MAX_IDEA_LENGTH);

      const result = validator.validate(idea);

      expect(result).toEqual({ isValid: true, length: 1000 });
    });

    it("rejects an idea one character longer than the maximum length", () => {
      const idea = "a".repeat(MAX_IDEA_LENGTH + 1);

      const result = validator.validate(idea);

      expect(result).toEqual({
        isValid: false,
        length: 1001,
        error: "TOO_LONG",
      });
    });

    it("does not count leading and trailing whitespace", () => {
      const idea = `  \n${"a".repeat(MAX_IDEA_LENGTH)}\n  `;

      const result = validator.validate(idea);

      expect(result).toEqual({ isValid: true, length: 1000 });
    });

    it("uses the maximum length given to the constructor", () => {
      const smallValidator = new IdeaValidator(5);

      expect(smallValidator.validate("abcde").isValid).toBe(true);
      expect(smallValidator.validate("abcdef")).toEqual({
        isValid: false,
        length: 6,
        error: "TOO_LONG",
      });
    });
  });

  describe("countCharacters", () => {
    it("counts an accented letter as one character", () => {
      expect(validator.countCharacters("é")).toBe(1);
    });

    it("counts an emoji as one character", () => {
      // "😀".length is 2 in JavaScript (two UTF-16 code units)
      expect(validator.countCharacters("😀")).toBe(1);
    });
  });

  describe("normalize", () => {
    it("removes leading and trailing whitespace", () => {
      expect(validator.normalize("  \n A cat \t\n")).toBe("A cat");
    });

    it("keeps line breaks inside the idea", () => {
      expect(validator.normalize(" Line 1\nLine 2 ")).toBe("Line 1\nLine 2");
    });
  });
});
