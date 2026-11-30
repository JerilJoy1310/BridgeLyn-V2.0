/**
 * @bridgelyn/showcase — public API.
 *
 * Feature module (depends on shared-types, maya-kit, auth). Student portfolio:
 * owner-managed projects + a public published view.
 */
export { showcaseApi } from "./api/showcase";
export type { ShowcaseProject, CreateProjectInput } from "./api/showcase";
export { ShowcasePage } from "./pages/ShowcasePage";
