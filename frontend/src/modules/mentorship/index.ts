/**
 * @bridgelyn/mentorship — public API.
 *
 * Federation target: feature module (depends on shared-types, maya-kit,
 * auth). Consumed by the student + mentor persona apps.
 */
export { mentorshipApi, WEEKDAY_LABELS } from "./api/mentorship";
export type {
  AvailabilityWindow,
  BookSessionInput,
  MentorCard,
  MentorSession,
  SessionAction,
  SessionMode,
  SessionReview,
  SessionStatus,
} from "./api/mentorship";
