/**
 * @bridgelyn/notifications — public API.
 *
 * Feature module (depends on shared-types, maya-kit, auth). In-app notifications
 * are created server-side by consuming bus events; this module reads + renders
 * them. The bell polls unread count (realtime gateway deferred — ADR-021).
 */
export { notificationsApi } from "./api/notifications";
export type { AppNotification } from "./api/notifications";
export { NotificationBell } from "./components/NotificationBell";
export { NotificationsPage } from "./pages/NotificationsPage";
