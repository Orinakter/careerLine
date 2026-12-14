import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import type { ApiErrorField, ApiResponse } from '@/types/api';

const RAW_API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const API_BASE_URL = RAW_API_URL.replace(/\/+$/, '');

export class ApiClientError extends Error {
  public readonly statusCode: number;
  public readonly errors?: ApiErrorField[];

  constructor(statusCode: number, message: string, errors?: ApiErrorField[]) {
    super(message);
    this.name = 'ApiClientError';
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;

  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new ApiClientError(
      0,
      'Unable to reach the backend server. Please verify the API is running.',
    );
  }

  let parsedBody: ApiResponse<T> | null = null;
  try {
    parsedBody = (await response.json()) as ApiResponse<T>;
  } catch {
    parsedBody = null;
  }

  if (!response.ok) {
    throw new ApiClientError(
      response.status,
      parsedBody?.message || `Request failed with status ${response.status}`,
      parsedBody?.errors,
    );
  }

  if (!parsedBody) {
    throw new ApiClientError(
      response.status,
      'Invalid JSON response received from backend server',
    );
  }

  return parsedBody;
}

export function applyBackendFieldErrors<TFieldValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TFieldValues>,
  allowedFields: readonly (keyof TFieldValues & string)[],
): void {
  if (!(error instanceof ApiClientError) || !error.errors) {
    return;
  }

  for (const issue of error.errors) {
    const normalizedField = issue.path.replace(/^body\./, '');
    if (allowedFields.includes(normalizedField as keyof TFieldValues & string)) {
      setError(normalizedField as Path<TFieldValues>, {
        type: 'server',
        message: issue.message,
      });
    }
  }
}
