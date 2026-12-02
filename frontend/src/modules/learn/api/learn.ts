import { api } from "@bridgelyn/auth";

/** Learn API types (ADR-029). Mirrors backend `apps/learning/views.py`. */
export type PathLevel = "beginner" | "intermediate" | "advanced";
export type QuestionLevel = "recall" | "understand" | "apply";
export type EvidenceTier = "verified" | "assessed" | "document" | "self" | "missing";
export type ConceptStatus = "new" | "started" | "completed";

export interface PathProgress {
  completed: number;
  total: number;
  percent: number;
  mastery: number;
}

export type PathAudience = "student" | "mentor";

export interface PathSummary {
  slug: string;
  title: string;
  summary: string;
  track: string;
  level: PathLevel;
  /** Mentor courses are only listed for mentors. */
  audience: PathAudience;
  /** Which illustration to draw (see components/PathArt). */
  art: string;
  skills: string[];
  hours: number;
  enrolled: boolean;
  progress: PathProgress | null;
}

export type ReasonCode = "goal" | "gaps" | "interest" | "universal" | "start" | "mentor";

export interface Reason {
  code: ReasonCode;
  /** The reason in English; the app says it in the learner's language from `code` + `value`. */
  text: string;
  value: string;
}

export interface Recommendation extends PathSummary {
  reasons: Reason[];
}

export interface ConceptSummary {
  slug: string;
  title: string;
  minutes: number;
  skills: string[];
  path: string;
  path_title: string;
}

export interface StudyStats {
  streak_days: number;
  minutes_this_week: number;
  days_this_week: number;
  concepts_mastered: number;
  concepts_this_week: number;
  reviews_due: number;
  accuracy_30d: number | null;
  week: { day: string; minutes: number }[];
}

export interface ReadinessSkill {
  skill: string;
  tier: EvidenceTier;
  label: string;
  weight: number;
  source: string;
}

export interface Readiness {
  role: string;
  readiness: number;
  paths: string[];
  skills: ReadinessSkill[];
  next_concepts: ConceptSummary[];
}

export interface LearnHome {
  stats: StudyStats;
  next_up: { concept: ConceptSummary; completed: number; total: number }[];
  recommended: Recommendation[];
  enrolled: PathSummary[];
  readiness: Readiness;
}

export interface PathConcept {
  slug: string;
  title: string;
  minutes: number;
  skills: string[];
  mastery: number;
  status: ConceptStatus;
}

export type ReviewStatus = "submitted" | "approved" | "changes";

/** A mentor's review of your project. */
export interface ChallengeReview {
  status: ReviewStatus;
  feedback: string;
  reviewed_at: string | null;
  url: string;
}

export interface PathChallenge {
  slug: string;
  title: string;
  brief: string;
  checklist: string[];
  minutes: number;
  skills: string[];
  submitted: boolean;
  review: ChallengeReview | null;
}

export interface PathModule {
  order: number;
  title: string;
  summary: string;
  concepts: PathConcept[];
  challenge: PathChallenge | null;
}

export type SalaryLevel = "fresher" | "fresher_skilled" | "junior" | "mid" | "senior" | "lead";
export type SalaryTrend = "rising" | "steady" | "mixed";

/** Lakh rupees a year. `high: null` means "and up". */
export interface SalaryBand {
  level: SalaryLevel;
  low: number;
  high: number | null;
  /** Years of experience, digits only ("0–2", "5+"); may be empty. */
  years: string;
  note: string;
}

export interface SalaryInfo {
  /** The job the bands describe ("DevOps engineer"). */
  role: string;
  bands: SalaryBand[];
  note?: string;
  trend: SalaryTrend;
  trend_note: string;
  sources: { title: string; url: string }[];
  /** When the figures were last checked, "YYYY-MM". */
  checked: string;
}

/** Jobs this path prepares you for, the skills employers ask for and what they pay (ADR-030). */
export interface Careers {
  skills_required: string[];
  fresher_roles: string[];
  experienced_roles: string[];
  salary: SalaryInfo | null;
}

export type LabKind = "browser" | "local" | "bridgelyn";

/** A free hands-on lab: an outside site, an app to install, or a page on Bridgelyn. */
export interface Lab {
  title: string;
  url: string;
  provider: string;
  kind: LabKind;
  note: string;
}

export interface PathDetail extends PathSummary {
  modules: PathModule[];
  careers: Careers | null;
  labs: Lab[];
}

export interface Resource {
  title: string;
  url: string;
  provider: string;
  licence: string;
  kind: "article" | "video" | "docs" | "course" | "book" | "bridgelyn" | string;
  minutes: number;
}

export interface Question {
  id: string;
  level: QuestionLevel;
  prompt: string;
  options: string[];
}

export interface Lesson {
  slug: string;
  title: string;
  summary: string;
  key_points: string[];
  resources: Resource[];
  skills: string[];
  minutes: number;
  path: { slug: string; title: string };
  module: { order: number; title: string };
  position: { index: number; total: number };
  previous: { slug: string; title: string } | null;
  next: { slug: string; title: string } | null;
  questions: Question[];
  progress: { mastery: number; attempts: number; completed: boolean };
  challenge: { slug: string; title: string } | null;
  /** Jo has a real model behind it (translation and answers in your language need one). */
  jo_live: boolean;
}

export interface LessonTranslation {
  language: string;
  translated: boolean;
  title: string;
  summary: string;
  key_points: string[];
  questions: { id: string; prompt: string; options: string[] }[];
}

export interface CheckResult {
  score: number;
  correct: number;
  total: number;
  passed: boolean;
  mastery: number;
  completed: boolean;
  xp_awarded: number;
  results: { question: string; level: QuestionLevel; correct: boolean; answer: number; explanation: string }[];
}

export interface AskSource {
  n: number;
  label: string;
  text: string;
}

export interface AskResult {
  answer: string;
  sources: AskSource[];
  mocked: boolean;
}

export interface ReviewItem {
  id: string;
  prompt: string;
  options: string[];
  level: QuestionLevel;
  concept: { slug: string; title: string };
  repetitions: number;
}

export interface ReviewResult {
  correct: boolean;
  answer: number;
  explanation: string;
  next_due_at: string;
  interval_days: number;
}

export interface ChallengeReceipt {
  url: string;
  notes: string;
  xp_awarded: number;
  review: ChallengeReview | null;
}

/** A student's project waiting for a mentor. */
export interface ProjectReview {
  id: string;
  student: string;
  submitted_at: string;
  url: string;
  notes: string;
  challenge: { slug: string; title: string; brief: string; checklist: string[]; skills: string[] };
  path: { slug: string; title: string };
}

export type ReviewVerdict = "approve" | "changes";

export const learnApi = {
  home: async (): Promise<LearnHome> => (await api.get<LearnHome>("/learn/home/")).data,
  paths: async (): Promise<PathSummary[]> => (await api.get<PathSummary[]>("/learn/paths/")).data,
  path: async (slug: string): Promise<PathDetail> => (await api.get<PathDetail>(`/learn/paths/${slug}/`)).data,
  enroll: async (slug: string): Promise<PathDetail> =>
    (await api.post<PathDetail>(`/learn/paths/${slug}/enroll/`)).data,
  lesson: async (slug: string): Promise<Lesson> => (await api.get<Lesson>(`/learn/concepts/${slug}/`)).data,
  translate: async (slug: string, lang?: string): Promise<LessonTranslation> =>
    (await api.get<LessonTranslation>(`/learn/concepts/${slug}/translate/`, { params: lang ? { lang } : {} })).data,
  check: async (slug: string, answers: number[]): Promise<CheckResult> =>
    (await api.post<CheckResult>(`/learn/concepts/${slug}/check/`, { answers })).data,
  ask: async (slug: string, question: string): Promise<AskResult> =>
    (await api.post<AskResult>(`/learn/concepts/${slug}/ask/`, { question })).data,
  submitChallenge: async (slug: string, url: string, notes = ""): Promise<ChallengeReceipt> =>
    (await api.post<ChallengeReceipt>(`/learn/challenges/${slug}/submit/`, { url, notes })).data,
  reviews: async (): Promise<ReviewItem[]> => (await api.get<ReviewItem[]>("/learn/reviews/")).data,
  answerReview: async (id: string, choice: number): Promise<ReviewResult> =>
    (await api.post<ReviewResult>(`/learn/reviews/${id}/`, { choice })).data,
  readiness: async (role?: string): Promise<Readiness> =>
    (await api.get<Readiness>("/learn/readiness/", { params: role ? { role } : {} })).data,
  /** Mentors: students' projects waiting for a review. */
  projectReviews: async (): Promise<ProjectReview[]> =>
    (await api.get<ProjectReview[]>("/learn/projects/reviews/")).data,
  reviewProject: async (id: string, verdict: ReviewVerdict, feedback = ""): Promise<ChallengeReview & { id: string }> =>
    (await api.post<ChallengeReview & { id: string }>(`/learn/projects/reviews/${id}/`, { verdict, feedback })).data,
};
