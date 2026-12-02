import { api } from "@bridgelyn/auth";

/** Research hub API types (ADR-029). Mirrors backend `apps/research`. */
export interface Work {
  work_id: string;
  title: string;
  authors: string[];
  more_authors: number;
  year: number | null;
  venue: string;
  url: string;
  doi: string;
  is_oa: boolean;
  cited_by: number;
  topic: string;
  abstract: string;
  saved: boolean;
}

export interface SearchResult {
  count: number;
  page: number;
  results: Work[];
}

export interface SearchQuery {
  q: string;
  oa?: boolean;
  fromYear?: number | null;
  page?: number;
}

export type ReadingStatus = "to_read" | "reading" | "done";

export interface SavedPaper {
  id: string;
  work_id: string;
  title: string;
  authors: string[];
  year: number | null;
  venue: string;
  url: string;
  doi: string;
  is_oa: boolean;
  status: ReadingStatus;
  notes: string;
  created_at: string;
}

export interface ResearchProfile {
  orcid: string;
  scholar_url: string;
  interests: string[];
}

export interface Collaboration {
  id: string;
  owner: string;
  owner_name: string;
  kind: string;
  title: string;
  description: string;
  category: string;
  looking_for: string[];
  interest_count: number;
  created_at: string;
}

interface Paginated<T> {
  count: number;
  results: T[];
}

export const researchApi = {
  search: async ({ q, oa, fromYear, page = 1 }: SearchQuery): Promise<SearchResult> =>
    (
      await api.get<SearchResult>("/research/search/", {
        params: { q, page, ...(oa ? { oa: 1 } : {}), ...(fromYear ? { from_year: fromYear } : {}) },
      })
    ).data,
  readingList: async (): Promise<SavedPaper[]> => (await api.get<SavedPaper[]>("/research/reading-list/")).data,
  save: async (work: Work): Promise<SavedPaper> =>
    (
      await api.post<SavedPaper>("/research/reading-list/", {
        work_id: work.work_id,
        title: work.title,
        authors: work.authors,
        year: work.year,
        venue: work.venue,
        url: work.url,
        doi: work.doi,
        is_oa: work.is_oa,
      })
    ).data,
  update: async (id: string, changes: Partial<Pick<SavedPaper, "status" | "notes">>): Promise<SavedPaper> =>
    (await api.patch<SavedPaper>(`/research/reading-list/${id}/`, changes)).data,
  remove: async (id: string): Promise<void> => {
    await api.delete(`/research/reading-list/${id}/`);
  },
  profile: async (): Promise<ResearchProfile> => (await api.get<ResearchProfile>("/research/profile/")).data,
  updateProfile: async (changes: Partial<ResearchProfile>): Promise<ResearchProfile> =>
    (await api.patch<ResearchProfile>("/research/profile/", changes)).data,
  explain: async (title: string, abstract: string): Promise<{ summary: string; mocked: boolean }> =>
    (await api.post<{ summary: string; mocked: boolean }>("/research/explain/", { title, abstract })).data,
  /** Research collaborations are initiatives of kind "research". */
  collaborations: async (): Promise<Collaboration[]> =>
    (await api.get<Paginated<Collaboration>>("/initiatives/", { params: { kind: "research" } })).data.results,
  startCollaboration: async (input: { title: string; description: string; looking_for: string[] }): Promise<Collaboration> =>
    (await api.post<Collaboration>("/initiatives/", { ...input, kind: "research", category: "Research" })).data,
  joinCollaboration: async (id: string): Promise<void> => {
    await api.post(`/initiatives/${id}/interest/`, { message: "" });
  },
};
