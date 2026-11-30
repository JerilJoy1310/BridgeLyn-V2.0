/**
 * @bridgelyn/jobs — public API.
 *
 * Feature module (depends on shared-types, maya-kit, auth). Jobs board: browse +
 * apply (student), post + pipeline (recruiter). Writes emit bus events
 * server-side (notifications). Satellite extraction deferred (ADR-021).
 */
export { jobsApi, APPLICATION_STATUS_COLOR } from "./api/jobs";
export type {
  Job,
  JobApplication,
  CreateJobInput,
  ApplicationStatus,
  EmploymentType,
  WorkMode,
} from "./api/jobs";
export { JobsBoardPage } from "./pages/JobsBoardPage";
export { MyApplicationsPage } from "./pages/MyApplicationsPage";
export { RecruiterJobsPage } from "./pages/RecruiterJobsPage";
