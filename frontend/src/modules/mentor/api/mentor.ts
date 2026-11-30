import { api } from "@bridgelyn/auth";

export const mentorApi = {
  apply: async (payload: {
    linkedin_url: string;
    current_title: string;
    current_company: string;
    years_of_experience: number;
    primary_domain: string;
    secondary_domains?: string[];
    bio?: string;
    motivation?: string;
  }): Promise<unknown> => {
    const { data } = await api.post("/mentors/apply/", payload);
    return data;
  },
  applicationStatus: async (): Promise<unknown> => {
    const { data } = await api.get("/mentors/application/status/");
    return data;
  },
};
