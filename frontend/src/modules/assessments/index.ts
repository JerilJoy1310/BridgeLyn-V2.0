/**
 * @bridgelyn/assessments — public API.
 *
 * Feature module (depends on shared-types, maya-kit, auth). Big Five (OCEAN)
 * personality assessment via the open-licensed Mini-IPIP; deterministic scoring
 * server-side.
 */
export { assessmentsApi, LIKERT } from "./api/assessments";
export type { AssessmentItem, AssessmentResult, OceanScores } from "./api/assessments";
export { AssessmentPage } from "./pages/AssessmentPage";
