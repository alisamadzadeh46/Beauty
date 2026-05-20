/**
 * Turns a relative media path into an absolute URL the Next.js image optimizer
 * can fetch.
 *
 * `next/image` ALWAYS fetches the original from inside the frontend container
 * — it never goes through the browser. So the URL we pass needs to be
 * reachable from that container. In dev/staging, nginx serves /media on its
 * own port 80, and the frontend container can resolve `http://nginx`.
 *
 * The browser only ever sees `/_next/image?url=<encoded>&w=<n>&q=<n>`, so
 * leaking the internal hostname is harmless and never user-visible.
 *
 * Absolute URLs are returned unchanged.
 */
const INTERNAL_IMAGE_HOST = process.env.INTERNAL_IMAGE_HOST || "http://nginx";

export function imgSrc(path: string | null | undefined): string {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${INTERNAL_IMAGE_HOST.replace(/\/$/, "")}${path.startsWith("/") ? "" : "/"}${path}`;
}
