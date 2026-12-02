/**
 * @bridgelyn/learn — public API.
 *
 * Feature module (depends on shared-types, maya-kit, auth). Learn (ADR-029):
 * open-licence paths of short lessons, three-level checks, spaced review,
 * readiness for a target role with evidence, Ask Jo grounded in the lesson,
 * and lessons in the learner's language when Jo's AI is on. ADR-030: careers
 * (jobs, skills, India salary bands with sources), free labs, a cartoon per
 * path, mentor-only courses and mentors' project reviews.
 */
export { learnApi } from "./api/learn";
export type {
  Careers,
  ChallengeReview,
  CheckResult,
  Lab,
  LearnHome,
  Lesson,
  PathDetail,
  PathSummary,
  ProjectReview,
  Readiness,
  Recommendation,
  ReviewItem,
  SalaryInfo,
  StudyStats,
} from "./api/learn";
export { MentorLearnCard, StudentLearnCard } from "./components/DashboardCards";
export { PathArt } from "./components/PathArt";
export { learnTranslations } from "./i18n";
export { LearnPage } from "./pages/LearnPage";
export { PathPage } from "./pages/PathPage";
export { ConceptPage } from "./pages/ConceptPage";
export { ReviewPage } from "./pages/ReviewPage";
export { ProjectReviewsPage } from "./pages/ProjectReviewsPage";
