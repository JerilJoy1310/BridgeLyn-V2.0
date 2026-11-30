import { api } from "@bridgelyn/auth";

export type NewsCategory = "careers" | "industry" | "skills" | "hiring";

export interface NewsStory {
  id: string;
  title: string;
  summary: string;
  body: string;
  key_takeaways: string[];
  category: NewsCategory;
  mocked: boolean;
  created_at: string;
}

interface Paginated<T> {
  count: number;
  results: T[];
}

export const newsroomApi = {
  list: async (category?: NewsCategory): Promise<NewsStory[]> => {
    const { data } = await api.get<Paginated<NewsStory>>("/newsroom/", {
      params: category ? { category } : undefined,
    });
    return data.results;
  },
};

export const NEWS_CATEGORY_LABELS: Record<NewsCategory, string> = {
  careers: "Careers",
  industry: "Industry",
  skills: "Skills",
  hiring: "Hiring trends",
};
