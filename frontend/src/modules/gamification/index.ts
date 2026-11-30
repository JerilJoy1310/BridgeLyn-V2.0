/**
 * @bridgelyn/gamification — public API.
 *
 * Federation target: feature module (depends on shared-types, maya-kit, auth).
 * Consumed by the student + mentor persona apps. XP is awarded server-side by
 * consuming bus events (session.attended / session.reviewed); this module just
 * reads + renders the results.
 */
export { gamificationApi, XP_REASON_LABELS } from "./api/gamification";
export type { LeaderboardEntry, MyXP, XPAward } from "./api/gamification";
export { XPTile } from "./components/XPTile";
export { LeaderboardPage } from "./pages/LeaderboardPage";
