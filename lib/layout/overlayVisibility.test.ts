import { describe, expect, it } from "vitest";
import { overlayVisibility } from "@/lib/layout/overlayVisibility";

describe("overlayVisibility", () => {
  it("shows the panel with a disabled button when there is no adventure", () => {
    expect(overlayVisibility(false, false)).toEqual({
      isVisible: true,
      canToggle: false,
    });
  });

  it("ignores a hiding choice while there is no adventure", () => {
    expect(overlayVisibility(false, true)).toEqual({
      isVisible: true,
      canToggle: false,
    });
  });

  it("shows the panel with an enabled button once an adventure exists", () => {
    expect(overlayVisibility(true, false)).toEqual({
      isVisible: true,
      canToggle: true,
    });
  });

  it("hides the panel when the author hid it", () => {
    expect(overlayVisibility(true, true)).toEqual({
      isVisible: false,
      canToggle: true,
    });
  });
});
