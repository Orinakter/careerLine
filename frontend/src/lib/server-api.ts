import { cookies } from 'next/headers';
import type { ApiResponse, Job, UserProfile } from '@/types/api';

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

interface ServerFetchResult<T> {
  data: T | null;
  status: number;
  message: string | null;
}

/**
 * Server-side fetch helper for public/dynamic pages.
 * Forwards the browser's auth cookie so signed-in users can also read
 * resources that require authentication (e.g. their own draft jobs).
 */
export async function serverFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<ServerFetchResult<T>> {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();

  const headers = new Headers(init.headers);
  if (cookieHeader) headers.set('Cookie', cookieHeader);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers,
      cache: 'no-store',
    });

    let body: ApiResponse<T> | null = null;
    try {
      body = (await response.json()) as ApiResponse<T>;
    } catch {
      body = null;
    }

    return {
      data: response.ok ? (body?.data ?? null) : null,
      status: response.status,
      message: body?.message ?? null,
    };
  } catch {
    return {
      data: null,
      status: 0,
      message: 'Unable to reach the backend API at http://localhost:5000.',
    };
  }
}

export async function getPublishedJobsServer(): Promise<Job[]> {
  const result = await serverFetch<Job[]>('/api/v1/jobs');
  return result.data ?? [];
}

export async function getJobServer(id: string): Promise<ServerFetchResult<Job>> {
  return serverFetch<Job>(`/api/v1/jobs/${id}`);
}

export async function getCurrentUserServer(): Promise<UserProfile | null> {
  const result = await serverFetch<UserProfile>('/api/v1/auth/me');
  return result.data;
}
