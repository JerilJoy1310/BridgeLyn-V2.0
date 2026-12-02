import type { TFunction } from "@bridgelyn/maya-kit";

import type {
  EvidenceTier,
  LabKind,
  PathLevel,
  QuestionLevel,
  Reason,
  Resource,
  ReviewStatus,
  SalaryBand,
  SalaryLevel,
  SalaryTrend,
} from "../api/learn";

/**
 * Labels that come from codes. Each literal sits inside `t()` so the
 * translation check (src/app/tests/translations.test.ts) can find it.
 */
export function levelLabel(t: TFunction, level: PathLevel): string {
  switch (level) {
    case "intermediate":
      return t("Intermediate");
    case "advanced":
      return t("Advanced");
    default:
      return t("Beginner");
  }
}

export function questionLevelLabel(t: TFunction, level: QuestionLevel): string {
  switch (level) {
    case "understand":
      return t("Understand");
    case "apply":
      return t("Apply");
    default:
      return t("Recall");
  }
}

export function evidenceLabel(t: TFunction, tier: EvidenceTier): string {
  switch (tier) {
    case "verified":
      return t("Verified");
    case "assessed":
      return t("Assessed on Bridgelyn");
    case "document":
      return t("Backed by your work");
    case "self":
      return t("Self-declared");
    default:
      return t("Not shown yet");
  }
}

export function reasonText(t: TFunction, reason: Reason): string {
  switch (reason.code) {
    case "goal":
      return t("Matches your goal: {{value}}", { value: reason.value });
    case "gaps":
      return t("Builds skills you haven't shown yet: {{value}}", { value: reason.value });
    case "interest":
      return t("Fits your interest in {{value}}", { value: reason.value });
    case "universal":
      return t("Useful for every role");
    case "start":
      return t("A strong starting point");
    case "mentor":
      return t("Made for mentors");
    default:
      return reason.text;
  }
}

export function resourceKind(t: TFunction, kind: Resource["kind"]): string {
  switch (kind) {
    case "video":
      return t("Video");
    case "book":
      return t("Book");
    case "docs":
      return t("Docs");
    case "course":
      return t("Course");
    case "paper":
      return t("Paper");
    case "tool":
      return t("Tool");
    case "interactive":
      return t("Interactive");
    case "tutorial":
      return t("Tutorial");
    case "bridgelyn":
      return t("Practice on Bridgelyn");
    default:
      return t("Article");
  }
}

/** "12 min", "1 h 30 min" */
export function duration(t: TFunction, minutes: number): string {
  if (minutes < 60) return t("{{n}} min", { n: minutes });
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? t("{{h}} h {{m}} min", { h: hours, m: rest }) : t("{{h}} h", { h: hours });
}

export function salaryLevelLabel(t: TFunction, level: SalaryLevel): string {
  switch (level) {
    case "fresher_skilled":
      return t("Fresher with job-ready skills");
    case "junior":
      return t("Junior");
    case "mid":
      return t("Mid-level");
    case "senior":
      return t("Senior");
    case "lead":
      return t("Lead or architect");
    default:
      return t("Fresher");
  }
}

/** "₹3.5–6 LPA", "₹20 LPA+", "₹11.2 LPA" (lakh rupees a year). */
export function salaryRange(t: TFunction, band: Pick<SalaryBand, "low" | "high">): string {
  const low = String(band.low);
  if (band.high === null) return t("₹{{low}} LPA+", { low });
  if (band.high === band.low) return t("₹{{n}} LPA", { n: low });
  return t("₹{{low}}–{{high}} LPA", { low, high: String(band.high) });
}

export function trendLabel(t: TFunction, trend: SalaryTrend): string {
  switch (trend) {
    case "rising":
      return t("Rising");
    case "mixed":
      return t("Mixed");
    default:
      return t("Steady");
  }
}

export function labKindLabel(t: TFunction, kind: LabKind): string {
  switch (kind) {
    case "local":
      return t("Install free");
    case "bridgelyn":
      return t("On Bridgelyn");
    default:
      return t("In your browser");
  }
}

export function reviewStatusLabel(t: TFunction, status: ReviewStatus): string {
  switch (status) {
    case "approved":
      return t("Approved by a mentor");
    case "changes":
      return t("Changes requested");
    default:
      return t("Waiting for a mentor");
  }
}
