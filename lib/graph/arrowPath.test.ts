import { describe, expect, it } from "vitest";
import { arrowPath } from "@/lib/graph/arrowPath";

describe("arrowPath", () => {
  it("returns an empty path without points", () => {
    expect(arrowPath([])).toBe("");
  });

  it("draws a straight line between two points", () => {
    expect(
      arrowPath([
        { x: 0, y: 0 },
        { x: 10, y: 20 },
      ]),
    ).toBe("M 0 0 L 10 20");
  });

  it("rounds each bend with a curve ending halfway to the next point", () => {
    expect(
      arrowPath([
        { x: 0, y: 0 },
        { x: 10, y: 10 },
        { x: 20, y: 10 },
        { x: 20, y: 30 },
      ]),
    ).toBe("M 0 0 Q 10 10 15 10 Q 20 10 20 20 L 20 30");
  });
});
