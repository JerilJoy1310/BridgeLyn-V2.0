/**
 * @bridgelyn/initiatives — public API.
 *
 * Feature module (depends on shared-types, maya-kit, auth). Projects & Initiatives
 * Hub: open, collaborative projects others can join. Expressing interest notifies
 * the owner via the bus.
 */
export { initiativesApi } from "./api/initiatives";
export type { Initiative, CreateInitiativeInput, InitiativeKind } from "./api/initiatives";
export { InitiativesPage } from "./pages/InitiativesPage";
