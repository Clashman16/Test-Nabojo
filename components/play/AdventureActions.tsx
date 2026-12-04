"use client";

import { useId } from "react";
import { ExportDialog } from "@/components/export/ExportDialog";
import { useI18n } from "@/components/i18n/I18nContext";
import { PlayDialog } from "@/components/play/PlayDialog";
import type { Adventure } from "@/lib/adventure/Adventure";
import styles from "./AdventureActions.module.css";

interface AdventureActionsProps {
  /** The adventure with the author's texts. */
  readonly adventure: Adventure;
  /** False while a rule is broken (F5): Play and Export are disabled. */
  readonly isValid: boolean;
}

/** "Your adventure" section of the side panel: Play (F6) and Export (F7). */
export function AdventureActions({
  adventure,
  isValid,
}: AdventureActionsProps) {
  const { messages } = useI18n();
  const headingId = useId();
  const blockedId = useId();
  const describedBy = isValid ? undefined : blockedId;

  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.heading}>
        {messages.actions.heading}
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
          {messages.actions.blocked}
        </p>
      )}
    </section>
  );
}
