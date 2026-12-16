import { API_BASE_URL } from '@/lib/env';

export interface FieldError {
  path: string;
  message: string;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly errors: FieldError[] = [],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Auth endpoints where a 401 is a real answer, not an expired session worth refreshing.
const NO_REFRESH = [
  '/auth/login',
  '/auth/signup',
  '/auth/refresh',
  '/auth/logout',
  '/auth/forgot-password',
  '/auth/reset-password',
];

function send(path: string, method: string, body?: unknown): Promise<Response> {
  return fetch(`${API_BASE_URL}${path}`, {
    method,
    // Auth lives in HttpOnly cookies. Nothing is stored in localStorage.
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      // Required by the backend's CSRF protection on state-changing requests.
      'X-Requested-With': 'lifeos',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

let refreshing: Promise<boolean> | null = null;

/** Single-flight refresh: concurrent 401s share one request, so the rotated token is not replayed. */
function refreshSession(): Promise<boolean> {
  refreshing ??= send('/auth/refresh', 'POST')
    .then((res) => res.ok)
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

export async function api<T>(
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const method = options.method ?? 'GET';
  let res = await send(path, method, options.body);

  if (res.status === 401 && !NO_REFRESH.includes(path) && (await refreshSession())) {
    res = await send(path, method, options.body);
  }

  let json: { data?: T; message?: string; code?: string; errors?: FieldError[] } | null = null;
  try {
    json = await res.json();
  } catch {
    // Non-JSON response (e.g. proxy error); fall through to the generic error below.
  }

  if (!res.ok) {
    throw new ApiError(
      res.status,
      json?.code ?? 'UNKNOWN_ERROR',
      json?.message ?? 'Something went wrong. Please try again.',
      json?.errors ?? [],
    );
  }
  return json?.data as T;
}
