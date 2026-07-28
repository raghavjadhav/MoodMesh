import { getCounselorAccessToken } from '@/lib/auth'

const configuredApiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').trim();

const resolveApiBaseUrl = () => {
  if (globalThis.window === undefined) {
    return configuredApiBaseUrl || 'http://localhost:5000';
  }

  const host = globalThis.window.location.hostname;
  const isLocalHost = host === 'localhost' || host === '127.0.0.1';
  const configuredTargetsLocalhost = /https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(configuredApiBaseUrl);

  if (!configuredApiBaseUrl) {
    return `${globalThis.window.location.protocol}//${host}:5000`;
  }

  if (!isLocalHost && configuredTargetsLocalhost) {
    return `${globalThis.window.location.protocol}//${host}:5000`;
  }

  return configuredApiBaseUrl;
};

const API_BASE_URL = resolveApiBaseUrl().replace(/\/$/, '');

type RequestOptions = RequestInit & {
  timeoutMs?: number;
  requireAuth?: boolean;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? 8000;
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  const authHeaders: Record<string, string> = {};
  if (options.requireAuth) {
    const token = await getCounselorAccessToken();
    if (!token) {
      throw new Error('Counselor login required');
    }
    authHeaders.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      cache: 'no-store',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
        ...(options.headers ?? undefined),
      },
    });

    if (!response.ok) {
      let message = `Request failed with status ${response.status}`;
      try {
        const payload = (await response.json()) as { error?: string };
        if (payload?.error) message = payload.error;
      } catch {
        // Ignore JSON parse failures for non-JSON responses.
      }
      throw new Error(message);
    }

    return (await response.json()) as T;
  } finally {
    clearTimeout(timeout);
  }
}

export type Alert = {
  id: string;
  batch: string;
  severity: 'critical' | 'warning';
  message: string;
  triggeredAt: string;
  rollingAvg3Day: number;
  baseline30Day: number;
  stdDev: number;
  dropInStdDevs: number;
  threshold: number;
  responses: number;
};

export type DashboardPayload = {
  dailyMoods: Array<{ date: string; avgMood: number; responses: number }>;
  batchData: Array<{ batch: string; avgMood: number; responses: number; trend: 'stable' | 'warning' | 'critical' }>;
  hostelData: Array<{ hostel: string; avgMood: number; responses: number }>;
  alerts: Alert[];
  meta: {
    totalResponsesLast60Days: number;
    minKAnonymity: number;
  };
};

export type InsightPayload = {
  batch: string;
  trend: Array<{ date: string; mood: number }>;
  keywordFrequency: Array<{ word: string; count: number }>;
  alert: Alert | null;
};

export type OptionsPayload = {
  batches: string[];
  hostels: string[];
  minKAnonymity: number;
};

export type CheckinItem = {
  id: string;
  mood_score: number;
  batch: string;
  hostel: string;
  note_keywords: string[];
  created_at: string;
};

export async function getDashboard() {
  return request<DashboardPayload>('/api/dashboard', { requireAuth: true });
}

export async function getAlerts() {
  return request<{ alerts: Alert[] }>('/api/alerts', { requireAuth: true });
}

export async function getInsight(batch: string) {
  return request<InsightPayload>(`/api/insight?batch=${encodeURIComponent(batch)}`, { requireAuth: true });
}

export async function createCheckin(payload: {
  mood: number;
  batch: string;
  hostel: string;
  note?: string;
  sessionToken?: string;
}) {
  return request<{
    ok: true;
    checkinId: string;
    createdAt: string;
  }>('/api/checkins', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getPublicOptions() {
  return request<OptionsPayload>('/api/options');
}

export async function listCheckins(params?: { page?: number; pageSize?: number; batch?: string; hostel?: string }) {
  const search = new URLSearchParams();
  if (params?.page) search.set('page', String(params.page));
  if (params?.pageSize) search.set('pageSize', String(params.pageSize));
  if (params?.batch) search.set('batch', params.batch);
  if (params?.hostel) search.set('hostel', params.hostel);

  const query = search.size > 0 ? `?${search.toString()}` : '';
  return request<{ page: number; pageSize: number; total: number; items: CheckinItem[] }>(`/api/checkins${query}`, {
    requireAuth: true,
  });
}

export async function updateCheckin(id: string, payload: { mood?: number; batch?: string; hostel?: string; note?: string }) {
  return request<{ ok: true; item: CheckinItem }>(`/api/checkins/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
    requireAuth: true,
  });
}

export async function deleteCheckin(id: string) {
  return request<{ ok: true }>(`/api/checkins/${id}`, {
    method: 'DELETE',
    requireAuth: true,
  });
}
