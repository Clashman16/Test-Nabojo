"use client";

import { useId } from "react";
import { ExportDialog } from "@/components/export/ExportDialog";
import { PlayDialog } from "@/components/play/PlayDialog";
import type { Adventure } from "@/lib/adventure/Adventure";
import styles from "./AdventureActions.module.css";

interface AdventureActionsProps {
  /** The adventure with the author's texts. */
  readonly adventure: Adventure;
  /** False while a rule is broken (F5): Play and Export are disabled. */
  readonly isValid: boolean;
}

/** "Votre aventure" section of the side panel: Play (F6) and Export (F7). */
export function AdventureActions({
  adventure,
  isValid,
}: AdventureActionsProps) {
  const headingId = useId();
  const blockedId = useId();
  const describedBy = isValid ? undefined : blockedId;

  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.heading}>
        Votre aventure
      </h2>
      <div className={styles.buttons}>
        <PlayDialog
          adventure={adventure}
          isDisabled={!isValid}
          describedBy={describedBy}
        />
        <ExportDialog
          adventure={adventure}
          isDisabled={!isValid}
          describedBy={describedBy}
        />
      </div>
      {!isValid && (
        <p id={blockedId} className={styles.error}>
          Corrigez les erreurs signalées pour jouer ou exporter.
        </p>
      )}
    </section>
  );
}
