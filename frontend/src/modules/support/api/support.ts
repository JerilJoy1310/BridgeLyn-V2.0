import { api } from "@bridgelyn/auth";

export type TicketCategory = "general" | "technical" | "account" | "wellbeing";
export type TicketPriority = "low" | "normal" | "high" | "urgent";
export type TicketStatus = "open" | "in_progress" | "resolved" | "closed";

export interface TicketMessage {
  id: string;
  author: string;
  author_name: string;
  body: string;
  from_staff: boolean;
  created_at: string;
}

export interface SupportTicket {
  id: string;
  user: string;
  user_name: string;
  category: TicketCategory;
  subject: string;
  priority: TicketPriority;
  status: TicketStatus;
  is_confidential: boolean;
  message_count: number;
  created_at: string;
  updated_at: string;
}

export interface TicketDetail extends SupportTicket {
  messages: TicketMessage[];
}

export interface CreateTicketInput {
  category: TicketCategory;
  subject: string;
  body: string;
  priority: TicketPriority;
}

interface Paginated<T> {
  count: number;
  results: T[];
}

export const supportApi = {
  myTickets: async (): Promise<SupportTicket[]> => {
    const { data } = await api.get<Paginated<SupportTicket>>("/support/tickets/");
    return data.results;
  },
  create: async (input: CreateTicketInput): Promise<SupportTicket> => {
    const { data } = await api.post<SupportTicket>("/support/tickets/", input);
    return data;
  },
  detail: async (id: string): Promise<TicketDetail> => {
    const { data } = await api.get<TicketDetail>(`/support/tickets/${id}/`);
    return data;
  },
  reply: async (id: string, body: string): Promise<TicketDetail> => {
    const { data } = await api.post<TicketDetail>(`/support/tickets/${id}/messages/`, { body });
    return data;
  },
  adminQueue: async (): Promise<SupportTicket[]> => {
    const { data } = await api.get<Paginated<SupportTicket>>("/support/admin/queue/");
    return data.results;
  },
  setStatus: async (id: string, status: TicketStatus): Promise<SupportTicket> => {
    const { data } = await api.post<SupportTicket>(`/support/tickets/${id}/status/`, { status });
    return data;
  },
};

export const TICKET_STATUS_COLOR: Record<TicketStatus, "info" | "warning" | "success" | "default"> = {
  open: "info",
  in_progress: "warning",
  resolved: "success",
  closed: "default",
};

export const PRIORITY_COLOR: Record<TicketPriority, "default" | "warning" | "error"> = {
  low: "default",
  normal: "default",
  high: "warning",
  urgent: "error",
};
