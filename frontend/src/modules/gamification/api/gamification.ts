import { api } from "@bridgelyn/auth";

export interface LeaderboardEntry {
  rank: number;
  full_name: string;
  role: string;
  total_xp: number;
  level: number;
}

export interface XPAward {
  points: number;
  reason: string;
  created_at: string;
}

export interface MyXP {
  total_xp: number;
  level: number;
  rank: number;
  xp_to_next_level: number | null;
  recent_awards: XPAward[];
}

export const gamificationApi = {
  leaderboard: async (): Promise<LeaderboardEntry[]> => {
    const { data } = await api.get<LeaderboardEntry[]>("/gamification/leaderboard/");
    return data;
  },
  me: async (): Promise<MyXP> => {
    const { data } = await api.get<MyXP>("/gamification/me/");
    return data;
  },
};

// Human-friendly labels for the machine `reason` codes the backend emits.
export const XP_REASON_LABELS: Record<string, string> = {
  "session.attended": "Attended a session",
  "session.reviewed": "Left a review",
  "post.created": "Shared a post",
  "post.liked": "Post liked",
};
