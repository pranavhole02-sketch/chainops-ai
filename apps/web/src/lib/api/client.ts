export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1";
const ACCESS_TOKEN_STORAGE_KEY = "chainops_access_token";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
  }
}

async function getServerCookieHeader(): Promise<string | undefined> {
  if (typeof window !== "undefined") {
    return undefined;
  }
  try {
    const { cookies } = await import("next/headers");
    const cookieStore = await cookies();
    return cookieStore.toString() || undefined;
  } catch {
    return undefined;
  }
}

async function buildHeaders(headers?: HeadersInit): Promise<Headers> {
  const nextHeaders = new Headers(headers);
  const cookieHeader = await getServerCookieHeader();
  if (cookieHeader && !nextHeaders.has("Cookie")) {
    nextHeaders.set("Cookie", cookieHeader);
  }
  if (typeof window !== "undefined" && !nextHeaders.has("Authorization")) {
    const token = window.localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
    if (token) {
      nextHeaders.set("Authorization", `Bearer ${token}`);
    }
  }
  return nextHeaders;
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = await buildHeaders(init.headers);
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    credentials: "include",
    cache: "no-store"
  });
  if (!response.ok) {
    throw new ApiError(`API request failed for ${path}`, response.status);
  }
  return (await response.json()) as T;
}

export async function apiGet<T>(path: string, fallback: T): Promise<T> {
  try {
    return await apiRequest<T>(path);
  } catch {
    return fallback;
  }
}

export async function apiPost<TResponse, TPayload>(path: string, payload: TPayload, fallback: TResponse): Promise<TResponse> {
  try {
    return await apiRequest<TResponse>(path, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });
  } catch {
    return fallback;
  }
}
