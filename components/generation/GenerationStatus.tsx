import { useI18n } from "@/components/i18n/I18nContext";
import type { GenerationErrorCode } from "@/lib/generation/GenerationResult";
import styles from "./GenerationStatus.module.css";

interface GenerationStatusProps {
  readonly isGenerating: boolean;
  readonly error: GenerationErrorCode | null;
}

/** Waiting indicator during the generation, or the error of the last attempt. */
export function GenerationStatus({
  isGenerating,
  error,
}: GenerationStatusProps) {
  const { messages } = useI18n();
  if (isGenerating) {
    return (
      <p className={styles.pending} role="status">
        <span className={styles.spinner} aria-hidden="true" />
        {messages.generation.pending}
      </p>
    );
  }
  if (error !== null) {
    return (
      <p className={styles.error} role="alert">
        {messages.generation.errors[error]}
      </p>
    );
  }
  return null;
}
