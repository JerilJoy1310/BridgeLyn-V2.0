/**
 * @bridgelyn/newsroom — public API.
 *
 * Feature module (depends on shared-types, maya-kit, auth). AI-generated career/
 * industry stories (generated server-side via the core/ai seam, mock fallback).
 */
export { newsroomApi, NEWS_CATEGORY_LABELS } from "./api/newsroom";
export type { NewsStory, NewsCategory } from "./api/newsroom";
export { NewsroomPage } from "./pages/NewsroomPage";
