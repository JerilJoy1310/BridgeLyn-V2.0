import { api } from "@bridgelyn/auth";

export const recruiterApi = {
  register: async (payload: {
    email: string;
    full_name: string;
    password: string;
    company_name: string;
    company_domain: string;
    company_website?: string;
    title?: string;
    plan?: "free" | "premium";
  }): Promise<{ email: string; detail: string }> => {
    const { data } = await api.post("/recruiters/register/", payload);
    return data;
  },
};
