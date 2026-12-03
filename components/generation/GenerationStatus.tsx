import type { GenerationErrorCode } from "@/lib/generation/GenerationResult";
import { GENERATION_ERROR_MESSAGES } from "./generationErrorMessages";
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
  if (isGenerating) {
    return (
      <p className={styles.pending} role="status">
        <span className={styles.spinner} aria-hidden="true" />
        Génération de l&apos;aventure en cours… Cela peut prendre une minute.
      </p>
    );
  }
  if (error !== null) {
    return (
      <p className={styles.error} role="alert">
        {GENERATION_ERROR_MESSAGES[error]}
      </p>
    );
  }
  return null;
}
