import type { ApiList } from "@/lib/types";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "/backend-api").replace(/\/$/, "");
const ACCESS_KEY = "sc_access";
const REFRESH_KEY = "sc_refresh";

export class ApiError extends Error {
  status: number;
  payload: unknown;
  constructor(message: string, status: number, payload?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

export function getApiBase() { return API_BASE; }
export function getAccessToken() { return typeof window === "undefined" ? null : sessionStorage.getItem(ACCESS_KEY); }
export function getRefreshToken() { return typeof window === "undefined" ? null : sessionStorage.getItem(REFRESH_KEY); }
export function saveTokens(access: string, refresh: string) {
  sessionStorage.setItem(ACCESS_KEY, access);
  sessionStorage.setItem(REFRESH_KEY, refresh);
}
export function clearTokens() {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem(ACCESS_KEY);
    sessionStorage.removeItem(REFRESH_KEY);
  }
}

function messageFromPayload(payload: unknown): string {
  if (typeof payload === "string") return payload;
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (typeof obj.detail === "string") return obj.detail;
    const first = Object.entries(obj)[0];
    if (first) {
      const value = first[1];
      if (Array.isArray(value)) return `${first[0]}: ${value.join(", ")}`;
      if (typeof value === "string") return `${first[0]}: ${value}`;
    }
  }
  return "The request could not be completed.";
}

async function refreshAccessToken(): Promise<string | null> {
  const refresh = getRefreshToken();
  if (!refresh) return null;
  try {
    const response = await fetch(`${API_BASE}/auth/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
      cache: "no-store",
    });
    if (!response.ok) { clearTokens(); return null; }
    const data = await response.json() as { access?: string; refresh?: string };
    if (!data.access) { clearTokens(); return null; }
    saveTokens(data.access, data.refresh || refresh);
    return data.access;
  } catch {
    return null;
  }
}

type RequestOptions = RequestInit & { auth?: boolean; retryAuth?: boolean };

export async function apiRequest<T = unknown>(path: string, options: RequestOptions = {}): Promise<T> {
  const { auth = true, retryAuth = true, headers, ...init } = options;
  const token = auth ? getAccessToken() : null;
  const requestHeaders = new Headers(headers);
  if (init.body && !(init.body instanceof FormData) && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }
  if (token) requestHeaders.set("Authorization", `Bearer ${token}`);
  requestHeaders.set("Accept", "application/json");

  const response = await fetch(`${API_BASE}${path.startsWith("/") ? path : `/${path}`}`, {
    ...init,
    headers: requestHeaders,
    cache: "no-store",
  });

  if (response.status === 401 && auth && retryAuth) {
    const nextToken = await refreshAccessToken();
    if (nextToken) return apiRequest<T>(path, { ...options, retryAuth: false });
  }

  if (response.status === 204) return undefined as T;
  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json") ? await response.json().catch(() => null) : await response.text().catch(() => "");
  if (!response.ok) throw new ApiError(messageFromPayload(payload), response.status, payload);
  return payload as T;
}

export async function apiList<T>(path: string): Promise<{ items: T[]; count: number }> {
  const data = await apiRequest<T[] | ApiList<T>>(path);
  if (Array.isArray(data)) return { items: data, count: data.length };
  const page = data as ApiList<T>;
  return { items: Array.isArray(page?.results) ? page.results : [], count: page?.count ?? page?.results?.length ?? 0 };
}

export async function downloadApiFile(path: string, filename: string): Promise<void> {
  const headers = new Headers();
  const token = getAccessToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  let response = await fetch(`${API_BASE}${path}`, { headers, cache: "no-store" });
  if (response.status === 401) {
    const nextToken = await refreshAccessToken();
    if (nextToken) response = await fetch(`${API_BASE}${path}`, { headers: { Authorization: `Bearer ${nextToken}` }, cache: "no-store" });
  }
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new ApiError(messageFromPayload(payload), response.status, payload);
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function toQuery(params: Record<string, string | number | undefined>) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => { if (value !== undefined && value !== "") search.set(key, String(value)); });
  const query = search.toString();
  return query ? `?${query}` : "";
}
