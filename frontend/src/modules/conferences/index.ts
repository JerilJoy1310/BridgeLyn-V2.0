/**
 * @bridgelyn/conferences — public API.
 *
 * Feature module (depends on shared-types, maya-kit, auth). Community events:
 * browse + register + host. Registering notifies the host via the bus.
 */
export { conferencesApi, EVENT_CATEGORY_LABELS } from "./api/conferences";
export type { CommunityEvent, CreateEventInput, EventCategory } from "./api/conferences";
export { EventsPage } from "./pages/EventsPage";
