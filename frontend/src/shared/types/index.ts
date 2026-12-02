/**
 * Shared TypeScript contracts. Federation-safe — pure types, no runtime.
 *
 * Eventually extracted to `@bridgelyn/shared-types`. Until then, every
 * module imports types from `@bridgelyn/shared-types` via the path alias.
 *
 * NEVER put runtime code here. Adding a function, class, or const breaks
 * the assumption that this package is zero-cost at the boundary.
 */

export type UserRole = "student" | "mentor" | "recruiter" | "super_admin";

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  email_verified: boolean;
  date_joined: string;
  /** Interface and Jo language, an ISO 639-1 code ("en", "hi", "ta"…). ADR-029. */
  language?: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
  user: User;
}

export type SocialRole = "student" | "mentor" | "recruiter";
