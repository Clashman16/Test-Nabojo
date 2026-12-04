"use client";

import { Download, FileDown, X } from "lucide-react";
import { type FormEvent, useId, useRef, useState } from "react";
import { FileDownloader } from "@/components/export/FileDownloader";
import { useI18n } from "@/components/i18n/I18nContext";
import type { Adventure } from "@/lib/adventure/Adventure";
import { createAdventureChecker } from "@/lib/adventure/createAdventureChecker";
import {
  AdventureExporter,
  type ExportResult,
} from "@/lib/export/AdventureExporter";
import { ExportFileName } from "@/lib/export/ExportFileName";
import { InkjsCompiler } from "@/lib/ink/InkCompiler";
import { InkWriter } from "@/lib/ink/InkWriter";
import { fileNameErrorMessage } from "@/lib/i18n/describe";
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
  /** True while a rule is broken (F5). */
  readonly isDisabled: boolean;
  /** Id of the message explaining why the button is disabled. */
  readonly describedBy?: string;
}

/**
 * Export of the adventure as an .ink file (F7): a button, then a dialog asking for the file name.
 * The file is checked and compiled before the download; on failure the errors are listed.
 */
export function ExportDialog({
  adventure,
  isDisabled,
  describedBy,
}: ExportDialogProps) {
  const { messages } = useI18n();
  const texts = messages.export;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState("");
  const [failure, setFailure] = useState<ExportFailure | null>(null);
  const [isExporting, setIsExporting] = useState(false);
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
    failure?.reason === "fileName"
      ? fileNameErrorMessage(failure.error, messages)
      : null;

  return (
    <>
      <button
        type="button"
        className={styles.primary}
        disabled={isDisabled}
        aria-describedby={describedBy}
        onClick={open}
      >
        <FileDown aria-hidden="true" size={18} />
        {texts.open}
      </button>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby={titleId}
        onClose={() => setFailure(null)}
      >
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <h2 id={titleId} className={styles.dialogTitle}>
            {texts.title}
          </h2>
          <label htmlFor={fieldId} className={styles.label}>
            {texts.fileName}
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
            {texts.hint}
          </p>
          {nameError !== null && (
            <p id={nameErrorId} className={styles.error}>
              {nameError}
            </p>
          )}
          {failure !== null && failure.reason !== "fileName" && (
            <div role="alert" className={styles.failure}>
              <p className={styles.error}>{texts.failed}</p>
              <ul className={styles.errorList}>
                {failure.reason === "rules"
                  ? failure.failedRuleIds.map((ruleId) => (
                      <li key={ruleId}>
                        {messages.rules.descriptions[ruleId]}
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
              <Download aria-hidden="true" size={18} />
              {isExporting ? texts.preparing : texts.download}
            </button>
            <button type="button" className={styles.secondary} onClick={close}>
              <X aria-hidden="true" size={18} />
              {texts.cancel}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
