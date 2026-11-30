import { api } from "@bridgelyn/auth";

export interface RoadmapMilestone {
  title: string;
  description: string;
  estimated_weeks: number;
  skills_built: string[];
  resources: string[];
}

export interface CareerRoadmapPayload {
  target_role: string;
  summary: string;
  milestones: RoadmapMilestone[];
  closing_advice: string;
}

export interface CareerRoadmap {
  id: string;
  target_role: string;
  payload: CareerRoadmapPayload;
  model_used: string;
  mocked: boolean;
  created_at: string;
}

export interface SkillGapItem {
  skill: string;
  current_level: string;
  required_level: string;
  priority: number;
  learning_path: string[];
}

export interface SkillGapPayload {
  target_role: string;
  overall_readiness: number;
  gaps: SkillGapItem[];
  strengths: string[];
}

export interface SkillGapReport {
  id: string;
  target_role: string;
  overall_readiness: number;
  payload: SkillGapPayload;
  model_used: string;
  mocked: boolean;
  created_at: string;
}

export const joApi = {
  roadmap: async (payload: {
    target_role: string;
    current_skills: string[];
    goals?: string;
    experience_summary?: string;
  }): Promise<CareerRoadmap> => {
    const { data } = await api.post<CareerRoadmap>("/jo/roadmap/", payload);
    return data;
  },

  skillGap: async (payload: {
    target_role: string;
    current_skills: string[];
    jd_excerpt?: string;
  }): Promise<SkillGapReport> => {
    const { data } = await api.post<SkillGapReport>("/jo/skill-gap/", payload);
    return data;
  },

  resumeAdvice: async (payload: {
    resume_text: string;
    target_role?: string;
  }): Promise<{ advice: string; model_used: string; mocked: boolean }> => {
    const { data } = await api.post("/jo/resume-advice/", payload);
    return data;
  },
};
