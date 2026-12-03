import { api } from "@bridgelyn/auth";

/**
 * How a student has shown a skill, strongest first (ADR-032): verified by
 * Bridgelyn, a mentor-approved project, a course certificate, a passed lesson
 * check, a published project, or only listed on their profile.
 */
export type ProofLevel = "verified" | "project" | "certificate" | "check" | "showcase" | "listed" | "none";

export interface SkillProof {
  skill: string;
  level: ProofLevel;
  /** The project, course or lesson that shows it ("" when verified or listed). */
  title: string;
}

export interface Candidate {
  user_id: string;
  full_name: string;
  institution: string;
  education_level: string;
  graduation_year: number | null;
  skills: string[];
  target_roles: string[];
  target_domains: string[];
  xp: number;
  reputation_score: number;
  badges: string[];
  /** Skills shown beyond listing them, strongest first. */
  proof: SkillProof[];
  /** One entry per skill searched for, in the order searched. */
  match: SkillProof[];
}

export interface ProfileViewer {
  viewer_name: string;
  viewer_role: string;
  viewed_on: string;
  created_at: string;
}

export interface WhoViewedMe {
  total: number;
  viewers: ProfileViewer[];
}

export interface SearchParams {
  q?: string;
  /** One skill, or several separated by commas ("Python, SQL"). */
  skill?: string;
  domain?: string;
  verified?: boolean;
  /** Only students who've shown every skill beyond listing it. */
  proven?: boolean;
}

interface Paginated<T> {
  count: number;
  results: T[];
}

export const discoveryApi = {
  search: async (params: SearchParams = {}): Promise<Candidate[]> => {
    const query: Record<string, string> = {};
    if (params.q) query.q = params.q;
    if (params.skill) query.skill = params.skill;
    if (params.domain) query.domain = params.domain;
    if (params.verified) query.verified = "1";
    if (params.proven) query.proven = "1";
    const { data } = await api.get<Paginated<Candidate>>("/discovery/candidates/", {
      params: query,
    });
    return data.results;
  },
  candidate: async (userId: string): Promise<Candidate> => {
    const { data } = await api.get<Candidate>(`/discovery/candidates/${userId}/`);
    return data;
  },
  whoViewedMe: async (): Promise<WhoViewedMe> => {
    const { data } = await api.get<WhoViewedMe>("/discovery/profile-views/");
    return data;
  },
};
