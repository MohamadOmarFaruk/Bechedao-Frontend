import { API_URL } from "@/lib/api-url";

/**
 * Small fetch helper for Server Components. Never throws: returns the fallback
 * when the Express API is unreachable so marketing pages still render.
 */
export async function serverApiGet<T>(path: string, fallback: T): Promise<T> {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) return fallback;
    return (await response.json()) as T;
  } catch {
    return fallback;
  }
}
