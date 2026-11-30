import { api } from "@bridgelyn/auth";

export type VerificationKind = "professional" | "identity" | "skill" | "project";
export type VerificationStatus = "pending" | "approved" | "rejected";

export interface VerificationRequest {
  id: string;
  user: string;
  user_name: string;
  kind: VerificationKind;
  subject: string;
  note: string;
  evidence_url: string;
  document_url: string;
  status: VerificationStatus;
  decision_note: string;
  created_at: string;
  decided_at: string | null;
}

export interface CreateVerificationInput {
  kind: VerificationKind;
  subject?: string;
  note?: string;
  evidence_url?: string;
}

interface Paginated<T> {
  count: number;
  results: T[];
}

export const verificationApi = {
  myRequests: async (): Promise<VerificationRequest[]> => {
    const { data } = await api.get<Paginated<VerificationRequest>>("/verification/requests/");
    return data.results;
  },
  request: async (input: CreateVerificationInput): Promise<VerificationRequest> => {
    const { data } = await api.post<VerificationRequest>("/verification/requests/new/", input);
    return data;
  },
  badges: async (userId?: string): Promise<VerificationKind[]> => {
    const { data } = await api.get<{ verified: VerificationKind[] }>("/verification/badges/", {
      params: userId ? { user: userId } : undefined,
    });
    return data.verified;
  },
  adminQueue: async (): Promise<VerificationRequest[]> => {
    const { data } = await api.get<Paginated<VerificationRequest>>("/verification/admin/queue/");
    return data.results;
  },
  decide: async (id: string, approve: boolean, note = ""): Promise<VerificationRequest> => {
    const { data } = await api.post<VerificationRequest>(`/verification/admin/${id}/decide/`, {
      approve,
      note,
    });
    return data;
  },
};

export const VERIFICATION_STATUS_COLOR: Record<
  VerificationStatus,
  "warning" | "success" | "error"
> = {
  pending: "warning",
  approved: "success",
  rejected: "error",
};
