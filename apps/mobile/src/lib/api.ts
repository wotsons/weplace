export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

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
  token?: string | null;
  body?: unknown;
}

export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { token, body, headers, ...init } = options;
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      ...(body !== undefined && { 'content-type': 'application/json' }),
      ...(token && { authorization: `Bearer ${token}` }),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (res.status === 204) return undefined as T;
  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const payload = (data ?? {}) as { message?: string; code?: string; errors?: FieldError[] };
    throw new ApiError(res.status, payload.message ?? 'Erro inesperado', payload.code, payload.errors ?? []);
  }
  return data as T;
}

export function errorState(error: unknown): { message: string; fields: Record<string, string> } {
  if (error instanceof ApiError) {
    const fields = Object.fromEntries(error.fields.map((f) => [f.field, f.message]));
    return { message: error.fields.length ? 'Confira os campos destacados.' : error.message, fields };
  }
  return { message: 'Não foi possível falar com o servidor. Tente de novo.', fields: {} };
}
