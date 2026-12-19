import type { PracticeEntry } from "../scenarios/practiceEntry";
export async function availableNow(entry: PracticeEntry, signal?: AbortSignal) {
  try {
    const timeout = AbortSignal.timeout(5000);
    const response = await fetch("/practice-catalog.json", {
      cache: "no-store",
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
    if (!response.ok) return false;
    const items: unknown = await response.json();
    return (
      Array.isArray(items) &&
      items.some(
        (item) => item?.id === entry.id && item.version === entry.version,
      )
    );
  } catch {
    return false;
  }
}
