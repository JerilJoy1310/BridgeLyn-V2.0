/**
 * @bridgelyn/community — public API.
 *
 * Feature module (depends on shared-types, maya-kit, auth). A curated community
 * link directory (admin-managed server-side).
 */
export { communityApi, LINK_CATEGORY_LABELS } from "./api/community";
export type { CommunityLink, LinkCategory } from "./api/community";
export { CommunityLinksPage } from "./pages/CommunityLinksPage";
