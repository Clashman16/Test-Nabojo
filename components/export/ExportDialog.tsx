"use client";

import { type FormEvent, useId, useRef, useState } from "react";
import { FileDownloader } from "@/components/export/FileDownloader";
import {
  EXPORT_BLOCKED_MESSAGE,
  EXPORT_FAILED_MESSAGE,
  fileNameErrorMessage,
} from "@/components/export/exportErrorMessages";
import {
  RULE_DESCRIPTIONS,
  ruleLabel,
} from "@/components/rules/ruleDescriptions";
import type { Adventure } from "@/lib/adventure/Adventure";
import { createAdventureChecker } from "@/lib/adventure/createAdventureChecker";
import {
  AdventureExporter,
  type ExportResult,
} from "@/lib/export/AdventureExporter";
import { ExportFileName } from "@/lib/export/ExportFileName";
import { InkjsCompiler } from "@/lib/ink/InkCompiler";
import { InkWriter } from "@/lib/ink/InkWriter";
import styles from "./ExportDialog.module.css";

const fileNames = new ExportFileName();
const exporter = new AdventureExporter(
  createAdventureChecker(),
  new InkWriter(),
  new InkjsCompiler(),
  fileNames,
);
const downloader = new FileDownloader();

/** A failed export, as shown in the dialog. */
type ExportFailure = Extract<ExportResult, { ok: false }>;

interface ExportDialogProps {
  /** The adventure with the author's texts. */
  readonly adventure: Adventure;
  /** False while a rule is broken: the export is disabled (F5). */
  readonly isValid: boolean;
}

/**
 * Export of the adventure as an .ink file (F7): a button, then a dialog asking for the file name.
 * The file is checked and compiled before the download; on failure the errors are listed.
 */
export function ExportDialog({ adventure, isValid }: ExportDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState("");
  const [failure, setFailure] = useState<ExportFailure | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const blockedId = useId();
  const titleId = useId();
  const fieldId = useId();
  const hintId = useId();
  const nameErrorId = useId();

  const open = () => {
    setName(fileNames.defaultFor(adventure.title));
    setFailure(null);
    // showModal: the rest of the page is inert, Escape closes the dialog
    dialogRef.current?.showModal();
  };

  const close = () => dialogRef.current?.close();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isExporting) {
      return;
    }
    setIsExporting(true);
    try {
      const result = await exporter.export(adventure, name);
      if (result.ok) {
        downloader.download(result.fileName, result.content);
        close();
      } else {
        setFailure(result);
      }
    } finally {
      setIsExporting(false);
    }
  };

  const nameError =
    failure?.reason === "fileName" ? fileNameErrorMessage(failure.error) : null;

  return (
    <section className={styles.section} aria-labelledby={`${titleId}-section`}>
      <h2 id={`${titleId}-section`} className={styles.heading}>
        Votre aventure
      </h2>
      <button
        type="button"
        className={styles.primary}
        disabled={!isValid}
        aria-describedby={isValid ? undefined : blockedId}
        onClick={open}
      >
        Exporter en .ink
      </button>
      {!isValid && (
        <p id={blockedId} className={styles.error}>
          {EXPORT_BLOCKED_MESSAGE}
        </p>
      )}

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby={titleId}
        onClose={() => setFailure(null)}
      >
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <h2 id={titleId} className={styles.dialogTitle}>
            Exporter l&apos;aventure
          </h2>
          <label htmlFor={fieldId} className={styles.label}>
            Nom du fichier
          </label>
          <input
            id={fieldId}
            className={styles.field}
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={nameError !== null}
            aria-describedby={
              nameError !== null ? `${hintId} ${nameErrorId}` : hintId
            }
            autoComplete="off"
            spellCheck={false}
          />
          <p id={hintId} className={styles.hint}>
            L&apos;extension .ink est ajoutée si elle manque. Le fichier va dans
            le dossier de téléchargement du navigateur.
          </p>
          {nameError !== null && (
            <p id={nameErrorId} className={styles.error}>
              {nameError}
            </p>
          )}
          {failure !== null && failure.reason !== "fileName" && (
            <div role="alert" className={styles.failure}>
              <p className={styles.error}>{EXPORT_FAILED_MESSAGE}</p>
              <ul className={styles.errorList}>
                {failure.reason === "rules"
                  ? failure.failedRuleIds.map((ruleId) => (
                      <li key={ruleId}>
                        {ruleLabel(ruleId)} : {RULE_DESCRIPTIONS[ruleId]}
                      </li>
                    ))
                  : failure.errors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
              </ul>
            </div>
          )}
          <div className={styles.actions}>
            <button
              type="submit"
              className={styles.primary}
              disabled={isExporting}
            >
              {isExporting ? "Préparation…" : "Télécharger"}
            </button>
            <button type="button" className={styles.secondary} onClick={close}>
              Annuler
            </button>
          </div>
        </form>
      </dialog>
    </section>
  );
}
