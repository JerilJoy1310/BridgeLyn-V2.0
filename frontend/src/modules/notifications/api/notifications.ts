import { api } from "@bridgelyn/auth";

export interface AppNotification {
  id: string;
  kind: string;
  title: string;
  body: string;
  data: Record<string, unknown>;
  is_read: boolean;
  created_at: string;
}

interface Paginated<T> {
  count: number;
  results: T[];
}

export const notificationsApi = {
  list: async (unreadOnly = false): Promise<AppNotification[]> => {
    const { data } = await api.get<Paginated<AppNotification>>("/notifications/", {
      params: unreadOnly ? { unread: 1 } : undefined,
    });
    return data.results;
  },
  unreadCount: async (): Promise<number> => {
    const { data } = await api.get<{ unread: number }>("/notifications/unread-count/");
    return data.unread;
  },
  markRead: async (id: string): Promise<void> => {
    await api.post(`/notifications/${id}/read/`);
  },
  markAllRead: async (): Promise<void> => {
    await api.post("/notifications/read-all/");
  },
};
