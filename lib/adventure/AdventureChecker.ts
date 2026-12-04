import type { Adventure } from "@/lib/adventure/Adventure";
import type {
  AdventureReport,
  RuleReport,
} from "@/lib/adventure/AdventureReport";
import type { RuleId, ValidationRule } from "@/lib/adventure/ValidationRule";

/** Order of the rules in the banner: references first, then the functional specifications. */
const RULE_ORDER: readonly RuleId[] = [
  "REFERENCES",
  "R1",
  "R2",
  "R3",
  "R4",
  "R5",
  "R6",
  "R7",
  "R8",
  "R9",
  "R10",
  "R11",
  "R12",
  "R13",
  "R14",
];

/** Text rules: already reported on the fields, not on the cards. */
const TEXT_RULE_IDS: readonly RuleId[] = ["R11", "R12", "R14"];

/**
 * Checks an adventure against every rule and reports the state of each one (F5).
 * The references rule comes first: when a choice leads to an unknown scene,
 * the other rules cannot be checked and are reported as skipped.
 */
export class AdventureChecker {
  constructor(
    private readonly references: ValidationRule,
    private readonly rules: readonly ValidationRule[],
    /** Rules that only allow something (R5, R6): nothing to check. */
    private readonly allowedRuleIds: readonly RuleId[] = [],
  ) {}

  check(adventure: Adventure): AdventureReport {
    const referenceIssues = this.references.check(adventure);
    const canCheck = referenceIssues.length === 0;

    const reports: RuleReport[] = [
      this.reportOf(this.references.id, referenceIssues),
      ...this.rules.map((rule): RuleReport =>
        canCheck
          ? this.reportOf(rule.id, rule.check(adventure))
          : { ruleId: rule.id, status: "skipped", issues: [] },
      ),
      ...this.allowedRuleIds.map((ruleId): RuleReport => ({
        ruleId,
        status: "allowed",
        issues: [],
      })),
    ].sort(
      (left, right) =>
        RULE_ORDER.indexOf(left.ruleId) - RULE_ORDER.indexOf(right.ruleId),
    );

    return {
      sceneCount: adventure.scenes.length,
      endingCount: adventure.scenes.filter((scene) => scene.isEnding).length,
      rules: reports,
      failedRuleIds: reports
        .filter((report) => report.status === "failed")
        .map((report) => report.ruleId),
      issuesByScene: this.issuesByScene(reports),
      isValid: reports.every(
        (report) => report.status === "passed" || report.status === "allowed",
      ),
    };
  }

  private reportOf(ruleId: RuleId, issues: RuleReport["issues"]): RuleReport {
    return {
      ruleId,
      status: issues.length === 0 ? "passed" : "failed",
      issues,
    };
  }

  private issuesByScene(
    reports: readonly RuleReport[],
  ): ReadonlyMap<string, readonly RuleId[]> {
    const byScene = new Map<string, RuleId[]>();
    for (const report of reports) {
      if (TEXT_RULE_IDS.includes(report.ruleId)) {
        continue;
      }
      for (const issue of report.issues) {
        if (issue.sceneId === undefined) {
          continue;
        }
        const ruleIds = byScene.get(issue.sceneId) ?? [];
        if (!ruleIds.includes(report.ruleId)) {
          ruleIds.push(report.ruleId);
        }
        byScene.set(issue.sceneId, ruleIds);
      }
    }
    return byScene;
  }
}
