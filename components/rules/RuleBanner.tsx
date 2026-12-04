"use client";

import {
  Check,
  ChevronDown,
  ChevronUp,
  CircleDashed,
  Info,
  type LucideIcon,
  X,
} from "lucide-react";
import { useId, useState } from "react";
import { useI18n } from "@/components/i18n/I18nContext";
import type {
  AdventureReport,
  RuleStatus,
} from "@/lib/adventure/AdventureReport";
import styles from "./RuleBanner.module.css";

/** Icon of each state; its name is also written for screen readers: not only a colour. */
const STATUS_ICONS: Readonly<Record<RuleStatus, LucideIcon>> = {
  passed: Check,
  failed: X,
  allowed: Info,
  skipped: CircleDashed,
};

interface RuleBannerProps {
  readonly report: AdventureReport;
}

/**
 * Banner of the rules (F5): counts of scenes and endings, and whether every rule is followed.
 * Updated on every change; the details list every rule with its state.
 * Rules are named by their description: their number means nothing to the author.
 */
export function RuleBanner({ report }: RuleBannerProps) {
  const { messages } = useI18n();
  const texts = messages.rules;
  const [isOpen, setIsOpen] = useState(false);
  const detailsId = useId();
  const failedCount = report.failedRuleIds.length;
  const verdict = report.isValid
    ? texts.allFollowed
    : failedCount > 0
      ? texts.broken(failedCount)
      : texts.unchecked;
  const VerdictIcon = report.isValid ? Check : X;
  const ToggleIcon = isOpen ? ChevronUp : ChevronDown;

  return (
    <section
      className={`${styles.banner} ${report.isValid ? styles.valid : styles.invalid}`}
      aria-label={texts.bannerLabel}
    >
      <div className={styles.summary}>
        {/* Announced by screen readers each time it changes */}
        <p role="status" className={styles.verdict}>
          {texts.counts(report.sceneCount, report.endingCount)} ·{" "}
          <VerdictIcon aria-hidden="true" size={16} className={styles.icon} />
          {verdict}
        </p>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={isOpen}
          aria-controls={detailsId}
          onClick={() => setIsOpen((open) => !open)}
        >
          <ToggleIcon aria-hidden="true" size={16} />
          {isOpen ? texts.hideDetails : texts.details}
        </button>
      </div>
      {isOpen && (
        <ul id={detailsId} className={`${styles.details} nowheel`}>
          {report.rules.map(({ ruleId, status }) => {
            const StatusIcon = STATUS_ICONS[status];
            return (
              <li key={ruleId} className={styles[status]}>
                <StatusIcon
                  aria-hidden="true"
                  size={16}
                  className={styles.status}
                />
                <span>
                  <span className={styles.visuallyHidden}>
                    {texts.status[status]}.{" "}
                  </span>
                  {texts.descriptions[ruleId]}
                  {(status === "allowed" || status === "skipped") && (
                    <span className={styles.note} aria-hidden="true">
                      {" "}
                      ({texts.status[status]})
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
