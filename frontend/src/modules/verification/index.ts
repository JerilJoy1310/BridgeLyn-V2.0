/**
 * @bridgelyn/verification — public API.
 *
 * Feature module (depends on shared-types, maya-kit, auth). Users request
 * verification of background/identity/skills/projects; Super Admin decides.
 * Decisions emit bus events consumed by notifications. Identity docs → S3/R2.
 */
export { verificationApi, VERIFICATION_STATUS_COLOR } from "./api/verification";
export type {
  VerificationRequest,
  CreateVerificationInput,
  VerificationKind,
  VerificationStatus,
} from "./api/verification";
export { VerificationPage } from "./pages/VerificationPage";
export { AdminVerificationPage } from "./pages/AdminVerificationPage";
