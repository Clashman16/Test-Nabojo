/**
 * Asks the browser to confirm before the page is reloaded or closed (F9).
 * Cancelling `beforeunload` makes the browser show its own confirmation:
 * browsers ignore any custom message.
 */
export class LeaveGuard {
  private isEnabled = false;

  /** @param target where `beforeunload` is sent: `window` in the application. */
  constructor(private readonly target: EventTarget) {}

  /** Starts asking for confirmation; enabling twice subscribes only once. */
  enable(): void {
    if (this.isEnabled) {
      return;
    }
    this.target.addEventListener("beforeunload", this.onBeforeUnload);
    this.isEnabled = true;
  }

  /** Stops asking for confirmation. */
  disable(): void {
    this.target.removeEventListener("beforeunload", this.onBeforeUnload);
    this.isEnabled = false;
  }

  private readonly onBeforeUnload = (event: Event): void => {
    event.preventDefault();
    // Older browsers show the confirmation only when returnValue is set
    (event as BeforeUnloadEvent).returnValue = "";
  };
}
