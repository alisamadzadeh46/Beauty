/**
 * Lightweight, typed wrapper around `fetch`. Reads an access token from
 * localStorage when running in the browser; otherwise omits auth.
 *
 * Two URLs:
 *   - browser → NEXT_PUBLIC_API_URL  (hits nginx on the host, e.g. http://localhost/api)
 *   - server  → INTERNAL_API_URL     (hits backend over the docker network)
 */
const isServer = typeof window === "undefined";
const API_BASE =
  (isServer
    ? process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL
    : process.env.NEXT_PUBLIC_API_URL) ||
  "http://localhost/api";

export const ACCESS_TOKEN_KEY = "beauty.access";
export const REFRESH_TOKEN_KEY = "beauty.refresh";

export class ApiError extends Error {
  constructor(public status: number, message: string, public data?: unknown) {
    super(message);
  }
}

type RequestOptions = RequestInit & {
  params?: Record<string, string | number | boolean | undefined | null>;
  auth?: boolean;
  /**
   * Next.js ISR/cache hint for server-side fetches.
   * - `false`            : disable the fetch cache (default for authed requests)
   * - `{ revalidate: N }`: cache for N seconds (use for SEO pages)
   * - `'force-cache'`    : SWR-style cache forever
   */
  revalidate?: number | false;
};

export async function apiFetch<T = unknown>(
  path: string,
  { params, auth = true, headers, revalidate, ...init }: RequestOptions = {},
): Promise<T> {
  const url = new URL(API_BASE.replace(/\/$/, "") + "/v1" + path);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    }
  }

  const h = new Headers(headers);
  if (!h.has("Content-Type") && init.body && !(init.body instanceof FormData)) {
    h.set("Content-Type", "application/json");
  }
  if (auth && typeof window !== "undefined") {
    const token = localStorage.getItem(ACCESS_TOKEN_KEY);
    if (token) h.set("Authorization", `Bearer ${token}`);
  }

  // Caching strategy — server-side only (browser uses native cache).
  // If a `revalidate` value is provided, we respect it; otherwise we default to
  // `no-store` for authed/dynamic calls. Pages that opt into ISR pass an
  // explicit value via `revalidate`.
  let cacheInit: RequestInit = {};
  if (isServer) {
    if (revalidate === undefined) {
      cacheInit = { cache: "no-store" as RequestCache };
    } else if (revalidate === false) {
      cacheInit = { cache: "no-store" as RequestCache };
    } else {
      cacheInit = { next: { revalidate } } as RequestInit;
    }
  }

  const res = await fetch(url.toString(), {
    ...init,
    headers: h,
    credentials: "include",
    ...cacheInit,
  });

  if (res.status === 204) return undefined as T;

  const text = await res.text();
  const data = text ? safeJSON(text) : null;

  if (!res.ok) {
    throw new ApiError(res.status, extractMessage(data) || res.statusText, data);
  }
  return stripInternalHost(data) as T;
}

/**
 * DRF builds absolute image URLs from the inbound request, so a server-side
 * fetch via INTERNAL_API_URL bakes the docker hostname into every image URL —
 * unreachable from a browser. Strip the known internal/loopback prefixes so
 * the URL becomes relative and the browser resolves it against the page
 * origin (nginx).
 */
const HOST_PREFIXES_TO_STRIP = [
  /^https?:\/\/backend:8000/,
  /^https?:\/\/nginx(:\d+)?/,
  /^https?:\/\/localhost(:\d+)?/,
  /^https?:\/\/127\.0\.0\.1(:\d+)?/,
];

function stripInternalHost(data: unknown): unknown {
  if (typeof data === "string") {
    let out = data;
    for (const re of HOST_PREFIXES_TO_STRIP) out = out.replace(re, "");
    return out;
  }
  if (Array.isArray(data)) return data.map(stripInternalHost);
  if (data && typeof data === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(data as Record<string, unknown>)) {
      out[k] = stripInternalHost(v);
    }
    return out;
  }
  return data;
}

function safeJSON(s: string): unknown {
  try { return JSON.parse(s); } catch { return s; }
}

function extractMessage(d: unknown): string | null {
  if (!d || typeof d !== "object") return null;
  const obj = d as Record<string, unknown>;
  if (typeof obj.detail === "string") return obj.detail;
  for (const v of Object.values(obj)) {
    if (typeof v === "string") return v;
    if (Array.isArray(v) && typeof v[0] === "string") return v[0];
  }
  return null;
}

export const api = {
  get:    <T>(p: string, opts?: RequestOptions) => apiFetch<T>(p, { ...opts, method: "GET" }),
  post:   <T>(p: string, body?: unknown, opts?: RequestOptions) =>
    apiFetch<T>(p, { ...opts, method: "POST", body: body ? JSON.stringify(body) : undefined }),
  patch:  <T>(p: string, body?: unknown, opts?: RequestOptions) =>
    apiFetch<T>(p, { ...opts, method: "PATCH", body: body ? JSON.stringify(body) : undefined }),
  put:    <T>(p: string, body?: unknown, opts?: RequestOptions) =>
    apiFetch<T>(p, { ...opts, method: "PUT", body: body ? JSON.stringify(body) : undefined }),
  delete: <T>(p: string, opts?: RequestOptions) => apiFetch<T>(p, { ...opts, method: "DELETE" }),
};

/** Canonical site origin — used by sitemap, OpenGraph, JSON-LD. */
export const SITE_ORIGIN =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (typeof window !== "undefined" ? window.location.origin : "http://localhost");

/** Absolute media URL helper: turns relative paths into full https URLs. */
export const absoluteMediaUrl = (path: string | null | undefined): string | undefined => {
  if (!path) return undefined;
  if (path.startsWith("http")) return path;
  return SITE_ORIGIN.replace(/\/$/, "") + path;
};
