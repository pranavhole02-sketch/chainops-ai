import { apiRequest } from "@/lib/api/client";

const AUTH_COOKIE_NAME = "chainops_session";
const ACCESS_TOKEN_STORAGE_KEY = "chainops_access_token";

export type AuthSession = {
  workspace_id: string;
  access_token?: string;
  token_type?: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type SignupPayload = {
  name: string;
  email: string;
  password: string;
  workspace_name: string;
};

function isBrowser() {
  return typeof window !== "undefined";
}

function authCookieAttributes() {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  return `Path=/; SameSite=Lax; Max-Age=${15 * 60}${secure}`;
}

export function persistAuthSession(session: AuthSession) {
  if (!isBrowser() || !session.access_token) {
    return;
  }
  window.localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, session.access_token);
  document.cookie = `${AUTH_COOKIE_NAME}=${encodeURIComponent(session.access_token)}; ${authCookieAttributes()}`;
}

export function getStoredAccessToken() {
  if (!isBrowser()) {
    return undefined;
  }
  return window.localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY) ?? undefined;
}

export function clearAuthSession() {
  if (!isBrowser()) {
    return;
  }
  window.localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
  document.cookie = `${AUTH_COOKIE_NAME}=; Path=/; SameSite=Lax; Max-Age=0`;
}

export function getCurrentSession(): Promise<AuthSession> {
  return apiRequest<AuthSession>("/auth/session");
}

export async function login(payload: LoginPayload): Promise<AuthSession> {
  const session = await apiRequest<AuthSession>("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  persistAuthSession(session);
  return session;
}

export async function signup(payload: SignupPayload): Promise<AuthSession> {
  const session = await apiRequest<AuthSession>("/auth/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  persistAuthSession(session);
  return session;
}

export async function logout(): Promise<{ message: string }> {
  try {
    return await apiRequest<{ message: string }>("/auth/logout", {
      method: "POST"
    });
  } finally {
    clearAuthSession();
  }
}
