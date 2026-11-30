import { api } from "@bridgelyn/auth";

export interface ShowcaseProject {
  id: string;
  owner: string;
  owner_name: string;
  title: string;
  description: string;
  url: string;
  repo_url: string;
  tags: string[];
  is_published: boolean;
  created_at: string;
}

export interface CreateProjectInput {
  title: string;
  description?: string;
  url?: string;
  repo_url?: string;
  tags?: string[];
  is_published?: boolean;
}

interface Paginated<T> {
  results: T[];
}

export const showcaseApi = {
  myProjects: async (): Promise<ShowcaseProject[]> => {
    const { data } = await api.get<Paginated<ShowcaseProject>>("/showcase/projects/");
    return data.results;
  },
  create: async (input: CreateProjectInput): Promise<ShowcaseProject> => {
    const { data } = await api.post<ShowcaseProject>("/showcase/projects/", input);
    return data;
  },
  remove: async (id: string): Promise<void> => {
    await api.delete(`/showcase/projects/${id}/`);
  },
  publicProjects: async (ownerId: string): Promise<ShowcaseProject[]> => {
    const { data } = await api.get<Paginated<ShowcaseProject>>("/showcase/public/", {
      params: { owner: ownerId },
    });
    return data.results;
  },
};
