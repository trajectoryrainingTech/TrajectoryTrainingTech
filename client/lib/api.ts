import type { ApiResult } from '@trajectory/shared';

/**
 * Thin fetch wrapper for the Express API.
 *
 *  - Sends cookies (the admin session lives in HttpOnly cookies).
 *  - Echoes the readable CSRF cookie back in the X-CSRF-Token header on writes.
 *  - Refreshes the access token once on a 401 and replays the request, so an expired
 *    15-minute access token never surfaces as a broken form to an editor.
 */

// The API origin. VITE_API_BASE_URL wins; otherwise production defaults to the deployed
// API and local development to the local server, so a missing env var at build time can
// never point the live site at localhost.
export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ??
  (import.meta.env.PROD ? 'https://api.trajectorytraining.org' : 'http://localhost:4000')
).replace(/\/+$/, '');

const API_PREFIX = '/api';
const CSRF_COOKIE = 'trajectory_csrf';
const CSRF_HEADER = 'X-CSRF-Token';

export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields?: Record<string, string>;

  constructor(status: number, code: string, message: string, fields?: Record<string, string>) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }

  /** Field-level message for forms, or the general message when the error is not field-specific. */
  fieldError(name: string): string | undefined {
    return this.fields?.[name];
  }
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
  /** Set on the refresh call itself to avoid a retry loop. */
  noRefresh?: boolean;
}

function buildInit(options: RequestOptions, method: string): RequestInit {
  const headers = new Headers();
  const isForm = typeof FormData !== 'undefined' && options.body instanceof FormData;
  if (options.body !== undefined && !isForm) headers.set('Content-Type', 'application/json');
  if (method !== 'GET' && method !== 'HEAD') {
    const csrf = readCookie(CSRF_COOKIE);
    if (csrf) headers.set(CSRF_HEADER, csrf);
  }
  return {
    method,
    headers,
    credentials: 'include',
    signal: options.signal,
    body:
      options.body === undefined
        ? undefined
        : isForm
          ? (options.body as FormData)
          : JSON.stringify(options.body),
  };
}

async function toData<T>(response: Response): Promise<T> {
  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  const envelope = payload as ApiResult<T> | null;
  if (envelope && typeof envelope === 'object' && 'ok' in envelope) {
    if (envelope.ok) return envelope.data;
    throw new ApiRequestError(
      response.status,
      envelope.error.code,
      envelope.error.message,
      envelope.error.fields,
    );
  }

  if (!response.ok) {
    throw new ApiRequestError(
      response.status,
      `HTTP_${response.status}`,
      'The server rejected that request. Reload the page and try again.',
    );
  }
  // A 2xx with no JSON body is not something the admin UI should hit; fail loudly.
  throw new ApiRequestError(response.status, 'EMPTY_RESPONSE', 'The server returned an empty response.');
}

let refreshInFlight: Promise<boolean> | null = null;

function refreshSession(): Promise<boolean> {
  if (refreshInFlight) return refreshInFlight;
  refreshInFlight = (async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}${API_PREFIX}/auth/refresh`,
        buildInit({ method: 'POST', noRefresh: true }, 'POST'),
      );
      return response.ok;
    } catch {
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();
  return refreshInFlight;
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const method = options.method ?? (options.body !== undefined ? 'POST' : 'GET');
  const url = `${API_BASE_URL}${API_PREFIX}${path}`;

  let response = await fetch(url, buildInit(options, method));

  // One transparent refresh attempt, but never for the auth endpoints themselves.
  if (response.status === 401 && !options.noRefresh && !path.startsWith('/auth/')) {
    const refreshed = await refreshSession();
    if (refreshed) response = await fetch(url, buildInit(options, method));
  }

  return toData<T>(response);
}
