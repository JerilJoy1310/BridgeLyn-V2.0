/**
 * @bridgelyn/feed — public API.
 *
 * Feature module (depends on shared-types, maya-kit, auth). Community feed:
 * posts, likes, reposts, cursor-paginated. Writes emit bus events server-side
 * (gamification awards XP). Satellite extraction deferred (ADR-021).
 */
export { feedApi } from "./api/feed";
export type { Post, FeedPage } from "./api/feed";
export { FeedPage as FeedPageView } from "./pages/FeedPage";
