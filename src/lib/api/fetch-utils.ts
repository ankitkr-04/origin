/**
 * Fetches JSON from `input`, returning `null` on network failure or a
 * non-2xx response. Callers decide what a `null` result means (fallback
 * value, rethrow, etc).
 *
 * Next must not keep the response itself: callers cache with "use cache", and a
 * second cache would survive a new build.
 */
export async function safeFetchJson<T>(
  input: string,
  init?: RequestInit,
): Promise<T | null> {
  const response = await fetch(input, {
    ...init,
    cache: "no-store",
  }).catch(() => null);

  if (!response?.ok) {
    return null;
  }

  return (await response.json()) as T;
}
