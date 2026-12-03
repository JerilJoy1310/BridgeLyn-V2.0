/**
 * @bridgelyn/discovery — public API.
 *
 * Feature module (depends on shared-types, maya-kit, auth). Talent search for
 * recruiters and verified mentors, ranked by skill proof (ADR-032), + "who
 * viewed your profile" analytics. Opening a candidate emits
 * `profile.viewed` and records the view.
 */
export { discoveryApi } from "./api/discovery";
export type { Candidate, ProofLevel, SkillProof, WhoViewedMe, ProfileViewer, SearchParams } from "./api/discovery";
export { TalentSearchPage } from "./pages/TalentSearchPage";
export { ProfileViewsCard } from "./components/ProfileViewsCard";
