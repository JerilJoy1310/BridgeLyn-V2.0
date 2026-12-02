/**
 * @bridgelyn/research — public API.
 *
 * Feature module (depends on shared-types, maya-kit, auth). Research hub
 * (ADR-029): OpenAlex paper search, a reading list with notes, Jo's plain
 * explanations in the reader's language, ORCID and Google Scholar, and
 * research collaborations (initiatives of kind "research").
 */
export { researchApi } from "./api/research";
export type { Collaboration, ReadingStatus, ResearchProfile, SavedPaper, SearchResult, Work } from "./api/research";
export { researchTranslations } from "./i18n";
export { ResearchPage } from "./pages/ResearchPage";
