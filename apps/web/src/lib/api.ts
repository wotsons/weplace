export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

export interface FieldError {
  field: string;
  message: string;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code?: string,
    readonly fields: FieldError[] = [],
  ) {
    super(message);
  }
}

interface ApiOptions extends Omit<RequestInit, 'body'> {
  token?: string;
  body?: unknown;
  web?: boolean;
}

export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { token, body, web, headers, ...init } = options;
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      ...(body !== undefined && { 'content-type': 'application/json' }),
      ...(token && { authorization: `Bearer ${token}` }),
      ...(web && { 'x-client-type': 'web' }),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: web ? 'include' : init.credentials,
  });

  if (res.status === 204) return undefined as T;
  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const payload = (data ?? {}) as { message?: string; code?: string; errors?: FieldError[] };
    throw new ApiError(res.status, payload.message ?? 'Erro inesperado', payload.code, payload.errors ?? []);
  }
  return data as T;
}
