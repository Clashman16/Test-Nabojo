import { describe, expect, it } from "vitest";
import { clampPanelWidth, MIN_PANEL_WIDTH } from "@/lib/layout/panelWidth";

describe("clampPanelWidth", () => {
  it("keeps a width within the bounds", () => {
    expect(clampPanelWidth(500, 1200)).toBe(500);
  });

  it("raises a too small width to the minimum", () => {
    expect(clampPanelWidth(100, 1200)).toBe(MIN_PANEL_WIDTH);
  });

  it("limits a too large width to 70 % of the window", () => {
    expect(clampPanelWidth(1100, 1000)).toBe(700);
  });

  it("keeps the minimum in a very narrow window", () => {
    expect(clampPanelWidth(500, 300)).toBe(MIN_PANEL_WIDTH);
  });

  it("rounds to whole pixels", () => {
    expect(clampPanelWidth(400.6, 1200)).toBe(401);
  });
});
