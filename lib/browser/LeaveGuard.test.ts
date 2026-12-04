import { beforeEach, describe, expect, it } from "vitest";
import { LeaveGuard } from "@/lib/browser/LeaveGuard";

/** Sends `beforeunload` as the browser does; true when the page cancelled it. */
const leave = (target: EventTarget): boolean => {
  const event = new Event("beforeunload", { cancelable: true });
  target.dispatchEvent(event);
  return event.defaultPrevented;
};

describe("LeaveGuard", () => {
  let target: EventTarget;
  let guard: LeaveGuard;

  beforeEach(() => {
    target = new EventTarget();
    guard = new LeaveGuard(target);
  });

  it("asks for nothing before being enabled", () => {
    expect(leave(target)).toBe(false);
  });

  it("asks for confirmation once enabled", () => {
    guard.enable();
    expect(leave(target)).toBe(true);
  });

  it("asks for nothing once disabled", () => {
    guard.enable();
    guard.disable();
    expect(leave(target)).toBe(false);
  });

  it("subscribes only once when enabled twice", () => {
    guard.enable();
    guard.enable();
    guard.disable();
    expect(leave(target)).toBe(false);
  });

  it("can be enabled again after being disabled", () => {
    guard.enable();
    guard.disable();
    guard.enable();
    expect(leave(target)).toBe(true);
  });
});
