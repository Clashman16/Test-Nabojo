import styles from "./OverlayToggle.module.css";

interface OverlayToggleProps {
  /** Identifier of the panel content this button shows and hides. */
  readonly panelId: string;
  readonly isPanelVisible: boolean;
  readonly isDisabled: boolean;
  readonly onToggle: () => void;
  /** Placement given by the panel. */
  readonly className?: string;
}

/** Single button that hides or shows the side panel; its label follows the panel state. */
export function OverlayToggle({
  panelId,
  isPanelVisible,
  isDisabled,
  onToggle,
  className = "",
}: OverlayToggleProps) {
  return (
    <button
      type="button"
      className={`${styles.toggle} ${className}`}
      aria-controls={panelId}
      aria-expanded={isPanelVisible}
      disabled={isDisabled}
      onClick={onToggle}
    >
      {isPanelVisible ? "Masquer le panneau" : "Afficher le panneau"}
    </button>
  );
}
