import * as Crypto from "expo-crypto";

import { ApiError, NetworkError } from "./ApiError";
import { getStoredSession } from "../auth/tokenStore";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? "";
const REQUEST_TIMEOUT_MS = 20000;

export interface ApiEnvelope<T> {
  data: T;
  meta?: {
    request_id?: string;
    cursor?: string;
    page?: number;
    per_page?: number;
    total?: number;
    last_page?: number;
    server_time?: string;
    [key: string]: unknown;
  };
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | undefined>;
  auth?: boolean;
  idempotencyKey?: string;
  signal?: AbortSignal;
}

function buildUrl(path: string, query?: RequestOptions["query"]): string {
  const url = new URL(`${API_BASE_URL}${path}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined) url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

async function performRequest<T>(path: string, options: RequestOptions): Promise<ApiEnvelope<T> | undefined> {
  if (!API_BASE_URL) {
    throw new NetworkError("API base URL is not configured (EXPO_PUBLIC_API_BASE_URL).");
  }

  const { method = "GET", body, query, auth = true, idempotencyKey, signal } = options;

  const headers: Record<string, string> = {
    Accept: "application/json",
    "X-Request-ID": Crypto.randomUUID(),
  };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (idempotencyKey) headers["Idempotency-Key"] = idempotencyKey;
  if (auth) {
    const session = await getStoredSession();
    if (session) headers.Authorization = `Bearer ${session.token}`;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  if (signal) signal.addEventListener("abort", () => controller.abort());

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch {
    throw new NetworkError();
  } finally {
    clearTimeout(timeout);
  }

  if (response.status === 204) return undefined;

  const payload = await response.json().catch(() => undefined);

  if (!response.ok) {
    const errorPayload = (payload as { error?: { code?: string; message?: string; details?: Record<string, string[]>; request_id?: string } })?.error;
    throw new ApiError(
      response.status,
      errorPayload?.code ?? "UNKNOWN_ERROR",
      errorPayload?.message ?? `Request failed with status ${response.status}`,
      errorPayload?.details,
      errorPayload?.request_id
    );
  }

  return payload as ApiEnvelope<T>;
}

/** Issues a request and returns just the `data` payload. */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const envelope = await performRequest<T>(path, options);
  return envelope?.data as T;
}

/** Issues a request and returns the full `{data, meta}` envelope (needed for pagination cursors). */
export async function apiRequestWithMeta<T>(path: string, options: RequestOptions = {}): Promise<ApiEnvelope<T>> {
  const envelope = await performRequest<T>(path, options);
  return envelope ?? { data: undefined as T };
}
