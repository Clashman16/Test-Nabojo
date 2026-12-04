import { useEffect } from "react";
import { LeaveGuard } from "@/lib/browser/LeaveGuard";

/**
 * While `isActive` is true, the browser asks for confirmation before the page
 * is reloaded or closed (F9). The guard is removed when `isActive` turns false
 * or the component goes away.
 */
export function useLeaveGuard(isActive: boolean): void {
  useEffect(() => {
    if (!isActive) {
      return;
    }
    const guard = new LeaveGuard(window);
    guard.enable();
    return () => guard.disable();
  }, [isActive]);
}
