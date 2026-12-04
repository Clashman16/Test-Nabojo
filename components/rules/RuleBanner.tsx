"use client";

import { useId, useState } from "react";
import type {
  AdventureReport,
  RuleStatus,
} from "@/lib/adventure/AdventureReport";
import { RULE_DESCRIPTIONS, ruleLabel } from "./ruleDescriptions";
import styles from "./RuleBanner.module.css";

/** Symbol and words of each state: not only a colour. */
const STATUS_LABELS: Readonly<Record<RuleStatus, string>> = {
  passed: "✓",
  failed: "✗",
  allowed: "autorisation",
  skipped: "non vérifiée",
};

const plural = (count: number, word: string) =>
  `${count} ${word}${count > 1 ? "s" : ""}`;

interface RuleBannerProps {
  readonly report: AdventureReport;
}

/**
 * Banner of the rules (F5): counts of scenes and endings, and whether every rule is followed.
 * Updated on every change; the details list every rule with its state.
 */
export function RuleBanner({ report }: RuleBannerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const detailsId = useId();
  const failedCount = report.failedRuleIds.length;
  const verdict = report.isValid
    ? "✓ Toutes les règles sont respectées"
    : failedCount > 0
      ? `✗ ${plural(failedCount, "règle")} non ${failedCount > 1 ? "respectées" : "respectée"} : ${report.failedRuleIds.map(ruleLabel).join(", ")}`
      : "✗ Des règles n'ont pas pu être vérifiées";

  return (
    <section
      className={`${styles.banner} ${report.isValid ? styles.valid : styles.invalid}`}
      aria-label="Vérification des règles"
    >
      <div className={styles.summary}>
        {/* Announced by screen readers each time it changes */}
        <p role="status" className={styles.verdict}>
          {plural(report.sceneCount, "scène")} ·{" "}
          {plural(report.endingCount, "fin")} · {verdict}
        </p>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={isOpen}
          aria-controls={detailsId}
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? "Masquer le détail" : "Détails"}
        </button>
      </div>
      {isOpen && (
        <ul id={detailsId} className={`${styles.details} nowheel`}>
          {report.rules.map(({ ruleId, status }) => (
            <li key={ruleId} className={styles[status]}>
              <span className={styles.status}>{STATUS_LABELS[status]}</span>
              <span className={styles.ruleId}>{ruleLabel(ruleId)}</span>
              <span>{RULE_DESCRIPTIONS[ruleId]}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
