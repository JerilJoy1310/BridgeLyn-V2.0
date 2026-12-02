import { api } from "@bridgelyn/auth";

export type InitiativeKind = "project" | "initiative" | "research";

export interface Initiative {
  id: string;
  owner: string;
  owner_name: string;
  kind: InitiativeKind;
  title: string;
  description: string;
  category: string;
  looking_for: string[];
  status: "open" | "closed";
  interest_count: number;
  created_at: string;
}

export interface CreateInitiativeInput {
  kind?: InitiativeKind;
  title: string;
  description?: string;
  category?: string;
  looking_for?: string[];
}

interface Paginated<T> {
  count: number;
  results: T[];
}

export const initiativesApi = {
  browse: async (): Promise<Initiative[]> => {
    const { data } = await api.get<Paginated<Initiative>>("/initiatives/");
    return data.results;
  },
  create: async (input: CreateInitiativeInput): Promise<Initiative> => {
    const { data } = await api.post<Initiative>("/initiatives/", input);
    return data;
  },
  expressInterest: async (id: string, message = ""): Promise<void> => {
    await api.post(`/initiatives/${id}/interest/`, { message });
  },
};
