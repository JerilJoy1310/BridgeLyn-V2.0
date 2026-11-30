import type { UserRole } from "@bridgelyn/shared-types";

/** The four sign-in doors (ADR-026). Each role signs in through its own. */
export type Portal = "student" | "mentor" | "recruiter" | "admin";

export const PORTAL_FOR_ROLE: Record<UserRole, Portal> = {
  student: "student",
  mentor: "mentor",
  recruiter: "recruiter",
  super_admin: "admin",
};

/** Where each portal's sign-in page lives. The admin door is not linked publicly. */
export const LOGIN_PATH: Record<Portal, string> = {
  student: "/login/student",
  mentor: "/login/mentor",
  recruiter: "/login/recruiter",
  admin: "/admin/login",
};

/** Each role's home after sign-in. */
export const ROLE_HOME: Record<UserRole, string> = {
  student: "/student/dashboard",
  mentor: "/mentor/dashboard",
  recruiter: "/recruiter/dashboard",
  super_admin: "/admin/dashboard",
};

export function isPortal(value: unknown): value is Portal {
  return (
    value === "student" ||
    value === "mentor" ||
    value === "recruiter" ||
    value === "admin"
  );
}

/** The sign-in page for a protected area: its single allowed role's door, else the chooser. */
export function loginPathFor(allow: UserRole[]): string {
  return allow.length === 1 ? LOGIN_PATH[PORTAL_FOR_ROLE[allow[0]]] : "/login";
}
