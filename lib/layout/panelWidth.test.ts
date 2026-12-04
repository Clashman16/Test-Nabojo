import { describe, expect, it } from "vitest";
import {
  DEFAULT_PANEL_WIDTH,
  FOLDED_PANEL_WIDTH,
  MIN_OPEN_PANEL_WIDTH,
  PanelWidthRules,
} from "@/lib/layout/panelWidth";

const WIDE_WINDOW = 1200;
const withAdventure = new PanelWidthRules(true);
const withoutAdventure = new PanelWidthRules(false);

describe("PanelWidthRules", () => {
  describe("while dragging", () => {
    it("follows the pointer between the folded strip and the default width", () => {
      expect(withAdventure.whileDragging(400, WIDE_WINDOW)).toBe(400);
      expect(withAdventure.whileDragging(100, WIDE_WINDOW)).toBe(100);
    });

    it("never goes beyond the default width", () => {
      expect(withAdventure.whileDragging(900, WIDE_WINDOW)).toBe(
        DEFAULT_PANEL_WIDTH,
      );
    });

    it("never goes below the folded strip", () => {
      expect(withAdventure.whileDragging(0, WIDE_WINDOW)).toBe(
        FOLDED_PANEL_WIDTH,
      );
    });

    it("stays readable without an adventure (nothing to fold for)", () => {
      expect(withoutAdventure.whileDragging(100, WIDE_WINDOW)).toBe(
        MIN_OPEN_PANEL_WIDTH,
      );
    });

    it("leaves room for the graph in a narrow window", () => {
      expect(withAdventure.whileDragging(900, 360)).toBe(MIN_OPEN_PANEL_WIDTH);
      expect(withAdventure.whileDragging(900, 450)).toBe(402);
    });
  });

  describe("after dragging", () => {
    it("keeps a readable width", () => {
      expect(withAdventure.afterDragging(400, WIDE_WINDOW)).toBe(400);
    });

    it("folds a panel released too narrow to be read", () => {
      expect(withAdventure.afterDragging(200, WIDE_WINDOW)).toBe(
        FOLDED_PANEL_WIDTH,
      );
    });

    it("reopens to the readable width without an adventure", () => {
      expect(withoutAdventure.afterDragging(200, WIDE_WINDOW)).toBe(
        MIN_OPEN_PANEL_WIDTH,
      );
    });
  });

  describe("toggle button", () => {
    it("folds an open panel", () => {
      expect(withAdventure.toggled(400, WIDE_WINDOW)).toBe(FOLDED_PANEL_WIDTH);
    });

    it("reopens a folded panel at the default width", () => {
      expect(withAdventure.toggled(FOLDED_PANEL_WIDTH, WIDE_WINDOW)).toBe(
        DEFAULT_PANEL_WIDTH,
      );
    });

    it("does nothing without an adventure", () => {
      expect(withoutAdventure.toggled(400, WIDE_WINDOW)).toBe(400);
    });
  });

  describe("keyboard", () => {
    it("changes the width by one step", () => {
      expect(withAdventure.withKeyboard(400, "narrower", WIDE_WINDOW)).toBe(
        384,
      );
      expect(withAdventure.withKeyboard(400, "wider", WIDE_WINDOW)).toBe(416);
    });

    it("folds below the readable width and reopens from the folded strip", () => {
      expect(
        withAdventure.withKeyboard(
          MIN_OPEN_PANEL_WIDTH,
          "narrower",
          WIDE_WINDOW,
        ),
      ).toBe(FOLDED_PANEL_WIDTH);
      expect(
        withAdventure.withKeyboard(FOLDED_PANEL_WIDTH, "wider", WIDE_WINDOW),
      ).toBe(MIN_OPEN_PANEL_WIDTH);
    });

    it("never goes beyond the default width", () => {
      expect(
        withAdventure.withKeyboard(DEFAULT_PANEL_WIDTH, "wider", WIDE_WINDOW),
      ).toBe(DEFAULT_PANEL_WIDTH);
    });
  });

  describe("shown width", () => {
    it("shows a folded panel open when there is no adventure", () => {
      expect(withoutAdventure.shown(FOLDED_PANEL_WIDTH, WIDE_WINDOW)).toBe(
        DEFAULT_PANEL_WIDTH,
      );
    });

    it("keeps the panel within a window that got narrower", () => {
      expect(withAdventure.shown(DEFAULT_PANEL_WIDTH, 360)).toBe(
        MIN_OPEN_PANEL_WIDTH,
      );
      expect(withAdventure.shown(FOLDED_PANEL_WIDTH, 360)).toBe(
        FOLDED_PANEL_WIDTH,
      );
    });
  });
});
