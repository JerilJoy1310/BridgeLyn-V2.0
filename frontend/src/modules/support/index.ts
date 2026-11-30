/**
 * @bridgelyn/support — public API.
 *
 * Feature module (depends on shared-types, maya-kit, auth). Query portal + support
 * tickets (incl. confidential well-being); staff triage queue. Staff replies +
 * status changes notify the requester via the bus.
 */
export { supportApi, TICKET_STATUS_COLOR, PRIORITY_COLOR } from "./api/support";
export type {
  SupportTicket,
  TicketDetail,
  TicketMessage,
  CreateTicketInput,
  TicketStatus,
} from "./api/support";
export { SupportPage } from "./pages/SupportPage";
export { AdminSupportPage } from "./pages/AdminSupportPage";
