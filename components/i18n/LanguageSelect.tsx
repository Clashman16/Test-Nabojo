"use client";

import { Languages } from "lucide-react";
import { useId } from "react";
import { useI18n } from "@/components/i18n/I18nContext";
import { isLocale, LOCALES } from "@/lib/i18n/Locale";
import styles from "./LanguageSelect.module.css";

/** Language of the interface: French or English. The adventure texts stay as they are. */
export function LanguageSelect({ className = "" }: { className?: string }) {
  const { locale, messages, setLocale } = useI18n();
  const selectId = useId();

  return (
    <div className={`${styles.wrapper} ${className}`}>
      <label htmlFor={selectId} className={styles.icon}>
        <Languages aria-hidden="true" size={18} />
        <span className={styles.visuallyHidden}>{messages.language.label}</span>
      </label>
      <select
        id={selectId}
        className={styles.select}
        value={locale}
        onChange={(event) => {
          if (isLocale(event.target.value)) {
            setLocale(event.target.value);
          }
        }}
      >
        {LOCALES.map((option) => (
          <option key={option} value={option} lang={option}>
            {messages.language.names[option]}
          </option>
        ))}
      </select>
    </div>
  );
}
