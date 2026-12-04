import styles from "./OverlayToggle.module.css";

interface OverlayToggleProps {
  /** Identifier of the panel this button shows and hides. */
  readonly panelId: string;
  readonly isPanelVisible: boolean;
  readonly isDisabled: boolean;
  readonly onToggle: () => void;
}

/** Single button that hides or shows the overlay panel; its label follows the panel state. */
export function OverlayToggle({
  panelId,
  isPanelVisible,
  isDisabled,
  onToggle,
}: OverlayToggleProps) {
  return (
    <button
      type="button"
      className={styles.toggle}
      aria-controls={panelId}
      aria-expanded={isPanelVisible}
      disabled={isDisabled}
      onClick={onToggle}
    >
      {isPanelVisible ? "Masquer le panneau" : "Afficher le panneau"}
    </button>
  );
}
