import { api } from "@bridgelyn/auth";

export type LinkCategory = "learning" | "community" | "tools" | "careers";

export interface CommunityLink {
  id: string;
  title: string;
  url: string;
  description: string;
  category: LinkCategory;
  is_active: boolean;
  created_at: string;
}

interface Paginated<T> {
  count: number;
  results: T[];
}

export const communityApi = {
  links: async (category?: LinkCategory): Promise<CommunityLink[]> => {
    const { data } = await api.get<Paginated<CommunityLink>>("/community/links/", {
      params: category ? { category } : undefined,
    });
    return data.results;
  },
};

export const LINK_CATEGORY_LABELS: Record<LinkCategory, string> = {
  learning: "Learning",
  community: "Community",
  tools: "Tools",
  careers: "Careers",
};
