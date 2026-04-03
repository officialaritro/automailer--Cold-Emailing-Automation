const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3001";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: { message: res.statusText } }));
    throw new Error(body.error?.message || `Request failed: ${res.status}`);
  }

  const text = await res.text();
  return text ? JSON.parse(text) : ({} as T);
}

// ── Campaigns ──────────────────────────────────────────────────────────

export interface Campaign {
  id: string;
  name: string;
  status: string;
  provider: string;
  totalContacts: number;
  sentCount: number;
  openedCount: number;
  bouncedCount: number;
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
}

export interface CampaignDetail extends Campaign {
  subjectTemplate: string;
  bodyTemplate: string;
  fromName: string | null;
  fromEmail: string | null;
  delaySeconds: number;
  _count: { contacts: number; emailLogs: number };
}

export const campaigns = {
  list: (params?: { page?: number; limit?: number; status?: string }) => {
    const qs = new URLSearchParams();
    if (params?.page) qs.set("page", String(params.page));
    if (params?.limit) qs.set("limit", String(params.limit));
    if (params?.status) qs.set("status", params.status);
    return request<{ campaigns: Campaign[]; pagination: { page: number; limit: number; total: number; totalPages: number } }>(
      `/api/campaigns?${qs}`
    );
  },

  get: (id: string) =>
    request<{ campaign: CampaignDetail }>(`/api/campaigns/${id}`),

  create: (data: {
    name: string;
    provider: "GMAIL" | "OUTLOOK";
    delaySeconds: number;
    subjectTemplate: string;
    bodyTemplate: string;
    fromName?: string;
    fromEmail?: string;
  }) =>
    request<{ campaign: Campaign }>("/api/campaigns", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: string, data: Partial<{
    name: string;
    provider: "GMAIL" | "OUTLOOK";
    delaySeconds: number;
    subjectTemplate: string;
    bodyTemplate: string;
    fromName?: string;
    fromEmail?: string;
  }>) =>
    request<{ campaign: Campaign }>(`/api/campaigns/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  launch: (id: string) =>
    request<{ campaign: Campaign; message: string }>(`/api/campaigns/${id}/launch`, {
      method: "POST",
    }),

  pause: (id: string) =>
    request<{ campaign: Campaign; message: string }>(`/api/campaigns/${id}/pause`, {
      method: "POST",
    }),

  resume: (id: string) =>
    request<{ campaign: Campaign; message: string }>(`/api/campaigns/${id}/resume`, {
      method: "POST",
    }),

  delete: (id: string) =>
    request<{ message: string }>(`/api/campaigns/${id}`, {
      method: "DELETE",
    }),

  stats: (id: string) =>
    request<{ stats: { total: number; pending: number; sent: number; opened: number; bounced: number; failed: number; successRate: number; openRate: number } }>(
      `/api/campaigns/${id}/stats`
    ),
};

// ── Contacts ───────────────────────────────────────────────────────────

export interface Contact {
  id: string;
  name: string;
  email: string;
  title: string;
  company: string;
  status: string;
  sentAt: string | null;
  openedAt: string | null;
  error: string | null;
}

export const contacts = {
  list: (campaignId: string, params?: { page?: number; limit?: number; status?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.page) qs.set("page", String(params.page));
    if (params?.limit) qs.set("limit", String(params.limit));
    if (params?.status) qs.set("status", params.status);
    if (params?.search) qs.set("search", params.search);
    return request<{ contacts: Contact[]; pagination: { page: number; limit: number; total: number; totalPages: number } }>(
      `/api/campaigns/${campaignId}/contacts?${qs}`
    );
  },

  upload: (campaignId: string, data: { contacts: { name: string; email: string; title: string; company: string }[] }) =>
    request<{ added: number }>(`/api/campaigns/${campaignId}/contacts`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  delete: (campaignId: string, contactId: string) =>
    request<{ message: string }>(`/api/campaigns/${campaignId}/contacts/${contactId}`, {
      method: "DELETE",
    }),

  bulkDelete: (campaignId: string, ids: string[]) =>
    request<{ deleted: number }>(`/api/campaigns/${campaignId}/contacts/bulk-delete`, {
      method: "POST",
      body: JSON.stringify({ ids }),
    }),
};

// ── Auth ───────────────────────────────────────────────────────────────

export const auth = {
  me: () => request<{ user: { id: string; email: string; name: string; createdAt: string } }>("/api/auth/me"),
};

// ── Health ─────────────────────────────────────────────────────────────

export const health = () => request<{ status: string; timestamp: string }>("/api/health");
