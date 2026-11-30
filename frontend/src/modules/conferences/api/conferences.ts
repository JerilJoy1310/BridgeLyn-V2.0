import { api } from "@bridgelyn/auth";

export type EventCategory = "conference" | "workshop" | "fireside" | "meetup";
export type EventMode = "online" | "in_person";

export interface CommunityEvent {
  id: string;
  host: string;
  host_name: string;
  title: string;
  description: string;
  category: EventCategory;
  mode: EventMode;
  starts_at: string;
  ends_at: string | null;
  location: string;
  meeting_url: string;
  capacity: number;
  registration_count: number;
  is_full: boolean;
  created_at: string;
}

export interface CreateEventInput {
  title: string;
  description?: string;
  category?: EventCategory;
  mode?: EventMode;
  starts_at: string;
  location?: string;
  meeting_url?: string;
  capacity?: number;
}

interface Paginated<T> {
  count: number;
  results: T[];
}

export const conferencesApi = {
  list: async (category?: EventCategory): Promise<CommunityEvent[]> => {
    const { data } = await api.get<Paginated<CommunityEvent>>("/conferences/", {
      params: category ? { category } : undefined,
    });
    return data.results;
  },
  create: async (input: CreateEventInput): Promise<CommunityEvent> => {
    const { data } = await api.post<CommunityEvent>("/conferences/", input);
    return data;
  },
  register: async (id: string): Promise<void> => {
    await api.post(`/conferences/${id}/register/`);
  },
  cancel: async (id: string): Promise<void> => {
    await api.delete(`/conferences/${id}/register/`);
  },
  myRegistrations: async (): Promise<CommunityEvent[]> => {
    const { data } = await api.get<Paginated<CommunityEvent>>("/conferences/my-registrations/");
    return data.results;
  },
};

export const EVENT_CATEGORY_LABELS: Record<EventCategory, string> = {
  conference: "Conference",
  workshop: "Workshop",
  fireside: "Fireside chat",
  meetup: "Meetup",
};
