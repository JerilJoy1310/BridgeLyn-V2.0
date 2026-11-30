import { api } from "@bridgelyn/auth";

export interface ResumeAnalysis {
  id: string;
  filename: string;
  source_format: string;
  target_role: string;
  ats_compatibility: number;
  quality_score: number;
  industry_match: number;
  length_score: number;
  sections_found: string[];
  missing_skills: string[];
  word_count: number;
  created_at: string;
}

export const atsApi = {
  analyse: async (file: File, targetRole: string): Promise<ResumeAnalysis> => {
    const form = new FormData();
    form.append("file", file);
    if (targetRole) form.append("target_role", targetRole);
    const { data } = await api.post<ResumeAnalysis>("/ats/analyse/", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  history: async (): Promise<{ count: number; results: ResumeAnalysis[] }> => {
    const { data } = await api.get("/ats/analyses/");
    return data;
  },
};
