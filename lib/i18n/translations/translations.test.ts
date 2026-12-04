import { describe, expect, it } from "vitest";
import { LOCALES } from "@/lib/i18n/Locale";
import { formatNumber, MESSAGES } from "@/lib/i18n/translations";

/** Every text of a dictionary, by path; a function is called with sample values. */
function textsOf(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") {
    return [[path, value]];
  }
  if (typeof value === "function") {
    const sample = (value as (...args: unknown[]) => unknown)(
      ...Array.from({ length: value.length }, (_, index) =>
        path.endsWith("forbiddenCharacters") ? ["<", ">"] : index + 2,
      ),
    );
    return [[path, String(sample)]];
  }
  return Object.entries(value as object).flatMap(([key, child]) =>
    textsOf(child, path === "" ? key : `${path}.${key}`),
  );
}

describe("translations", () => {
  it.each(LOCALES)("fills every text in %s", (locale) => {
    for (const [path, text] of textsOf(MESSAGES[locale])) {
      expect(text.trim(), path).not.toBe("");
    }
  });

  it("has the same texts in French and English", () => {
    const paths = (locale: (typeof LOCALES)[number]) =>
      textsOf(MESSAGES[locale]).map(([path]) => path);
    expect(paths("en")).toEqual(paths("fr"));
  });

  it("translates every text except the language names", () => {
    const english = new Map(textsOf(MESSAGES.en));
    const same = textsOf(MESSAGES.fr)
      .filter(([path, text]) => english.get(path) === text)
      .map(([path]) => path);
    expect(same).toEqual(["language.names.fr", "language.names.en"]);
  });

  it("formats numbers the way of each language", () => {
    expect(formatNumber(1000, "fr")).toBe("1 000");
    expect(formatNumber(1000, "en")).toBe("1,000");
  });
});
