import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nContext";
import styles from "./OverlayToggle.module.css";

interface OverlayToggleProps {
  /** Identifier of the panel content this button shows and hides. */
  readonly panelId: string;
  readonly isPanelVisible: boolean;
  readonly isDisabled: boolean;
  readonly onToggle: () => void;
}

/** Single button that hides or shows the side panel; its label follows the panel state. */
export function OverlayToggle({
  panelId,
  isPanelVisible,
  isDisabled,
  onToggle,
}: OverlayToggleProps) {
  const { messages } = useI18n();
  const Icon = isPanelVisible ? PanelLeftClose : PanelLeftOpen;

  return (
    <button
      type="button"
      className={styles.toggle}
      aria-controls={panelId}
      aria-expanded={isPanelVisible}
      aria-label={
        isPanelVisible ? messages.panel.hideLabel : messages.panel.showLabel
      }
      disabled={isDisabled}
      onClick={onToggle}
    >
      <Icon aria-hidden="true" size={18} />
      {isPanelVisible ? messages.panel.hide : messages.panel.show}
    </button>
  );
}
