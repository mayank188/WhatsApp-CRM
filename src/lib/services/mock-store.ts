/**
 * Browser-only persistence for the CRM's clearly labelled demo data.
 * This is not a substitute for a server database: data is local to this browser.
 */
export function readMockData<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(`nexvora_demo_${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeMockData<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`nexvora_demo_${key}`, JSON.stringify(value));
  } catch {
    // Storage can be unavailable or full; the current in-memory interaction
    // still works and the UI must not crash because persistence failed.
  }
}
