import { api } from "@bridgelyn/auth";

export type SessionMode = "virtual" | "phone" | "in_person";
export type SessionStatus =
  | "requested"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "no_show";
export type SessionAction = "confirm" | "complete" | "no_show" | "cancel";

export interface MentorCard {
  id: string;
  full_name: string;
  headline: string;
  primary_domain: string;
  secondary_domains: string[];
  years_of_experience: number;
  average_rating: string;
  sessions_completed: number;
  is_accepting_sessions: boolean;
}

export interface AvailabilityWindow {
  id: string;
  weekday: number; // 0 = Mon .. 6 = Sun
  start_time: string; // "HH:MM[:SS]"
  end_time: string;
  timezone: string;
  is_active: boolean;
}

export interface MentorSession {
  id: string;
  mentor: string;
  mentor_name: string;
  student: string;
  student_name: string;
  scheduled_start: string;
  scheduled_end: string;
  duration_minutes: number;
  mode: SessionMode;
  status: SessionStatus;
  topic: string;
  student_notes: string;
  meeting_url: string;
  location: string;
  cancelled_reason: string;
  created_at: string;
}

interface Paginated<T> {
  count: number;
  results: T[];
}

export interface BookSessionInput {
  mentor: string;
  scheduled_start: string; // ISO 8601
  duration_minutes?: number;
  mode?: SessionMode;
  topic: string;
  student_notes?: string;
}

export interface SessionReview {
  id: string;
  session: string;
  mentor: string;
  student: string;
  student_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export const mentorshipApi = {
  // --- student / browse ---
  browseMentors: async (domain?: string): Promise<MentorCard[]> => {
    const { data } = await api.get<Paginated<MentorCard>>("/mentorship/mentors/", {
      params: domain ? { domain } : undefined,
    });
    return data.results;
  },
  mentorAvailability: async (mentorId: string): Promise<AvailabilityWindow[]> => {
    const { data } = await api.get<Paginated<AvailabilityWindow>>(
      `/mentorship/mentors/${mentorId}/availability/`,
    );
    return data.results;
  },
  book: async (input: BookSessionInput): Promise<MentorSession> => {
    const { data } = await api.post<MentorSession>("/mentorship/book/", input);
    return data;
  },

  // --- sessions (both personas) ---
  mySessions: async (status?: SessionStatus): Promise<MentorSession[]> => {
    const { data } = await api.get<Paginated<MentorSession>>("/mentorship/sessions/", {
      params: status ? { status } : undefined,
    });
    return data.results;
  },
  transition: async (
    sessionId: string,
    action: SessionAction,
    reason = "",
  ): Promise<MentorSession> => {
    const { data } = await api.post<MentorSession>(
      `/mentorship/sessions/${sessionId}/transition/`,
      { action, reason },
    );
    return data;
  },

  // --- reviews (F-MNT-07) ---
  submitReview: async (
    sessionId: string,
    rating: number,
    comment = "",
  ): Promise<SessionReview> => {
    const { data } = await api.post<SessionReview>(
      `/mentorship/sessions/${sessionId}/review/`,
      { rating, comment },
    );
    return data;
  },
  mentorReviews: async (mentorId: string): Promise<SessionReview[]> => {
    const { data } = await api.get<Paginated<SessionReview>>(
      `/mentorship/mentors/${mentorId}/reviews/`,
    );
    return data.results;
  },

  // --- mentor / availability management ---
  listAvailability: async (): Promise<AvailabilityWindow[]> => {
    const { data } = await api.get<Paginated<AvailabilityWindow>>("/mentorship/availability/");
    return data.results;
  },
  createAvailability: async (
    window: Omit<AvailabilityWindow, "id" | "is_active"> & { is_active?: boolean },
  ): Promise<AvailabilityWindow> => {
    const { data } = await api.post<AvailabilityWindow>("/mentorship/availability/", window);
    return data;
  },
  deleteAvailability: async (id: string): Promise<void> => {
    await api.delete(`/mentorship/availability/${id}/`);
  },
};

export const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
