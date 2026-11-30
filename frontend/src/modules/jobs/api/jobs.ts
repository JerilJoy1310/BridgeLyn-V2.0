import { api } from "@bridgelyn/auth";

export type EmploymentType = "full_time" | "part_time" | "internship" | "contract";
export type WorkMode = "remote" | "hybrid" | "onsite";
export type ApplicationStatus =
  | "applied"
  | "screening"
  | "shortlisted"
  | "rejected"
  | "hired";

export interface Job {
  id: string;
  company: string;
  company_name: string;
  title: string;
  description: string;
  location: string;
  employment_type: EmploymentType;
  work_mode: WorkMode;
  skills: string[];
  min_experience_years: number;
  is_open: boolean;
  application_count: number;
  created_at: string;
}

export interface AiScreeningDetails {
  strengths?: string[];
  concerns?: string[];
  recommendation?: string;
  mocked?: boolean;
}

export interface JobApplication {
  id: string;
  job: string;
  job_title: string;
  applicant: string;
  applicant_name: string;
  cover_note: string;
  status: ApplicationStatus;
  ai_score: number | null;
  ai_summary: string;
  ai_details: AiScreeningDetails;
  created_at: string;
}

export interface CreateJobInput {
  title: string;
  description?: string;
  location?: string;
  employment_type?: EmploymentType;
  work_mode?: WorkMode;
  skills?: string[];
  min_experience_years?: number;
}

interface Paginated<T> {
  count: number;
  results: T[];
}

export const jobsApi = {
  browse: async (params?: { skill?: string; type?: EmploymentType }): Promise<Job[]> => {
    const { data } = await api.get<Paginated<Job>>("/jobs/", { params });
    return data.results;
  },
  create: async (input: CreateJobInput): Promise<Job> => {
    const { data } = await api.post<Job>("/jobs/", input);
    return data;
  },
  myJobs: async (): Promise<Job[]> => {
    const { data } = await api.get<Paginated<Job>>("/jobs/mine/");
    return data.results;
  },
  apply: async (jobId: string, coverNote = ""): Promise<JobApplication> => {
    const { data } = await api.post<JobApplication>(`/jobs/${jobId}/apply/`, {
      cover_note: coverNote,
    });
    return data;
  },
  myApplications: async (): Promise<JobApplication[]> => {
    const { data } = await api.get<Paginated<JobApplication>>("/jobs/my-applications/");
    return data.results;
  },
  applicants: async (jobId: string): Promise<JobApplication[]> => {
    const { data } = await api.get<Paginated<JobApplication>>(`/jobs/${jobId}/applications/`);
    return data.results;
  },
  setStatus: async (applicationId: string, status: ApplicationStatus): Promise<JobApplication> => {
    const { data } = await api.post<JobApplication>(
      `/jobs/applications/${applicationId}/status/`,
      { status },
    );
    return data;
  },
  screen: async (applicationId: string): Promise<JobApplication> => {
    const { data } = await api.post<JobApplication>(
      `/jobs/applications/${applicationId}/screen/`,
    );
    return data;
  },
};

export const APPLICATION_STATUS_COLOR: Record<
  ApplicationStatus,
  "default" | "info" | "success" | "error" | "warning"
> = {
  applied: "info",
  screening: "warning",
  shortlisted: "success",
  rejected: "error",
  hired: "success",
};
