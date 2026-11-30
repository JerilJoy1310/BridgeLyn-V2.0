import { api } from "@bridgelyn/auth";

export interface AssessmentItem {
  id: string;
  text: string;
}

export type OceanScores = Record<"O" | "C" | "E" | "A" | "N", number>;

export interface AssessmentResult {
  scores: OceanScores | null;
  labels: Record<string, string>;
  created_at?: string;
}

export const assessmentsApi = {
  items: async (): Promise<AssessmentItem[]> => {
    const { data } = await api.get<{ items: AssessmentItem[] }>("/assessments/items/");
    return data.items;
  },
  submit: async (responses: Record<string, number>): Promise<AssessmentResult> => {
    const { data } = await api.post<AssessmentResult>("/assessments/submit/", { responses });
    return data;
  },
  me: async (): Promise<AssessmentResult> => {
    const { data } = await api.get<AssessmentResult>("/assessments/me/");
    return data;
  },
};

export const LIKERT = [
  { value: 1, label: "Strongly disagree" },
  { value: 2, label: "Disagree" },
  { value: 3, label: "Neutral" },
  { value: 4, label: "Agree" },
  { value: 5, label: "Strongly agree" },
] as const;
