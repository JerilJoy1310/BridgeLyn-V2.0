import { api } from "@bridgelyn/auth";

export interface Post {
  id: string;
  author: string;
  author_name: string;
  author_role: string;
  body: string;
  category: string;
  like_count: number;
  repost_count: number;
  liked_by_me: boolean;
  repost_of: string | null;
  repost_of_body: string | null;
  repost_of_author: string | null;
  created_at: string;
}

export interface FeedPage {
  results: Post[];
  next: string | null;
  previous: string | null;
}

export const feedApi = {
  // `cursorUrl` is the absolute `next` URL returned by the API (or undefined for page 1).
  list: async (cursorUrl?: string): Promise<FeedPage> => {
    const { data } = await api.get<FeedPage>(cursorUrl ?? "/feed/posts/");
    return data;
  },
  create: async (body: string, category = ""): Promise<Post> => {
    const { data } = await api.post<Post>("/feed/posts/", { body, category });
    return data;
  },
  toggleLike: async (id: string): Promise<{ liked: boolean; like_count: number }> => {
    const { data } = await api.post<{ liked: boolean; like_count: number }>(
      `/feed/posts/${id}/like/`,
    );
    return data;
  },
  repost: async (id: string, body = ""): Promise<Post> => {
    const { data } = await api.post<Post>(`/feed/posts/${id}/repost/`, { body });
    return data;
  },
};
